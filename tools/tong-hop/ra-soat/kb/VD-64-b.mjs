// Thưởng ngày đủ việc và chuỗi ngày của các ngày đã qua không được lưu: sửa ngày lặp lại của một Việc phải làm thì tiền thưởng cũ tự mất, số dư tụt.
import { mo, act, M, dong, so, toast, lichSu, doan } from './lib-tai-khoan.mjs';
// Dữ liệu thử đóng dấu sẵn cả việc "Tự chuẩn bị, cất cặp" cho Thứ 7, Chủ nhật dù việc này chỉ có Thứ 2 tới Thứ 6 (trong app không đóng dấu được như vậy): bỏ hai dấu thừa đó.
// Sa: Chủ nhật 22/11 chỉ còn thiếu đúng một việc phải làm là "Đánh răng, rửa mặt".
const sua = d => { for (const dk of ['2026-11-21', '2026-11-22']) delete d.done[dk]['k-su']['mau-tu-chuan-bi-cat-cap'];
  Object.assign(d.done['2026-11-22']['k-sa'], { 'mau-don-ban-hoc': 0.5, 'hw-school': 0.5 }); delete d.done['2026-11-22']['k-sa']['mau-danh-rang-rua-mat']; };
const m = await mo({ kho: 390, sua }), c = m.c;
// Chiều thứ nhất: bố xoá việc phải làm "Đánh răng, rửa mặt" thì Sa tự được thưởng cho ngày cũ.
await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-sa' }));
console.log('Sa TRƯỚC khi xoá việc:', await so(m));
await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-danh-rang-rua-mat' })); await c.click(M + act('chore-del')); await c.click(M + act('chore-del')); console.log('Xoá việc:', await toast(m));
await c.go('/#tai-khoan'); console.log('Sa SAU khi xoá việc:', await so(m)); console.log(await lichSu(m, 2));
// Chiều thứ hai: sửa ngày lặp lại của một việc phải làm thì Su mất thưởng của ngày cũ.
await c.click(act('acct-kid', { kid: 'k-su' }));
console.log('TRƯỚC, Tài khoản của Su:', await so(m));
console.log(await lichSu(m, 6));
// Bố sửa việc phải làm "Tự chuẩn bị, cất cặp" (đang Thứ 2 tới Thứ 6): thêm Thứ 7, Chủ nhật.
await c.go('/#quy-dinh');
await c.click(act('chore-form', { id: 'mau-tu-chuan-bi-cat-cap' }));
console.log('Form:', await m.page.evaluate(() => [document.querySelector('#modal h2').innerText, document.querySelector('#cname').value, 'ngày đang chọn: ' + [...document.querySelectorAll('#modal input[name=cday]:checked')].map(x => x.value).join(',')]));
await c.check('#modal input[name=cday][value="6"]'); await c.check('#modal input[name=cday][value="0"]');
await c.click(M + act('chore-save')); console.log('Lưu:', await toast(m));
await c.go('/#tai-khoan');
console.log('SAU, Tài khoản của Su:', await so(m));
console.log(await lichSu(m, 6));
console.log('KET LUAN: chỉ sửa ngày lặp lại của một việc phải làm, Su mất 30.000đ (140.000đ còn 110.000đ): hai dòng "Thưởng ngày đủ việc" Thứ 7 21/11 và Chủ nhật 22/11 biến khỏi lịch sử, không có dòng nào ghi lại vì sao. Trước đó, xoá việc "Đánh răng, rửa mặt" thì Sa tự được cộng 15.000đ thưởng cho Chủ nhật 22/11 (−40.000đ thành −25.000đ). README ghi "tiền các ngày đã qua giữ nguyên".');
await dong();
