// Lịch sử chỉ hiện tối đa 300 dòng: con có hơn 300 dòng thì nút "Xem thêm N dòng" vẫn còn, bấm nữa không hiện thêm gì.
import { mo, act, dong, so } from './lib-tai-khoan.mjs';
const them = d => { for (let i = 0; i < 400; i++) d.ledger['x' + i] = { kid: 'k-su', amount: 1000, kind: 'bonus', note: 'Thưởng thử ' + (i + 1), at: new Date(Date.UTC(2026, 6, 1) + i * 3600e3 * 6).toISOString() }; };
const m = await mo({ kho: 390, sua: them });
await m.c.go('/#tai-khoan');
console.log('Mới mở:', await so(m));
await m.c.click(act('hist-all'));
console.log('Bấm Xem thêm lần 1:', await so(m));
await m.c.click(act('hist-all'));
console.log('Bấm Xem thêm lần 2:', await so(m));
console.log('Dòng cuối đang hiện:', await m.page.evaluate(() => [...document.querySelectorAll('#app .hist .item')].pop().innerText.replace(/\n/g, ' | ')));
console.log('KET LUAN: Su có 411 dòng, Đang có 540.000đ; bấm Xem thêm chỉ hiện 300 dòng (tổng các dòng đang hiện nhỏ hơn số dư), nút "Xem thêm 111 dòng" vẫn còn và bấm nữa không đổi gì: 111 dòng cũ nhất không xem được, không Huỷ được.');
await dong();
