// Chụp ảnh các màn của app cho bản tổng hợp (docs/tong-hop/). Danh sách ảnh nằm ở anh.mjs: mỗi ảnh có tên file,
// các mã mục dùng chung ảnh đó, vai (máy của ai) và các bước bấm để tới đúng màn.
//
// Dùng lại cách của bộ kiểm tra (tools/kiem-tra/): js/config.js bị chặn (trả về null, app lưu trên trình duyệt), mọi request
// ra ngoài bị chặn, giờ cố định (thứ Hai 23/11/2026, 18:30), dữ liệu thử Su, Sa từ diem-xuat-phat.json. Không bao giờ mở
// app với Firebase thật hay dữ liệu thật của gia đình. Phông Be Vietnam Pro lấy từ tools/tong-hop/phong-chu/ (không tải từ mạng).
//
// Cách dùng (chạy ở thư mục gốc của repo):
//   node tools/tong-hop/chup.mjs                 chụp mọi ảnh ở hai khổ 390×844 và 1280×860, rồi gắn ảnh vào du-lieu.json
//   node tools/tong-hop/chup.mjs --chi HN-01,TK-03   chỉ chụp ảnh có tên file này, hoặc ảnh của mã mục này
//   node tools/tong-hop/chup.mjs --kho 390       chỉ chụp một khổ
//   node tools/tong-hop/chup.mjs --song 4        chụp mấy ảnh cùng lúc (mặc định 6)
//   node tools/tong-hop/chup.mjs --gan           không chụp, chỉ gắn lại ảnh đang có vào du-lieu.json
//
// Ảnh ghi vào docs/tong-hop/anh/<tên file>-<khổ>.webp, hoặc <tên file>-<khổ>-<tt>.webp khi ảnh có tt (độ nét 2x; màn dài chụp cả trang) và bản thu nhỏ ở
// docs/tong-hop/anh/nho/. Bản in chụp ở khổ giấy A4 (<tên file>-A4.webp). Chụp xong, mỗi mục trong du-lieu.json có
// thiet-ke.anh là các ảnh có mã của mục đó trong anh.mjs. Thêm ảnh mới: thêm một dòng vào anh.mjs rồi chạy lại với --chi.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newPage, settle, PIN, pinHash, GIO_CHAY, GIO_MO_DAU } from '../kiem-tra/chay.mjs';
import { firestoreFromLs, firestoreFromData, giaLoi } from '../kiem-tra/firebase-gia.mjs';
import { duLieuThu } from '../kiem-tra/du-lieu-thu.mjs';
import { ANH } from './anh.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const RA = join(ROOT, 'docs/tong-hop'), ANH_DIR = join(RA, 'anh'), NHO_DIR = join(ANH_DIR, 'nho');
const DU_LIEU = join(RA, 'du-lieu.json');
const DIEM = join(ROOT, 'tools/kiem-tra/diem-xuat-phat.json');
const PHONG = join(HERE, 'phong-chu');
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MAIN = 'be-cham-ngoan-v1';
const KHO = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 860 } };
const A4 = { doc: 794, ngang: 1123 }; // khổ giấy A4 ở 96 điểm mỗi inch
const CAO_NHAT = 8000; // ảnh WebP cao tối đa 16383 điểm; ở độ nét 2x là khoảng 8000px

// ---------- máy chủ tĩnh ----------
const freePort = () => new Promise((ok, no) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', no); });
async function startServer(dir) {
  const port = await freePort();
  const proc = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  const origin = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) { try { const r = await fetch(origin + '/index.html'); if (r.ok) return { origin, stop: () => proc.kill() }; } catch (e) {} await sleep(100); }
  proc.kill(); throw new Error('Không mở được python3 -m http.server');
}

