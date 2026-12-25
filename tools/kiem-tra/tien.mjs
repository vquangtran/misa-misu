// Bộ kiểm tra tiền: chạy phần tính tiền của app (js/du-lieu.js, js/tai-khoan.js) ngay trong Node, không cần trình duyệt, với những nhà sinh ngẫu nhiên
// (các con, việc nhà, thời khoá biểu, lịch học thêm, mốc nghỉ, các con ở đâu, dấu, sổ tài khoản), rồi kiểm những điều lúc nào cũng phải đúng:
//   1. Số dư bằng tổng các dòng trong lịch sử tài khoản.
//   2. Sang ngày mới, chốt các ngày đã qua (lockPast) không đổi số dư, thưởng, chuỗi ngày: thấy sao chốt đúng như vậy.
//   3. Hôm nay thêm, sửa, xoá việc nhà, buổi học thêm, thời khoá biểu, mốc năm học, lịch các con ở đâu: thưởng các ngày và các tuần đã qua đứng yên.
//   4. Có --cu <thư mục js của bản cũ>: cùng một dữ liệu thì bản mới ra đúng số dư của bản cũ (cập nhật app không làm đổi tiền của con).
//   5. Nhập bản sao lưu (js/sao-luu.js): vào nhà trống hay nhà tạo lại thì số dư, thưởng, lịch sử y như nhà cũ; vào nhà đang dùng thì không mất dấu, khoản tiền nào,
//      không đổi tiền các ngày đã qua; mất dấu, mất khoản, mất cả một con thì nhập lại là đủ; nhà tạo lại đã dùng vài ngày thì cộng đủ cả hai phần; hoàn tác thì y như trước.
//   6. Xoá một con: không còn gì của con đó, tiền các ngày đã qua của những con khác đứng yên; hoàn tác thì y như trước. Xoá một việc rồi hoàn tác cũng vậy.
//
//   node tools/kiem-tra/tien.mjs [--lan 400] [--hat 1] [--cu <thư mục>] [--song <số tiến trình, mặc định bằng số nhân của máy>]
//
// Lấy bản cũ ra để so: git archive <commit> js | tar -x -C <thư mục tạm>, rồi --cu <thư mục tạm>/js.
// Gặp lỗi thì in hạt ngẫu nhiên của nhà đó: chạy lại đúng nhà đó bằng --hat <số> --lan 1.
import path from 'node:path';
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.TZ = 'Asia/Ho_Chi_Minh';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LAN = Number(arg('lan', 400)), HAT = Number(arg('hat', 1)), CU = arg('cu', ''), SONG = Math.min(LAN, Number(arg('song', Math.min(6, availableParallelism()))));
// Chia các nhà cho nhiều tiến trình chạy cùng lúc (mỗi tiến trình là chính file này với --song 1), rồi gộp mã thoát.
if (SONG > 1) {
  const moiCon = Math.ceil(LAN / SONG), con = [];
  for (let i = 0; i < SONG && i * moiCon < LAN; i++) con.push(new Promise(ok => spawn(process.execPath, [fileURLToPath(import.meta.url), '--song', '1', '--hat', String(HAT + i * moiCon), '--lan', String(Math.min(moiCon, LAN - i * moiCon)), ...(CU ? ['--cu', CU] : [])], { stdio: 'inherit' }).on('exit', c => ok(c ?? 1))));
  process.exit((await Promise.all(con)).some(Boolean) ? 1 : 0);
}
const JS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../js');

// ---------- đồng hồ, bộ nhớ, trang giả ----------
const RealDate = Date; let NOW = RealDate.now();
globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } };
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : el(), apply: () => el(), set: () => true, construct: () => el() });
globalThis.document = el(); globalThis.window = globalThis; globalThis.addEventListener = () => {};
globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => {}; globalThis.MutationObserver = class { observe() {} };
globalThis.location = { hash: '', search: '', origin: '', pathname: '', hostname: 'localhost' }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });

