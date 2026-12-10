// README bảo quên mã PIN mà không còn máy bố mẹ thì xoá tài liệu paid/caidat. Xoá xong, các bước sửa một lần chạy lại:
// mục phí sử dụng bố mẹ tự thêm bị chia đôi giá lần nữa.
import { mo, dong } from '../thu.mjs';
const m = await mo({ kho: 390, sua: d => { d.rewards['gia-rieng'] = { name: 'Máy tính bảng', icon: '📱', kind: 'fee', price: 20000 }; delete d.paid.caidat; } });
await m.c.go('/#quy-dinh'); await m.c.doi(2500);
const d = await m.du();
console.log('Trước: mục phí bố mẹ tự thêm "Máy tính bảng" 20.000đ/30 phút; tài liệu paid/caidat đã bị xoá (như README chỉ).');
console.log('Sau khi máy bố mẹ mở app: giá =', d.rewards['gia-rieng'].price, '| trên màn:', (await m.chu()).split('\n').filter((l, i, a) => l.includes('Máy tính bảng') || a[i - 1]?.includes('Máy tính bảng')).join(' '));
console.log('Các cờ được ghi lại:', Object.keys(d.paid.caidat || {}).length);
console.log('KET LUAN: xoá paid/caidat để bỏ mã PIN làm bước phi30 chạy lại, mục phí tự thêm từ 20.000đ còn 10.000đ mỗi 30 phút.');
await dong();
