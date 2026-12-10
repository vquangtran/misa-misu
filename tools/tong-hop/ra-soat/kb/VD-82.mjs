// Con số "Tuần này" của cùng một con khác nhau giữa bản tin của con và tab Tài khoản của con.
import { mo, mayCuaCon, tabCon, act, dong } from '../thu.mjs';
// Thứ Hai 23/11 bố ghi Thưởng thêm 30.000đ cho Su (khoản thưởng thêm bình thường, như bấm ở Tài khoản › Thưởng thêm).
const them = d => { d.ledger['l-thuong'] = { kid: 'k-su', amount: 30000, kind: 'bonus', note: 'Giúp bà nấu cơm', icon: '⭐', at: '2026-11-23T04:00:00.000Z' }; };
const m = await mo({ kho: 390, sua: mayCuaCon('k-su', them) });
await m.c.go('/'); await m.c.click('#km ' + act('km-tin'));
const tin = await m.c.eval(() => document.querySelector('#km .tin-money-k')?.innerText.replace(/\n+/g, ' | '));
console.log('Bản tin của Su, phần Tiền của con:', tin);
await m.c.click('#km ' + act('km-acct'));
const tk = await m.c.eval(() => document.querySelector('#km .stat2')?.innerText.replace(/\n+/g, ' | '));
console.log('Tab Tài khoản của Su, hai ô số đầu màn:', tk);
const so = s => (s.match(/Tuần này \| (\+[\d.]+đ)/) || s.match(/(\+[\d.]+đ) \| Tuần này/) || [])[1];
console.log('Tuần này ở bản tin:', so(tin), '· Tuần này ở tab Tài khoản:', so(tk));
console.log('KET LUAN: ' + (so(tin) !== so(tk) ? `CÓ VẤN ĐỀ: cùng nhãn Tuần này, bản tin ghi ${so(tin)} (tính cả thưởng thêm), tab Tài khoản ghi ${so(tk)} (chỉ tính tiền việc nhà và thưởng ngày đủ việc).` : 'không tái hiện được'));
await dong();
