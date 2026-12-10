// Dùng chung cho các script tái hiện của nhóm Sổ học của cô.
export { mo, mayCuaCon, moCheDoBe, tabCon, act, M, dong, MAIN } from '../thu.mjs';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
export const trang = n => ({ name: `trang${n}.png`, mimeType: 'image/png', buffer: png });
export const soKey = d => 'misa-misu-so:lop-' + d.paid['lop-k-su-1'].code;
// Cô Trang vừa giao một bài trong sổ Toán của Su (hạn 26/11, hoặc ngày khác).
export const coBai = (due = '2026-11-26', them = {}) => (d, ls) => { const k = soKey(d), so = JSON.parse(ls[k]);
  so.tasks = { ...(so.tasks || {}), 'hw-thu': { title: 'Bài tập trang 12, 13', notes: 'Làm hết bài 1 đến bài 4', due, steps: [], links: [], files: [], at: '2026-11-23T03:00:00.000Z', ...them } };
  ls[k] = JSON.stringify(so); };
export const soCua = (ls, d, id = 'lop-k-su-1') => JSON.parse(ls['misa-misu-so:lop-' + d.paid[id].code]);
// Mỗi lần mở app dùng một giờ khác nhau: bộ dùng thử cố định giờ và số ngẫu nhiên nên hai lần mở cùng giờ sẽ sinh trùng mã.
export const gio = n => `2026-11-23T18:${30 + n}:00+07:00`;
