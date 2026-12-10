// Nút cần bấm hai lần (armed, js/thao-tac.js:94): cờ chờ giữ 4 giây theo tên thao tác + mã mục, không theo con, không xoá khi màn vẽ lại, và chữ trên nút không đổi lại khi hết 4 giây.
import { mo, act, M, dong } from '../thu.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Hôm nay cả Su và Sa đều đã làm một việc được thưởng, nên tuần này cả hai có tiền thưởng để mất.
const m = await mo({ kho: 390, sua: d => { d.done['2026-11-23'] = d.done['2026-11-23'] || {}; (d.done['2026-11-23']['k-su'] = d.done['2026-11-23']['k-su'] || {})['mau-thu-quan-ao'] = 5000; (d.done['2026-11-23']['k-sa'] = d.done['2026-11-23']['k-sa'] || {})['mau-xep-bat-vao-may'] = 10000; } });
const c = m.c, p = m.page;
const nut = sel => p.evaluate(s => document.querySelector(s)?.innerText.replace(/\s+/g, ' ').trim(), sel);
const phat = async () => Object.values((await m.du()).ledger).filter(l => /Đánh nhau/.test(l.note || '')).map(l => `${l.kid} ${l.amount}đ "${l.note}"`);

console.log('--- A. Bấm lần đầu cho Su, đổi sang Sa trong 4 giây, bấm MỘT lần cho Sa');
await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-su' }));
const DN = '#app ' + act('acct-preset', { id: 'gia-danh-nhau' });
console.log('nút lúc đầu (Su):', await nut(DN));
await c.click(DN); console.log('sau lần bấm đầu (Su):', await nut(DN), '| khoản phạt Đánh nhau:', JSON.stringify(await phat()));
await c.click(act('acct-kid', { kid: 'k-sa' })); console.log('đổi sang Sa, nút:', await nut(DN));
await c.click(DN); const a = await phat(); console.log('bấm MỘT lần cho Sa → khoản phạt Đánh nhau:', JSON.stringify(a), '| toast:', await nut('#toast'));

console.log('\n--- B. Bấm lần đầu, chờ quá 4 giây: chữ trên nút vẫn là "Bấm lần nữa…", bấm lần hai không xoá');
await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-do-rac' }));
const DEL = M + act('chore-del');
console.log('nút lúc đầu:', await nut(DEL)); await c.click(DEL); console.log('sau lần bấm đầu:', await nut(DEL));
await sleep(4600); console.log('sau 4,6 giây, nút vẫn ghi:', await nut(DEL));
await c.click(DEL); const con1 = !!(await m.du()).chores['mau-do-rac']; console.log('bấm lần hai → việc Đổ rác', con1 ? 'VẪN CÒN, form vẫn mở' : 'đã xoá');
await c.click(DEL); const con2 = !!(await m.du()).chores['mau-do-rac']; console.log('bấm lần ba → việc Đổ rác', con2 ? 'vẫn còn' : 'đã xoá');

console.log('\n--- C. Bấm Huỷ ở Lịch sử (thành "Chắc chưa?"), màn vẽ lại (có mạng trở lại), nút về chữ "Huỷ" nhưng bấm một lần là xoá');
await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-su' }));
const UN = '#app ' + act('ledger-undo', { id: 'l1' });
console.log('nút lúc đầu:', await nut(UN)); await c.click(UN); console.log('sau lần bấm đầu:', await nut(UN));
await p.evaluate(() => window.dispatchEvent(new Event('online'))); await c.doi(100); console.log('sau khi màn vẽ lại, nút ghi:', await nut(UN));
await c.click(UN); const con3 = !!(await m.du()).ledger.l1; console.log('bấm MỘT lần → khoản Thưởng thêm 50.000đ', con3 ? 'vẫn còn' : 'ĐÃ BỊ XOÁ, không hỏi lại');
console.log(`\nKET LUAN: ${a.some(x => x.startsWith('k-sa')) ? 'A: Sa bị phạt mất tiền thưởng tuần chỉ sau một lần bấm (nút chưa từng hỏi lại cho Sa). ' : 'A: không tái hiện. '}${con1 && !con2 ? 'B: hết 4 giây nút vẫn ghi "Bấm lần nữa để xoá" nhưng phải bấm thêm hai lần mới xoá. ' : 'B: không tái hiện. '}${!con3 ? 'C: màn vẽ lại trong 4 giây thì nút về chữ cũ nhưng bấm một lần là xoá.' : 'C: không tái hiện.'}`);
await dong();
