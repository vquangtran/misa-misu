// Bộ kiểm tra của Misa Misu: mở app trong Chromium (Playwright), đi qua mọi màn ở hai khổ màn hình, ghi lại
// innerHTML của #app, #km, #modal (kèm thanh tab, thông báo, bản in) và localStorage sau từng bước. So hai lần chạy
// (ví dụ bản main và bản đang sửa) để biết giao diện và dữ liệu có giống hệt nhau không.
// Ngoài so hai lần chạy, các cảnh ở canh-dung.mjs kiểm tra kết quả ngay trong một lần chạy: số dư, dữ liệu, lời báo phải đúng như đã ghi (c.dung).
// Cuối một lần chạy đủ, app ghi các loại nút (data-act) chưa cảnh nào bấm tới, để biết chỗ nào còn trống.
//
// Không bao giờ chạm vào Firebase thật: js/config.js bị chặn và trả về `export const firebaseConfig = null;`
// nên app chỉ lưu trên trình duyệt. Mọi request ra ngoài máy đều bị chặn. Các cảnh firebase-… (canh.mjs) chạy đường Firebase
// của app với Firestore giả chạy ngay trong trang (firebase-gia.mjs): config.js trả về cấu hình giả, SDK được thay bằng bản giả. Giờ cố định bằng page.clock,
// múi giờ Asia/Ho_Chi_Minh, Math.random và crypto.getRandomValues là hàm cố định, nên mã ngẫu nhiên lần nào cũng như nhau.
//
// Cách dùng (chạy ở thư mục gốc của repo):
//   node tools/kiem-tra/chay.mjs chay --ra /tmp/truoc.json            chạy mọi màn, ghi kết quả
//   node tools/kiem-tra/chay.mjs chay --ra /tmp/sau.json --so /tmp/truoc.json   chạy rồi so với lần trước
//   node tools/kiem-tra/chay.mjs so /tmp/truoc.json /tmp/sau.json      so hai kết quả đã có
//   node tools/kiem-tra/chay.mjs tao-diem-xuat-phat                   chụp lại diem-xuat-phat.json (chỉ khi đổi dữ liệu thử)
//   node tools/kiem-tra/chay.mjs liet-ke '#lich-hoc'                  liệt kê các nút data-act trên một màn (để viết thêm bước)
// Tuỳ chọn: --goc <thư mục app> (mặc định: thư mục gốc của repo), --kho 390 hoặc --kho 1280 (chỉ chạy một khổ),
//           --canh <tên> (chỉ chạy một cảnh, hoặc vài cảnh cách nhau bằng dấu phẩy), --tu-dau (cảnh mở đầu chạy cả ở khổ thứ hai),
//           --song <số> (số cảnh chạy cùng lúc, mặc định gấp đôi số nhân của máy, nhiều nhất 8; kết quả luôn xếp theo thứ tự cảnh).
//
// Mỗi lần chạy bắt đầu từ diem-xuat-phat.json: localStorage chụp sau lần mở đầu tiên với dữ liệu thử (du-lieu-thu.mjs).
// Riêng cảnh "mo-dau" chạy lại lần mở đầu từ dữ liệu thử, để kiểm tra phần app tự thêm và tự sửa dữ liệu (js/mot-lan.js).
// Trước khi mở trình duyệt, chay còn kiểm tra tĩnh các module trong js/ (module.mjs): import, tên chưa khai báo, vòng import.
// Các bước của từng cảnh nằm trong canh.mjs (đi qua mọi màn) và canh-dung.mjs (kết quả phải đúng).
// Tiền của con còn được thử riêng bằng nhiều nhà ngẫu nhiên: tien.mjs (chạy trong Node, không cần trình duyệt).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { availableParallelism } from 'node:os';
import { duLieuThu } from './du-lieu-thu.mjs';
import { CANH as CANH_MAN } from './canh.mjs';
import { CANH_DUNG } from './canh-dung.mjs';
import { kiemTraModule } from './module.mjs';
import { FAKE_APP, FAKE_AUTH, FAKE_CONFIG, FAKE_FIRESTORE, firestoreFromData, firestoreFromLs, giaLoi } from './firebase-gia.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const DIEM = join(HERE, 'diem-xuat-phat.json');
const { chromium } = createRequire(import.meta.url)('playwright');

