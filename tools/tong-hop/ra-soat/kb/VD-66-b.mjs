// Lịch sử của con có hơn 300 dòng: nút "Xem thêm N dòng" vẫn hiện nhưng bấm không ra thêm dòng nào.
import { mo, mayCuaCon, tabCon, act, dong } from '../thu.mjs';
const them = d => { for (let i = 0; i < 400; i++) d.ledger['lm' + i] = { kid: 'k-su', amount: 1000, kind: 'bonus', note: 'Thưởng thêm thử ' + i, at: new Date(Date.parse('2026-11-01T00:00:00Z') + i * 3600e3).toISOString() }; };
const m = await mo({ kho: 390, sua: mayCuaCon('k-su', them) });
await m.c.go('/'); await tabCon(m.c, 'acct');
const xem = () => m.c.eval(() => ({ tongGhiODauMuc: [...document.querySelectorAll('#km .slot-h')].map(e => e.textContent.trim()).find(t => t.includes('Lịch sử')), soDongDangHien: document.querySelectorAll('#km .hist .item').length, nut: document.querySelector('#km [data-act="hist-all"]')?.textContent || '(không còn nút)' }));
console.log('Tab Tài khoản của Su, 411 dòng lịch sử:', await xem());
await m.c.click('#km ' + act('hist-all')); const a = await xem(); console.log('Bấm Xem thêm lần 1:', a);
await m.c.click('#km ' + act('hist-all')); const b = await xem(); console.log('Bấm Xem thêm lần 2:', b);
console.log('KET LUAN: ' + (b.soDongDangHien === 300 && b.nut.includes('Xem thêm') ? `CÓ LỖI: chỉ hiện được 300 dòng mới nhất; nút "${b.nut}" vẫn còn nhưng bấm không ra thêm, con và bố mẹ không xem được các dòng cũ hơn.` : 'không tái hiện được'));
await dong();