const nap = async dir => ({ D: await import(pathToFileURL(path.join(dir, 'du-lieu.js')).href), C: await import(pathToFileURL(path.join(dir, 'chung.js')).href), L: await import(pathToFileURL(path.join(dir, 'store.js')).href),
  T: await import(pathToFileURL(path.join(dir, 'tai-khoan.js')).href) });
const moi = await nap(JS), cu = CU ? await nap(path.resolve(CU)) : null, N = await import(pathToFileURL(path.join(JS, 'sao-luu.js')).href);
const { key, parse, addDays, weekStart, today } = moi.C;

// ---------- số ngẫu nhiên có hạt ----------
let seed = 1;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), hit = p => rnd() < p, pick = a => a[int(0, a.length - 1)];
const some = (a, p) => a.filter(() => hit(p)), atLeast = (a, p) => { const x = some(a, p); return x.length ? x : [pick(a)]; };
let dem = 0; const ma = p => `${p}${++dem}`;
const DAILY = [0, 1, 2, 3, 4, 5, 6], NOI = ['Nhà B4', '6th Element', 'Nhà ông bà'], T0 = parse('2026-10-05'); // một thứ Hai

// ---------- sinh một nhà ----------
const viec = (kids, dayMax) => {
  const kind = pick(['must', 'must', 'must', 'must', 'must', 'extra', 'fun']), money = kind === 'fun' ? 0 : kind === 'extra' ? 5000 : hit(0.7) ? 0 : pick([5000, 10000]);
  return { name: ma('Việc '), icon: '✅', kind, money, kids: atLeast(kids, 0.7), days: hit(0.55) ? DAILY.slice() : atLeast(DAILY, 0.45), order: int(0, 9), slot: pick(['sang', 'chieu', 'toi', '']),
    ...(hit(0.3) ? { perWeek: int(1, 6) } : {}), ...(hit(0.2) ? { claim: true } : {}), ...(hit(0.25) ? { prep: pick([true, 'school']) } : {}), ...(hit(0.2) ? { place: pick(NOI) } : {}),
    ...(hit(0.6) ? { since: key(addDays(T0, int(0, dayMax))) } : {}), ...(hit(0.12) ? { weeklyFrom: key(addDays(T0, 7 * int(0, 3))) } : {}), ...(hit(0.1) ? { unlock: true } : {}) };
};
const buoi = kids => ({ kid: pick(kids), day: int(0, 6), s: '18:00', e: '19:30', name: pick(['Toán', 'Tiếng Anh', 'Bơi']) });
const tkb = () => ({ days: hit(0.7) ? [1, 2, 3, 4, 5] : atLeast([1, 2, 3, 4, 5, 6], 0.6), rows: [{ s: '08:00', e: '08:45', d: Object.fromEntries(DAILY.filter(() => hit(0.85)).map(d => [d, 'Toán'])) }] });
const nghi = (kids, dayMax) => { const a = int(0, dayMax), b = a + (hit(0.3) ? int(1, 4) : 0); return { name: 'Nghỉ', icon: '🏖️', kind: hit(0.85) ? 'holiday' : 'event', off: pick(['school', 'lessons', 'both']), from: key(addDays(T0, a)), to: key(addDays(T0, b)), kids: hit(0.5) ? [] : [pick(kids)] }; };
const o = () => ({ day: hit(0.3) ? pick(NOI) : '', night: pick(NOI) });
function nha(dayMax) {
  const S = Object.fromEntries(moi.L.COLS.map(c => [c, {}])), kids = Array.from({ length: pick([1, 2, 2, 2, 3]) }, (_, i) => 'k' + i);
  kids.forEach((k, i) => {
    const day = hit(0.75), log = hit(0.3);
    S.kids[k] = { name: 'Bé ' + i, order: i, since: key(addDays(T0, int(0, 6))), ...(day ? { dayFrom: key(addDays(T0, 7 * int(0, 2))), dayBonus: 15000, ...(log ? { dbLog: [{ from: key(addDays(T0, int(5, 20))), amount: 20000, prev: 10000 }] } : {}) } : {}),
      ...(hit(0.7) ? { weekBonus: pick([35000, 0, 25000]) } : {}), ...(hit(0.2) ? { wbLog: [{ from: key(addDays(T0, 7)), amount: 35000, prev: 25000 }] } : {}) };
    if (hit(0.7)) S.timetables[k] = tkb();
  });
  for (let i = int(3, 10); i > 0; i--) S.chores[ma('c')] = viec(kids, dayMax);
  for (let i = int(0, 5); i > 0; i--) S.lessons[ma('l')] = buoi(kids);
  for (let i = int(0, 3); i > 0; i--) S.events[ma('e')] = nghi(kids, dayMax + 6);
  if (hit(0.5)) for (const wd of DAILY) if (hit(0.85)) S.stays[wd] = o();
  return { S, kids };
}
const khoan = kid => { const kind = pick(['bonus', 'penalty', 'fee', 'spend']); return { kid, kind, amount: (kind === 'bonus' ? 1 : -1) * 1000 * int(1, 40), note: 'Khoản', at: new Date().toISOString() }; };