// Giờ của lần mở đầu (dữ liệu thử) và giờ của các lần chạy: thứ Hai 23/11/2026, 18:30, buổi tối có học thêm.
export const GIO_MO_DAU = '2026-11-16T07:30:00+07:00';
export const GIO_CHAY = '2026-11-23T18:30:00+07:00';
const KHO = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 860 } };
const KEY = 'be-cham-ngoan-v1';
export const PIN = '1234';
export const pinHash = pin => createHash('sha256').update('misa-misu:' + pin).digest('hex');

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha = s => createHash('sha1').update(String(s)).digest('hex').slice(0, 16);

// ---------- máy chủ tĩnh ----------
const freePort = () => new Promise((ok, no) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', no); });
async function startServer(dir) {
  const port = await freePort();
  const proc = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  const origin = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) { try { const r = await fetch(origin + '/index.html'); if (r.ok) return { origin, stop: () => proc.kill() }; } catch (e) {} await sleep(100); }
  proc.kill(); throw new Error('Không mở được python3 -m http.server');
}

// ---------- trình duyệt ----------
// Chạy trước mọi script của trang: số ngẫu nhiên cố định, không in, không đụng bộ nhớ tạm.
function initScript() {
  const prng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Math.random = prng(20261122);
  const bytes = prng(97);
  crypto.getRandomValues = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i++) u[i] = Math.floor(bytes() * 256); return a; };
  window.print = () => {};
  // Firestore thật không nhận undefined, hàm, mảng lồng mảng, đối tượng lạ, tên trường hay mã rỗng, và lưu Date, NaN khác đi; còn bộ nhớ trình duyệt thì nuốt êm (JSON tự bỏ undefined).
  // Nên soi mỗi lần app lưu, và mỗi lệnh ghi vào Firestore giả: mã chạy êm lúc thử mà sẽ hỏng trên dữ liệu thật thì báo lỗi ngay ở bước đó.
  window.__soat = function soat(v, cho, trongMang) {
    if (v === undefined || ['function', 'symbol', 'bigint'].includes(typeof v)) return `${cho} là ${typeof v}`;
    if (typeof v === 'number' && !Number.isFinite(v)) return `${cho} là ${v}`;
    if (!v || typeof v !== 'object' || v.__bytes) return '';
    const mang = Array.isArray(v), goc = Object.getPrototypeOf(v);
    if (mang && trongMang) return `${cho} là mảng lồng trong mảng`;
    if (!mang && goc && goc !== Object.prototype) return `${cho} là đối tượng ${v.constructor?.name}`;
    for (const [k, x] of mang ? v.entries() : Object.entries(v)) { const e = !mang && (!k || /^__.*__$/.test(k)) ? `${cho} có tên trường "${k}"` : soat(x, `${cho}/${k}`, mang); if (e) return e; }
    return '';
  };
  const luu = JSON.stringify, daBao = new Set();
  JSON.stringify = function (v, ...r) {
    if (v && typeof v === 'object' && ((v.kids && v.chores && v.ledger) || (v.info && v.sessions && v.tasks))) for (const [nhom, muc] of Object.entries(v)) for (const [id, x] of Object.entries(muc || {})) {
      const e = !id || id.includes('/') || /^\.\.?$|^__.*__$/.test(id) ? `mã "${id}" ở ${nhom}` : window.__soat(x, `${nhom}/${id}`);
      if (e && !daBao.has(e)) { daBao.add(e); console.error('Ghi sai kiểu dữ liệu: ' + e); }
    }
    return luu.call(this, v, ...r);
  };
  try { if (navigator.clipboard) navigator.clipboard.writeText = () => Promise.resolve(); } catch (e) {}
}

