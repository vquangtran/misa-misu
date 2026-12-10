// App để mở qua đêm: màn Hôm nay tự sang ngày mới, nhưng Bản tin sáng (bố mẹ) và bản tin của con không tự mở như khi mở app lần đầu trong ngày.
// Chạy mất khoảng 70 giây (app tự xem lại mỗi phút).
import { mo, mayCuaCon, dong } from '../thu.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const m = await mo({ kho: 390 }), k = await mo({ kho: 390, sua: mayCuaCon('k-su') });
await m.c.go('/#hom-nay'); await k.c.go('/');
const bm = () => m.page.evaluate(() => `${document.querySelector('#app h1')?.innerText} | ${(document.querySelector('#app .day-pick, #app .head p')?.innerText || '').replace(/\s+/g, ' ').slice(0, 45)}`);
const con = () => k.page.evaluate(() => `${document.querySelector('#km .km-tin') ? 'BẢN TIN' : 'tab Hôm nay'} | ${(document.querySelector('#km .km-hero, #km .km-tin')?.innerText || '').replace(/\s+/g, ' ').slice(0, 60)}`);
console.log('Thứ Hai 23/11 18:30  bố mẹ:', await bm(), ' || máy của con:', await con());
for (const x of [m, k]) await x.page.clock.setFixedTime(new Date('2026-11-24T07:00:00+07:00'));
await sleep(63000);
const a1 = await bm(), a2 = await con();
console.log('Thứ Ba 24/11 07:00, app vẫn để mở  bố mẹ:', a1, ' || máy của con:', a2);
await m.c.reload(); await k.c.reload();
const b1 = await bm(), b2 = await con();
console.log('Tải lại trang (mở app lần đầu trong ngày)  bố mẹ:', b1, ' || máy của con:', b2);
console.log(`\nKET LUAN: ${/24 tháng 11/.test(a1) ? 'ngày tự sang 24/11 (đúng). ' : 'ngày KHÔNG tự sang. '}${!/Chào buổi sáng/.test(a1) && /Chào buổi sáng/.test(b1) ? 'Bản tin sáng của bố mẹ không tự mở khi app để mở qua đêm, chỉ mở khi tải lại trang. ' : ''}${!/BẢN TIN/.test(a2) && /BẢN TIN/.test(b2) ? 'Bản tin của con cũng vậy.' : ''}`);
await dong();
