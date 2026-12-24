// Bản in kế hoạch tuần: lưới "Việc mỗi ngày" có ô cho những ngày mà màn Hôm nay không giao việc đó (việc chuẩn bị cho hôm sau, ngày nghỉ).
import { mo, act, M, dong, moDai } from '../thu.mjs';
// Thứ Năm 26/11 nghỉ cả học chính lẫn học thêm (bố thêm từ menu ⋯ › nghỉ học).
const m = await mo({ kho: 390, sua: d => { d.events['ev-nghi'] = { name: 'Nghỉ học', icon: '🏖️', kind: 'holiday', off: 'both', from: '2026-11-26', kids: [] }; } }); const c = m.c, p = m.page;
await c.go('/#hom-nay'); await c.click(act('today-kid', { kid: 'k-su' }));
await c.click(act('today-menu')); await c.click(M + act('sheet-open')); await c.click(M + act('print'));
const giay = await p.evaluate(() => { const g = document.querySelector('#print-area .wp .wp-grid'); const ngay = [...g.querySelectorAll('thead th')].slice(1).map(th => th.innerText.replace(/\s+/g, ' ')); return { ngay, hang: [...g.querySelectorAll('tbody tr')].map(tr => ({ ten: tr.cells[0].innerText.trim(), o: [...tr.cells].slice(1).map(td => !!td.querySelector('.bx')) })) }; });
await c.click(M + act('close'));
const lech = [];
for (let i = 0; i < 7; i++) {
  const dk = `2026-11-${23 + i}`;
  await moDai(c); await c.click('#app ' + act('day-set', { d: dk }), { optional: true });
  for (let j = 0; j < 8; j++) if (!(await c.click('#app [data-act="slot-toggle"][aria-expanded="false"]', { optional: true }))) break;
  // Việc màn Hôm nay giao cho Su ngày đó (bỏ những dòng mờ "không cần làm").
  const man = await p.evaluate(() => [...document.querySelectorAll('#app .item')].filter(e => e.querySelector('[data-act="tick"], .stamp') && !/không cần làm/i.test(e.innerText) && !e.classList.contains('skip') && !e.classList.contains('off')).map(e => (e.querySelector('.t')?.innerText || '').trim()));
  const mo2 = await p.evaluate(() => [...document.querySelectorAll('#app .item')].filter(e => /không cần làm/i.test(e.innerText)).map(e => (e.querySelector('.t')?.innerText || '').trim()));
  const coO = giay.hang.filter(h => h.o[i]).map(h => h.ten);
  const thua = coO.filter(t => !man.includes(t));
  console.log(`${giay.ngay[i]}: giấy có ô cho ${coO.length} việc, màn Hôm nay giao ${man.length} việc${mo2.length ? ` (và ${mo2.length} việc mờ "không cần làm": ${mo2.join('; ')})` : ''}. Giấy có ô mà màn không giao: ${thua.join('; ') || 'không'}`);
  if (thua.length) lech.push(giay.ngay[i]);
}
console.log(`\nKET LUAN: ${lech.length ? `lưới Việc mỗi ngày trên giấy có ô đánh dấu cho việc mà màn Hôm nay không giao ở ${lech.length}/7 ngày (${lech.join(', ')}): con tô theo giấy sẽ lệch với app.` : 'không tái hiện: giấy và màn khớp nhau.'}`);
await dong();
