// Gợi ý Chuyển sang việc phải làm: thưởng đủ tuần bố đã đặt 50.000đ bị đặt lại 35.000đ, không có Hoàn tác.
import { mo, act, dong } from '../thu.mjs';
import { toast } from './lib-quy-dinh.mjs';
const m = await mo({ kho: 390, sua: d => { for (const c of Object.values(d.chores)) if ((c.kind || 'must') === 'must' && !c.money) c.money = 2000; delete d.kids['k-sa'].dayFrom; d.kids['k-sa'].weekBonus = 50000; } }), c = m.c;
const dongSa = async () => { const L = (await m.chu()).split('\n'), i = L.findIndex(x => x.startsWith('Làm đủ tất cả các ngày trong tuần')); return L[i] + ' ' + L[i + 1]; };
await c.go('/#quy-dinh');
console.log('Gợi ý:', (await m.chu()).split('Việc phải làm\n')[0].replace(/\n+/g, ' | '));
console.log('Trước khi chuyển:', await dongSa());
await c.click(act('weekly-convert'));
console.log('Thông báo:', await toast(m), '| có nút Hoàn tác:', await m.page.evaluate(() => !!document.querySelector('#toast button')));
console.log('Sau khi chuyển:', await dongSa());
const k = (await m.du()).kids['k-sa']; console.log('Dữ liệu của Sa: weekBonus =', k.weekBonus, ', wbLog =', JSON.stringify(k.wbLog));
console.log('KET LUAN: bấm Chuyển 8 việc thì thưởng đủ tuần của Sa từ 50.000đ (bố đặt) thành 35.000đ, thông báo không có Hoàn tác.');
await dong();
