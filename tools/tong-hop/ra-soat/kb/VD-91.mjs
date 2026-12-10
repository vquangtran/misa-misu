// Lưu trên trình duyệt (chưa bật Firebase): hai tab cùng mở không thấy thay đổi của nhau, tab ghi sau đè mất thay đổi của tab ghi trước.
import { mo, act, dong, GIO_CHAY } from '../thu.mjs';
const m = await mo({ kho: 390 }); const c = m.c;
await c.go('/#hom-nay');
const p2 = await m.ctx.newPage(); await p2.clock.setFixedTime(new Date(GIO_CHAY));
await p2.goto(c.origin + '/#tai-khoan'); await p2.waitForTimeout(1500);
await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' }));
console.log('Tab 1: Su đóng dấu Dọn bàn học. Dấu của Su hôm nay trong máy:', JSON.stringify((await m.du()).done['2026-11-23']?.['k-su'] || null));
await p2.evaluate(() => document.querySelector('[data-act="acct-kid"][data-kid="k-sa"]').click()); await p2.waitForTimeout(300);
await p2.evaluate(() => document.querySelector('[data-act="acct-preset"][data-id="gia-noi-nong"]').click()); await p2.waitForTimeout(600);
console.log('Tab 2 (mở từ trước, không tải lại): ghi phạt Nổi nóng cho Sa. Dấu của Su hôm nay trong máy:', JSON.stringify((await m.du()).done['2026-11-23']?.['k-su'] || null));
await c.reload();
console.log('Tab 1 tải lại, hàng chọn con:', (await m.chu()).split('\n').slice(1, 3).join(' '));
console.log('KET LUAN: tab 2 không nhận thay đổi của tab 1; khi tab 2 ghi, nó ghi đè cả kho dữ liệu bằng bản cũ của mình nên dấu Su vừa đóng ở tab 1 mất (Su về 0/9).');
await p2.close(); await dong();
