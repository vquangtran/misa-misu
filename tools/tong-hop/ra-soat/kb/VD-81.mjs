// Máy của con mất mạng: không có dòng báo nào. Cùng máy đó, nhập mã PIN thành máy bố mẹ thì mới thấy "Đang offline, sẽ đồng bộ sau".
import { mo, act, M, dong } from '../thu.mjs';
const FAM = 'gia01-gia01-gia01-gia01';
const m = await mo({ kho: 390, fb: ({ diem, firestoreFromLs, pinHash, PIN }) => { const d = firestoreFromLs(diem.ls, FAM), k = `families/${FAM}/paid/caidat`; d[k] = { ...d[k], pin: pinHash(PIN) }; return d; } });
const bao = () => m.c.eval(() => { const t = document.body.innerText; return { coChuOffline: /offline|mất mạng|chưa có mạng|chưa đồng bộ|sẽ đồng bộ/i.test(t), thanhBao: document.querySelector('.topbar')?.innerText || '(không có)' }; });
await m.c.go(`/?gd=${FAM}&con=k-su`);
console.log('1. Máy của Su (nhà dùng Firebase giả, có mã PIN), còn mạng:', await bao());
await m.ctx.setOffline(true); await m.c.eval(() => window.dispatchEvent(new Event('offline'))); await m.c.doi(300);
const con = await bao(); console.log('2. Mất mạng, màn của con:', con);
await m.c.click('#km ' + act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' })); await m.c.doi(200);
console.log('3. Con đóng dấu một việc khi mất mạng, thông báo hiện:', JSON.stringify(await m.c.eval(() => document.querySelector('#toast')?.innerText || '')), await bao());
await m.c.click('#km ' + act('role-parent')); await m.c.fill({ '#pin': '1234' }); await m.c.click(M + act('pin-ok')); await m.c.doi(300);
const bo = await bao(); console.log('4. Nhập mã PIN, cùng máy thành máy bố mẹ, vẫn mất mạng:', bo);
console.log('KET LUAN: ' + (!con.coChuOffline && bo.coChuOffline ? 'CÓ VẤN ĐỀ: khi mất mạng, máy bố mẹ có dòng "Đang offline, sẽ đồng bộ sau" còn màn của con không báo gì; con đóng dấu, xin, mua thời gian mà không biết bố chưa nhận được.' : 'không tái hiện được'));
await dong();
