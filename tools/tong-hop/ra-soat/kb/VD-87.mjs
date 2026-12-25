// Xoá một con: lịch thi của con đó thành của cả nhà (hiện cho con còn lại), sổ tài khoản và việc đã đóng dấu nằm lại, nội dung sổ học còn nguyên.
import { mo, act, M, dong } from '../thu.mjs';
const m = await mo({ kho: 390 }); const c = m.c;
await c.go('/#gia-dinh');
const dem = d => ({ 'lịch thi': Object.values(d.events).filter(e => e.kind === 'exam').map(e => `${e.name} kids=${JSON.stringify(e.kids)}`), 'khoản sổ tài khoản của Su': Object.values(d.ledger).filter(l => l.kid === 'k-su').length,
  'ngày có dấu của Su': Object.values(d.done).filter(x => x['k-su']).length, 'sổ học trong paid': Object.keys(d.paid).filter(k => k.startsWith('lop-')) });
const so = async () => Object.keys(await m.ls()).filter(k => k.startsWith('misa-misu-so:')).length;
console.log('TRƯỚC khi xoá Su:', JSON.stringify(dem(await m.du())), '| nội dung sổ đang lưu:', await so());
await c.click(act('kid-form', { id: 'k-su' }));
await c.click(M + act('kid-del'));
// Từ khi sửa xong, bấm Xoá thì mở bảng nói rõ sẽ mất gì, bấm Xoá Su (kid-del-ok) mới xoá. Bản cũ thì chính nút đó đổi thành Bấm lần nữa để xoá.
const moi = await c.eval(() => !!document.querySelector('#modal [data-act="kid-del-ok"]'));
console.log('Bấm Xoá lần đầu:', moi ? (await m.chu()).split('--- #modal ---')[1].trim().replace(/\n+/g, ' | ') : await c.eval(() => document.querySelector('#modal [data-act=kid-del]').textContent));
const truoc = JSON.stringify(await m.du());
await c.click(M + act(moi ? 'kid-del-ok' : 'kid-del'));
console.log('Thông báo:', ((await m.chu()).split('--- #toast ---')[1] || '').trim().replace(/\n+/g, ' | '));
if (moi) {
  await c.eval(() => document.querySelector('#toast button').click()); await c.doi(200);
  const xep = v => Array.isArray(v) ? v.map(xep) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, xep(v[k])])) : v;
  console.log('Hoàn tác xong dữ liệu y như trước:', JSON.stringify(xep(await m.du())) === JSON.stringify(xep(JSON.parse(truoc))), '| nội dung sổ đang lưu:', await so());
  await c.click(act('kid-form', { id: 'k-su' })); await c.click(M + act('kid-del')); await c.click(M + act('kid-del-ok'));
}
const rong = async () => Object.entries(await m.ls()).filter(([k, v]) => k.startsWith('misa-misu-so:') && v === '{"info":{},"sessions":{},"tasks":{}}').length;
console.log('SAU khi xoá Su:', JSON.stringify(dem(await m.du())), '| nội dung sổ đang lưu:', await so(), '| sổ đã rỗng:', await rong());
await c.go('/#hom-nay');
console.log('Màn Hôm nay của Sa có dòng:', (await m.chu()).split('\n').filter(l => l.includes('Kiểm tra giữa kì Toán')));
await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'thi' }));
console.log('Học tập › Thi của Sa:', (await m.chu()).split('\n').slice(5, 9).join(' | '));
console.log('KET LUAN: xoá Su xong, lịch thi "Kiểm tra giữa kì Toán" của Su có kids=[] nên hiện ở Hôm nay và tab Thi của Sa; 5 khoản sổ tài khoản và 4 ngày đóng dấu của Su nằm lại không ai thấy; 2 mục sổ học bị gỡ khỏi nhà nhưng nội dung 4 sổ vẫn còn nguyên; nút xoá không nói sẽ xoá gì và không hoàn tác được.');
await dong();