// dsf: độ nét của ảnh chụp (tools/tong-hop/chup.mjs dùng 2); bộ kiểm tra luôn chạy ở 1.
export async function newPage(browser, origin, { kho, ls, gio, fb, dsf = 1 }) {
  const ctx = await browser.newContext({
    viewport: KHO[kho], timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', deviceScaleFactor: dsf,
    storageState: { cookies: [], origins: [{ origin, localStorage: Object.entries(ls || {}).map(([name, value]) => ({ name, value })) }] },
  });
  const st = { errs: [], inflight: 0 };
  await ctx.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.origin === origin) return route.fallback();
    if (u.hostname === 'fonts.googleapis.com') return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    st.errs.push('chặn request ra ngoài: ' + u.href);
    return route.abort();
  });
  await ctx.route('**/js/config.js', route => route.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: 'export const firebaseConfig = null;\n' }));
  // Sổ học tự nhập từ data/*.json: nhiều file được tải cùng lúc và app làm tiếp tuỳ file nào về trước. Trả từng file một,
  // theo thứ tự app xin, cách nhau một chút, để lần chạy nào cũng đi đúng một đường.
  let gate = Promise.resolve();
  await ctx.route('**/data/*.json', async route => {
    const prev = gate; let release; gate = new Promise(r => (release = r));
    await prev;
    try { await route.fulfill({ response: await route.fetch() }); } finally { setTimeout(release, 400); }
  });
  // fb: dữ liệu ban đầu của Firestore giả (firebase-gia.mjs). Khi đó config.js trả về một cấu hình giả và ba file SDK
  // tải từ www.gstatic.com được thay bằng bản chạy trong trang; vẫn không có gì gửi ra ngoài.
  if (fb) {
    const js = { 'firebase-app.js': FAKE_APP, 'firebase-auth.js': FAKE_AUTH, 'firebase-firestore.js': FAKE_FIRESTORE };
    await ctx.route('https://www.gstatic.com/firebasejs/**', route => {
      const body = js[route.request().url().split('/').pop()];
      if (!body) { st.errs.push('Firebase giả không có ' + route.request().url()); return route.abort(); }
      return route.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body });
    });
    await ctx.route('**/js/config.js', route => route.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: FAKE_CONFIG }));
    await ctx.addInitScript(d => { window.__FS_GIA__ = d; }, fb);
  }
  await ctx.addInitScript(initScript);
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(gio));
  page.on('pageerror', e => st.errs.push('lỗi JS: ' + (e.stack || e.message)));
  page.on('console', m => { if (m.type() === 'error') st.errs.push('console.error: ' + m.text()); });
  page.on('request', () => st.inflight++);
  page.on('requestfinished', () => st.inflight--);
  page.on('requestfailed', r => { st.inflight--; if (new URL(r.url()).origin === origin) st.errs.push('không tải được: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400) st.errs.push(`HTTP ${r.status()}: ${r.url()}`); });
  return { ctx, page, st };
}

// Chờ app vẽ xong: không còn request đang chạy và trang không đổi qua vài khung hình liên tiếp.
const SIG = () => {
  let h = 0; const add = s => { s = String(s ?? ''); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; };
  for (const id of ['app', 'km', 'modal', 'rail', 'tabs', 'toast', 'print-area', 'setup']) add(document.getElementById(id)?.innerHTML);
  if (window.__fsGiaDump) add(window.__fsGiaDump());
  for (const k of Object.keys(localStorage).sort()) { add(k); add(localStorage.getItem(k)); }
  return h + ':' + location.href;
};
export async function settle(page, st, max = 6000) {
  const t0 = Date.now(); let prev = null, same = 0;
  while (Date.now() - t0 < max) {
    let sig;
    try {
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))));
      sig = await page.evaluate(SIG);
    } catch (e) { await sleep(100); continue; } // trang đang chuyển (ví dụ Rời gia đình)
    if (sig === prev && st.inflight <= 0) { if (++same >= 3) return; } else { same = 0; prev = sig; }
    await sleep(30);
  }
  st.errs.push('trang chưa ổn định sau ' + max + 'ms');
}
const CAPTURE = () => {
  const g = id => document.getElementById(id) || {};
  const ls = {}; try { for (const k of Object.keys(localStorage).sort()) ls[k] = localStorage.getItem(k); } catch (e) {}
  return { app: g('app').innerHTML, km: g('km').innerHTML, modal: g('modal').innerHTML, nav: g('rail').innerHTML + '\n' + g('tabs').innerHTML,
    flags: JSON.stringify({ appCls: g('app').className, km: g('km').hidden, kmCls: g('km').className, modal: g('modal').hidden, setup: g('setup').hidden, setupHtml: g('setup').innerHTML }),
    toast: g('toast').textContent, print: g('print-area').className + '\n' + g('print-area').innerHTML, url: location.pathname + location.search + location.hash, ls: JSON.stringify(ls),
    fs: window.__fsGiaDump ? window.__fsGiaDump() : '' };
};

