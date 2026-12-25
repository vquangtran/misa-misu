// Bộ dùng thử app cho việc rà soát bản tổng hợp (docs/tong-hop/). Dùng lại cách của tools/kiem-tra/: js/config.js bị chặn (null),
// mọi request ra ngoài bị chặn, giờ cố định (thứ Hai 23/11/2026, 18:30), dữ liệu thử Su, Sa. KHÔNG BAO GIỜ mở Firebase thật.
// Các script trong kb/ dùng file này để tái hiện từng vấn đề: node tools/tong-hop/ra-soat/kb/VD-64.mjs
//
//   import { mo, mayCuaCon, moCheDoBe, act, M, dong } from '../thu.mjs';
//   const m = await mo({ kho: 390 });                        // máy bố mẹ
//   const m = await mo({ kho: 390, sua: mayCuaCon('k-su') }); // máy của con (nhà có mã PIN 1234)
//   await m.c.go('/#hom-nay'); await m.c.click(act('today-menu')); ...
//   await m.chup('ten-anh');           // ghi ảnh PNG vào thư mục tạm của máy (in ra đường dẫn); { man: true } chỉ một màn hình
//   console.log(await m.chu());        // chữ đang hiện trên màn (innerText của #app, #km, #modal, #toast)
//   console.log(m.st.errs);            // lỗi JS, console.error, request bị chặn, nút không thấy
//   const ls = await m.ls();           // localStorage hiện tại: truyền cho mo({ ls }) để mở "máy khác" cùng dữ liệu
//   await m.dong();  ...  await dong(); // đóng trang; cuối script đóng trình duyệt và máy chủ
// Màn của cô: await m.c.go('/?lop=' + m.lop('lop-k-su-1'))  (mã sổ: các khoá bắt đầu bằng lop- trong d.paid)
// Chế độ cho bé: await moCheDoBe(m.c, 'k-su')
// Firebase giả (link mời, màn mở đầu, máy của con qua Firestore): mo({ kho, fb: x => x.firestoreFromLs(...) }) như các cảnh firebase-… trong canh.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../../..');
const { newPage, settle, PIN, pinHash, GIO_CHAY, GIO_MO_DAU } = await import(join(ROOT, 'tools/kiem-tra/chay.mjs'));
const { firestoreFromLs, firestoreFromData } = await import(join(ROOT, 'tools/kiem-tra/firebase-gia.mjs'));
const { duLieuThu } = await import(join(ROOT, 'tools/kiem-tra/du-lieu-thu.mjs'));
const { chromium } = createRequire(import.meta.url)('playwright');
export { PIN, pinHash, GIO_CHAY, GIO_MO_DAU, firestoreFromLs, firestoreFromData, duLieuThu, settle };

export const MAIN = 'be-cham-ngoan-v1';
export const act = (a, attrs = {}) => `[data-act="${a}"]` + Object.entries(attrs).map(([k, v]) => `[data-${k}="${v}"]`).join('');
export const M = '#modal ';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const KHO = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 860 } };
export const diem = () => JSON.parse(readFileSync(join(ROOT, 'tools/kiem-tra/diem-xuat-phat.json'), 'utf8'));
// sua: (d, ls) => {}  sửa dữ liệu thử trước khi mở app. d là dữ liệu chính (kids, chores, prices, ledger, done, events, paid…)
export const mayCuaCon = (kid = 'k-su', them) => (d, ls) => { d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls['be-cham-ngoan-role'] = JSON.stringify({ local: kid }); if (them) them(d, ls); };
export const coPin = (d) => { d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; };
export const moCheDoBe = async (c, kid = 'k-su') => { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('km-open')); if (kid) await c.click(act('km-kid', { kid }), { optional: true }); };
// Dải 7 ngày ở màn Hôm nay (của bố mẹ và của con) gập sẵn: mở ra trước khi bấm một ngày. km: dải trên màn của con.
export const moDai = (c, km) => c.click((km ? '#km ' : '#app ') + act('wk-toggle') + '[aria-expanded="false"]', { optional: true });
export const tabCon = (c, v) => c.check(`#km input[name="kmtab"][value="${v}"]`); // v: today | learn | acct (xem trong #km)

