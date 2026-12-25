// Sao lưu: tải bản sao lưu, nhập lại (xem trước sẽ thêm những gì rồi mới nhập), và lịch gia đình lưu sẵn dưới dạng mã hoá.
import { applyOps, COLS, XOA } from './store.js';
import { addDays, confetti, daysBetween, dm, esc, key, money, norm, parse, toast, today, WDN, WDS } from './chung.js';
import { balance, change, dayBonusAt, deviceRole, eventTitle, family, firstDone, GONE_ID, goneInfo, inData, kidsList, ledgerVnd, loaded, lockOps, lockPast, NEED,
  priceKind, render, S, SETTINGS_ID, stale, store, whatIf } from './du-lieu.js';
import { mini } from './giao-dien.js';
import { closeModal, efF, efH, frow, openModal, toggle } from './form.js';

// ---------- tải bản sao lưu ----------
// Ngày tải bản sao lưu gần nhất, theo từng gia đình. Chỉ nhớ trên máy đã tải, không ghi vào dữ liệu chung.
const BACKUP_KEY = 'be-cham-ngoan-sao-luu';
const backupMap = () => { try { return JSON.parse(localStorage.getItem(BACKUP_KEY) || '{}') || {}; } catch (e) { return {}; } };
export function lastBackup() {
  const d = backupMap()[family || 'local']; if (!/^\d{4}-\d\d-\d\d$/.test(d || '')) return '';
  const n = daysBetween(key(today()), d);
  return n <= 0 ? 'Hôm nay' : n === 1 ? 'Hôm qua' : `${n} ngày trước`;
}
// Mã PIN bố mẹ và mã khôi phục (đã băm) là của riêng nhà đang dùng: không nằm trong file tải về, và nhập file nào cũng không lấy.
const RIENG = ['pin', 'pinMa'];
export function exportBackup() {
  const set = Object.fromEntries(Object.entries(S.paid[SETTINGS_ID] || {}).filter(([k]) => !RIENG.includes(k)));
  const data = { app: 'be-cham-ngoan', version: 1, exportedAt: new Date().toISOString(), data: { ...S, paid: { ...S.paid, [SETTINGS_ID]: set } } };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'misa-misu-sao-luu-' + key(today()) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify({ ...backupMap(), [family || 'local']: key(today()) })); } catch (e) {}
  render();
}

