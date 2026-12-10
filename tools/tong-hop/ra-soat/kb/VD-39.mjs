// Tối thứ Sáu, hôm sau (thứ Bảy) Su chỉ có Bóng rổ: việc quan trọng "Nộp BTVN cho buổi học thêm hôm sau" vẫn hiện, ghi "hôm sau học Bóng rổ",
// và tính vào việc phải làm của ngày (không đóng dấu thì không được thưởng ngày đủ việc).
import { mo, act, dong } from '../thu.mjs';
const m = await mo({ kho: 390, gio: '2026-11-27T19:00:00+07:00' }), c = m.c;
await c.go('/#hom-nay');
for (let i = 0; i < 8; i++) if (!(await c.click('#app [data-act="slot-toggle"][aria-expanded="false"]', { optional: true }))) break;
const row = await m.page.evaluate(() => [...document.querySelectorAll('#app .item.edit-row')].find(x => x.innerText.includes('Nộp BTVN'))?.innerText.replace(/\n+/g, ' | '));
const nhom = await m.page.evaluate(() => { const r = [...document.querySelectorAll('#app .item.edit-row')].find(x => x.innerText.includes('Nộp BTVN')); return r?.closest('.slot-list')?.previousElementSibling?.innerText.replace(/\n+/g, ' '); });
console.log('Thứ Sáu 27/11 19:00, Hôm nay của Su, buổi tối:', row, '| nhóm:', nhom);
console.log('Buổi học thêm thứ Bảy của Su:', JSON.stringify(Object.values((await m.du()).lessons).filter(l => l.kid === 'k-su' && l.day === 6).map(l => l.name)));
const before = await m.page.evaluate(() => document.querySelector('.kid-sum-t').innerText);
const must = await m.page.evaluate(() => [...document.querySelectorAll('#app .slot:not(.s-them) .item.edit-row')].filter(x => ['VIỆC QUAN TRỌNG', 'VIỆC PHẢI LÀM'].some(h => (x.closest('.slot-list')?.previousElementSibling?.innerText || '').toUpperCase().startsWith(h))).map(x => x.querySelector('[data-act="tick"]')?.dataset.chore).filter(Boolean));
for (const id of must.filter(x => x !== 'hw-lesson')) await c.click(act('tick', { kid: 'k-su', chore: id }), { optional: true });
await c.doi(700);
const after = await m.page.evaluate(() => document.querySelector('.kid-sum-t').innerText);
console.log('Lúc đầu:', before, '| Đóng dấu hết việc phải làm trừ Nộp BTVN:', after, '| có màn chúc mừng:', await m.page.evaluate(() => !!document.querySelector('.celebrate')));
await m.chup('hn-8');
console.log(`KET LUAN: ${/Bóng rổ/.test(row || '') && /Còn 1 việc/.test(after) ? 'CÓ LỖI' : 'không tái hiện'}: buổi Bóng rổ hôm sau làm hiện việc "Nộp BTVN cho buổi học thêm hôm sau" (${row}), và việc này chặn thưởng ngày đủ việc`);
await dong();
