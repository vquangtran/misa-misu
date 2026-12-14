// Bố bấm Không (hoặc Duyệt việc thích làm, việc làm thêm, việc ngày cũ; hoặc Huỷ lần mua thời gian): màn của con không báo gì, yêu cầu chỉ lặng lẽ biến mất.
import { mo, mayCuaCon, tabCon, act, M, dong, moDai } from '../thu.mjs';
const sua0 = d => { delete d.done['2026-11-22']['k-su']['mau-don-ban-hoc']; };
const m = await mo({ kho: 390, sua: mayCuaCon('k-su', sua0) }); const c = m.c;
await c.go('/');
await c.click('#km ' + act('merit-open', { kid: 'k-su' })); await c.click(M + act('merit-pick'), { nth: 1 }); await c.click(M + act('merit-ask'));          // báo thành tích Được 9
await c.click('#km ' + act('job-form', { kid: 'k-su' })); await c.fill({ '#jname': 'Nhặt lá ngoài sân', '#jmoney': '5000' }); await c.click(M + act('job-ask')); // báo việc tự do
await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' })); await c.fill({ '#ename': 'Tưới cây', '#emoney': '2000' }); await c.click(M + act('extra-ask')); // xin việc làm thêm
await c.click('#km .slot-blank' + act('fun-form', { kid: 'k-su' })); await c.fill({ '#fname': 'Vẽ tranh' }); await c.click(M + act('fun-ask'));              // xin việc thích làm
await moDai(c, true); await c.click('#km ' + act('km-day', { d: '2026-11-22' })); await c.click('#km ' + act('late-ask', { chore: 'mau-don-ban-hoc' }));                              // xin đóng dấu ngày cũ
await c.click('#km ' + act('km-day', { d: '2026-11-23' }));
await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' })); await c.click(M + act('buy-ok')); await c.click(M + act('close'));     // mua Xem TV 30 phút
await tabCon(c, 'today');
const dem = async (k) => { const t = (await k.chu()); return ['Được 9', 'Nhặt lá ngoài sân', 'Tưới cây', 'Vẽ tranh', 'Chờ bố duyệt', 'Chờ bố thêm thời gian', 'Xem TV 30 phút', 'không duyệt', 'Không duyệt', 'từ chối'].map(x => `${x}: ${t.split(x).length - 1}`).join(' · '); };
console.log('CON, trước khi bố xem (số lần mỗi chữ hiện trên tab Hôm nay):\n  ' + await dem(m));
// Bố nhập mã PIN, bấm Không với mọi yêu cầu của Su, bấm Huỷ lần mua
await c.click('#km ' + act('role-parent')); await c.fill({ '#pin': '1234' }); await c.click(M + act('pin-ok'));
const toast = () => c.eval(() => (document.querySelector('#toast')?.innerText || '').replace(/\n/g, ' '));
for (let i = 0; i < 12; i++) { const ok = await c.eval(() => { const b = [...document.querySelectorAll('#app [data-act="merit-no"], #app [data-act="fun-no"], #app [data-act="extra-no"], #app [data-act="late-no"]')].find(b => b.closest('.item')?.textContent.includes('Su')); if (b) b.click(); return !!b; }); if (!ok) break; await c.doi(50); console.log('  bố bấm Không →', await toast()); }
await c.click('#app ' + act('ledger-undo'), { nth: 0 }); await c.click('#app ' + act('ledger-undo'), { nth: 0 }); console.log('  bố bấm Huỷ lần mua →', await toast());
const ls = await m.ls(); ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); await m.dong();
const k = await mo({ kho: 390, ls }); await k.c.go('/');
console.log('CON, sau khi bố bấm Không hết (tab Hôm nay):\n  ' + await dem(k));
await k.c.click('#km ' + act('km-tin')); console.log('CON, bản tin:\n  ' + await dem(k)); await k.c.click('#km ' + act('km-tin-close'));
await tabCon(k.c, 'acct'); await k.c.click('#km ' + act('hist-all'), { optional: true }); console.log('CON, tab Tài khoản (kể cả Lịch sử):\n  ' + await dem(k));
const t = await k.chu();
console.log('KET LUAN: ' + (!/không duyệt|từ chối/i.test(t) ? 'CÓ VẤN ĐỀ: bố bấm Không với 5 yêu cầu và Huỷ 1 lần mua, trên màn của con cả 6 mục chỉ biến mất; không có dòng nào báo bố không duyệt hay bố đã huỷ lần mua và trả lại tiền.' : 'không tái hiện được'));
await dong();