// ---------- một cảnh: chuỗi thao tác, chụp lại sau mỗi thao tác ----------
// Đồ nghề T để đọc trong trang: đúng dữ liệu và cách tính của app đang mở (cùng module với app).
const DO_NGHE = async () => {
  if (window.T) return;
  const L = await import('/js/du-lieu.js'), sach = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const xep = v => Array.isArray(v) ? v.map(xep) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, xep(v[k])])) : v;
  // Mục còn lại rỗng ({}) sau khi hoàn tác cũng như chưa có. Danh sách việc phải làm của ngày cũ (~need, chot) máy bố mẹ tự chốt thêm thì không sao, đổi hay mất mới là khác.
  const CHOT = ['~need', 'chot'], rong = (v, them) => v === undefined || (!!v && typeof v === 'object' && Object.entries(v).every(([k, x]) => (them && CHOT.includes(k)) || (typeof x === 'object' && rong(x, them))));
  const lech = (a, b, p, ra) => { if (JSON.stringify(a) === JSON.stringify(b) || (rong(a) && rong(b, true))) return ra;
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (k in a || !CHOT.includes(k)) lech(a[k], b[k], p ? p + '/' + k : k, ra); return ra; }
    ra.push(`${p}: ${JSON.stringify(a)?.slice(0, 80)} → ${JSON.stringify(b)?.slice(0, 80)}`); return ra; };
  window.T = {
    L, so: kid => { L.clearMemo(); return L.balance(kid); },                                              // số dư
    du: (col, id) => id === undefined ? L.S[col] || {} : (L.S[col] || {})[id] ?? null,                     // dữ liệu đang có
    chu: sel => [...document.querySelectorAll(sel)].map(x => sach(x.textContent)).join(' | '),             // chữ của mọi chỗ khớp
    dem: sel => document.querySelectorAll(sel).length,
    lop: id => { const c = L.S.paid[id]; return c && JSON.parse(localStorage.getItem('misa-misu-so:lop-' + c.code) || 'null'); },   // cả sổ học của một cô (sổ lưu trên máy)
    bao: () => sach(document.getElementById('toast').textContent).replace(/Hoàn tác$/, '').trim(),                // lời báo gần nhất
    // Mọi dữ liệu của nhà và các sổ học trên máy, khoá xếp theo thứ tự: chụp trước, sau một việc rồi so.
    anh: () => JSON.stringify({ nha: xep(L.S), so: Object.fromEntries(Object.keys(localStorage).filter(k => /^misa-misu-(so|tep):/.test(k)).sort().map(k => { const v = localStorage.getItem(k); try { return [k, xep(JSON.parse(v))]; } catch (e) { return [k, v]; } })) }),
    lech: cu => lech(JSON.parse(cu), JSON.parse(window.T.anh()), '', []).slice(0, 6),                     // khác gì so với ảnh chụp trước
  };
};
class Canh {
  constructor(run, name, page, st, kho, origin) { Object.assign(this, { run, name, page, st, kho, origin, n: 0 }); }
  // Đọc trong trang bằng đồ nghề T. dung: đọc được phải đúng bằng can, sai thì thành lỗi của cảnh (không cần lần chạy trước để so).
  async lay(f, a) { await this.page.evaluate(DO_NGHE); return this.page.evaluate(f, a); }
  async dung(ten, f, can = true, a) {
    const v = await this.lay(f, a); this.run.tk.dung++;
    if (JSON.stringify(v) !== JSON.stringify(can)) this.st.errs.push(`SAI: ${ten}: phải là ${JSON.stringify(can)}, đang là ${JSON.stringify(v)}`);
  }
  // choPhep: regex của những lỗi mà cảnh cố ý gây ra (file hỏng, mất mạng), không tính là lỗi.
  async snap(label) {
    const c = await this.page.evaluate(CAPTURE);
    const rec = { canh: this.name, kho: this.kho, buoc: `${String(++this.n).padStart(3, '0')} ${label}`, loi: this.st.errs.splice(0).filter(x => !this.choPhep?.test(x)) };
    // Cổng của máy chủ thử đổi mỗi lần chạy: thay địa chỉ bằng một tên cố định để so được.
    for (const [k, v] of Object.entries(c)) rec[k] = this.run.blob(String(v ?? '').split(this.origin).join('http://may-thu'));
    this.run.steps.push(rec);
    if (rec.loi.length) console.log(`  ! ${this.name} [${this.kho}] ${rec.buoc}: ${rec.loi.join(' | ').slice(0, 400)}`);
    return c;
  }
  async go(path, label = 'mở ' + path) { await this.page.goto(this.origin + path); await settle(this.page, this.st); return this.snap(label); }
  async reload(label = 'tải lại') { await this.page.reload(); await settle(this.page, this.st); return this.snap(label); }
  // Chờ lâu hơn (ví dụ app đang tự nhập sổ từ data/*.json) rồi chụp.
  async cho(ms, label = 'chờ app làm xong') { await settle(this.page, this.st, ms); return this.snap(label); }
  async hash(h, label = 'đi tới ' + h) { await this.page.evaluate(x => { location.hash = x; }, h); await settle(this.page, this.st); return this.snap(label); }
  // Bấm bằng element.click() (đi qua bộ xử lý data-act như bấm tay), không phụ thuộc lớp phủ hay hiệu ứng.
  async click(sel, { text, nth = 0, label, optional = false } = {}) {
    const ok = await this.page.evaluate(([sel, text, nth]) => {
      const list = [...document.querySelectorAll(sel)].filter(el => !text || el.textContent.includes(text));
      const el = list[nth]; if (!el) return false;
      const n = el.closest('[data-act],[data-setup]'), ten = n?.dataset.act || n?.dataset.setup || true; el.click(); return ten;
    }, [sel, text || '', nth]);
    if (typeof ok === 'string') this.run.tk.bam.add(ok);
    if (!ok) { if (optional) return null; this.st.errs.push(`không thấy ${sel}${text ? ` có chữ "${text}"` : ''}${nth ? ` thứ ${nth + 1}` : ''}`); }
    await settle(this.page, this.st);
    return this.snap(label || `bấm ${sel}${text ? ` "${text}"` : ''}${nth ? ` #${nth + 1}` : ''}`);
  }
  // Chọn một ô radio hoặc checkbox rồi phát sự kiện change (như khi bấm).
  async check(sel, on = true, label) {
    const ok = await this.page.evaluate(([sel, on]) => { const el = document.querySelector(sel); if (!el) return false; el.checked = on; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; }, [sel, on]);
    if (!ok) this.st.errs.push('không thấy ' + sel);
    await settle(this.page, this.st);
    return this.snap(label || `chọn ${sel}${on ? '' : ' (bỏ)'}`);
  }
  // Gõ vào ô (đặt giá trị rồi phát input, change). Nhiều ô một lúc: fill({ '#a': 'x', '#b': 'y' }).
  async fill(map, label) {
    const miss = await this.page.evaluate(map => Object.entries(map).filter(([sel, v]) => {
      const el = document.querySelector(sel); if (!el) return true;
      el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return false;
    }).map(([s]) => s), map);
    for (const s of miss) this.st.errs.push('không thấy ô ' + s);
    await settle(this.page, this.st);
    return this.snap(label || 'gõ ' + Object.keys(map).join(', '));
  }
  // Bấm một phím khi đang đứng ở một chỗ (ví dụ thước chọn giờ).
  async phim(sel, k, label) {
    const ok = await this.page.evaluate(([sel, k]) => { const el = document.querySelector(sel); if (!el) return false; el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); return true; }, [sel, k]);
    if (!ok) this.st.errs.push('không thấy ' + sel);
    await settle(this.page, this.st);
    return this.snap(label || `phím ${k} ở ${sel}`);
  }
  // Chọn file cho ô <input type="file"> (ví dụ nộp bài). list: [{ name, mimeType, buffer }].
  async files(sel, list, label) {
    const el = await this.page.$(sel);
    if (!el) this.st.errs.push('không thấy ô ' + sel); else await el.setInputFiles(list);
    await settle(this.page, this.st);
    return this.snap(label || `chọn ${list.length} file cho ${sel}`);
  }
  // Bấm một nút mở ô chọn file của máy (ví dụ Nhập từ file Excel) rồi chọn file.
  async chonFile(sel, list, label) {
    const cho = this.page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null);
    await this.click(sel); const fc = await cho;
    if (!fc) this.st.errs.push('không mở được ô chọn file từ ' + sel); else await fc.setFiles(list);
    await sleep(200); await settle(this.page, this.st);
    return this.snap(label || `chọn file từ ${sel}`);
  }
  // Vuốt ngang một chỗ (dx âm: sang trái).
  async vuot(sel, dx, label) {
    const ok = await this.page.evaluate(([sel, dx]) => {
      const el = document.querySelector(sel); if (!el) return false; const p = x => [{ clientX: x, clientY: 300 }];
      el.dispatchEvent(Object.assign(new Event('touchstart', { bubbles: true }), { touches: p(200), changedTouches: p(200) }));
      el.dispatchEvent(Object.assign(new Event('touchend', { bubbles: true }), { touches: [], changedTouches: p(200 + dx) })); return true;
    }, [sel, dx]);
    if (!ok) this.st.errs.push('không thấy ' + sel);
    await settle(this.page, this.st);
    return this.snap(label || `vuốt ${sel} ${dx}`);
  }
  // Đồng hồ của máy sang giờ khác, app đang nằm ở nền thì được mở lại.
  async gio(iso, label = 'lúc ' + iso) {
    await this.page.clock.setFixedTime(new Date(iso));
    await this.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await settle(this.page, this.st); return this.snap(label);
  }
  // Mất mạng, có mạng lại. firebase(kieu): từ lần tải sau, Firestore giả chạy kiểu đó (xem KIEU_LOI ở firebase-gia.mjs), bỏ trống là về bình thường.
  async mang(on, label = on ? 'có mạng lại' : 'mất mạng') { await this.page.context().setOffline(!on); await settle(this.page, this.st); return this.snap(label); }
  firebase(kieu) { return giaLoi(this.page.context(), kieu); }
  // Tờ đang in ra mấy trang giấy: cho Chromium in ra PDF rồi đếm trang.
  async soTrang() {
    await this.page.evaluate(() => { document.body.classList.add('printing'); return document.fonts.ready; });
    const pdf = (await this.page.pdf({ preferCSSPageSize: true, format: 'A4' })).toString('latin1');
    await this.page.evaluate(() => document.body.classList.remove('printing'));
    return (pdf.match(/\/Type\s*\/Page(?!s)/g) || []).length;
  }
  // Chờ một lúc bằng đồng hồ thật (đồng hồ của trang đứng yên, chỉ setTimeout vẫn chạy).
  async nghi(ms, label = `sau ${ms / 1000} giây`) { await sleep(ms); await settle(this.page, this.st); return this.snap(label); }
  // Giữ nút (chế độ cho bé: Giữ để thoát).
  async hold(sel, ms = 1400, label) {
    const ok = await this.page.evaluate(sel => { const el = document.querySelector(sel); if (!el) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; }, sel);
    if (!ok) this.st.errs.push('không thấy ' + sel);
    await sleep(ms);
    await settle(this.page, this.st);
    return this.snap(label || 'giữ ' + sel);
  }
  async key(sel, k, label) {
    await this.page.evaluate(([sel, k]) => { const el = document.querySelector(sel) || document.body; el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }, [sel, k]);
    await settle(this.page, this.st);
    return this.snap(label || `phím ${k}`);
  }
  // Đọc dữ liệu trong trang (ví dụ mã sổ học) mà không chụp.
  eval(f, a) { return this.page.evaluate(f, a); }
}

