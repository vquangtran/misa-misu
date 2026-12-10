// Bổ sung cho tk-thuong-cu: thưởng đủ tuần của con cũ và chuỗi ngày cũng tự đổi khi sửa ngày lặp lại của một Việc phải làm.
// Dữ liệu: bỏ mục tiêu (để ô Đang có hiện chuỗi ngày), Sa là con còn tính thưởng đủ tuần và đã làm đủ tuần 16 tới 22/11; thêm một khoản cũ tính bằng sao.
import { mo, act, M, dong, so, toast, lichSu } from './lib-tai-khoan.mjs';
const sua = d => { delete d.goals.g1; delete d.goals.g2; delete d.goals.g3;
  for (const dk of ['2026-11-21', '2026-11-22']) delete d.done[dk]['k-su']['mau-tu-chuan-bi-cat-cap'];
  delete d.kids['k-sa'].dayFrom; d.kids['k-sa'].weekBonus = 35000;
  for (let i = 16; i <= 22; i++) { const x = (d.done['2026-11-' + i] = d.done['2026-11-' + i] || {}); x['k-sa'] = x['k-sa'] || {}; for (const [id, ch] of Object.entries(d.chores)) if (ch.kind === 'must' && !ch.money && !(id === 'mau-tu-chuan-bi-cat-cap' && i >= 21)) x['k-sa'][id] = 0.5; }
  d.ledger.sao = { kid: 'k-su', delta: 2, kind: 'bonus', note: 'Khoản cũ', at: '2026-11-17T03:00:00.000Z' }; d.done['2026-11-17']['k-su']['mau-lau-ban'] = 3; };
const m = await mo({ kho: 390, sua }), c = m.c;
await c.go('/#tai-khoan');
const dong1 = async () => (await m.chu()).split('\n').filter(x => /ngày liên tiếp|Chưa có mục tiêu/.test(x)).join(' | ');
console.log('Su trước:', (await so(m)).dangCo, await dong1());
console.log((await m.chu()).split('\n').filter(x => /sao|Khoản cũ|Ngày 17\/11/.test(x)).join(' | '));
await c.click(act('acct-kid', { kid: 'k-sa' })); console.log('Sa (con cũ) trước:', (await so(m)).dangCo, await dong1()); console.log(await lichSu(m, 1));
await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-tu-chuan-bi-cat-cap' })); await c.check('#modal input[name=cday][value="6"]'); await c.check('#modal input[name=cday][value="0"]'); await c.click(M + act('chore-save'));
await c.go('/#tai-khoan'); console.log('Sa sau:', (await so(m)).dangCo, await dong1()); console.log(await lichSu(m, 1));
await c.click(act('acct-kid', { kid: 'k-su' })); console.log('Su sau:', (await so(m)).dangCo, await dong1());
console.log('KET LUAN: bố thêm T7, CN cho việc phải làm "Tự chuẩn bị, cất cặp": Sa (con còn tính thưởng đủ tuần) mất dòng Thưởng đủ tuần 16/11 – 22/11, −5.000đ thành −40.000đ, chuỗi 6 ngày về 0; Su mất 30.000đ thưởng ngày, chuỗi 3 ngày về 0. (Dòng "quy đổi từ 2 sao" cho thấy khoản cũ tính bằng sao vẫn được quy đổi 5.000đ mỗi sao.)');
await dong();