// ---------- đọc kết quả ----------
// Thưởng, chuỗi việc của mọi ngày và mọi tuần đã qua, và số dư không tính phần của hôm nay, tuần này (còn đang thay đổi).
function quaKhu(M, S) {
  M.D.setData(S); M.D.clearMemo();
  const t = key(today()), wk = key(weekStart(today())), out = {};
  for (const id of Object.keys(S.kids)) {
    const days = [], db = M.D.dayBonuses(id), wb = M.D.weekBonuses(id);
    for (let d = M.D.kidSince(id); key(d) < t; d = addDays(d, 1)) days.push(`${key(d)}:${M.D.dayFull(id, d)}`);
    const cur = db.filter(x => x.dk === t).reduce((a, x) => a + x.amount, 0) + wb.filter(x => key(x.ws) === wk).reduce((a, x) => a + x.amount, 0);
    out[id] = { balance: M.D.balance(id) - cur, day: db.filter(x => x.dk < t).map(x => `${x.dk}+${x.amount}`).join(' '), week: wb.filter(x => key(x.ws) < wk).map(x => `${key(x.ws)}+${x.amount}`).join(' '), days: days.join(' ') };
  }
  return out;
}
// Cả phần của hôm nay: số dư, chuỗi ngày, thưởng.
const homNay = (M, S) => { M.D.setData(S); M.D.clearMemo(); return Object.fromEntries(Object.keys(S.kids).map(id => [id, `${M.D.balance(id)}|${M.D.streakOf(id)}|${M.D.dayBonusIn(id)}`])); };
const lech = (a, b) => { const out = []; for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) for (const f of Object.keys(a[id] || b[id] || {})) if (String(a[id]?.[f]) !== String(b[id]?.[f])) {
  const x = String(a[id]?.[f]).split(' '), y = String(b[id]?.[f]).split(' '); out.push(`${id}.${f}: ${x.filter(v => !y.includes(v)).join(' ') || '(không)'} → ${y.filter(v => !x.includes(v)).join(' ') || '(không)'}`); } return out; };