let srv = null, browser = null, san = null;   // san: lần mở máy chủ và trình duyệt (dùng chung, kể cả khi gọi mo() nhiều lần cùng lúc)
const freePort = () => new Promise((ok, no) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', no); });
async function startServer() {
  const port = await freePort();
  const proc = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  const origin = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) { try { const r = await fetch(origin + '/index.html'); if (r.ok) return { origin, stop: () => proc.kill() }; } catch (e) {} await sleep(100); }
  proc.kill(); throw new Error('Không mở được máy chủ');
}
class May {
  constructor(page, st, kho, origin) { Object.assign(this, { page, st, kho, origin }); }
  async go(path) { await this.page.goto(this.origin + path); await settle(this.page, this.st); }
  async reload() { await this.page.reload(); await settle(this.page, this.st); }
  async doi(ms) { await sleep(ms); await settle(this.page, this.st); }
  async hash(h) { await this.page.evaluate(x => { location.hash = x; }, h); await settle(this.page, this.st); }
  async click(sel, { text, nth = 0, optional = false } = {}) {
    const ok = await this.page.evaluate(([sel, text, nth]) => { const list = [...document.querySelectorAll(sel)].filter(el => !text || el.textContent.includes(text)); const el = list[nth]; if (!el) return false; el.click(); return true; }, [sel, text || '', nth]);
    if (!ok && !optional) this.st.errs.push(`không thấy ${sel}${text ? ` có chữ "${text}"` : ''}${nth ? ` thứ ${nth + 1}` : ''}`);
    await settle(this.page, this.st); return ok;
  }
  async check(sel, on = true) {
    const ok = await this.page.evaluate(([sel, on]) => { const el = document.querySelector(sel); if (!el) return false; el.checked = on; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; }, [sel, on]);
    if (!ok) this.st.errs.push('không thấy ' + sel); await settle(this.page, this.st); return ok;
  }
  async fill(map) {
    const miss = await this.page.evaluate(map => Object.entries(map).filter(([sel, v]) => { const el = document.querySelector(sel); if (!el) return true; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return false; }).map(([s]) => s), map);
    for (const s of miss) this.st.errs.push('không thấy ô ' + s); await settle(this.page, this.st);
  }
  async files(sel, list) { const el = await this.page.$(sel); if (!el) this.st.errs.push('không thấy ô ' + sel); else await el.setInputFiles(list); await settle(this.page, this.st); }
  async hold(sel, ms = 1400) {
    const ok = await this.page.evaluate(sel => { const el = document.querySelector(sel); if (!el) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; }, sel);
    if (!ok) this.st.errs.push('không thấy ' + sel); await sleep(ms); await settle(this.page, this.st);
  }
  async key(sel, k) { await this.page.evaluate(([sel, k]) => { const el = document.querySelector(sel) || document.body; el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }, [sel, k]); await settle(this.page, this.st); }
  eval(f, a) { return this.page.evaluate(f, a); }
}
export async function mo({ kho = 390, ls, sua, gio, fb, toi = false, dsf = 1 } = {}) {
  await (san ||= (async () => { srv = await startServer(); browser = await chromium.launch(); })());
  const dx = diem();
  let l = ls ? { ...ls } : JSON.parse(JSON.stringify(dx.ls));
  if (sua) { const d = JSON.parse(l[MAIN]); sua(d, l); l[MAIN] = JSON.stringify(d); }
  const fbData = fb ? fb({ diem: dx, seed: duLieuThu(), firestoreFromLs, firestoreFromData, pinHash, PIN, ls: l }) : null;
  const { ctx, page, st } = await newPage(browser, srv.origin, { kho, ls: fb && !ls && !sua ? {} : l, fb: fbData, dsf, gio: gio === 'mo-dau' ? GIO_MO_DAU : gio || GIO_CHAY });
  if (toi) await page.emulateMedia({ colorScheme: 'dark' });
  const c = new May(page, st, kho, srv.origin);
  return { c, page, st, ctx, kho, diem: dx,
    lop: id => JSON.parse(dx.ls[MAIN]).paid[id].code,
    async chup(ten, { man = false } = {}) { const dir = join(tmpdir(), 'misa-misu-ra-soat'); mkdirSync(dir, { recursive: true }); const f = join(dir, `${ten}-${kho}.png`); await page.screenshot({ path: f, fullPage: !man, animations: 'disabled', caret: 'hide' }); return f; },
    chu: () => page.evaluate(() => ['app', 'km', 'modal', 'toast', 'setup'].map(id => { const el = document.getElementById(id); return el && !el.hidden && el.innerText.trim() ? `--- #${id} ---\n${el.innerText.trim()}` : ''; }).filter(Boolean).join('\n')),
    ls: () => page.evaluate(() => { const o = {}; for (const k of Object.keys(localStorage)) o[k] = localStorage.getItem(k); return o; }),
    du: () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), MAIN),
    // Phần tử tràn ngang khỏi khung nhìn, hoặc chữ bị cắt (scrollWidth > clientWidth) trong #app, #km, #modal
    tran: () => page.evaluate(() => { const W = document.documentElement.clientWidth, out = []; if (document.documentElement.scrollWidth > W + 1) out.push('trang tràn ngang: ' + document.documentElement.scrollWidth + ' > ' + W);
      for (const el of document.querySelectorAll('#app *, #km *, #modal *, #tabs *, #rail *')) { if (!el.getClientRects().length || el.closest('[hidden]')) continue; const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 2 || r.left < -2)) { const sc = el.closest('.scroll-x, .week-scroll, [style*="overflow"]'); let p = el.parentElement, ok = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { ok = true; break; } p = p.parentElement; } if (!ok) out.push(`ra ngoài khung: <${el.tagName.toLowerCase()} class="${el.className}"> "${(el.textContent || '').trim().slice(0, 40)}" left=${Math.round(r.left)} right=${Math.round(r.right)}`); } }
      return [...new Set(out)].slice(0, 30); }),
    dong: () => ctx.close() };
}
export async function dong() { if (browser) await browser.close(); if (srv) srv.stop(); browser = srv = san = null; }
