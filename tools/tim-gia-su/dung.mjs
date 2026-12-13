// Dựng 13 màn của bản vẽ Tìm gia sư (docs/y-tuong/tim-gia-su/): đo chiều cao từng màn bằng Chromium, ghi các file .dc.html và
// canvas.json cho canvas trên claude.ai, chụp ảnh PNG từng màn. App không dùng gì ở thư mục này.
//   lib.mjs  mảnh giao diện (màu, phông, bo góc lấy từ styles.css)      man.mjs  nội dung từng màn
// Cách dùng (chạy ở thư mục gốc của repo):
//   node tools/tim-gia-su/dung.mjs <thư mục canvas> <thư mục ảnh>
// <thư mục canvas>/project/ là thứ xuất bản lên canvas; ảnh PNG đổi sang webp rồi chép vào docs/y-tuong/tim-gia-su/man/.
// Bố có thể đã sửa tay trên canvas: đọc lại file trên canvas trước khi ghi đè (xem docs/y-tuong/tim-gia-su/README.md).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
import path from 'node:path';
import { page as trang } from './lib.mjs';
import { MAN, NHOM } from './man.mjs';

const [, , ROOT, ANH, PHONG = path.join(path.dirname(new URL(import.meta.url).pathname), '../tong-hop/phong-chu')] = process.argv;
if (!ROOT || !ANH) { console.log('Cách dùng: node tools/tim-gia-su/dung.mjs <thư mục canvas> <thư mục ảnh>'); process.exit(1); }
const P = path.join(ROOT, 'project');
fs.mkdirSync(P, { recursive: true });
fs.mkdirSync(ANH, { recursive: true });

const font = ['400', '500', '600', '700'].flatMap((w) => ['latin', 'vietnamese'].map((s) => {
  const b64 = fs.readFileSync(path.join(PHONG, `be-vietnam-pro-${s}-${w}-normal.woff2`)).toString('base64');
  const range = s === 'latin' ? 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' : 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
  return `@font-face{font-family:'Be Vietnam Pro';font-weight:${w};src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${range}}`;
})).join('\n');

// bản xem thử: cùng nội dung trong <x-dc>, bỏ khung của canvas
const xemThu = (html) => {
  const m = html.match(/<\/helmet>\n([\s\S]*)\n<\/x-dc>/);
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>${font}\nbody{margin:0}a{color:#2558E0}</style></head><body>${m[1]}</body></html>`;
};

const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const boards = {}, order = [], loi = [];
const cao = [];
for (const m of MAN) {
  await pg.setContent(xemThu(trang({ file: m.file, title: m.title, body: m.body() })));
  await pg.evaluate(() => document.fonts.ready);
  const r = await pg.evaluate(() => {
    const root = document.body.firstElementChild;
    const tran = [];
    for (const el of root.querySelectorAll('*')) {
      const b = el.getBoundingClientRect();
      if (b.right > 390.5 || b.left < -0.5) tran.push(`${el.tagName} ${Math.round(b.left)}..${Math.round(b.right)} "${(el.textContent || '').trim().slice(0, 40)}"`);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') tran.push(`trong ${el.tagName} ${el.scrollWidth}>${el.clientWidth} "${(el.textContent || '').trim().slice(0, 40)}"`);
    }
    return { h: Math.ceil(root.getBoundingClientRect().height), tran: tran.slice(0, 6) };
  });
  if (r.tran.length) loi.push(`${m.file}: ${r.tran.join(' | ')}`);
  const h = Math.max(844, r.h);
  cao.push(h);
  const html = trang({ file: m.file, title: m.title, body: m.body(), h });
  fs.writeFileSync(path.join(P, m.file), html);
  await pg.setViewportSize({ width: 390, height: h });
  await pg.setContent(xemThu(html));
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(ANH, m.file.replace('.dc.html', '').replace(/^Main$/, 'PH1-TimGiaSu') + '.png') });
  await pg.setViewportSize({ width: 390, height: 844 });
  console.log(m.file, h, html.length);
}
await br.close();

// xếp khung: mỗi nhóm một hàng, cách nhau 80; tên nhóm phía trên 240
let y = 0;
const notes = {};
for (let g = 0; g < NHOM.length; g++) {
  const ds = MAN.map((m, i) => ({ m, h: cao[i] })).filter((x) => x.m.nhom === g);
  let x = 0;
  for (const { m, h } of ds) {
    boards[m.file] = { x, y, w: 390, h, title: m.title, radius: 28, ...(m.link ? { is_interactive: true } : {}) };
    order.push(m.file);
    x += 390 + 80;
  }
  notes[`nhom${g}`] = { x: 0, y: y - 240, text: NHOM[g], kind: 'title1', maxW: Math.max(x - 80, 1800) };
  y += Math.max(...ds.map((d) => d.h)) + 120 + 300;
}
const truoc = fs.existsSync(path.join(P, 'canvas.json')) ? JSON.parse(fs.readFileSync(path.join(P, 'canvas.json'), 'utf8')) : null;
const canvas = {
  v: 3, createdOnFiles: truoc?.createdOnFiles || { v: 1, at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') },
  title: 'Misa Misu: Tìm gia sư', launch: { view: 'canvas' }, pages: [], boards, order, notes, designSystems: [],
};
fs.writeFileSync(path.join(P, 'canvas.json'), JSON.stringify(canvas, null, 1));
if (loi.length) { console.log('TRÀN:\n' + loi.join('\n')); process.exitCode = 1; }
