// Bản in kế hoạch tuần: lưới "Việc mỗi ngày" chỉ xét ngày lặp lại của việc, nên việc chuẩn bị cho hôm sau có ô ở cả 7 ngày,
// trong khi app (Xem cả tuần) chỉ tính những ngày hôm sau có buổi học thêm hay đi học.
import { mo, act, M, dong } from '../thu.mjs';
const m = await mo({ kho: 390 }), c = m.c;
await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('sheet-open'));
const giay = await m.page.evaluate(() => Object.fromEntries([...document.querySelector('.wp-preview .wp-grid').querySelectorAll('tbody tr')].map(tr => [tr.cells[0].innerText.trim(), tr.querySelectorAll('.bx').length])));
console.log('Tiêu đề trên tờ in:', await m.page.evaluate(() => [...document.querySelectorAll('.wp-preview .wp')][0] && [...document.querySelectorAll('.wp-preview .wp-h2')].slice(0, 3).map(x => x.innerText.trim()).join(' | ')));
await c.click(M + act('close'));
await c.click(act('today-menu')); await c.click(M + act('today-mode', { v: 'week' }));
const app = await m.page.evaluate(() => Object.fromEntries([...document.querySelector('.wgrid').querySelectorAll('tbody tr')].map(tr => [tr.cells[0].innerText.trim(), tr.cells[tr.cells.length - 1].innerText.trim()])));
const lech = [];
for (const [ten, n] of Object.entries(giay)) { const a = app[ten]; if (a && Number(a.split('/')[1]) !== n) { lech.push(ten); console.log(`  ${ten}: tờ in ${n} ô, app tính ${a.split('/')[1]} ngày trong tuần 23/11 – 29/11`); } }
console.log(`KET LUAN: ${lech.length ? 'CÓ LỖI' : 'không tái hiện'}: ${lech.length} việc của Su có số ô trên tờ in khác số ngày app tính (${lech.join('; ')})`);
await dong();
