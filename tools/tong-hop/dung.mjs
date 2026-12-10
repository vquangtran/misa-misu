// Dựng trang bản tổng hợp từ docs/tong-hop/du-lieu.json: kiểm tra dữ liệu, rồi ghi docs/tong-hop/index.html từ mẫu trang.html.
// Trang đọc du-lieu.json và ảnh bằng đường dẫn tương đối, nên index.html, du-lieu.json và thư mục anh/ phải nằm cùng một chỗ
// (trong repo: docs/tong-hop/; trên claude.ai: cùng một artifact).
//
// Cách dùng (chạy ở thư mục gốc của repo):
//   node tools/tong-hop/dung.mjs                          kiểm tra du-lieu.json và ghi lại docs/tong-hop/index.html
//   node tools/tong-hop/dung.mjs --danh-sach /tmp/xb.json   thêm: ghi danh sách file để xuất bản artifact (chia sẵn từng đợt)
//   node tools/tong-hop/dung.mjs --xem 8000               thêm: mở máy chủ tĩnh ở cổng 8000 để xem thử trang (Ctrl+C để dừng)
// Có lỗi dữ liệu (mã trùng, thiếu trường, mục liên quan hay ảnh không tồn tại) thì báo từng lỗi và không ghi trang.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const RA = resolve(HERE, '../../docs/tong-hop');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };

// ---------- giá trị được phép ----------
const LOAI = ['tinh-nang', 'y-tuong', 'van-de'];
const NHOM = ['Hôm nay', 'Học tập', 'Tài khoản', 'Quy định', 'Gia đình', 'Màn của con', 'Màn của cô', 'Giao diện chung', 'Dữ liệu và đồng bộ', 'Bản in'];
const AI = ['bố mẹ', 'con', 'cô'];
const HUONG = ['Giữ nguyên', 'Sửa ở app này', 'Để dành cho app mới', 'Chưa quyết', 'Bỏ'];
const TK = ['Đã có màn', 'Thiếu trạng thái', 'Cần thiết kế lại', 'Chưa có màn', 'Chưa xét', 'Không cần màn'];
const MUC_DO = ['Chặn dùng', 'Gây nhầm', 'Nhỏ'];
const CAN = { chung: ['ma', 'loai', 'nhom', 'ten', 'mo-ta', 'ai-dung', 'huong', 'lien-quan', 'thiet-ke'],
  'tinh-nang': ['cho-trong-app', 'ma-nguon', 'thao-tac'], 'y-tuong': ['nguon', 'da-co-gi', 'con-thieu', 'ly-do-huong'], 'van-de': ['muc-do', 'bang-chung', 'de-xuat', 'nguon'] };

