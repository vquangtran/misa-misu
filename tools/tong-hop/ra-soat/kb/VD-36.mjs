// Sổ chưa ghi mức học phí (0đ, vẫn bật hiện học phí), có buổi tháng trước: thẻ Sổ học của cô ở Hôm nay và trong Bản tin ghi
// "Chưa đóng HP tháng 10", còn Cần bố làm của Bản tin và Học tập › Học phí thì nói không có tháng nào chưa đóng.
import { mo, act, dong } from '../thu.mjs';
const K = 'misa-misu-so:lop-x46rx-ayttw-q3wby-cbuj9'; // sổ Tiếng Việt của Su (cô Thảo)
const m = await mo({ kho: 390, gio: '2026-11-24T07:15:00+07:00', sua: (d, ls) => { const so = JSON.parse(ls[K]); delete so.info.paid; ls[K] = JSON.stringify(so); d.paid['lop-k-su-0'].fee = 0; } }), c = m.c;
await c.go('/');
const need = await m.page.evaluate(() => document.querySelector('.tin-need')?.innerText.replace(/\n+/g, ' | '));
console.log('Bản tin › Cần bố làm:', need);
console.log('  có dòng học phí không:', /Học phí/.test(need));
console.log('Bản tin › Sổ học của cô, dòng cô Thảo:', await m.page.evaluate(() => [...document.querySelectorAll('.tin-so .so-today')].find(x => x.innerText.includes('Cô Thảo'))?.innerText.replace(/\n+/g, ' | ')));
await c.click('.tin-go');
const hn = await m.page.evaluate(() => [...document.querySelectorAll('#app .so-today')].find(x => x.innerText.includes('Cô Thảo'))?.innerText.replace(/\n+/g, ' | '));
console.log('Hôm nay › Sổ học của cô, dòng cô Thảo:', hn);
await m.chup('hn-4');
await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('learn-tab', { v: 'hoc-them' }));
const hp = await m.page.evaluate(() => { const t = document.querySelector('#app').innerText; const i = t.indexOf('Học phí'); return t.slice(i, i + 330).replace(/\n+/g, ' | '); });
console.log('Học tập › Học thêm › Học phí:', hp);
await c.go('/#lich-hoc/so/lop-k-su-0');
const so = await m.page.evaluate(() => { const t = document.querySelector('#app').innerText; const i = t.search(/học phí/i); return i < 0 ? '(trang sổ không có chữ học phí)' : t.slice(i, i + 400).replace(/\n+/g, ' | '); });
console.log('Trang sổ, phần học phí:', so);
console.log(`KET LUAN: ${/Chưa đóng HP/.test(hn) && !/Học phí/.test(need) && /Không có tháng nào chưa đóng/.test(hp) ? 'CÓ LỖI' : 'không tái hiện'}: thẻ Sổ học của cô báo "Chưa đóng HP tháng 10" cho sổ chưa ghi mức học phí, trong khi Cần bố làm và Học phí nói không còn tháng nào chưa đóng`);
await dong();
