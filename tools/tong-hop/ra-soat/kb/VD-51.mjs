// Con nộp hơn 10 file: thông báo đếm đủ, nhưng con và cô chỉ thấy 10 file; nộp thêm lần nữa thì các file từ thứ 11 rơi khỏi danh sách.
import { mo, mayCuaCon, tabCon, act, M, dong, trang, coBai, soCua, gio } from './lib-so-hoc.mjs';
let m = await mo({ kho: 390, gio: gio(1), sua: mayCuaCon('k-su', coBai()) });
const c = m.c;
await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' }));
await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]');
await c.files('#sub-file', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(trang));
console.log('Lần 1, tải 10 trang. Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
await c.files('#sub-file', [11, 12, 13].map(trang));
console.log('Lần 2, tải thêm 3 trang. Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
const dem = () => c.eval(() => document.querySelectorAll('#modal .sub-thumb').length);
let d = await m.du(), so = soCua(await m.ls(), d);
console.log('Số file trong dữ liệu của bài:', so.tasks['hw-thu'].sub.length, '| số ảnh hiện trong form của con:', await dem());
console.log('Nút nộp:', await c.eval(() => document.querySelector('#modal [data-act="task-done"]')?.textContent.trim()));
await c.click(M + act('task-done'));
console.log('Sau khi bấm Nộp bài. Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
// Con mở lại bài, nộp thêm trang 14
await c.click('#km ' + act('sec-toggle', { key: 'so-done-lop-k-su-1' }));
await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]');
await c.files('#sub-file', [trang(14)]);
so = soCua(await m.ls(), d);
console.log('Nộp thêm trang 14. Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
console.log('Dữ liệu sau lần 3:', so.tasks['hw-thu'].sub.map(f => f.name).join(', '), '| số ảnh hiện:', await dem());
const tep = Object.keys(await m.ls()).filter(k => k.startsWith('misa-misu-tep:')).length;
console.log('Số file còn nằm trong kho:', tep);
const ls = await m.ls(); await m.dong();
// Cô mở sổ
m = await mo({ kho: 390, gio: gio(2), ls, sua: (dd, l) => { l['be-cham-ngoan-role'] = JSON.stringify({ local: 'parent' }); } });
await m.c.go('/?lop=' + m.lop('lop-k-su-1'));
console.log('Màn của cô, thẻ đầu trang:', await m.c.eval(() => document.querySelector('.so-new')?.innerText.replace(/\n/g, ' | ')));
await m.dong(); await dong();
console.log('KET LUAN: con tải 13 trang, app báo "tất cả 13 file" nhưng form của con và màn của cô chỉ hiện 10; nộp thêm trang 14 thì danh sách còn 11 mục (10 trang đầu và trang 14), trang 11 tới 13 biến khỏi bài nhưng vẫn nằm trong kho; trang 14 cũng không hiện.');
