// Cô lưu được buổi Đã học với ngày chưa tới: buổi đó tính ngay vào học phí và hiện là "Buổi vừa qua" ở phần bố mẹ.
import { mo, act, M, dong, gio } from './lib-so-hoc.mjs';
const m = await mo({ kho: 390, gio: gio(1) }), c = m.c;   // hôm nay là thứ Hai 23/11/2026
await c.go('/?lop=' + m.lop('lop-k-su-1'));
console.log('Trước:', await c.eval(() => document.querySelector('.stat2').innerText.replace(/\n/g, ' | ')));
await c.click(act('sess-form'), { nth: 0 });
await c.fill({ '#sdate': '2026-12-24', '#scontent': 'Gõ nhầm ngày', '#snote': 'Tốt' });
await c.fill({ '#shw-list .hw-in': 'Bài 1' });
await c.click(M + act('sess-save'));
console.log('Cô lưu buổi Đã học ngày 24/12/2026. Thông báo:', (await m.chu()).split('--- #toast ---')[1]?.trim());
await c.click(act('t-tab', { v: 'bao-cao' }));
console.log('Màn của cô, tab Báo cáo:', await c.eval(() => [...document.querySelectorAll('.fee-row')].map(el => el.innerText.replace(/\n/g, ' | '))));
await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' }));
console.log('Bố mẹ, thẻ sổ ở Học thêm:', await c.eval(() => [...document.querySelectorAll('.so-card')].map(el => el.innerText.replace(/\n/g, ' | ').slice(0, 130)).filter(t => t.includes('Cô Trang'))));
await c.go('/#hom-nay'); await c.click(act('today-kid', { kid: 'k-su' }), { optional: true });
console.log('Bố mẹ, thẻ Sổ học của cô ở Hôm nay:', await c.eval(() => [...document.querySelectorAll('[data-act="cls-open"]')].map(el => el.innerText.replace(/\n/g, ' | ')).filter(t => t.includes('Cô Trang'))));
await m.dong(); await dong();
console.log('KET LUAN: form buổi học không chặn và không hỏi lại khi ngày học ở tương lai mà trạng thái là Đã học. Buổi 24/12 được tính 220.000đ vào học phí tháng 12 và hiện là "Buổi vừa qua · Thứ 5 24/12", "Gần nhất Thứ 5 24/12" khi hôm nay mới 23/11.');
