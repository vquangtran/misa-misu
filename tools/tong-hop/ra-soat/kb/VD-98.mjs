// Bản in ra mấy trang giấy A4: in thật ra PDF bằng Chromium (cùng máy in của trình duyệt) rồi đếm trang.
// Kế hoạch tuần: menu ghi "Mỗi con một trang A4", nút ghi "In 2 trang". Thời khoá biểu: README ghi "một tờ khổ ngang".
import { mo, act, M, dong, ROOT } from '../thu.mjs';
import { readFileSync, existsSync, mkdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const RA = join(tmpdir(), 'misa-misu-ra-soat'); mkdirSync(RA, { recursive: true });
// Phông Be Vietnam Pro lưu sẵn trong repo (như tools/tong-hop/chup.mjs), để chữ rộng đúng như app thật.
const RANGE = { vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB', latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' };
const phong = async m => { const o = m.c.origin; const css = [400, 500, 600, 700].flatMap(w => Object.entries(RANGE).map(([bo, r]) => `@font-face{font-family:"Be Vietnam Pro";font-weight:${w};font-display:block;src:url(${o}/__pc/be-vietnam-pro-${bo}-${w}-normal.woff2) format("woff2");unicode-range:${r}}`)).join('\n');
  await m.ctx.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: css }));
  await m.ctx.route('**/__pc/*', r => { const f = join(ROOT, 'tools/tong-hop/phong-chu', r.request().url().split('/').pop()); return existsSync(f) ? r.fulfill({ status: 200, contentType: 'font/woff2', body: readFileSync(f) }) : r.abort(); }); return m; };
const soTrang = async (m, ten, le) => { await m.page.evaluate(() => { document.body.classList.add('printing'); return document.fonts.ready; });
  const f = join(RA, ten + '.pdf'); await m.page.pdf({ path: f, preferCSSPageSize: true, format: 'A4', ...(le ? { margin: { top: le, bottom: le, left: le, right: le } } : {}) });
  return Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [f]).toString())[1]); };

const m = await phong(await mo({ kho: 1280 })); const c = m.c;
await c.go('/#hom-nay'); await c.click(act('today-menu'));
console.log('Menu ⋯ của Hôm nay ghi:', await m.page.evaluate(() => document.querySelector('#modal [data-act="sheet-open"]').innerText.replace(/\s+/g, ' ')));
await c.click(M + act('sheet-open'));
console.log('Nút in ghi:', await m.page.evaluate(() => document.querySelector('#modal [data-act="print"]').innerText), '| nhà có', Object.keys((await m.du()).kids).length, 'con,', Object.keys((await m.du()).chores).length, 'việc (bảng mẫu của app)');
await c.click(M + act('print'));
const k0 = await soTrang(m, 'ke-hoach-le-0'), k1 = await soTrang(m, 'ke-hoach-le-10mm', '10mm');
console.log(`Kế hoạch tuần in ra: ${k0} trang A4 khi lề bằng 0, ${k1} trang khi lề 10mm (lề thường dùng của trình duyệt)`);
await c.click(M + act('close'));
await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.check('input[name="truong"][value="tkb"]'); await c.click(act('tkb-print'));
const t0 = await soTrang(m, 'tkb-su');
console.log(`Thời khoá biểu của Su (7 tiết, học thêm 5 ngày trong tuần) in ra: ${t0} trang A4 ngang (lề 12mm do app đặt). Chữ cuối tờ in: "${(await m.page.evaluate(() => document.getElementById('print-area').innerText)).trim().split('\n').slice(-2).join(' / ')}"`);
console.log(`\nKET LUAN: ${k0 > 2 ? `kế hoạch tuần của 2 con in ra ${k0} trang (lề 10mm: ${k1} trang), không phải "mỗi con một trang A4" như menu và nút "In 2 trang" ghi; lưới Việc mỗi ngày bị ngắt giữa hai trang. ` : 'kế hoạch tuần: không tái hiện. '}${t0 > 1 ? `Thời khoá biểu in ra ${t0} trang: phần Học thêm tràn sang trang hai.` : 'thời khoá biểu: không tái hiện.'} File PDF ở thư mục tạm của máy.`);
await dong();
