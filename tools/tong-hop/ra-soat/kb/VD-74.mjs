// Form việc nhà không theo loại việc: ô Buổi và công tắc Việc quan trọng vẫn lưu cho Việc làm thêm, Việc thích làm; Quy định ghi một đằng, Hôm nay làm một nẻo.
import { mo, act, M, dong } from '../thu.mjs';
import { toast, moHetBuoi } from './lib-quy-dinh.mjs';
const m = await mo({ kho: 390 }), c = m.c;
const dongSau = async ten => { const L = (await m.chu()).split('\n'), i = L.indexOf(ten); return i < 0 ? '(không hiện)' : L[i + 1]; };
const nhomCua = async ten => { const L = (await m.chu()).split('\n').map(x => x.trim()), i = L.indexOf(ten); if (i < 0) return '(không hiện)'; for (let j = i - 1; j >= 0; j--) if (/^(việc quan trọng|việc phải làm|việc được thưởng|việc thích làm|việc làm thêm)$/i.test(L[j])) return L[j]; return '?'; };
await c.go('/#quy-dinh');
await c.click(act('chore-form', { kind: 'extra' })); await c.fill({ '#cname': 'Thử làm thêm', '#cslot': 'sang' }); await c.check('#cimp'); await c.click(M + act('chore-save'));
await c.click(act('chore-form', { kind: 'fun' })); await c.fill({ '#cname': 'Thử thích làm', '#cslot': 'toi' }); await c.check('#cimp'); await c.click(M + act('chore-save'));
await c.click(act('chore-form', { kind: 'each' })); await c.fill({ '#cname': 'Thử được thưởng', '#cslot': 'toi' }); await c.check('#cimp'); await c.click(M + act('chore-save'));
await c.click(act('chore-form', { kind: 'extra' })); await c.fill({ '#cname': 'Thử làm thêm 0đ', '#cmoney': '0' }); await c.click(M + act('chore-save'));
console.log('Lưu Việc làm thêm 0đ:', await toast(m));
for (const t of ['Thử làm thêm', 'Thử thích làm', 'Thử được thưởng', 'Thử làm thêm 0đ']) console.log('Quy định ghi:', t, '=>', await dongSau(t));
await c.go('/#hom-nay'); await moHetBuoi(c);
for (const t of ['Thử làm thêm', 'Thử thích làm', 'Thử được thưởng']) console.log('Hôm nay của Su:', t, 'nằm dưới tiêu đề:', await nhomCua(t), '| dòng dưới tên:', await dongSau(t));
console.log('KET LUAN: Việc làm thêm chọn Buổi sáng và Việc quan trọng thì Quy định ghi "sáng · quan trọng" nhưng Hôm nay vẫn để ở nhóm Việc làm thêm; Việc thích làm bật Việc quan trọng vẫn ở nhóm Việc thích làm; Việc được thưởng bật Việc quan trọng thì vào nhóm Việc quan trọng; Việc làm thêm 0đ vẫn lưu được.');
await dong();
