// Xem một ngày đã qua (17/11) ở màn Hôm nay: nút + góc trên không được còn, vì việc thêm mới chỉ tính từ hôm nay nên thêm xong không thấy ở ngày đó.
import { mo, act, M, dong, moDai } from '../thu.mjs';
const m = await mo({ kho: 390 }), c = m.c;
const coNut = () => m.page.evaluate(() => !!document.querySelector('#app .tbar [data-act="quick-add"]'));
await c.go('/#hom-nay');
console.log('Hôm nay 23/11, nút + góc trên:', await coNut() ? 'có' : 'không có');
await moDai(c); await c.click(act('day-set', { d: '2026-11-24' }));
console.log('Xem thứ Ba 24/11 (chưa tới), nút + góc trên:', await coNut() ? 'có' : 'không có');
await c.click(act('day', { n: '0' })); await c.click(act('day', { n: '-7' })); await c.click(act('day-set', { d: '2026-11-17' }));
const cu = await coNut();
console.log('Xem thứ Ba 17/11 (đã qua), nút + góc trên:', cu ? 'có' : 'không có');
let thay = null, bao = '';
if (cu) {
  await c.click('#app .tbar ' + act('quick-add')); await c.fill({ '#qname': 'Việc thử ngày cũ' }); await c.click(M + act('qa-save'));
  bao = await m.page.evaluate(() => document.querySelector('#toast')?.innerText.replace(/\s+/g, ' ').trim() || '');
  thay = await m.page.evaluate(() => document.querySelector('#app').innerText.includes('Việc thử ngày cũ'));
  console.log('Thêm "Việc thử ngày cũ": thông báo:', bao, '| ngày 17/11 có việc này:', thay ? 'có' : 'không');
}
await m.chup('vd-40', { man: true });
console.log(`KET LUAN: ${cu ? 'CÓ LỖI' : 'không tái hiện'}: xem ngày đã qua ${cu ? `vẫn có nút + góc trên; thêm xong báo "${bao}" mà ngày đang xem ${thay ? 'có' : 'không có'} việc đó` : 'không còn nút + góc trên (hôm nay và ngày chưa tới vẫn có)'}`);
if (m.st.errs.length) console.log('Lỗi:', m.st.errs);
await dong();