// ---------- phông chữ ----------
// App nạp Be Vietnam Pro từ Google Fonts. Ở đây trả về bản lưu sẵn trong phong-chu/ để ảnh giống app thật mà không gọi ra ngoài.
const RANGE = {
  vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
const fontCss = origin => [400, 500, 600, 700].flatMap(w => Object.entries(RANGE).map(([bo, range]) =>
  `@font-face{font-family:"Be Vietnam Pro";font-style:normal;font-weight:${w};font-display:block;src:url(${origin}/__phong-chu/be-vietnam-pro-${bo}-${w}-normal.woff2) format("woff2");unicode-range:${range}}`)).join('\n');
async function dungPhong(ctx, origin) {
  await ctx.route('https://fonts.googleapis.com/**', route => route.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: fontCss(origin) }));
  await ctx.route('**/__phong-chu/*', route => {
    const f = join(PHONG, route.request().url().split('/').pop());
    return existsSync(f) ? route.fulfill({ status: 200, contentType: 'font/woff2', body: readFileSync(f) }) : route.abort();
  });
}

// ---------- các bước: cùng tên, cùng cách gọi với các cảnh trong tools/kiem-tra/canh.mjs, nhưng không ghi lại gì ----------
class May {
  constructor(page, st, kho, origin) { Object.assign(this, { page, st, kho, origin }); }
  async snap() {}
  async go(path) { await this.page.goto(this.origin + path); await settle(this.page, this.st); }
  async reload() { await this.page.reload(); await settle(this.page, this.st); }
  async cho(ms) { await settle(this.page, this.st, ms); }
  // Chờ đúng một khoảng (ví dụ màn chúc mừng hiện sau nửa giây).
  async doi(ms) { await sleep(ms); await settle(this.page, this.st); }
  async hash(h) { await this.page.evaluate(x => { location.hash = x; }, h); await settle(this.page, this.st); }
  async click(sel, { text, nth = 0, optional = false } = {}) {
    const ok = await this.page.evaluate(([sel, text, nth]) => {
      const list = [...document.querySelectorAll(sel)].filter(el => !text || el.textContent.includes(text));
      const el = list[nth]; if (!el) return false; el.click(); return true;
    }, [sel, text || '', nth]);
    if (!ok && !optional) this.st.errs.push(`không thấy ${sel}${text ? ` có chữ "${text}"` : ''}${nth ? ` thứ ${nth + 1}` : ''}`);
    await settle(this.page, this.st);
    return ok;
  }
  async check(sel, on = true) {
    const ok = await this.page.evaluate(([sel, on]) => { const el = document.querySelector(sel); if (!el) return false; el.checked = on; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; }, [sel, on]);
    if (!ok) this.st.errs.push('không thấy ' + sel);
    await settle(this.page, this.st);
  }
  async fill(map) {
    const miss = await this.page.evaluate(map => Object.entries(map).filter(([sel, v]) => {
      const el = document.querySelector(sel); if (!el) return true;
      el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return false;
    }).map(([s]) => s), map);
    for (const s of miss) this.st.errs.push('không thấy ô ' + s);
    await settle(this.page, this.st);
  }
  async files(sel, list) {
    const el = await this.page.$(sel);
    if (!el) this.st.errs.push('không thấy ô ' + sel); else await el.setInputFiles(list);
    await settle(this.page, this.st);
  }
  async hold(sel, ms = 1400) {
    const ok = await this.page.evaluate(sel => { const el = document.querySelector(sel); if (!el) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; }, sel);
    if (!ok) this.st.errs.push('không thấy ' + sel);
    await sleep(ms); await settle(this.page, this.st);
  }
  async key(sel, k) {
    await this.page.evaluate(([sel, k]) => { const el = document.querySelector(sel) || document.body; el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }, [sel, k]);
    await settle(this.page, this.st);
  }
  // Cuộn tới một phần của trang (ảnh chụp cả trang thì không cần).
  async toi(sel) { await this.page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ block: 'start' }), sel); await settle(this.page, this.st); }
  eval(f, a) { return this.page.evaluate(f, a); }
}