// ---------- chạy ----------
const diemXuatPhat = () => {
  if (!existsSync(DIEM)) throw new Error('Chưa có diem-xuat-phat.json. Chạy: node tools/kiem-tra/chay.mjs tao-diem-xuat-phat');
  return JSON.parse(readFileSync(DIEM, 'utf8'));
};
export const seedLs = () => ({ [KEY]: JSON.stringify(duLieuThu()) });

// Lần mở đầu: mở app với dữ liệu thử, chờ app tự thêm, tự tạo sổ và tự nhập sổ xong, rồi tải lại hai lần
// (mỗi lần mở app làm tiếp phần còn dở, ví dụ sổ chưa nhập vì đang bận nhập sổ khác). Trả về localStorage cuối cùng.
export async function moDau(c) {
  await c.go('/', 'mở lần đầu với dữ liệu thử');
  await settle(c.page, c.st, 15000);
  await c.snap('sau khi app tự thêm, tự nhập sổ');
  await c.reload('tải lại lần 1');
  await c.reload('tải lại lần 2');
  return c.eval(() => { const ls = {}; for (const k of Object.keys(localStorage).sort()) ls[k] = localStorage.getItem(k); return ls; });
}

async function runAll() {
  const goc = resolve(opt('--goc') || ROOT), out = opt('--ra');
  const khos = opt('--kho') ? [Number(opt('--kho'))] : [390, 1280], only = opt('--canh')?.split(',');
  const diem = diemXuatPhat();
  // Kiểm tra tĩnh các module trước (import, biến chưa khai báo, vòng import), xem module.mjs.
  const mk = kiemTraModule(join(goc, 'js'));
  if (mk.skip) console.log(mk.skip);
  else console.log(`Kiểm tra module: ${mk.files} file, ${mk.errors.length} lỗi, ${mk.warns.length} cảnh báo.` + [...mk.errors.map(e => '\n  LỖI: ' + e), ...mk.warns.map(w => '\n  Cảnh báo: ' + w)].join(''));
  const srv = await startServer(goc), browser = await chromium.launch();
  const run = { blobs: {}, steps: [] }, tk = { dung: 0, bam: new Set() };   // tk: số điều đã kiểm, các nút đã bấm
  const t0 = Date.now();
  // Mỗi cảnh có trang riêng, bộ nhớ riêng, không dính gì đến cảnh khác nên chạy được nhiều cảnh cùng lúc. Kết quả của từng cảnh giữ riêng rồi ghép lại theo thứ tự.
  const jobs = khos.flatMap(kho => [...CANH_MAN, ...CANH_DUNG].filter(canh => (!only || only.includes(canh.ten)) && !(canh.ten === 'mo-dau' && kho !== khos[0] && !args.includes('--tu-dau'))).map(canh => ({ kho, canh, steps: [] })));
  const motCanh = async ({ kho, canh, steps }) => {
    const ls = canh.fb ? canh.ls || {} : canh.ten === 'mo-dau' ? seedLs() : canh.sua ? canh.sua(JSON.parse(JSON.stringify(diem.ls)), { pinHash, PIN }) : diem.ls;
    const fb = canh.fb ? canh.fb({ diem, seed: duLieuThu(), firestoreFromLs, firestoreFromData, pinHash, PIN }) : null;
    const { ctx, page, st } = await newPage(browser, srv.origin, { kho, ls, fb, gio: canh.ten === 'mo-dau' || canh.gio === 'mo-dau' ? GIO_MO_DAU : canh.gio || GIO_CHAY });
    if (canh.loi) await giaLoi(ctx, canh.loi);
    const c = new Canh({ steps, tk, blob: v => { const h = sha(v); run.blobs[h] = v; return h; } }, canh.ten, page, st, kho, srv.origin), t1 = Date.now();
    try { await canh.chay(c, { diem, moDau, pinHash, PIN }); } catch (e) { st.errs.push('cảnh bị dừng: ' + (e.stack || e.message)); await c.snap('cảnh bị dừng').catch(() => {}); }
    if (st.errs.length) await c.snap('lỗi còn lại').catch(() => {});
    console.log(`${canh.ten} [${kho}] ${c.n} bước, ${Math.round((Date.now() - t1) / 1000)} giây`);
    await ctx.close();
  };
  const song = Math.max(1, Number(opt('--song')) || Math.min(8, availableParallelism() * 2)), cho = [...jobs];
  try { await Promise.all(Array.from({ length: Math.min(song, jobs.length) }, async () => { while (cho.length) await motCanh(cho.shift()); })); }
  finally { await browser.close(); srv.stop(); }
  run.steps = jobs.flatMap(j => j.steps);
  const loi = run.steps.reduce((a, s) => a + s.loi.length, 0);
  console.log(`Xong ${run.steps.length} bước, ${tk.dung} điều phải đúng, trong ${Math.round((Date.now() - t0) / 1000)} giây, ${loi} lỗi.`);
  // Các nút app có xử lý mà không cảnh nào bấm: thêm nút mới thì thêm cảnh bấm nút đó.
  if (!only) {
    const co = new Set(['thao-tac.js', 'luyen-thi.js', 'app.js'].flatMap(f => existsSync(join(goc, 'js', f)) ? [...readFileSync(join(goc, 'js', f), 'utf8').matchAll(/\b[aw] === '([\w-]+)'/g)].map(m => m[1]) : [])), chua = [...co].filter(x => !tk.bam.has(x));
    console.log(`Đã bấm ${co.size - chua.length}/${co.size} loại nút.${chua.length ? ' Chưa cảnh nào bấm: ' + chua.join(', ') + '.' : ''}`);
  }
  const res = { goc, gio: GIO_CHAY, diem: sha(JSON.stringify(diem.ls)), steps: run.steps, blobs: run.blobs };
  if (out) { mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, JSON.stringify(res)); console.log('Đã ghi ' + out); }
  let bad = loi > 0 || mk.errors.length > 0;
  if (opt('--so')) bad = compare(JSON.parse(readFileSync(opt('--so'), 'utf8')), res) || bad;
  process.exitCode = bad ? 1 : 0;
}

