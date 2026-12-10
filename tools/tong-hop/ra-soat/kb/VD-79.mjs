// Bản tin của con kẹt sau khi bấm 🔒 Bố mẹ rồi đóng form mã PIN: các nút đóng bản tin không còn tác dụng.
import { mo, mayCuaCon, act, M, dong } from '../thu.mjs';
const m = await mo({ kho: 390, gio: '2026-11-24T07:15:00+07:00', sua: mayCuaCon('k-su') });
const st = () => m.c.eval(() => ({ banTinDangHien: !!document.querySelector('#km .km-tin'), formDangMo: !document.querySelector('#modal').hidden }));
await m.c.go('/');
console.log('1. Máy của Su mở app 07:15, bản tin tự mở:', await st());
await m.c.click('#km ' + act('role-parent'));
console.log('2. Bấm 🔒 Bố mẹ (form mã PIN mở):', await st());
await m.c.click(M + act('close'));
console.log('3. Bấm Huỷ ở form mã PIN:', await st());
await m.c.click('#km ' + act('km-tin-close'));
console.log('4. Bấm ‹ Hôm nay:', await st());
await m.c.click('#km .tin-go');
console.log('5. Bấm Bắt đầu ngày mới:', await st());
const conLai = await st();
await m.c.click('#km ' + act('km-acct'));
console.log('6. Bấm dòng Tiền của con (lối ra duy nhất còn lại, sang tab Tài khoản):', await st());
console.log('KET LUAN: ' + (conLai.banTinDangHien ? 'CÓ LỖI: sau khi mở rồi đóng form mã PIN, bấm ‹ Hôm nay và Bắt đầu ngày mới bản tin vẫn đứng nguyên; chỉ thoát được bằng dòng Hôm qua, Lịch thi, Tiền của con hoặc tải lại app.' : 'không tái hiện được'));
await dong();
