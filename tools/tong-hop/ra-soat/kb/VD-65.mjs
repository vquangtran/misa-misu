// Việc phải làm đặt "3 lần mỗi tuần" (ngày nào cũng được) vẫn bị tính là phải làm mỗi ngày: ngày nào chưa làm thì mất thưởng ngày đủ việc.
import { mo, act, M, dong, so, toast, lichSu } from './lib-tai-khoan.mjs';
// Hôm nay (Thứ 2 23/11) Su đã đóng dấu đủ mọi việc phải làm đang có.
const duViec = d => { const m = (d.done['2026-11-23'] = d.done['2026-11-23'] || {}); m['k-su'] = m['k-su'] || {};
  for (const [id, c] of Object.entries(d.chores)) if (c.kind === 'must' && !c.money && c.kids.includes('k-su') && c.days.includes(1)) m['k-su'][id] = 0.5; };
const m = await mo({ kho: 390, sua: duViec }), c = m.c;
await c.go('/#tai-khoan');
console.log('TRƯỚC (Su đã đủ việc hôm nay):', await so(m)); console.log(await lichSu(m, 2));
await c.go('/#quy-dinh');
await c.click(act('page-add')); await c.click(M + act('chore-form', { kind: 'week' }));
await c.fill({ '#cname': 'Chạy bộ' });
await m.page.evaluate(() => { document.querySelector('#modal details.f-adv').open = true; });
console.log('Dòng giải thích ô Số lần mỗi tuần:', await m.page.evaluate(() => document.querySelector('#cpw').closest('.fr').innerText.replace(/\n/g, ' | ')));
await c.fill({ '#cpw': '3' });
await m.page.evaluate(() => { document.querySelectorAll('#modal input[name=ckid]').forEach(x => { x.checked = x.value === 'k-su'; }); });
await c.click(M + act('chore-save')); console.log('Lưu:', await toast(m));
const d = await m.du(); console.log('Việc vừa thêm:', JSON.stringify(Object.values(d.chores).find(x => x.name === 'Chạy bộ')));
await c.go('/#tai-khoan');
console.log('SAU khi thêm việc phải làm "Chạy bộ" 3 lần mỗi tuần (hôm nay chưa chạy):', await so(m)); console.log(await lichSu(m, 2));
await c.go('/#hom-nay');
console.log('Hôm nay của Su:', (await m.chu()).split('\n').filter(x => /việc|Chạy bộ|lần/.test(x)).slice(0, 8).join(' | '));
console.log('KET LUAN: Su đã đủ việc hôm nay (có dòng Thưởng ngày đủ việc Thứ 2 23/11, 155.000đ). Thêm một việc phải làm 3 lần mỗi tuần, "ngày nào cũng được": hôm nay chưa làm việc đó là mất thưởng ngày đủ việc của hôm nay (còn 140.000đ). Tức là việc 3 lần mỗi tuần bị tính như việc phải làm mỗi ngày cho tới khi đủ 3 lần.');
await dong();