// ---------- nhập bản sao lưu: sẽ thêm những gì ----------
// Nhập là gộp: chỉ thêm những gì nhà đang không có, không xoá gì; mục đang khác với file thì giữ bản đang dùng, trừ khi bố mẹ chọn thay (nhóm thay).
// Dấu việc nhà gộp theo từng con, từng việc (việc đã bỏ dấu vẫn là bỏ dấu), không bao giờ lấy mã PIN. Vì vậy nhập nhầm một file cũ cũng không mất gì.
// Riêng nhà chưa có dấu và chưa có khoản tiền nào (gia đình vừa tạo để khôi phục, moi) thì mục trùng lấy theo file.
const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v);
const okId = id => !!id && id.length <= 200 && !id.includes('/') && !/^\.{1,2}$|^__.*__$/.test(id);
const canon = v => Array.isArray(v) ? `[${v.map(canon)}]` : isMap(v) ? `{${Object.keys(v).sort().map(k => k + ':' + canon(v[k]))}}` : JSON.stringify(v ?? null);
// Hai mục có khác nhau không: thứ tự các con và chỗ đứng trong danh sách không tính là khác.
const flat = ({ order, ...x }) => canon(Array.isArray(x.kids) ? { ...x, kids: [...x.kids].sort() } : x);
// Đọc file: bỏ những thứ không đúng dạng, rồi chốt việc phải làm của các ngày đã qua theo chính bảng việc trong file (xem lockPast ở du-lieu.js),
// để tiền thưởng các ngày cũ ra đúng như lúc sao lưu dù bảng việc của nhà nay đã khác.
export function readBackup(j) {
  const F = isMap(j?.data) ? JSON.parse(JSON.stringify(j.data)) : null; if (!F || !isMap(F.kids)) throw new Error('bad');
  for (const c of COLS) { if (!isMap(F[c])) F[c] = {}; for (const [id, x] of Object.entries(F[c])) if (!isMap(x) || !okId(id)) delete F[c][id]; }
  for (const [dk, day] of Object.entries(F.done)) if (!/^\d{4}-\d\d-\d\d$/.test(dk)) delete F.done[dk]; else for (const kid of Object.keys(day)) if (!isMap(day[kid])) delete day[kid];
  applyOps(F, inData(F, lockOps));
  return F;
}
// Con trong file trùng tên với con đang có mà khác mã (nhà tạo lại, đã gõ tên con) là cùng một con: đổi theo mã đang có ở mọi chỗ trong F.
function sameKids(F) {
  const byName = {}, map = {}; for (const k of kidsList()) if (!F.kids[k.id]) byName[norm(k.name)] ??= k.id;
  for (const [id, k] of Object.entries(F.kids)) { const n = norm(k.name); if (!S.kids[id] && byName[n]) { map[id] = byName[n]; delete byName[n]; } }
  if (!Object.keys(map).length) return;
  const m = id => map[id] || id, keys = o => Object.fromEntries(Object.entries(o).map(([id, x]) => [m(id), x]));
  F.kids = keys(F.kids); F.timetables = keys(F.timetables);
  for (const c of ['chores', 'events']) for (const x of Object.values(F[c])) if (Array.isArray(x.kids)) x.kids = x.kids.map(m);
  for (const c of ['lessons', 'tasks', 'goals', 'ledger', 'paid']) for (const x of Object.values(F[c])) for (const f of ['kid', 'by']) if (map[x[f]]) x[f] = map[x[f]];
  for (const dk of Object.keys(F.done)) F.done[dk] = keys(F.done[dk]);
  F.paid = Object.fromEntries(Object.entries(F.paid).map(([id, x]) => { const [a, b] = id.split('_'); return [b && map[a] ? `${map[a]}_${b}` : id, x]; }));
}
// Hai mục là một khi trùng những thứ này. Dùng khi mã khác nhau: nhà tạo lại, hoặc xoá đi rồi ghi lại mục đó.
const CUNG = {
  chores: x => norm(x.name), rewards: x => priceKind(x) + norm(x.name), goals: x => x.kid + norm(x.name), tasks: x => [x.kid, norm(x.title), x.due].join('|'),
  lessons: x => [x.kid, Number(x.day), x.s, norm(x.name)].join('|'), events: x => [x.kind, norm(x.name), norm(x.subj), x.from, ...[...(x.kids || [])].sort()].join('|'),
};
// Nhà tạo lại (file không có con nào cùng mã với nhà mình): việc nhà, mục giá… trùng tên với mục đang có thì đổi theo mã đang có, để không ra hai mục giống nhau
// và dấu trong file vào đúng việc. Cùng một nhà thì không đổi: mã khác nhau là hai mục khác nhau, đổi thì một dấu thành hai lần tiền.
function sameItems(F) {
  const map = {};
  for (const [col, k] of Object.entries(CUNG)) {
    const free = {}; for (const [id, x] of Object.entries(S[col])) if (!F[col][id]) (free[k(x)] ??= []).push(id);
    F[col] = Object.fromEntries(Object.entries(F[col]).map(([id, x]) => { const to = S[col][id] ? '' : free[k(x)]?.shift(); if (to) map[id] = to; return [to || id, x]; }));
  }
  if (!Object.keys(map).length) return;
  const m = id => map[id] || id;
  for (const day of Object.values(F.done)) for (const [kid, o] of Object.entries(day))
    day[kid] = Object.fromEntries(Object.entries(o).map(([c, v]) => c === NEED ? [c, v.map(x => String(x).replace(/^[^|]+/, m))] : [c.replace(/^[^~]+/, m), v]));
  for (const l of Object.values(F.ledger)) if (map[l.rid]) l.rid = map[l.rid];
  for (const x of Object.values(F.paid)) if (map[x.chore]) x.chore = map[x.chore];
}
// Nhà tạo lại đã dùng một thời gian rồi mới nhập: các ngày trước đó con được thưởng theo mức trong file, từ lúc dùng nhà này thì theo mức đang có.
// a: con đang có, b: con đó trong file. Trả về các trường cần đổi của con.
function joinKid(a, b, first) {
  const since = b.since || first, cut = a.dayFrom; if (!since || !cut || since >= cut) return null;
  const o = { since }; for (const f of ['weekBonus', 'wbLog']) if (b[f] != null) o[f] = b[f];
  if (b.dayFrom && b.dayFrom < cut) Object.assign(o, { dayFrom: b.dayFrom, dbLog: [...(b.dbLog || []).filter(e => e.from < cut),
    { from: cut, amount: dayBonusAt(a, cut), prev: dayBonusAt(b, key(addDays(parse(cut), -1))) }, ...(a.dbLog || []).filter(e => e.from > cut)] });
  return o;
}
// Các nhóm để bố mẹ chọn: [mã nhóm, tên, tên đếm trong thông báo]. cu: việc nhà mình đã xoá sau lần sao lưu; thay: mục đang khác với file. Hai nhóm này để tắt sẵn.
const NHOM = [['chores', 'Việc nhà', 'việc nhà'], ['cu', 'Việc nhà đã xoá', 'việc nhà đã xoá'], ['rewards', 'Mục giá ở Quy định', 'mục giá'], ['done', 'Dấu việc đã làm', 'dấu việc'],
  ['ledger', 'Sổ tài khoản', 'khoản trong sổ tài khoản'], ['goals', 'Mục tiêu tiết kiệm', 'mục tiêu tiết kiệm'], ['timetables', 'Thời khoá biểu', 'thời khoá biểu'],
  ['lessons', 'Buổi học thêm', 'buổi học thêm'], ['lop', 'Sổ học của cô', 'sổ học của cô'], ['tasks', 'Bài tập', 'bài tập'], ['events', 'Mốc năm học, lịch thi', 'mốc và lịch thi'],
  ['stays', 'Các con ở đâu', 'ngày trong lịch ở nhà nào'], ['thay', 'Thay mục đang khác theo file', 'mục thay theo file']];