// ---------- chụp một màn ----------
// Màn dài thì nới chiều cao khung nhìn cho vừa cả trang (trang chính, màn của con, hoặc form đang mở) rồi chụp,
// để thanh tab và nút cố định nằm đúng đáy ảnh. cao: 'man' thì chỉ chụp đúng một màn hình.
const DO_CAO = () => {
  const vis = el => el && !el.hidden;
  const modal = document.getElementById('modal'), km = document.getElementById('km'), setup = document.getElementById('setup');
  if (document.querySelector('.celebrate')) return 0;
  if (vis(modal)) { const d = modal.querySelector('.dialog'); const cs = getComputedStyle(modal); return d ? d.scrollHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) : 0; }
  if (vis(setup)) return setup.scrollHeight;
  if (vis(km)) return km.scrollHeight;
  return document.documentElement.scrollHeight;
};
async function chupMan(page, st, kho, a) {
  const vp = KHO[kho];
  let h = vp.height;
  if (a.cao !== 'man') {
    h = Math.max(vp.height, Math.ceil(await page.evaluate(DO_CAO)));
    if (h > CAO_NHAT) { console.log(`  (${a.file} [${kho}] cao ${h}px, cắt còn ${CAO_NHAT}px)`); h = CAO_NHAT; }
    if (h !== vp.height) {
      await page.setViewportSize({ width: vp.width, height: h }); await settle(page, st);
      // Nới xong trang có thể dài thêm một chút (dòng xuống hàng lại): đo lại một lần.
      const h2 = Math.min(CAO_NHAT, Math.max(vp.height, Math.ceil(await page.evaluate(DO_CAO))));
      if (h2 > h) { h = h2; await page.setViewportSize({ width: vp.width, height: h }); await settle(page, st); }
    }
  }
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
}
// Bản in: app đã đổ nội dung vào #print-area (window.print bị tắt). Chuyển trang sang chế độ in rồi chụp ở khổ giấy A4.
async function chupBanIn(page, st) {
  const ngang = await page.evaluate(() => document.getElementById('print-area').classList.contains('landscape'));
  const w = ngang ? A4.ngang : A4.doc;
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => { document.body.classList.add('printing'); document.getElementById('modal').hidden = true; });
  await page.setViewportSize({ width: w, height: 600 }); await settle(page, st);
  const h = Math.min(CAO_NHAT, Math.max(400, Math.ceil(await page.evaluate(() => document.getElementById('print-area').scrollHeight + 32))));
  await page.setViewportSize({ width: w, height: h }); await settle(page, st);
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
}

// Đổi PNG sang WebP ngay trong Chromium (không cần cài thêm gì). rong: thu về chiều rộng này; tiLe: cắt một khung theo tỉ lệ cao/rộng,
// bắt đầu từ điểm tu (điểm ảnh, tính từ đầu ảnh; 'day' là cắt phần cuối ảnh).
async function sangWebp(conv, png, q, rong, tiLe, tu) {
  const b64 = await conv.evaluate(async ([b64, q, rong, tiLe, tu]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const s = rong && img.width > rong ? rong / img.width : 1;
    const srcH = tiLe ? Math.min(img.height, Math.round(img.width * tiLe)) : img.height;
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(srcH * s);
    const y0 = tu === 'day' ? img.height - srcH : Math.max(0, Math.min(img.height - srcH, tu || 0));
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, y0, img.width, srcH, 0, 0, c.width, c.height);
    return [c.toDataURL('image/webp', q).split(',')[1], c.width, c.height];
  }, [png.toString('base64'), q, rong || 0, tiLe || 0, tu || 0]);
  return { buf: Buffer.from(b64[0], 'base64'), w: b64[1], h: b64[2] };
}