// ---------- so hai lần chạy ----------
function firstDiff(a, b) { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; }
const around = (s, i) => JSON.stringify(s.slice(Math.max(0, i - 120), i + 180));
function lsDiff(a, b) {
  const A = JSON.parse(a), B = JSON.parse(b), out = [];
  const str = v => v == null ? v : typeof v === 'string' ? v : JSON.stringify(v);
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = str(A[k]), b = str(B[k]);
    if (a === b) continue;
    if (a == null || b == null) { out.push(`  ["${k}"] ${a == null ? 'chỉ có ở lần sau' : 'chỉ có ở lần trước'}`); continue; }
    const i = firstDiff(a, b);
    out.push(`  ["${k}"] khác từ ký tự ${i}:\n    trước: ${around(a, i)}\n    sau:   ${around(b, i)}`);
  }
  return out;
}
export function compare(A, B) {
  const key = s => `${s.canh} [${s.kho}] ${s.buoc}`;
  const mapB = new Map(B.steps.map(s => [key(s), s]));
  const fields = ['app', 'km', 'modal', 'nav', 'flags', 'toast', 'print', 'url', 'ls', 'fs'];
  let diff = 0, shown = 0;
  for (const a of A.steps) {
    const b = mapB.get(key(a));
    if (!b) { diff++; if (shown++ < 40) console.log(`THIẾU ở lần sau: ${key(a)}`); continue; }
    mapB.delete(key(a));
    for (const f of fields) {
      if (a[f] === b[f]) continue;
      diff++;
      if (shown++ >= 40) continue;
      const sa = A.blobs[a[f]], sb = B.blobs[b[f]];
      if (f === 'ls' || (f === 'fs' && sa && sb)) console.log(`KHÁC ${key(a)}: ${f === 'ls' ? 'localStorage' : 'Firestore giả'}\n${lsDiff(sa, sb).join('\n')}`);
      else { const i = firstDiff(sa, sb); console.log(`KHÁC ${key(a)}: ${f} từ ký tự ${i}\n  trước: ${around(sa, i)}\n  sau:   ${around(sb, i)}`); }
    }
  }
  for (const k of mapB.keys()) { diff++; if (shown++ < 40) console.log(`THỪA ở lần sau: ${k}`); }
  const errs = B.steps.reduce((n, s) => n + s.loi.length, 0);
  console.log(`So ${A.steps.length} bước với ${B.steps.length} bước: ${diff ? diff + ' chỗ khác' : 'giống hệt'}; lỗi ở lần sau: ${errs}.`);
  return diff > 0 || errs > 0;
}

