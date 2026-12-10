// Cô tự nhập file Excel ở màn của cô: không đặt ngày hwFrom, bài cũ "Đã giao" trong file hiện quá hạn ở phần của con và màn Hôm nay.
// Bố mẹ nhập cùng file từ trang sổ thì bài cũ được ẩn.
import { mo, mayCuaCon, tabCon, act, M, dong, gio } from './lib-so-hoc.mjs';
import { fileURLToPath } from 'node:url';
const FILE = fileURLToPath(new URL('./so-thu.xlsx', import.meta.url));   // 3 buổi đã học (6/10, 13/10, 10/11), 1 buổi kế hoạch; BTVN buổi 2 và 3 "Đã giao"
const nhap = async (m, bam) => { const [fc] = await Promise.all([m.page.waitForEvent('filechooser'), bam()]); await fc.setFiles(FILE); await m.c.doi(600);
  console.log('  Form nhập:', (await m.chu()).split('--- #modal ---')[1]?.replace(/\n+/g, ' | ')); await m.c.click(M + act('so-import-go'));
  console.log('  Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim()); };
const conThay = async (ls, nhan) => { const k = await mo({ kho: 390, gio: gio(5), ls, sua: mayCuaCon('k-sa') }); await k.c.go('/');
  console.log(`  ${nhan}, máy của Sa, Bài cần nộp:`, await k.c.eval(() => [...document.querySelectorAll('#km .s-task .task .txt')].map(el => el.innerText.replace(/\n/g, ' | ')).filter(t => t.includes('Phiếu'))));
  await k.dong(); };
// 1. Cô nhập ở màn của cô (sổ Toán của Sa, đang trống)
console.log('1. Cô Hải nhập file ở màn của cô');
let m = await mo({ kho: 390, gio: gio(1) });
await m.c.go('/?lop=' + m.lop('lop-k-sa-3')); await m.c.click(act('t-tab', { v: 'bao-cao' })); await m.c.click(act('t-menu'));
await nhap(m, () => m.c.click(M + act('so-import')));
let ls = await m.ls(); console.log('  hwFrom của sổ:', (await m.du()).paid['lop-k-sa-3'].hwFrom || '(không có)'); await m.dong();
// máy bố mẹ mở app một lần (không đổi gì), rồi máy của con
m = await mo({ kho: 390, gio: gio(2), ls }); await m.c.go('/#hom-nay'); await m.c.click(act('today-kid', { kid: 'k-sa' }), { optional: true });
console.log('  Máy bố mẹ, Hôm nay của Sa, Bài cần nộp:', await m.c.eval(() => [...document.querySelectorAll('.s-task .task .txt')].map(el => el.innerText.replace(/\n/g, ' | ')).filter(t => t.includes('Phiếu'))));
console.log('  hwFrom sau khi máy bố mẹ mở:', (await m.du()).paid['lop-k-sa-3'].hwFrom || '(không có)');
ls = await m.ls(); await m.dong();
await conThay(ls, 'Cô nhập');
// 2. Bố mẹ nhập cùng file ở trang sổ
console.log('2. Bố mẹ nhập cùng file ở trang sổ');
m = await mo({ kho: 390, gio: gio(3) });
await m.c.go('/#lich-hoc/so/lop-k-sa-3'); await m.c.click(act('so-menu'));
await nhap(m, () => m.c.click(M + act('so-import')));
console.log('  hwFrom của sổ:', (await m.du()).paid['lop-k-sa-3'].hwFrom || '(không có)');
ls = await m.ls(); await m.dong();
await conThay(ls, 'Bố mẹ nhập');
await dong();
console.log('KET LUAN: cô tự nhập thì sổ không có hwFrom, bài "Phiếu phân số 2" (hạn 10/11) hiện quá hạn 13 ngày ở Bài cần nộp của Sa và của bố mẹ; bố mẹ nhập cùng file thì hwFrom = 2026-11-23 và bài đó không hiện.');
