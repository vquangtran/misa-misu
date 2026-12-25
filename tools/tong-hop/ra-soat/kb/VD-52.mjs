// Xoá sổ: file bài con nộp và mục info/off, info/fixes còn nằm lại. Cô xoá một bài: file con nộp của bài đó cũng còn.
import { mo, mayCuaCon, tabCon, act, M, dong, trang, coBai, soCua, gio } from './lib-so-hoc.mjs';
const khoa = ls => Object.keys(ls).filter(k => k.startsWith('misa-misu-tep:') || k.startsWith('misa-misu-so:lop-cmvwy'));
// 1. Con nộp 2 trang cho bài của cô Trang
let m = await mo({ kho: 390, gio: gio(1), sua: mayCuaCon('k-su', coBai()) });
await m.c.go('/'); await tabCon(m.c, 'learn'); await m.c.click('#km ' + act('learn-tab', { v: 'hoc-them' }));
await m.c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]');
await m.c.files('#sub-file', [trang(1), trang(2)]);
await m.c.click(M + act('task-done'));
let ls = await m.ls(); await m.dong();
const boMe = (d, l) => { l['be-cham-ngoan-role'] = JSON.stringify({ local: 'parent' }); };
// 2a. Cô xoá bài đó
m = await mo({ kho: 390, gio: gio(2), ls, sua: boMe });
await m.c.go('/?lop=' + m.lop('lop-k-su-1')); await m.c.click(act('t-tab', { v: 'bai' })); await m.c.click(act('hw-form'), { nth: 0 });
await m.c.click(M + act('hw-del')); await m.c.click(M + act('hw-del')); await m.c.doi(8500);   // hết giờ bấm Hoàn tác thì file mới bị xoá
const lsA = await m.ls();
console.log('Sau khi cô xoá bài: bài còn trong sổ =', !!soCua(lsA, await m.du()).tasks['hw-thu'], '| file còn trong kho:', khoa(lsA).filter(k => k.includes('tep')).length);
await m.dong();
// 2b. (từ dữ liệu sau bước 1) cô bấm Nghỉ một ngày, rồi bố mẹ xoá cả sổ
m = await mo({ kho: 390, gio: gio(3), ls, sua: (d, l) => { boMe(d, l); const k = 'misa-misu-so:lop-' + d.paid['lop-k-su-1'].code, so = JSON.parse(l[k]); so.info.off = { '2026-11-16': 1 }; l[k] = JSON.stringify(so); } });
await m.c.go('/#lich-hoc/so/lop-k-su-1'); await m.c.click(act('so-menu')); await m.c.click(M + act('cls-form'));
await m.c.click(M + act('cls-del')); await m.c.click(M + act('cls-del'));
console.log('Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
await m.c.doi(8500);
const lsB = await m.ls(), d = await m.du();
console.log('Sổ còn trong danh sách của nhà:', !!d.paid['lop-k-su-1']);
for (const k of khoa(lsB)) console.log('  còn lại:', k, k.includes('misa-misu-so') ? lsB[k] : `(${lsB[k].length} ký tự)`);
await m.c.go('/?lop=' + m.lop('lop-k-su-1'));
console.log('Cô mở link cũ thấy:', (await m.chu()).split('\n').slice(-3).join(' | '));
await m.dong(); await dong();
console.log('KET LUAN: xoá sổ xong, 2 file bài con nộp và hai mục info/off, info/fixes vẫn nằm trong nhánh của sổ; cô xoá một bài thì 2 file con nộp của bài đó cũng còn trong kho. Link cũ của cô báo Không tìm thấy sổ học.');