// ---------- một nhà, từng ngày ----------
const loi = [];
class Dung extends Error {}
const bao = (hat, viecGi, ds) => { loi.push({ hat, viecGi, ds }); throw new Dung(); };
const gio = (d, h, m = 0) => { NOW = new RealDate(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime(); };
// Đóng dấu những việc con thấy trong ngày d (thỉnh thoảng đóng dấu một việc bất kỳ), như bấm trên màn.
function dongDau(D, S, d, p) {
  for (const kid of Object.keys(S.kids)) {
    const l = D.choresFor(kid, d).filter(c => !D.isFun(c) && S.chores[c.id]); if (hit(0.03) && Object.keys(S.chores).length) { const id = pick(Object.keys(S.chores)); l.push({ id, ...S.chores[id] }); }
    for (const c of l) if (hit(p)) ghi(S, key(d), kid, c.id, hit(0.06) ? 0 : D.doneVal(c));
  }
}
let ghi = () => {};
function motNha(hat) {
  seed = hat * 7919; dem = 0; mem.clear(); loi.dang = '';
  const luc1 = int(10, 24), luc2 = luc1 + int(6, 16), { S, kids } = nha(luc2);
  gio(T0, 7);
  // Trước khi cập nhật: dùng bản cũ (có --cu) hoặc bản mới mà chưa chốt gì, có sửa lung tung.
  const M0 = cu || moi;
  ghi = (S, dk, kid, id, v) => { ((S.done[dk] = S.done[dk] || {})[kid] = S.done[dk][kid] || {})[id] = v; };
  for (let i = 0; i < luc1; i++) {
    const d = addDays(T0, i); gio(d, 20); M0.D.setData(S); M0.D.clearMemo(); dongDau(M0.D, S, d, pick([0.6, 0.9, 0.97]));
    if (hit(0.15)) S.ledger[ma('s')] = { kid: pick(kids), kind: 'reward', amount: -20000, note: 'Phiếu nghỉ', skip: key(d), at: new Date().toISOString() };
    if (hit(0.3)) S.ledger[ma('g')] = khoan(pick(kids));
    if (hit(0.25)) suaMot(S, kids, luc2, (c, id, v) => { if (v === null) delete S[c][id]; else S[c][id] = v; });
  }
  // Cập nhật app: mở bản mới trên cùng dữ liệu.
  const d0 = addDays(T0, luc1); gio(d0, 8);
  const { D } = moi, truoc = quaKhu(M0, structuredClone(S));
  mem.set('be-cham-ngoan-v1', JSON.stringify(S));
  let X = null; D.setLoaded(false); D.setStale(false);
  D.setStore(moi.L.localStore(data => { D.setData(data); X = data; D.setLoaded(true); D.clearMemo(); })); D.store.start();
  if (cu) { const l = lech(truoc, quaKhu(moi, X)); if (l.length) bao(hat, 'cập nhật app, chưa chốt', l); }
  D.lockPast();
  { const l = lech(truoc, quaKhu(moi, X)); if (l.length) bao(hat, cu ? 'cập nhật app rồi chốt' : 'chốt lần đầu', l); }
  for (const id of kids) for (let d = weekStart(D.kidSince(id)); d < today(); d = addDays(d, 1)) if (!Array.isArray(X.done[key(d)]?.[id]?.['~need'])) bao(hat, 'chốt lần đầu', [`${id} ${key(d)} chưa chốt`]);
  // Dùng bản mới thêm vài ngày.
  ghi = (S, dk, kid, id, v) => { D.setDone(dk, kid, id, v); };
  const lucLuu = int(luc1, luc2); let file = null;
  for (let i = luc1; i <= luc2; i++) {
    const d = addDays(T0, i); gio(d, 20); D.clearMemo();
    if (i === lucLuu) file = luu(X);
    for (let n = int(1, 4); n > 0; n--) {
      dongDau(D, X, d, 0.6); D.clearMemo();
      if (hit(0.2)) { const x = addDays(d, -int(1, 6)); dongDau(D, X, x, 0.3); D.clearMemo(); }
      if (hit(0.1)) D.put('ledger', ma('g'), khoan(pick(kids)));
      soDu(hat, D, kids, 'đóng dấu');
      if (hit(0.6)) {
        const a = quaKhu(moi, X); let what = '';
        suaMot(X, kids, luc2, (c, id, v) => { what = `${v === null ? 'xoá' : X[c][id] ? 'sửa' : 'thêm'} ${c}/${id}`; if (v === null) D.del(c, id); else D.put(c, id, v); });
        const l = lech(a, quaKhu(moi, X)); if (l.length) bao(hat, `${key(d)} ${what}`, l);
        soDu(hat, D, kids, what);
      }
    }
    // Cuối ngày thấy sao thì hôm sau mở app chốt đúng như vậy.
    gio(d, 23, 59); D.clearMemo(); const a = {}, dk = key(d);
    for (const id of kids) a[id] = { full: D.dayFull(id, d), balance: D.balance(id), db: D.dayBonusIn(id, dk, dk) };
    gio(addDays(d, 1), hit(0.8) ? 7 : 23); D.clearMemo(); const b0 = quaKhu(moi, X); if (hit(0.85)) D.lockPast(); D.clearMemo();
    { const l = lech(b0, quaKhu(moi, X)); if (l.length) bao(hat, `chốt ngày ${dk}`, l); }
    for (const id of kids) { const b = { full: D.dayFull(id, d), balance: D.balance(id) - (today().getDay() === 1 ? 0 : 0), db: D.dayBonusIn(id, dk, dk) };
      if (String(b.full) !== String(a[id].full) || b.db !== a[id].db || b.balance < a[id].balance) bao(hat, `sang ngày sau ${dk}`, [`${id}: ${JSON.stringify(a[id])} → ${JSON.stringify(b)}`]); }
  }
  thuNhap(hat, structuredClone(X), file, kids);
  thuXoa(hat, structuredClone(X), kids);
}

// ---------- xoá một con, xoá một việc ----------
function thuXoa(hat, X0, kids) {
  const { D } = moi, X = moApp(X0), y = canonS(X), y0 = JSON.stringify(X), truoc = quaKhu(moi, X), k = pick(kids);
  let undo = D.change(D.kidDelOps(k)); D.clearMemo();
  const sot = JSON.stringify(X).includes(`"${k}"`); if (sot) bao(hat, 'xoá một con', [`còn sót ${k}: ${moi.L.COLS.filter(c => JSON.stringify(X[c]).includes(`"${k}"`)).join(', ')}`]);
  { const { [k]: _, ...con } = truoc, l = lech(con, quaKhu(moi, X)); if (l.length) bao(hat, `xoá ${k}`, l); }
  soDu(hat, D, Object.keys(X.kids), 'xoá một con');
  undo(); D.clearMemo(); if (canonS(X) !== y) bao(hat, 'hoàn tác xoá con', khacGi(JSON.parse(y0), X));
  for (const id of some(Object.keys(X.chores), 0.4)) { undo = D.change([{ col: 'chores', id, data: null }]); D.clearMemo(); { const l = lech(truoc, quaKhu(moi, X)); if (l.length) bao(hat, `xoá việc ${id}`, l); } undo(); D.clearMemo(); if (canonS(X) !== y) bao(hat, 'hoàn tác xoá việc', khacGi(JSON.parse(y0), X)); }
}

// ---------- nhập bản sao lưu ----------
const luu = S => JSON.parse(JSON.stringify({ app: 'be-cham-ngoan', exportedAt: new Date().toISOString(), data: S }));
// So hai bộ dữ liệu, không kể thứ tự các khoá. Mục paid/viec-cu rỗng (đã thêm lại đủ các việc từng xoá) thì như không có.
const canonS = S => { const { 'viec-cu': cu, ...paid } = S.paid; return canon({ ...S, paid: Object.keys(cu || {}).length ? S.paid : paid }); };
const canon = v => Array.isArray(v) ? `[${v.map(canon)}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => k + ':' + canon(v[k]))}}` : JSON.stringify(v);
const khacGi = (A, B) => moi.L.COLS.flatMap(c => [...new Set([...Object.keys(A[c]), ...Object.keys(B[c])])].filter(id => canon(A[c][id]) !== canon(B[c][id])).map(id => `${c}/${id}: ${JSON.stringify(A[c][id])} → ${JSON.stringify(B[c][id])}`));
const trong = () => Object.fromEntries(moi.L.COLS.map(c => [c, {}]));
// Mở app trên dữ liệu S (chốt các ngày đã qua như khi mở thật); trả về S đang dùng.
function moApp(S) {
  const { D } = moi; let X = null; mem.clear(); mem.set('be-cham-ngoan-v1', JSON.stringify(S)); D.setLoaded(false); D.setStale(false);
  D.setStore(moi.L.localStore(data => { D.setData(data); X = data; D.setLoaded(true); D.clearMemo(); })); D.store.start(); D.lockPast(); D.clearMemo(); return X;
}
const TAT = new Set(['cu', 'thay']);
function nhap(X, j, off = TAT) { const { D } = moi; D.lockPast(true); const p = N.importPlan(N.readBackup(j)), undo = D.change(N.importOps(p, off)); D.lockPast(); D.clearMemo(); return { p, undo }; }
// Mọi thứ của từng con (cả hôm nay), theo tên con: số dư, thưởng, chuỗi ngày, số dòng lịch sử và tên các dòng.
const caNha = (D, X) => { D.clearMemo(); const q = quaKhu(moi, X); return Object.fromEntries(Object.entries(X.kids).map(([id, k]) => [k.name, { ...q[id], du: D.balance(id), chuoi: D.streakOf(id), dong: moi.T.statement(id).map(r => `${r.vnd}:${String(r.note).split(': ').map(x => x.split(', ').sort().join(',')).join(':').replaceAll(' ', '_')}`).sort().join(' ') }])); };
const dauCua = S => { const m = {}; for (const [dk, day] of Object.entries(S.done)) for (const [k, o] of Object.entries(day)) for (const [c, v] of Object.entries(o)) if (!c.includes('~')) m[`${dk} ${k} ${c}`] = v; return m; };
function doiMa(j, m) { let s = JSON.stringify(j); for (const [a, b] of Object.entries(m)) s = s.replaceAll(`"${a}"`, `"${b}"`); return JSON.parse(s); }
function thuNhap(hat, X0, file, kids) {
  const { D } = moi, day = luu(X0);
  // Vào nhà trống: y như nhà cũ.
  let X = moApp(X0); const goc = caNha(D, X);
  X = moApp(trong()); nhap(X, day); { const l = lech(goc, caNha(D, X)); if (l.length) bao(hat, 'nhập vào nhà trống', l); }
  // Vào nhà tạo lại (đã gõ tên con, có vài việc trùng tên, đã qua vài ngày): y như nhà cũ, không ra hai việc trùng tên.
  const lai = Object.fromEntries(kids.map(k => [k, 'n' + k])), nhaLai = trong(), wk = key(weekStart(today()));
  for (const k of kids) nhaLai.kids[lai[k]] = { name: X0.kids[k].name, order: 0, since: key(addDays(today(), -int(0, 3))), dayBonus: 15000, dayFrom: wk };
  for (const c of some(Object.values(X0.chores), 0.4)) nhaLai.chores[ma('m')] = { ...viec(kids, 0), name: c.name, kids: [lai[kids[0]]], since: key(addDays(today(), -int(0, 3))) };
  X = moApp(nhaLai); let r = nhap(X, day); { const l = lech(goc, caNha(D, X)); if (l.length) bao(hat, 'nhập vào nhà tạo lại', l); }
  { const t = Object.values(X.chores).map(c => c.name), g = Object.values(X0.chores).map(c => c.name); if (t.length !== g.length) bao(hat, 'nhập vào nhà tạo lại', [`việc: ${g.sort().join(' ')} → ${t.sort().join(' ')}`]); }
  r.undo(); D.clearMemo(); if (Object.keys(X.done).some(dk => Object.values(X.done[dk]).some(o => Object.keys(o).some(c => !c.includes('~'))))) bao(hat, 'hoàn tác ở nhà tạo lại', ['vẫn còn dấu']);
  // Vào chính nhà đang dùng, file cũ: không mất gì, tiền các ngày đã qua đứng yên, hoàn tác thì y như trước.
  X = moApp(X0); const truoc = quaKhu(moi, X), dau = dauCua(X), so = structuredClone(X.ledger), y = canonS(X), y0 = JSON.stringify(X);
  r = nhap(X, file); { const l = lech(truoc, quaKhu(moi, X)); if (l.length) bao(hat, 'nhập file cũ vào nhà đang dùng', l); }
  { const s = dauCua(X), l = Object.keys(dau).filter(k => s[k] !== dau[k]).concat(Object.keys(s).filter(k => !(k in dau))); if (l.length) bao(hat, 'nhập file cũ vào nhà đang dùng: dấu', l); if (canon(X.ledger) !== canon(so)) bao(hat, 'nhập file cũ vào nhà đang dùng', ['sổ tài khoản đổi']); }
  r.undo(); D.clearMemo(); if (canonS(X) !== y) bao(hat, 'hoàn tác nhập file cũ', khacGi(JSON.parse(y0), X));
  // Bật thêm nhóm thay theo file, việc đã xoá: tiền các ngày đã qua vẫn đứng yên.
  r = nhap(X, file, new Set()); { const l = lech(truoc, quaKhu(moi, X)); if (l.length) bao(hat, 'nhập file cũ, thay theo file', l); } r.undo(); D.clearMemo(); if (canonS(X) !== y) bao(hat, 'hoàn tác thay theo file', khacGi(JSON.parse(y0), X));
  // Mất dấu, mất khoản tiền, mất cả một con rồi nhập lại file vừa tải: đủ như trước.
  const hong = structuredClone(X); for (const day of Object.values(hong.done)) for (const o of Object.values(day)) for (const c of Object.keys(o)) if (!c.includes('~') && hit(0.3)) delete o[c];
  for (const id of Object.keys(hong.ledger)) if (hit(0.3)) delete hong.ledger[id];
  if (hit(0.4)) { const k = pick(kids); delete hong.kids[k]; delete hong.timetables[k]; for (const c of ['lessons', 'ledger']) for (const [id, x] of Object.entries(hong[c])) if (x.kid === k) delete hong[c][id]; for (const day of Object.values(hong.done)) delete day[k];
    for (const c of ['chores', 'events']) for (const [id, x] of Object.entries(hong[c])) if (x.kids.includes(k)) { if (x.kids.length > 1) hong[c][id] = { ...x, kids: x.kids.filter(y => y !== k) }; else delete hong[c][id]; } }
  X = moApp(hong); if (Object.keys(X.ledger).length || Object.keys(X.kids).some(D.firstDone)) { nhap(X, day); const l = lech(goc, caNha(D, X)); if (l.length) bao(hat, 'mất dữ liệu rồi nhập lại', l); }
  // Nhà tạo lại đã dùng một thời gian (sau ngày sao lưu) rồi mới nhập: số dư là tổng của hai bên.
  const goc2 = caNha(D, moApp(file.data)); gio(addDays(weekStart(today()), 7), 7); const cuBay = caNha(D, moApp(file.data)), d0 = today(), sau = trong();
  for (const k of kids) sau.kids[lai[k]] = { name: X0.kids[k].name, order: 0, since: key(d0), dayBonus: 20000, dayFrom: key(d0) };
  for (const c of some(Object.values(file.data.chores), 0.5)) sau.chores[ma('m')] = { ...c, kids: Object.values(lai), since: key(d0) };
  gio(d0, 20); X = moApp(sau); const g = ghi; ghi = (S, dk, kid, id, v) => D.setDone(dk, kid, id, v);
  for (let i = 0; i < 6; i++) { gio(addDays(d0, i), 20); D.lockPast(); D.clearMemo(); dongDau(D, X, today(), 0.95); if (hit(0.4)) D.put('ledger', ma('g'), khoan(pick(Object.values(lai)))); } ghi = g;
  D.lockPast(); D.clearMemo(); if (Object.keys(X.ledger).length || Object.keys(X.kids).some(D.firstDone)) {
    const a = caNha(D, X), f = caNha(D, moApp(file.data)); X = moApp(structuredClone(X)); nhap(X, file); const b = caNha(D, X);
    // Không tính phần của hôm nay: thêm việc của file vào lúc này thì hôm nay có thêm việc phải làm.
    for (const n of Object.keys(a)) if (b[n].balance !== a[n].balance + f[n].du) bao(hat, 'nhập vào nhà tạo lại đã dùng', [`${n}: đang có ${a[n].balance}, trong file ${f[n].du} (lúc sao lưu ${goc2[n].du}, đầu tuần sau ${cuBay[n].du}), nhập xong ${b[n].balance}`, ...lech({ x: { ngay: a[n].day, tuan: a[n].week } }, { x: { ngay: b[n].day, tuan: b[n].week } }), `trong file: ${f[n].day} | ${f[n].week}`]);
    soDu(hat, D, Object.keys(X.kids), 'nhập vào nhà tạo lại đã dùng');
  }
}
// Một lần sửa bất kỳ trong bảng việc hay lịch.
function suaMot(S, kids, dayMax, w) {
  const c = pick(['chores', 'chores', 'chores', 'chores', 'lessons', 'events', 'stays', 'timetables']), ids = Object.keys(S[c]);
  if (c === 'chores') { if (hit(0.25) || !ids.length) return w(c, ma('c'), { ...viec(kids, dayMax), since: key(today()) }); const id = pick(ids);
    if (hit(0.3)) return w(c, id, null); const { since, ...n } = viec(kids, dayMax); return w(c, id, { ...S[c][id], perWeek: undefined, claim: undefined, prep: undefined, place: undefined, weeklyFrom: undefined, ...n, name: S[c][id].name }); }
  if (c === 'lessons') return ids.length && hit(0.6) ? w(c, pick(ids), hit(0.5) ? null : buoi(kids)) : w(c, ma('l'), buoi(kids));
  if (c === 'events') return ids.length && hit(0.6) ? w(c, pick(ids), hit(0.5) ? null : nghi(kids, dayMax)) : w(c, ma('e'), nghi(kids, dayMax));
  if (c === 'stays') { const wd = String(int(0, 6)); return w(c, wd, S[c][wd] && hit(0.3) ? null : o()); }
  const k = pick(kids); return w(c, k, S[c][k] && hit(0.2) ? null : tkb());
}
// Số dư bằng tổng các dòng trong lịch sử, dòng nào cũng có tên.
function soDu(hat, D, kids, luc) {
  D.clearMemo(); if (!moi.T.statement) return;
  for (const id of kids) { const rows = moi.T.statement(id), s = rows.reduce((a, r) => a + r.vnd, 0); if (s !== D.balance(id)) bao(hat, luc, [`${id}: số dư ${D.balance(id)}, tổng lịch sử ${s}`]); }
}

const t0 = RealDate.now(); let xong = 0;
for (let i = 0; i < LAN && loi.length < 8; i++) { try { motNha(HAT + i); xong++; } catch (e) { if (!(e instanceof Dung)) { console.error(`Lỗi ở hạt ${HAT + i}:`, e); process.exit(1); } } }
for (const x of loi) { console.log(`\n✗ hạt ${x.hat}: ${x.viecGi}`); for (const l of x.ds.slice(0, 6)) console.log('    ' + l.slice(0, 600)); }
console.log(`\n${xong}/${LAN} nhà đúng${cu ? ', so với bản cũ' : ''}, ${((RealDate.now() - t0) / 1000).toFixed(1)} giây.`);
process.exit(loi.length ? 1 : 0);
