// Bỏ file nộp nhầm: bấm × ở file này rồi × ở file khác của cùng bài trong 4 giây thì file thứ hai bị bỏ ngay, không hỏi lại.
import { mo, mayCuaCon, tabCon, act, M, dong, trang, coBai, soCua, gio } from './lib-so-hoc.mjs';
const m = await mo({ kho: 390, gio: gio(1), sua: mayCuaCon('k-su', coBai()) }), c = m.c;
await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' }));
await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]');
await c.files('#sub-file', [trang(1), trang(2), trang(3)]);
const ten = async () => soCua(await m.ls(), await m.du()).tasks['hw-thu'].sub.map(f => f.name).join(', ');
console.log('Đã tải lên:', await ten());
await c.click(M + act('sub-del'), { nth: 0 });
console.log('Bấm × ở trang 1 (một lần):', await ten(), '| thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
await c.click(M + act('sub-del'), { nth: 1 });
console.log('Bấm × ở trang 2 (một lần):', await ten());
await m.dong(); await dong();
console.log('KET LUAN: lần bấm đầu ở trang 2 đã bỏ luôn trang 2, vì khoá bấm hai lần tính theo mã bài, không theo từng file.');