// ---------- chụp điểm xuất phát ----------
async function taoDiem() {
  const goc = resolve(opt('--goc') || ROOT);
  const srv = await startServer(goc), browser = await chromium.launch();
  const run = { blobs: {}, steps: [], tk: { dung: 0, bam: new Set() }, blob(v) { const h = sha(v); this.blobs[h] = v; return h; } };
  try {
    const { ctx, page, st } = await newPage(browser, srv.origin, { kho: 390, ls: seedLs(), gio: GIO_MO_DAU });
    const c = new Canh(run, 'mo-dau', page, st, 390, srv.origin);
    const ls = await moDau(c);
    const loi = run.steps.flatMap(s => s.loi);
    if (loi.length) { console.log('Có lỗi, không ghi:\n' + loi.join('\n')); process.exitCode = 1; return; }
    writeFileSync(DIEM, JSON.stringify({ ghiChu: 'localStorage sau lần mở đầu với du-lieu-thu.mjs, lúc ' + GIO_MO_DAU + '. Tạo bằng: node tools/kiem-tra/chay.mjs tao-diem-xuat-phat', ls }, null, 1) + '\n');
    console.log(`Đã ghi ${DIEM} (${Object.keys(ls).length} khoá, ${JSON.stringify(ls).length} ký tự).`);
    await ctx.close();
  } finally { await browser.close(); srv.stop(); }
}

