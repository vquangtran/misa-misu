// Máy đã có gia đình, mở app lúc không tải được Firebase (mất mạng lúc tải SDK): app về màn mở đầu, không có nút Thử lại.
// Bấm Tạo gia đình mới ở đó thì máy quên mã gia đình cũ. Giả lập: chặn file firebase-app.js giả (không gửi gì ra ngoài).
import { mo, dong } from '../thu.mjs';
const FAM = 'gia01-gia01-gia01-gia01';
const m = await mo({ kho: 390, fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM), ls: { 'be-cham-ngoan-family': FAM } }); const c = m.c;
let chan = true;
await m.ctx.route('https://www.gstatic.com/firebasejs/**/firebase-app.js', r => chan ? r.abort() : r.fallback());
await c.go('/#hom-nay'); await c.doi(500);
console.log('1. Máy đang nhớ mã', FAM, ', mở app lúc không tải được Firebase:');
console.log('  ', (await c.eval(() => document.querySelector('#setup').innerText)).replace(/\n+/g, ' | '));
console.log('   Có nút Thử lại không:', await c.eval(() => /thử lại/i.test(document.querySelector('#setup').innerText)));
chan = false;
// Từ khi sửa xong thì có màn riêng với nút Thử lại, không về màn mở đầu.
if (await c.eval(() => !!document.querySelector('[data-setup="retry"]'))) {
  console.log('   Màn đang hiện:', (await m.chu()).replace(/\n+/g, ' | ').slice(0, 200));
  await c.click('[data-setup="retry"]'); await c.doi(800);
  console.log('2. Có mạng lại, bấm Thử lại:', (await m.chu()).replace(/\n+/g, ' | ').slice(0, 120), '| mã máy nhớ:', (await m.ls())['be-cham-ngoan-family']);
  console.log('ĐÃ SỬA: máy vẫn ở nhà mình.'); await dong(); process.exit();
}
await c.click('[data-setup="new"]'); await c.doi(500);
const sau = (await m.ls())['be-cham-ngoan-family'];
console.log('2. Có mạng lại, bấm Tạo gia đình mới. Mã máy nhớ bây giờ:', sau, '| màn:', (await m.chu()).replace(/\n+/g, ' | ').slice(0, 120));
console.log('KET LUAN: khi không kết nối được, app hiện màn mở đầu như máy chưa có gia đình (Dán link mời, Vào gia đình, Tạo gia đình mới), không có Thử lại; bấm Tạo gia đình mới thì mã cũ ' + FAM + ' bị thay bằng ' + sau + ', máy vào một gia đình trống.');
await dong();