// Ảnh thu nhỏ trên thẻ chỉ là một khung cắt từ ảnh lớn. a.tam cho biết cắt ở đâu: 'day' là phần cuối ảnh (form mở từ dưới lên),
// một dòng chữ là cắt từ chỗ có dòng chữ đó (ví dụ tên một khối nằm sâu trong trang). Không ghi thì cắt từ đầu ảnh.
const TIM_CHU = chu => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const el = n.parentElement; if (n.nodeValue.trim().startsWith(chu) && el.getClientRects().length && !el.closest('[hidden]')) return el.getBoundingClientRect().top + window.scrollY; }
  return -1; };
async function diemCat(page, a) {
  if (!a.tam) return 0; if (a.tam === 'day') return 'day';
  const y = await page.evaluate(TIM_CHU, a.tam);
  return y < 0 ? 0 : Math.max(0, Math.round(y * 2 - 150));
}

// ---------- chụp ----------
const diemXuatPhat = () => JSON.parse(readFileSync(DIEM, 'utf8'));
const lopCode = (diem, id) => JSON.parse(diem.ls[MAIN]).paid[id].code;
// Ảnh màn chính: <file>-<khổ>.webp. Ảnh một trạng thái khác của màn (a.tt: trong, form, xoa, xong, cho-duyet…): <file>-<khổ>-<tt>.webp.
const tenFile = (a, kho) => `${a.file}-${kho}${a.tt ? '-' + a.tt : ''}.webp`;

async function chup() {
  const chi = (opt('--chi') || '').split(',').map(s => s.trim()).filter(Boolean);
  const khos = opt('--kho') ? [Number(opt('--kho'))] : [390, 1280];
  // Ảnh có cu (trước khi sửa một vấn đề) thì giữ ảnh đang có: lỗi đã hết nên không chụp lại được.
  const list = ANH.filter(a => !a.cu && (!chi.length || chi.includes(a.file) || (a.tt && chi.includes(`${a.file}-${a.tt}`)) || (a.ma || []).some(m => chi.includes(m))));
  if (!list.length) { console.log('Không có ảnh nào khớp với --chi.'); return; }
  mkdirSync(NHO_DIR, { recursive: true });
  const diem = diemXuatPhat();
  const srv = await startServer(ROOT), browser = await chromium.launch();
  const loi = [], t0 = Date.now(); let n = 0;
  // Bản in chỉ chụp một lần (khổ giấy); màn thường chụp ở từng khổ. Mỗi ảnh là một trình duyệt riêng nên chụp nhiều ảnh cùng lúc được.
  const viec = list.flatMap(a => (a.in ? [1280] : (a.kho || khos).filter(k => khos.includes(k))).map(kho => ({ a, kho })));
  const chupMot = async ({ a, kho }, conv) => {
    const ls = a.fb ? a.ls || {} : a.duLieuThu ? { [MAIN]: JSON.stringify(duLieuThu()) } : a.sua ? a.sua(JSON.parse(JSON.stringify(diem.ls)), { pinHash, PIN }) : diem.ls;
    const fb = a.fb ? a.fb({ diem, seed: duLieuThu(), firestoreFromLs, firestoreFromData, pinHash, PIN }) : null;
    const { ctx, page, st } = await newPage(browser, srv.origin, { kho, ls, fb, dsf: 2, gio: a.gio === 'mo-dau' ? GIO_MO_DAU : a.gio || GIO_CHAY });
    if (a.loi) await giaLoi(ctx, a.loi);
    await dungPhong(ctx, srv.origin);
    if (a.toi) await page.emulateMedia({ colorScheme: 'dark' });
    const c = new May(page, st, kho, srv.origin);
    const ten = a.in ? tenFile(a, 'A4') : tenFile(a, kho);
    try {
      await a.buoc(c, { diem, lop: id => lopCode(diem, id), PIN, pinHash, kho });
      const png = a.in ? await chupBanIn(page, st) : await chupMan(page, st, kho, a);
      const tu = a.in ? 0 : await diemCat(page, a);
      const to = await sangWebp(conv, png, 0.76), nho = await sangWebp(conv, png, 0.7, a.in ? 520 : kho === 390 ? 390 : 640, a.in ? 1.2 : kho === 390 ? 1.7 : 0.68, tu);
      writeFileSync(join(ANH_DIR, ten), to.buf); writeFileSync(join(NHO_DIR, ten), nho.buf);
      n++; process.stdout.write(`${ten} ${to.w}×${to.h} ${Math.round(to.buf.length / 1024)}KB\n`);
    } catch (e) { st.errs.push('bị dừng: ' + (e.stack || e.message)); }
    if (st.errs.length) { loi.push(`${ten}: ${st.errs.join(' | ')}`); console.log(`  ! ${ten}: ${st.errs.join(' | ').slice(0, 500)}`); }
    await ctx.close();
  };
  try {
    // Mỗi luồng có trang riêng (conv) để đổi PNG sang WebP.
    await Promise.all(Array.from({ length: Math.max(1, Number(opt('--song')) || 6) }, async () => { const conv = await (await browser.newContext()).newPage(); while (viec.length) await chupMot(viec.shift(), conv); }));
  } finally { await browser.close(); srv.stop(); }
  console.log(`Đã chụp ${n} ảnh trong ${Math.round((Date.now() - t0) / 1000)} giây, ${loi.length} ảnh có lỗi.`);
  if (loi.length) process.exitCode = 1;
}