// Thay được theo file: những thứ không mang theo kết quả của con. Con, bài tập, mục tiêu, lịch thi thì không (sẽ mất mức thưởng cũ, bài đã xong, kết quả làm bài thử).
const THAY = ['chores', 'rewards', 'timetables', 'lessons', 'stays', 'events'];
// So file (readBackup) với dữ liệu của nhà. Trả về { ops: các mục cần ghi, mỗi mục có g = mã nhóm ('' là luôn đi kèm), info: { [nhóm]: { n, txt } },
// news: các con mới trong file [{ id, name }], moi }. lich: chỉ lấy phần của các con đang có (tự nạp lịch); bo: mã những con mới không lấy.
export function importPlan(file, { lich = false, bo = new Set() } = {}) {
  const F = JSON.parse(JSON.stringify(file)), ops = [], info = {}; sameKids(F);
  const nha = Object.keys(F.kids).some(id => S.kids[id] && file.kids[id]), moi = !Object.keys(S.ledger).length && !Object.keys(S.kids).some(firstDone);
  const news = Object.keys(F.kids).filter(id => !S.kids[id]).map(id => ({ id, name: F.kids[id].name || '' }));
  for (const { id } of news) if (bo.has(id) || (lich && !moi)) delete F.kids[id];
  if (!nha) sameItems(F);
  const known = id => !!(S.kids[id] || F.kids[id]), laMoi = id => !S.kids[id] && !!F.kids[id], fresh = id => moi || laMoi(id);
  const nm = id => (S.kids[id] || F.kids[id])?.name || '', nhieu = new Set([...Object.keys(S.kids), ...Object.keys(F.kids)]).size > 1;
  const add = (g, name, op) => { ops.push({ g, ...op }); const x = info[g] = info[g] || { n: 0, names: [] }; x.n++; if (name) x.names.push(name); };
  for (const [id, k] of Object.entries(F.kids)) {
    if (!S.kids[id]) ops.push({ g: '', col: 'kids', id, data: k }); else if (moi) { const o = S.kids[id], keep = {}; for (const f of ['photo', 'birthday']) if (o[f] && !k[f]) keep[f] = o[f]; ops.push({ g: '', col: 'kids', id, data: { ...k, ...keep } }); }
    else { const o = nha ? null : joinKid(S.kids[id], k, Object.keys(F.done).filter(dk => F.done[dk][id]).sort()[0]); if (o) ops.push({ g: 'done', col: 'kids', id, data: o, merge: true }); }
  }
  const NAME = { chores: x => x.name, rewards: x => x.name, goals: x => x.name, timetables: (x, id) => nm(id), lessons: x => `${x.name} ${WDS[Number(x.day)] || ''}`, tasks: x => x.title, events: eventTitle, stays: (x, id) => WDN(Number(id)) };
  for (const col of Object.keys(NAME)) {
    const same = CUNG[col], have = new Set(same && nha ? Object.values(S[col]).map(same) : []);
    for (const [id, x] of Object.entries(F[col])) {
      if ('kid' in x ? !known(x.kid) : col === 'timetables' && !known(id)) continue;
      if (Array.isArray(x.kids)) { const had = x.kids.length; x.kids = x.kids.filter(known); if (had && !x.kids.length) continue; }
      // File trước lần đổi phí sử dụng sang mỗi 30 phút (cờ phi30, mot-lan.js): giá trong file là mỗi giờ, đưa vào nhà đang dùng thì thành gấp đôi.
      if (!moi && x.kind === 'fee' && !F.paid[SETTINGS_ID]?.phi30) continue;
      const cur = S[col][id], name = NAME[col](x, id), back = (x.kids || []).some(laMoi);
      if (!cur) {
        // Cùng nhà mà có mục y hệt với mã khác: mục cũ đã xoá rồi ghi lại, không thêm nữa. Việc nhà thì để ở nhóm việc đã xoá, bố mẹ muốn thì chọn.
        const lai = have.has(same?.(x)); if (lai && col !== 'chores') continue;
        add(col === 'chores' && !moi && !back && (lai || S.paid[GONE_ID]?.[id]) ? 'cu' : col, name, { col, id, data: x }); continue;
      }
      if (moi) { if (flat(cur) !== flat(x)) ops.push({ g: '', col, id, data: x }); continue; }
      // Con mới trong file (ví dụ con vừa xoá nhầm): đưa con vào lại những việc chung, mốc chung đang có.
      const more = (x.kids || []).filter(k => laMoi(k) && (col === 'chores' || cur.kids?.length) && !(cur.kids || []).includes(k)), kids = [...(cur.kids || []), ...more];
      if (more.length) ops.push({ g: '', col, id, data: { kids }, merge: true });
      if (THAY.includes(col) && x.kind !== 'exam' && flat(more.length ? { ...cur, kids } : cur) !== flat(x)) add('thay', name, { col, id, data: x });
    }
  }
  // Sổ tài khoản: mục đang chờ duyệt thì chỉ lấy cho con mới, vì với con đang có thì bố đã duyệt hoặc bỏ mục đó rồi.
  let plus = 0, minus = 0;
  for (const [id, l] of Object.entries(F.ledger).sort((a, b) => String(b[1].at).localeCompare(String(a[1].at)))) {
    if (S.ledger[id] || !known(l.kid) || (l.pending && !fresh(l.kid))) continue;
    const v = l.pending ? 0 : ledgerVnd(l); if (v > 0) plus += v; else minus -= v;
    add('ledger', l.note, { col: 'ledger', id, data: l });
  }
  let a = '', b = '', n = 0;
  for (const [dk, day] of Object.entries(F.done)) {
    const out = {};
    for (const [kid, m] of Object.entries(day)) if (known(kid)) {
      const have = S.done[dk]?.[kid] || {}, x = {};
      for (const [c, v] of Object.entries(m)) {
        if (c === NEED ? have[c] && !moi : c in have || c.split('~')[0] in have) continue;
        x[c] = v; if (!c.includes('~') && Number(v) > 0) { n++; if (!a || dk < a) a = dk; if (dk > b) b = dk; }
      }
      if (Object.keys(x).length) out[kid] = x;
    }
    if (Object.keys(out).length) ops.push({ g: 'done', col: 'done', id: dk, data: out, merge: true });
  }
  if (n) info.done = { n };
  // Nhà mới tạo đã chốt vài ngày đầu tuần theo bảng việc đang có: bỏ đi để chốt lại theo dữ liệu vừa nhập.
  if (moi) for (const [dk, day] of Object.entries(S.done)) for (const kid of Object.keys(day || {})) if (day[kid]?.[NEED] && !F.done[dk]?.[kid]?.[NEED]) ops.push({ g: '', col: 'done', id: dk, data: { [kid]: { [NEED]: XOA } }, merge: true });
  // Cờ của các bước sửa một lần (mot-lan.js) đi theo dữ liệu: nhà mới thì lấy đúng như file, để bước nào file chưa qua thì app làm tiếp; nhà đang dùng thì chỉ
  // lấy cờ chưa có. Tên các việc đã xoá cũng chỉ lấy việc chưa có.
  const { [SETTINGS_ID]: set = {}, [GONE_ID]: gone = {}, ...paid } = F.paid;
  const ghi = (id, x) => { if (Object.keys(x).length) ops.push({ g: '', col: 'paid', id, data: x, merge: true }); }, chua = (id, o) => Object.fromEntries(Object.entries(o).filter(([k]) => !(k in (S.paid[id] || {}))));
  for (const k of RIENG) delete set[k];
  ghi(SETTINGS_ID, moi ? { ...Object.fromEntries(Object.keys(S.paid[SETTINGS_ID] || {}).filter(k => !RIENG.includes(k)).map(k => [k, XOA])), ...set } : chua(SETTINGS_ID, set));
  ghi(GONE_ID, chua(GONE_ID, gone));
  const codes = new Set(Object.values(S.paid).map(x => x?.code).filter(Boolean));
  for (const [id, x] of Object.entries(paid)) {
    if ((S.paid[id] && !(moi && id.startsWith('lop-'))) || (x.kid && !known(x.kid))) continue;
    if (id.startsWith('lop-')) {
      if (codes.has(x.code)) continue;
      // Nhà mới tạo đã có sẵn sổ trống cùng môn của con đó: thay bằng sổ thật trong file.
      if (moi) for (const [sid, y] of Object.entries(S.paid)) if (sid !== id && sid.startsWith('lop-') && y.kid === x.kid && norm(y.name) === norm(x.name)) ops.push({ g: 'lop', col: 'paid', id: sid, data: null });
      add('lop', `${x.name || ''}${nhieu ? ` của ${nm(x.kid)}` : ''}`, { col: 'paid', id, data: x });
    } else if (!id.startsWith('xin-') || fresh(x.kid)) ops.push({ g: '', col: 'paid', id, data: x });
  }
  const some = l => l.slice(0, 3).join(', ') + (l.length > 3 ? ` và ${l.length - 3} mục khác` : '');
  for (const [g, x] of Object.entries(info)) x.txt = g === 'done' ? `${x.n} dấu, ${a === b ? `ngày ${dm(parse(a))}` : `từ ${dm(parse(a))} đến ${dm(parse(b))}`}`
    : g === 'ledger' ? `${x.n} khoản${plus ? `, cộng ${money(plus)}` : ''}${minus ? `, trừ ${money(minus)}` : ''}: ${some(x.names)}` : `${x.n} mục: ${some(x.names)}`;
  return { ops, info, news, moi, chores: F.chores };
}
// Các mục sẽ ghi khi bỏ những nhóm trong off. Dấu hay danh sách đã chốt nhắc tới một việc không được thêm thì giữ lại tên việc, để ngày cũ và lịch sử vẫn gọi đúng tên.
export function importOps(p, off = new Set()) {
  const ops = p.ops.filter(o => !off.has(o.g)), has = new Set(ops.filter(o => o.col === 'chores').map(o => o.id)), lost = {};
  for (const o of ops) if (o.col === 'done') for (const m of Object.values(o.data)) for (const id of [...Object.keys(m).filter(c => !c.includes('~')), ...(Array.isArray(m[NEED]) ? m[NEED].map(x => String(x).split('|')[0]) : [])])
    if (p.chores[id] && !S.chores[id] && !has.has(id) && !S.paid[GONE_ID]?.[id]) lost[id] = goneInfo(p.chores[id]);
  return Object.keys(lost).length ? [...ops, { g: '', col: 'paid', id: GONE_ID, data: lost, merge: true }] : ops;
}

