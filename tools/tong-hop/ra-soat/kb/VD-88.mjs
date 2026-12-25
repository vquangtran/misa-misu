// Mạng chậm quá 10 giây (máy chưa có bản lưu tạm): máy bố mẹ thấy nhà như chưa có gì, có nút Thêm con; bấm thì thêm con vào gia đình thật.
// Firestore giả bản "chậm": không bao giờ trả dữ liệu về cho máy (ghi vẫn được), chạy trong trang.
import { mo, act, M, dong } from '../thu.mjs';
import { giaLoi } from './lib-gia-loi.mjs';
const FAM = 'gia01-gia01-gia01-gia01';
const m = await mo({ kho: 390, fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM) }); await giaLoi(m.ctx, 'cham'); const c = m.c;
await c.go(`/?gd=${FAM}#hom-nay`);
const man = async () => (await m.chu()).replace(/\n+/g, ' | ').slice(0, 230);
console.log('Lúc mới mở:', await man());
await c.doi(10500);
console.log('Sau 10 giây:', await man());
// Từ khi sửa xong thì vẫn là màn chờ, có nút Thử lại, không có nút Thêm con.
if (await c.eval(() => !!document.querySelector('[data-setup="retry"]'))) {
  await c.hash('#gia-dinh'); console.log('Màn Gia đình:', await man());
  console.log('Có nút Thêm con:', await c.eval(() => !!document.querySelector('[data-act="kid-form"]')));
  await c.click('[data-setup="retry"]'); await c.doi(500); console.log('Bấm Thử lại:', await man());
  console.log('ĐÃ SỬA: chưa có dữ liệu thì giữ màn chờ và nói rõ vì sao.'); await dong(); process.exit();
}
await c.hash('#gia-dinh');
console.log('Màn Gia đình:', await man());
await c.click(act('kid-form'), { nth: 0 }); await c.fill({ '#kname': 'Su' }); await c.click(M + act('kid-save')); await c.doi(300);
console.log('Bấm Thêm con, gõ Su, Lưu:', ((await m.chu()).split('--- #toast ---')[1] || '').trim());
const fs = JSON.parse(await c.eval(() => window.__fsGiaDump()));
console.log('Các con trên Firestore (giả) sau đó:', Object.entries(fs).filter(([k]) => k.startsWith(`families/${FAM}/kids/`)).map(([k, v]) => k.split('/').pop() + ':' + v.name));
console.log('KET LUAN: nhà đã có Su, Sa nhưng sau 10 giây chờ, máy bố mẹ hiện "Bắt đầu với các con" và mục Các con trống, chỉ có dòng nhỏ "Đang offline, sẽ đồng bộ sau"; bấm Thêm con thì gia đình thật có thêm một con Su nữa.');
await dong();