// ---------- liệt kê nút trên một màn ----------
async function lietKe() {
  const where = args[1] || '/', goc = resolve(opt('--goc') || ROOT), kho = Number(opt('--kho') || 390);
  const srv = await startServer(goc), browser = await chromium.launch();
  try {
    const { page, st } = await newPage(browser, srv.origin, { kho, ls: diemXuatPhat().ls, gio: GIO_CHAY });
    await page.goto(srv.origin + (where.startsWith('#') ? '/' + where : where)); await settle(page, st);
    const list = await page.evaluate(() => [...document.querySelectorAll('[data-act]')].map(el => {
      const d = { ...el.dataset }; const act = d.act; delete d.act;
      return `${act} ${Object.entries(d).map(([k, v]) => `${k}=${v}`).join(' ')} | ${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)}`;
    }));
    console.log(list.join('\n'));
    if (st.errs.length) console.log('Lỗi:', st.errs);
  } finally { await browser.close(); srv.stop(); }
}

const cmd = args[0];
if (cmd === 'chay') await runAll();
else if (cmd === 'so') process.exitCode = compare(JSON.parse(readFileSync(args[1], 'utf8')), JSON.parse(readFileSync(args[2], 'utf8'))) ? 1 : 0;
else if (cmd === 'tao-diem-xuat-phat') await taoDiem();
else if (cmd === 'liet-ke') await lietKe();
else if (import.meta.url === `file://${process.argv[1]}`) console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n'));