// ---------- gắn ảnh vào du-lieu.json ----------
// Kích thước ảnh WebP đọc từ đầu file (VP8X, VP8 thường, VP8L).
function coAnh(buf) {
  const t = buf.toString('ascii', 12, 16);
  if (t === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (t === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  return [0, 0];
}
function gan() {
  if (!existsSync(DU_LIEU)) { console.log('Chưa có docs/tong-hop/du-lieu.json, bỏ qua bước gắn ảnh.'); return; }
  const d = JSON.parse(readFileSync(DU_LIEU, 'utf8'));
  const co = new Set(existsSync(ANH_DIR) ? readdirSync(ANH_DIR) : []);
  const theoMa = {}, la = new Set();
  for (const a of ANH) for (const kho of a.in ? ['A4'] : a.kho || [390, 1280]) {
    const f = tenFile(a, kho); if (!co.has(f)) continue;
    const [w, h] = coAnh(readFileSync(join(ANH_DIR, f)));
    for (const ma of a.ma || []) (theoMa[ma] = theoMa[ma] || []).push({ file: 'anh/' + f, kho, vai: a.vai, 'trang-thai-man': a.trangThai || 'có dữ liệu', man: a.man, rong: w, cao: h });
  }
  const maCo = new Set(d.muc.map(m => m.ma));
  for (const ma of Object.keys(theoMa)) if (!maCo.has(ma)) la.add(ma);
  let coAnhN = 0;
  // Ảnh chụp riêng cho mục (tên file là mã của mục) đứng trước ảnh dùng chung với mục khác.
  const rieng = (m, a) => a.file.startsWith(`anh/${m.ma}-`) ? 0 : 1;
  for (const m of d.muc) { m['thiet-ke'] = m['thiet-ke'] || {}; m['thiet-ke'].anh = (theoMa[m.ma] || []).sort((x, y) => rieng(m, x) - rieng(m, y)); if (m['thiet-ke'].anh.length) coAnhN++; }
  writeFileSync(DU_LIEU, JSON.stringify(d, null, 2) + '\n');
  const thieu = d.muc.filter(m => m.loai === 'tinh-nang' && m['thiet-ke']['trang-thai'] !== 'Không cần màn' && !m['thiet-ke'].anh.length && !m['thiet-ke']['chua-chup']);
  console.log(`Đã gắn ảnh cho ${coAnhN} mục.` + (thieu.length ? ` Tính năng có màn mà chưa có ảnh, chưa ghi lý do: ${thieu.map(m => m.ma).join(', ')}.` : '') + (la.size ? ` Mã trong anh.mjs không có trong du-lieu.json: ${[...la].join(', ')}.` : ''));
}

if (!args.includes('--gan')) await chup();
gan();