// ---------- nhập bản sao lưu: xem trước, nhập, hoàn tác ----------
let IMP = null;   // file đang xem trước: { F, at: ngày sao lưu, seed: lịch gia đình lưu sẵn, off: các nhóm bỏ không lấy, bo: các con mới không lấy }
export async function importBackup(file) {
  try { importSheet(JSON.parse(await file.text())); }
  catch (e) { console.warn(e); toast('File này không phải bản sao lưu của Misa Misu.'); }
}
export function importSheet(j, seed = false) {
  if (stale || store?.broken) return toast('Đang offline. Có mạng rồi hãy nhập, để app biết nhà mình đang có những gì.');
  const at = new Date(j?.exportedAt || '');
  IMP = { F: readBackup(j), at: isNaN(at) ? '' : `${dm(at)}/${at.getFullYear()}`, seed, off: new Set(['cu', 'thay']), bo: new Set() };
  lockPast(true);
  const p = importPlan(IMP.F);
  if (!Object.keys(p.info).length && !p.news.length) { IMP = null; return toast('Mọi thứ trong file nhà mình đều có rồi, không có gì để thêm.'); }
  importDraw(p);
}
function importDraw(p = importPlan(IMP.F, IMP), keep = false) {
  const was = Object.fromEntries(kidsList().map(k => [k.id, balance(k.id)])), next = whatIf(importOps(p, IMP.off), () => kidsList().map(k => ({ ...k, bal: balance(k.id) })));
  const bal = k => !(k.id in was) ? `con mới, ${money(k.bal)}` : was[k.id] === k.bal ? `${money(k.bal)}, giữ nguyên` : `${money(was[k.id])} → <b>${money(k.bal)}</b>`;
  const row = (g, label, txt, on) => `<div class="fr">${toggle('im-' + g, `${label} <span class="fs">${esc(txt)}</span>`, on, '', `data-im="${g}"`)}</div>`;
  const rows = [...p.news.map(k => row('con:' + k.id, `Thêm ${esc(k.name)}`, 'Con có trong file mà nhà mình không có', !IMP.bo.has(k.id))), ...NHOM.filter(([g]) => p.info[g]).map(([g, label]) => row(g, label, p.info[g].txt, !IMP.off.has(g)))];
  openModal(`<h2>${IMP.seed ? 'Nạp lịch gia đình' : 'Nhập bản sao lưu'}</h2>
  <p class="muted small lead">${IMP.seed ? 'Lịch lưu sẵn' : 'Bản sao lưu'}${IMP.at ? ` ngày ${IMP.at}` : ''}. Xem trước rồi bấm ${IMP.seed ? 'Nạp' : 'Nhập'}, xong vẫn hoàn tác được.</p>
  ${next.length ? `${efH('Số dư sau khi nhập')}<div class="fg ef">${next.map(k => frow(`${mini(k)} ${esc(k.name)}`, `<span class="fv-val num">${bal(k)}</span>`)).join('')}</div>` : ''}
  ${efH('Có trong file, nhà mình chưa có')}<div class="fg ef">${rows.join('')}</div>
  ${efF(`${p.moi ? 'Nhà mình chưa có dấu hay khoản tiền nào nên mục trùng thì lấy theo file.'
    : 'Nhập là gộp: app chỉ thêm thứ nhà mình đang không có, kể cả thứ đã xoá sau ngày sao lưu, và không xoá gì. Muốn giống hệt file thì tạo gia đình mới rồi nhập.'} Mã PIN không đổi.`)}
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="import-go">${IMP.seed ? 'Nạp' : 'Nhập'}</button></div>`, false, keep);
}
// Bật, tắt một nhóm hay một con mới: tính lại số dư ngay trên form.
export function importPick(g, on) {
  if (!IMP) return;
  const [set, v] = g.startsWith('con:') ? [IMP.bo, g.slice(4)] : [IMP.off, g]; if (on) set.delete(v); else set.add(v);
  importDraw(undefined, true); document.getElementById('im-' + g)?.focus({ preventScroll: true });
}
// again: chạy lại các bước sửa một lần cho dữ liệu vừa nhập vào nhà mới (file cũ có thể chưa qua bước nào đó).
export function importGo(again) {
  if (!IMP) return closeModal();
  lockPast(true);
  // Tính lại lúc bấm Nhập: trong lúc xem trước, máy khác có thể đã ghi thêm.
  const { F, off, bo, seed } = IMP, p = importPlan(F, IMP), con = p.news.filter(k => !bo.has(k.id)).map(k => k.name);
  const parts = [con.length ? `${con.length} con mới (${con.join(', ')})` : '', ...NHOM.filter(([g]) => p.info[g] && !off.has(g)).map(([g, , unit]) => `${p.info[g].n} ${unit}`)].filter(Boolean);
  if (!parts.length) return toast('Chưa chọn mục nào để nhập.');
  const undo = change(importOps(p, off)); IMP = null;
  if (p.moi) again();
  closeModal(); render(); if (seed || p.moi) confetti();
  return toast(`Đã nhập: ${parts.join(', ')}.`, () => { undo(); toast('Đã hoàn tác, dữ liệu như trước khi nhập.'); });
}

