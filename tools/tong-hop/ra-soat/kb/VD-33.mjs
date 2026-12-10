// Đóng dấu việc phải làm cuối cùng của hôm nay (việc không có tiền): màn chúc mừng hiện, nhưng thông báo đáy màn ghi "còn 0 việc nữa".
import { mo, act, dong } from '../thu.mjs';
const m = await mo({ kho: 390 }), c = m.c;
const toast = () => m.page.evaluate(() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.innerText.trim() : ''; });
await c.go('/#hom-nay');
for (let i = 0; i < 8; i++) if (!(await c.click('#app [data-act="slot-toggle"][aria-expanded="false"]', { optional: true }))) break;
const must = ['hw-lesson', 'hw-school', 'mau-tu-giac-hoan-thanh-bai-tap', 'mau-hoan-thanh-bai-tap-o-lop', 'mau-tu-chuan-bi-cat-cap', 'mau-don-ban-hoc', 'mau-chuan-bi-sach-vo-cho-buoi-hoc-them-hom-sau', 'mau-khong-ken-an'];
for (const id of must) await c.click(act('tick', { kid: 'k-su', chore: id }));
console.log('Trước việc cuối:', await m.page.evaluate(() => document.querySelector('.kid-sum-t')?.innerText));
await c.click(act('tick', { kid: 'k-su', chore: 'mau-danh-rang-rua-mat' }));
const t1 = await toast();
await c.doi(900);
const cel = await m.page.evaluate(() => document.querySelector('.celebrate')?.innerText.replace(/\n+/g, ' | ') || '(không có màn chúc mừng)');
console.log('Thông báo đáy màn ngay sau khi đóng dấu việc cuối:', JSON.stringify(t1));
console.log('Màn chúc mừng:', cel);
console.log('Dòng tóm tắt:', await m.page.evaluate(() => document.querySelector('.kid-sum-t')?.innerText));
await m.chup('hn-1', { man: true });
console.log(`KET LUAN: ${/còn 0 việc nữa/.test(t1) ? 'CÓ LỖI' : 'không tái hiện'}: xong hết việc phải làm (màn chúc mừng hiện) mà thông báo vẫn ghi "${t1}"`);
await dong();
