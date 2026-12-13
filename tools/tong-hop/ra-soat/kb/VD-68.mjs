// Hai thẻ cùng tên "Chờ bố duyệt" (đầu màn Hôm nay và màn Tài khoản) đếm khác nhau; duyệt thành tích, việc tự do và bấm Đã thêm làm được ở cả hai nơi.
import { mo, act, M, dong, mayCuaCon, tabCon, moDai } from './lib-tai-khoan.mjs';
const k = await mo({ kho: 390, sua: mayCuaCon('k-su') }), c = k.c;
await c.go('/');
await moDai(c, true); await c.click('#km ' + act('km-day', { d: '2026-11-22' })); await c.click('#km ' + act('late-ask'), { nth: 0 }); await c.click('#km ' + act('km-day', { d: '2026-11-23' }));   // xin đóng dấu ngày cũ
await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' })); await c.fill({ '#ename': 'Rửa xe đạp', '#emoney': '8000' }); await c.click(M + act('extra-ask'));         // xin việc làm thêm
await c.click('#km ' + act('job-form', { kid: 'k-su' })); await c.fill({ '#jname': 'Rửa xe giúp bố', '#jmoney': '15000' }); await c.click(M + act('job-ask'));                   // báo việc tự do
await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' })); await c.click(M + act('buy-ok')); await c.click(M + act('close'));                      // mua thời gian
const ls = await k.ls(); await k.dong();
const m = await mo({ kho: 390, ls, sua: (d, l) => { l['be-cham-ngoan-role'] = JSON.stringify({ local: 'parent' }); } });
const the = () => m.page.evaluate(() => [...document.querySelectorAll('#app section.slot')].filter(s => /^(\S+\s*)?(Chờ bố duyệt|Hãy thêm thời gian)/.test(s.innerText.trim().replace(/\n+/g, ' '))).map(s => { const t = s.innerText.trim().split('\n').filter(Boolean); const i = t.findIndex(x => /Chờ bố duyệt|Hãy thêm/.test(x));
  return `${t[i]} [${t[i + 1]}]: ` + [...s.querySelectorAll('.item .t')].map(x => x.innerText).join(' ; ') + ' | nút: ' + [...new Set([...s.querySelectorAll('.item [data-act]')].map(b => b.dataset.act))].join(','); }));
await m.c.go('/#hom-nay'); console.log('Đầu màn HÔM NAY (đang xem Su):'); for (const x of await the()) console.log('  ' + x);
await m.c.go('/#tai-khoan'); console.log('Màn TÀI KHOẢN của Su:'); for (const x of await the()) console.log('  ' + x);
await m.c.click(act('acct-kid', { kid: 'k-sa' })); console.log('Màn TÀI KHOẢN của Sa:'); for (const x of await the()) console.log('  ' + x);
console.log('KET LUAN: cùng lúc, thẻ "Chờ bố duyệt" ở Hôm nay ghi 6 mục (của cả hai con, gồm việc ngày cũ, thành tích, việc tự do, việc thích làm, việc làm thêm con xin), còn ở Tài khoản của Su ghi 2 (chỉ thành tích và việc tự do của Su). Thành tích, việc tự do và nút Đã thêm, Huỷ của lần mua thời gian có ở cả hai màn (merit-ok, job-review, merit-no, buy-added, ledger-undo).');
await dong();