// ---------- lịch gia đình mã hoá ----------
// data/gia-dinh.enc.json là một bản sao lưu đã mã hoá (AES-GCM, khoá sinh từ mật khẩu bằng PBKDF2-SHA256),
// để repo công khai mà người ngoài không đọc được. Tạo file bằng tools/ma-hoa.mjs.
const SEED_URL = 'data/gia-dinh.enc.json';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// Nhớ mật khẩu trên máy này để tự nạp lịch mới mỗi khi file mã hoá đổi (mỗi lần mã hoá có salt/iv mới).
const SEED_KEY = 'be-cham-ngoan-seed';
export const getSeedMem = () => { try { return JSON.parse(localStorage.getItem(SEED_KEY) || 'null'); } catch (e) { return null; } };
export const setSeedMem = v => { try { v ? localStorage.setItem(SEED_KEY, JSON.stringify(v)) : localStorage.removeItem(SEED_KEY); } catch (e) {} };
const seedVer = f => f.salt + '.' + f.iv;
async function fetchSeed() {
  const r = await fetch(SEED_URL, { cache: 'no-store' });
  if (!r.ok) throw Object.assign(new Error('missing'), { code: 'missing' });
  return r.json();
}
export async function decryptSeed(pass, f) {
  f = f || await fetchSeed();
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(f.salt), iterations: f.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let plain;
  try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(f.iv) }, key, b64(f.ct)); }
  catch (e) { throw Object.assign(new Error('wrong'), { code: 'wrong' }); }
  return { json: JSON.parse(new TextDecoder().decode(plain)), ver: seedVer(f) };
}
// Lúc mở app: máy bố mẹ đã nhớ mật khẩu và lịch lưu sẵn có bản mới thì tự nạp. Nhà đang dùng thì chỉ thêm phần lịch còn thiếu, không đụng tới việc nhà,
// dấu và tiền; mục nào khác thì giữ bản đang dùng và nhắc bố mẹ vào xem. Nhà còn trống thì nạp hết. Đang offline thì chờ, vì chưa biết nhà mình đang có những gì.
const LICH = ['timetables', 'lessons', 'stays', 'events'];
let seedChecked = false;
export const setSeedChecked = v => { seedChecked = v; };
export async function autoSeed() {
  if (seedChecked || !loaded || stale || store?.broken || deviceRole() !== 'parent') return; seedChecked = true;
  const mem = getSeedMem(); if (!mem?.pass || !crypto?.subtle) return;
  try {
    const f = await fetchSeed();
    if (seedVer(f) === mem.ver) return;
    const { json, ver } = await decryptSeed(mem.pass, f), file = readBackup(json);
    lockPast(true);
    const p = importPlan(file, { lich: true }), ops = importOps(p, new Set(['cu', 'thay'])).filter(o => p.moi || LICH.includes(o.g)), undo = change(ops);
    const khac = p.ops.filter(o => o.g === 'thay' && LICH.includes(o.col)).length;
    setSeedMem({ ...mem, ver });
    if (!ops.length && !khac) return;
    render();
    toast(p.moi ? 'Đã tự nạp lịch gia đình.' : `Lịch gia đình có bản mới${ops.length ? `: đã thêm ${ops.length} mục` : ''}${khac ? `, ${khac} mục khác bản đang dùng. Muốn đổi thì vào Gia đình, bấm Nạp lịch gia đình` : ''}.`,
      ops.length ? () => { undo(); toast('Đã hoàn tác, lịch như trước.'); } : undefined);
  } catch (e) {
    if (e.code === 'wrong') { setSeedMem(null); toast('Lịch gia đình đã đổi mật khẩu. Vào Gia đình để nạp lại.'); }
    else console.warn('Không tự nạp được lịch gia đình', e);
  }
}
export function seedForm() {
  openModal(`<h2>Nạp lịch gia đình</h2>
  <p class="muted small lead">Lịch của các con được lưu sẵn trong app dưới dạng mã hoá. Gõ mật khẩu gia đình để mở, xem trước rồi mới nạp.</p>
  <div class="fg ef">
    ${frow('Mật khẩu', `<input id="seedpass" class="input" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" placeholder="Gõ mật khẩu gia đình">`, { id: 'seedpass', cls: 'col' })}
    <div class="fr">${toggle('seedmem', 'Nhớ trên máy này <span class="fs">Tự thêm phần lịch còn thiếu khi lịch có bản mới</span>', true)}</div>
  </div>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="seed-load">Nạp lịch</button></div>`);
}
