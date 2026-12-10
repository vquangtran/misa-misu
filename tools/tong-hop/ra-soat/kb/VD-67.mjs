// Mua mục tiêu tiết kiệm: không có Hoàn tác; Huỷ khoản "Mua …" trong lịch sử thì tiền về nhưng mục tiêu vẫn nằm ở Đã đạt, không sửa, không xoá, không đưa lại về đang để dành được.
import { mo, act, M, dong, so, toast, doan } from './lib-tai-khoan.mjs';
const m = await mo({ kho: 390, sua: d => { d.goals.g1.price = 100000; } }), c = m.c;   // Bộ Lego của Su giá 100.000đ, Su đang có 140.000đ
await c.go('/#tai-khoan');
console.log('Trước:', (await so(m)).dangCo, '|', (await doan(m, 'Mục tiêu tiết kiệm', 'Lịch sử')).replace(/\n+/g, ' | '));
await c.click(act('goal-buy', { id: 'g1' })); await c.click(act('goal-buy', { id: 'g1' }));
console.log('Thông báo sau khi Mua:', await toast(m), '| có nút Hoàn tác:', await m.page.evaluate(() => !!document.querySelector('#toast button')));
console.log('Sau Mua:', (await so(m)).dangCo);
// Bấm nhầm: Huỷ khoản Mua trong lịch sử.
const id = await m.page.evaluate(() => [...document.querySelectorAll('#app .hist .item')].find(x => x.innerText.includes('Mua Bộ Lego')).querySelector('[data-act="ledger-undo"]').dataset.id);
await c.click(act('ledger-undo', { id })); await c.click(act('ledger-undo', { id }));
console.log('Huỷ khoản Mua:', await toast(m), '| Đang có:', (await so(m)).dangCo);
await c.click(act('sec-toggle', { key: 'goal-done' }));
console.log('Phần mục tiêu sau khi Huỷ:', (await doan(m, 'Mục tiêu tiết kiệm', 'Lịch sử')).replace(/\n+/g, ' | '));
console.log('Nút trong nhóm Đã đạt (ngoài nút gập):', await m.page.evaluate(() => [...document.querySelectorAll('#app section.slot')].find(s => s.querySelector('.badge.ok')).querySelectorAll('[data-act]:not([data-act="sec-toggle"])').length));
console.log('Dữ liệu mục tiêu:', JSON.stringify((await m.du()).goals.g1));
console.log('KET LUAN: Mua xong thông báo không có Hoàn tác. Huỷ khoản Mua thì Su lại có 140.000đ nhưng Bộ Lego vẫn ghi "Đã đạt 🎉 · mua ngày 23/11"; nhóm Đã đạt không có nút nào để sửa, xoá hay đưa về đang để dành. Su không còn mục tiêu nào, muốn để dành tiếp phải thêm mục tiêu mới trùng tên.');
await dong();
