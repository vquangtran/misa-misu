// Nút xoá bấm hai lần: bấm một lần rồi Huỷ, mở lại trong 4 giây thì một lần bấm là xoá luôn.
import { mo, act, M, dong } from '../thu.mjs';
import { toast } from './lib-quy-dinh.mjs';
const m = await mo({ kho: 390 }), c = m.c, nhan = () => m.page.evaluate(() => document.querySelector('#modal [data-act=chore-del]').textContent);
await c.go('/#quy-dinh');
await c.click(act('chore-form', { id: 'mau-phoi-quan-ao' })); await c.click(M + act('chore-del'));
console.log('Bấm Xoá việc này lần đầu, nút ghi:', await nhan());
await c.click(M + act('close'));
await c.click(act('chore-form', { id: 'mau-phoi-quan-ao' }));
console.log('Bấm Huỷ rồi mở lại ngay, nút ghi:', await nhan());
await c.click(M + act('chore-del'));
console.log('Bấm MỘT lần:', await toast(m), '| việc Phơi quần áo còn trong dữ liệu:', !!(await m.du()).chores['mau-phoi-quan-ao'], '| có nút Hoàn tác:', await m.page.evaluate(() => !!document.querySelector('#toast button')));
console.log('KET LUAN: trong 4 giây sau lần bấm đầu, mở lại form thì nút ghi "Xoá việc này" nhưng một lần bấm là xoá luôn, không hỏi lại, không có Hoàn tác.');
await dong();