// ---------- kiểm tra ----------
const d = JSON.parse(readFileSync(join(RA, 'du-lieu.json'), 'utf8'));
const loi = [], canhBao = [];
const ma = new Set();
for (const m of d.muc) {
  const t = m.ma || '(không mã)';
  if (ma.has(m.ma)) loi.push(`${t}: mã trùng`); ma.add(m.ma);
  if (!/^[A-Z]{2}-\d{2,3}$/.test(m.ma || '')) loi.push(`${t}: mã phải có dạng XX-00`);
  for (const k of [...CAN.chung, ...(CAN[m.loai] || [])]) if (m[k] == null || m[k] === '' && k !== 'cho-trong-app') loi.push(`${t}: thiếu "${k}"`);
  if (!LOAI.includes(m.loai)) loi.push(`${t}: loai "${m.loai}" lạ`);
  if (!NHOM.includes(m.nhom)) loi.push(`${t}: nhom "${m.nhom}" lạ`);
  for (const a of m['ai-dung'] || []) if (!AI.includes(a)) loi.push(`${t}: ai-dung "${a}" lạ`);
  if (!HUONG.includes(m.huong)) loi.push(`${t}: huong "${m.huong}" lạ`);
  if (m.loai === 'van-de' && !MUC_DO.includes(m['muc-do'])) loi.push(`${t}: muc-do "${m['muc-do']}" lạ`);
  const tk = m['thiet-ke'] || {};
  if (!TK.includes(tk['trang-thai'])) canhBao.push(`${t}: trạng thái thiết kế "${tk['trang-thai']}" chưa có trong danh sách (trang vẫn hiện được)`);
  if (!Array.isArray(tk.anh) || !Array.isArray(tk['can-them'])) loi.push(`${t}: thiet-ke phải có anh và can-them là mảng`);
  for (const a of tk.anh || []) {
    if (!existsSync(join(RA, a.file))) loi.push(`${t}: không có ảnh ${a.file}`);
    if (!existsSync(join(RA, a.file.replace(/^anh\//, 'anh/nho/')))) loi.push(`${t}: không có ảnh thu nhỏ của ${a.file}`);
  }
  if (m.loai === 'tinh-nang' && tk['trang-thai'] !== 'Không cần màn' && !(tk.anh || []).length && !tk['chua-chup']) canhBao.push(`${t}: tính năng có màn mà chưa có ảnh, chưa ghi lý do (thiet-ke.chua-chup)`);
}
for (const m of d.muc) for (const c of m['lien-quan'] || []) if (!ma.has(c)) loi.push(`${m.ma}: mục liên quan ${c} không tồn tại`);
const dem = l => d.muc.filter(m => m.loai === l).length;
const theoTk = {}; for (const m of d.muc) { const s = (m['thiet-ke'] || {})['trang-thai']; theoTk[s] = (theoTk[s] || 0) + 1; }
console.log(`du-lieu.json (cập nhật ${d['cap-nhat']}): ${dem('tinh-nang')} tính năng, ${dem('y-tuong')} ý tưởng, ${dem('van-de')} vấn đề.`);
console.log('Trạng thái thiết kế: ' + Object.entries(theoTk).map(([k, v]) => `${k} ${v}`).join(', ') + '.');
console.log(`Dòng cần thêm thiết kế: ${d.muc.reduce((n, m) => n + ((m['thiet-ke'] || {})['can-them'] || []).length, 0)}. Mục có ghi chú: ${d.muc.filter(m => m['ghi-chu']).length}.`);
for (const c of canhBao) console.log('Cảnh báo: ' + c);
if (loi.length) { console.log(`${loi.length} lỗi, chưa ghi trang:\n  ` + loi.join('\n  ')); process.exit(1); }

// ---------- gói ảnh thu nhỏ ----------
// Một artifact chỉ chứa được 512 file, nên ảnh thu nhỏ (anh/nho/*.webp) được gom thành vài file anh/nho-<tiền tố mã>.json
// (tên file → ảnh dạng data:). Trang nạp từng gói khi thẻ sắp cuộn tới. Ảnh lớn vẫn là file riêng trong anh/.
const NHO = join(RA, 'anh/nho'), goi = {};
for (const f of readdirSync(NHO).filter(f => f.endsWith('.webp')).sort()) (goi[f.slice(0, 2)] = goi[f.slice(0, 2)] || {})[f] = 'data:image/webp;base64,' + readFileSync(join(NHO, f)).toString('base64');
for (const [p, o] of Object.entries(goi)) { const t = JSON.stringify(o), f = join(RA, 'anh', `nho-${p}.json`); if (!existsSync(f) || readFileSync(f, 'utf8') !== t) writeFileSync(f, t); }
console.log(`Đã gói ảnh thu nhỏ: ${Object.keys(goi).length} file (${Object.entries(goi).map(([p, o]) => p + ' ' + Object.keys(o).length).join(', ')}).`);

// ---------- ghi trang ----------
writeFileSync(join(RA, 'index.html'), readFileSync(join(HERE, 'trang.html'), 'utf8'));
console.log('Đã ghi docs/tong-hop/index.html.');

// ---------- danh sách file để xuất bản ----------
// Mỗi đợt tối đa 200 file và 40 MB (giới hạn của một lần xuất bản là 256 file, 64 MB; cả artifact tối đa 512 file). Ảnh đi trước,
// index.html và du-lieu.json nằm ở đợt cuối, để trang đang mở không thiếu ảnh giữa chừng. Ảnh thu nhỏ đi theo gói anh/nho-*.json.
if (opt('--danh-sach')) {
  const files = [];
  for (const f of readdirSync(join(RA, 'anh')).sort()) if (f.endsWith('.webp') || /^nho-[A-Z]{2}\.json$/.test(f)) files.push(['anh/' + f, join(RA, 'anh', f)]);
  files.push(['index.html', join(RA, 'index.html')], ['du-lieu.json', join(RA, 'du-lieu.json')]);
  if (files.length > 512) console.log(`Cảnh báo: ${files.length} file, quá 512 file mà một artifact chứa được.`);
  const dot = [[]]; let size = 0;
  for (const [as, path] of files) { const s = statSync(path).size; if (dot.at(-1).length >= 200 || size + s > 40e6) { dot.push([]); size = 0; } dot.at(-1).push({ as, path }); size += s; }
  writeFileSync(resolve(opt('--danh-sach')), JSON.stringify(dot, null, 1));
  console.log(`Đã ghi danh sách xuất bản: ${files.length} file, ${dot.length} đợt (${dot.map(x => x.length).join(' + ')}) vào ${opt('--danh-sach')}.`);
}

// ---------- xem thử ----------
if (opt('--xem')) {
  console.log(`Xem thử ở http://127.0.0.1:${opt('--xem')}/ (Ctrl+C để dừng).`);
  spawn('python3', ['-m', 'http.server', opt('--xem'), '--bind', '127.0.0.1'], { cwd: RA, stdio: 'inherit' });
}
