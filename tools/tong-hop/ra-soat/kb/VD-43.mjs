// Nút "… nghỉ học" ở menu ⋯ của Hôm nay không theo con đang xem.
import { mo, act, M, dong, moDai } from '../thu.mjs';
const m = await mo({ kho: 390, sua: d => { d.events['ev-sa'] = { name: 'Sa nghỉ ốm', icon: '🏖️', kind: 'holiday', from: '2026-11-26', kids: ['k-sa'] }; } });
await m.c.go('/#hom-nay');
await m.c.click(act('today-kid', { kid: 'k-su' }));
await moDai(m.c); await m.c.click(act('day-set', { d: '2026-11-26' }));
console.log('Đang xem Hôm nay của:', await m.page.evaluate(() => document.querySelector('[data-act="today-kid"][aria-current], [data-act="today-kid"].on')?.innerText.split('\n')[0]));
await m.c.click(act('today-menu'));
console.log('Dòng trong menu:', await m.page.evaluate(() => document.querySelector('#modal [data-act="dayoff-form"] .t')?.innerText));
await m.c.click(M + act('dayoff-form'));
console.log('Tiêu đề form:', await m.page.evaluate(() => document.querySelector('#modal h2').innerText));
console.log('Tên mốc trong form:', await m.page.evaluate(() => document.getElementById('ename').value));
const chon = await m.page.evaluate(() => [...document.querySelectorAll('#modal input[name=ekid]:checked')].map(x => x.closest('label').innerText.trim()));
console.log('Ô Của con nào đang chọn:', chon);
console.log('KET LUAN:', chon.join() === 'Sa' ? 'đang xem Su mà form mở ngày nghỉ của Sa để sửa, không thêm được ngày nghỉ cho Su từ đây (có vấn đề)' : 'không tái hiện được');
await dong();
