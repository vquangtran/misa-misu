// Phiếu thưởng giá 0đ (Miễn phí) không đổi được khi số dư của con đang âm.
import { mo, act, dong, so, toast } from './lib-tai-khoan.mjs';
const m = await mo({ kho: 390 });
await m.c.go('/#tai-khoan');
await m.c.click(act('acct-kid', { kid: 'k-sa' }));
await m.c.check('input[name="akind"][value="spend"]');
console.log('Sa trước:', await so(m));
console.log('Nút phiếu:', await m.page.evaluate(() => document.querySelector('[data-act="acct-preset"][data-id="gia-moi-ban-den-choi"]').innerText.replace(/\n/g, ' | ')));
await m.c.click(act('acct-preset', { id: 'gia-moi-ban-den-choi' }));
console.log('Thông báo sau khi bấm phiếu Miễn phí:', await toast(m));
console.log('Sa sau:', await so(m));
console.log('KET LUAN: phiếu ghi "Miễn phí" nhưng con đang âm tiền thì app báo "còn thiếu …" và không đổi (số dòng lịch sử không tăng).');
await dong();
