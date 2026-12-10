// Môn ở trường trùng tên buổi học thêm (Sa: Toán): bài ở trường bị coi là bài học thêm.
// 1) Hạn nộp tự đặt vào buổi gia sư Toán (Thứ 3) chứ không phải tiết Toán ở trường (Thứ 4).
// 2) Ngày chỉ nghỉ học thêm, bài Toán ở trường có hạn hôm đó bị ghi "nghỉ học thêm, chưa phải nộp" và xếp cuối Bài cần nộp.
import { mo, act, M, dong } from '../thu.mjs';
const m = await mo({ kho: 390 });
await m.c.go('/#lich-hoc'); await m.c.click(act('learn-kid', { kid: 'k-sa' }));
const tkb = (await m.du()).timetables['k-sa'], ls = Object.values((await m.du()).lessons).filter(l => l.kid === 'k-sa' && l.name === 'Toán');
console.log('Sa học Toán ở trường các thứ:', [1, 2, 3, 4, 5].filter(d => tkb.rows.some(r => r.d[d] === 'Toán')).map(d => 'Thứ ' + (d + 1)).join(', '), '| buổi học thêm tên Toán:', ls.map(l => 'Thứ ' + (l.day + 1) + ' ' + l.s).join(', '));
await m.c.click(act('page-add'));
await m.c.fill({ '#ttitle': 'Bài tập Toán SGK trang 30' });
await m.c.click(M + act('task-subj', { v: 'Toán' }));
console.log('1) Hôm nay Thứ 2 23/11, tab Trên lớp, chọn môn Toán: app báo "' + await m.page.evaluate(() => document.getElementById('toast').innerText) + '", ô Hạn nộp =', await m.page.evaluate(() => document.getElementById('tdue').value));
await m.c.fill({ '#tdue': '2026-11-25' });
await m.c.click(M + act('task-save'));
await m.dong();
// Thứ 4 25/11 Sa chỉ nghỉ học thêm; tối Thứ 3 24/11 xem bài hạn 25/11.
const m2 = await mo({ kho: 390, gio: '2026-11-24T18:30:00+07:00', sua: d => {
  d.events.nghit = { name: 'Cô gia sư bận', icon: '🏖️', kind: 'holiday', off: 'lessons', from: '2026-11-25', kids: ['k-sa'] };
  d.tasks.toan = { kid: 'k-sa', title: 'Bài tập Toán SGK trang 30', kind: 'bt', subj: 'Toán', due: '2026-11-25', notes: '', steps: [], done: false, doneAt: '' };
  d.tasks.su = { kid: 'k-sa', title: 'Học bài Sử', kind: 'bt', subj: 'Sử', due: '2026-11-25', notes: '', steps: [], done: false, doneAt: '' }; } });
await m2.c.go('/#lich-hoc'); await m2.c.click(act('learn-kid', { kid: 'k-sa' }));
const dong1 = await m2.page.evaluate(() => [...document.querySelectorAll('.item.task')].filter(e => /Toán SGK|Học bài Sử/.test(e.innerText)).map(e => e.querySelector('.t').innerText.trim() + ' => ' + e.querySelector('.s').innerText + (e.classList.contains('off') ? ' [mờ]' : '')));
console.log('2) Thứ 4 25/11 Sa chỉ Nghỉ học thêm (vẫn đi học ở trường, có tiết Toán). Học tập › Bài tập của Sa:'); dong1.forEach(x => console.log('   ', x));
await m2.c.hash('#hom-nay'); await m2.c.click(act('today-kid', { kid: 'k-sa' }));
console.log('   Hôm nay › Bài cần nộp của Sa (thứ tự):', await m2.page.evaluate(() => [...document.querySelectorAll('.slot.s-task .item.task')].map(e => e.querySelector('.t').innerText.trim() + (e.classList.contains('off') ? ' [mờ: ' + e.querySelector('.s').innerText + ']' : '')).join(' | ')));
// 3) Ngược lại: Thứ 4 25/11 Sa chỉ Nghỉ học chính (ở trường nghỉ). Bài Toán ở trường hạn hôm đó không được ghi chưa phải nộp, bài Sử thì có.
const m3 = await mo({ kho: 390, gio: '2026-11-24T18:30:00+07:00', sua: d => {
  d.events.nghit = { name: 'Trường nghỉ', icon: '🏖️', kind: 'holiday', off: 'school', from: '2026-11-25', kids: ['k-sa'] };
  d.tasks.toan = { kid: 'k-sa', title: 'Bài tập Toán SGK trang 30', kind: 'bt', subj: 'Toán', due: '2026-11-25', notes: '', steps: [], done: false, doneAt: '' };
  d.tasks.su = { kid: 'k-sa', title: 'Học bài Sử', kind: 'bt', subj: 'Sử', due: '2026-11-25', notes: '', steps: [], done: false, doneAt: '' }; } });
await m3.c.go('/#lich-hoc'); await m3.c.click(act('learn-kid', { kid: 'k-sa' }));
console.log('3) Thứ 4 25/11 Sa chỉ Nghỉ học chính. Học tập › Bài tập của Sa:');
(await m3.page.evaluate(() => [...document.querySelectorAll('.item.task')].filter(e => /Toán SGK|Học bài Sử/.test(e.innerText)).map(e => e.querySelector('.t').innerText.trim() + ' => ' + e.querySelector('.s').innerText + (e.classList.contains('off') ? ' [mờ]' : '')))).forEach(x => console.log('   ', x));
console.log('KET LUAN:', dong1.some(x => /Toán SGK.*nghỉ học thêm, chưa phải nộp/.test(x)) ? 'bài Toán cô ở lớp giao bị coi là bài học thêm vì trùng tên buổi gia sư Toán: hạn tự đặt vào buổi gia sư, và ngày nghỉ học thêm thì bài bị ghi chưa phải nộp dù hôm đó vẫn có tiết Toán ở trường (có vấn đề)' : 'không tái hiện được');
await dong();
