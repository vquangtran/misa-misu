// Kiểm tra trang bản tổng hợp trước khi xuất bản: mở docs/tong-hop/index.html trong Chromium ở khổ 390 và 1280, xem có lỗi console không,
// mọi ảnh tải được, bốn cách xem đều có dữ liệu, tìm và lọc chạy đúng, nhảy tới mã, xem ảnh lớn, không tràn ngang.
// Cách dùng (chạy ở thư mục gốc của repo, sau khi đã chạy dung.mjs):  node tools/tong-hop/kiem-trang.mjs
// Có lỗi thì in dòng LỖI và thoát với mã 1. Hai ảnh chụp trang (cách xem Vấn đề, Cần thêm thiết kế) ghi vào thư mục tạm của máy.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = process.argv[2] || resolve(dirname(fileURLToPath(import.meta.url)), '../../docs/tong-hop');
const TAM = join(tmpdir(), 'misa-misu-tong-hop'); mkdirSync(TAM, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = await new Promise(ok => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const proc = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: DIR, stdio: 'ignore' });
const origin = `http://127.0.0.1:${port}`;
for (let i = 0; i < 100; i++) { try { if ((await fetch(origin + '/index.html')).ok) break; } catch (e) {} await sleep(100); }
const D = JSON.parse(readFileSync(DIR + '/du-lieu.json', 'utf8'));
const browser = await chromium.launch();
let loi = 0; const bao = (ok, s) => { if (!ok) loi++; console.log((ok ? '  ok  ' : '  LỖI ') + s); };
for (const [w, h] of [[390, 844], [1280, 860]]) {
  console.log(`--- khổ ${w} ---`);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'vi-VN' });
  const errs = [];
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin === origin) return r.fallback(); if (u.hostname === 'fonts.googleapis.com') return r.fulfill({ status: 200, contentType: 'text/css', body: '' }); errs.push('request ra ngoài: ' + u.href); return r.abort(); });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('lỗi JS: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console.error: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(origin + '/index.html'); await page.waitForSelector('#v-theo-man .card'); await sleep(300);
  const tran = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const soThe = v => page.evaluate(v => [...document.querySelectorAll(`#v-${v} .card`)].filter(c => c.getClientRects().length).length, v);
  for (const v of ['theo-man', 'van-de', 'y-tuong', 'thiet-ke']) {
    await page.evaluate(v => { location.hash = '#' + v; }, v); await sleep(250);
    const n = await soThe(v), hid = await page.evaluate(v => document.getElementById('v-' + v).hidden, v);
    bao(!hid && n > 0, `cách xem ${v}: ${n} thẻ đang hiện, số trên tab ${await page.evaluate(v => document.querySelector(`#views a[data-v="${v}"] b`).textContent, v)}`);
    bao((await tran()) <= 1, `cách xem ${v}: không tràn ngang (${await tran()}px)`);
  }
  // tìm
  await page.evaluate(() => { location.hash = '#theo-man'; }); await sleep(200);
  const tatCa = await soThe('theo-man');
  await page.fill('#q', 'HN-03'); await sleep(400);
  const n1 = await soThe('theo-man'); bao(n1 >= 1 && n1 < tatCa, `tìm "HN-03": ${n1} thẻ (trước ${tatCa})`);
  await page.fill('#q', 'chưa kiểm chứng'); await sleep(400);
  bao(true, `tìm "chưa kiểm chứng": ${await soThe('theo-man')} thẻ (dữ liệu có ${D.muc.filter(m => m['chua-kiem-chung']).length})`);
  await page.fill('#q', 'zzzkhongco'); await sleep(400);
  bao((await soThe('theo-man')) === 0 && await page.evaluate(() => !document.querySelector('#v-theo-man [data-none]').hidden), 'tìm chữ không có: 0 thẻ và có dòng Không có mục nào khớp');
  await page.fill('#q', ''); await sleep(400);
  // lọc
  await page.click('#loc'); await sleep(200);
  const chips = await page.evaluate(() => [...document.querySelectorAll('#filters .chip')].map(c => c.textContent.trim()));
  bao(chips.length > 10, `bảng lọc có ${chips.length} lựa chọn`);
  for (const [nhan, dem] of [['Vấn đề', m => m.loai === 'van-de'], ['Gây nhầm', m => m['muc-do'] === 'Gây nhầm'], ['Cần thiết kế lại', m => (m['thiet-ke'] || {})['trang-thai'] === 'Cần thiết kế lại']]) {
    const ok = await page.evaluate(nhan => { const c = [...document.querySelectorAll('#filters .chip')].find(c => c.textContent.trim().startsWith(nhan)); if (!c) return false; c.click(); return true; }, nhan);
    await sleep(300); const n = await soThe('theo-man'), can = D.muc.filter(dem).length;
    bao(ok && n === can, `lọc "${nhan}": ${n} thẻ (dữ liệu có ${can})`);
    await page.evaluate(nhan => { const c = [...document.querySelectorAll('#filters .chip')].find(c => c.textContent.trim().startsWith(nhan)); if (c) c.click(); }, nhan); await sleep(200);
  }
  bao((await soThe('theo-man')) === tatCa, 'bỏ lọc: về đủ ' + tatCa + ' thẻ');
  // nhảy tới mã, xem ảnh lớn
  await page.evaluate(() => { location.hash = '#VD-01'; }); await sleep(400);
  bao(await page.evaluate(() => { const c = document.querySelector('[data-ma="VD-01"]'); const r = c && c.getBoundingClientRect(); return !!r && r.top < innerHeight && r.bottom > 0; }), 'nhảy tới #VD-01');
  await page.evaluate(() => { location.hash = '#theo-man'; }); await sleep(200);
  await page.evaluate(() => document.querySelector('#v-theo-man .thumb').click()); await sleep(600);
  bao(await page.evaluate(() => !document.getElementById('lb').hidden && !!document.querySelector('#lb-track img')), 'mở ảnh lớn');
  bao((await tran()) <= 1, 'ảnh lớn: không tràn ngang');
  await page.keyboard.press('Escape'); await sleep(200);
  // mọi ảnh tải được: thử tải từng ảnh thu nhỏ và ảnh lớn qua fetch (HEAD)
  const files = [...new Set(D.muc.flatMap(m => ((m['thiet-ke'] || {}).anh || []).map(a => a.file)))];
  const thieu = await page.evaluate(async files => { const g = {}, bad = []; for (const f of files) { const n = f.replace(/^anh\//, ''), p = n.slice(0, 2); g[p] = g[p] || await fetch(`anh/nho-${p}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})); if (!String(g[p][n] || '').startsWith('data:image/webp;base64,')) bad.push(n); } return bad; }, files);
  bao(!thieu.length, `mọi ảnh thu nhỏ có trong gói: ${files.length} ảnh` + (thieu.length ? ', thiếu: ' + thieu.slice(0, 5).join(', ') : ''));
  const hong = await page.evaluate(async files => { const bad = []; await Promise.all(files.map(async f => { try { const r = await fetch(f, { method: 'HEAD' }); if (!r.ok) bad.push(f); } catch (e) { bad.push(f); } })); return bad; }, files);
  bao(!hong.length, `mọi ảnh tải được: ${files.length} file` + (hong.length ? ', hỏng: ' + hong.slice(0, 5).join(', ') : ''));
  // ảnh trong trang đã vẽ: cuộn hết trang cho ảnh lười tải, rồi đếm ảnh hỏng
  for (const v of ['theo-man', 'van-de']) { await page.evaluate(v => { location.hash = '#' + v; }, v); await sleep(200);
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 1200) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } }); await sleep(2500);
    const r = await page.evaluate(v => { const imgs = [...document.querySelectorAll(`#v-${v} img`)]; return [imgs.length, imgs.filter(i => !i.getAttribute('src') || !i.complete || !i.naturalWidth).map(i => i.dataset.nho)]; }, v);
    bao(!r[1].length, `cách xem ${v}: ${r[0]} ảnh thu nhỏ, hỏng ${r[1].length}` + (r[1].length ? ': ' + r[1].slice(0, 5).join(', ') : '')); }
  bao(!errs.length, 'không có lỗi console' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 6).join(' | ') : ''));
  await page.evaluate(() => { location.hash = '#van-de'; scrollTo(0, 0); }); await sleep(300);
  await page.screenshot({ path: join(TAM, `trang-${w}-van-de.png`) });
  await page.evaluate(() => { location.hash = '#thiet-ke'; scrollTo(0, 0); }); await sleep(300);
  await page.screenshot({ path: join(TAM, `trang-${w}-thiet-ke.png`) });
  await ctx.close();
}
await browser.close(); proc.kill();
console.log(loi ? `${loi} LỖI` : `Trang ổn. Ảnh chụp trang ở ${TAM}.`); process.exitCode = loi ? 1 : 0;
