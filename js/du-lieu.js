// Lõi của app: trạng thái (dữ liệu S, UI, nơi lưu), ghi dữ liệu, máy của ai, tính tiền, thưởng, chuỗi ngày, và phần dữ liệu của
// lịch (thời khoá biểu, mốc năm học, học thêm, các con ở đâu, các buổi trong ngày). Không import màn nào.
// Biến trạng thái là biến let: module khác đọc được giá trị mới nhất nhưng không gán lại được, nên đổi bằng các hàm set… ở đây.
import { applyOps, COLS, undoOps, XOA } from './store.js';
import { addDays, dm, key, money, norm, nowMin, parse, toast, today, toMin, WDN, WEEK_ORDER, weekStart } from './chung.js';
import { PLACE_ALIAS, PLACE_NAMES } from './nha-minh.js';

// ---------- mức thưởng ----------
// Thưởng mỗi ngày con làm đủ mọi việc phải làm (con mới thêm, hoặc khi chuyển từ thưởng đủ tuần sang).
export const DAY_BONUS = 15000;
// Cách cũ: thưởng khi làm đủ mọi việc phải làm cả một tuần (Thứ Hai đến Chủ nhật). Con chưa chuyển sang thưởng theo ngày vẫn tính như vậy.
export const WEEK_BONUS = 35000;
// Con cũ chưa ghi mức thưởng tuần thì vẫn tính theo mức mặc định trước đây, để số dư không tự đổi.
const WEEK_BONUS_OLD = 25000;
// Trước đây app tính bằng sao. Dữ liệu cũ (sao) được quy đổi: 1 sao = 5.000đ.
const STAR_VND = 5000;

// ---------- trạng thái ----------
export let S = Object.fromEntries(COLS.map(c => [c, {}]));
export const UI = { view: 'hom-nay', date: today(), acctKid: null, acctKind: 'penalty', histAll: false, pendAll: false, wkOpen: false, kmWkOpen: false, slotOpen: {}, learn: 'tren-lop', truong: 'bai', todayMode: 'day', todayKid: null, secOpen: {}, gridWs: null, planNext: false, tkbKid: null, tkbDay: null, km: { on: false, kid: null }, kmDate: null, sheet: false };
export let store = null, loaded = false, stale = false, family = null;
// Module khác không gán lại được biến của module này: đổi S, store, loaded, stale, family (mã gia đình), RO bằng các hàm dưới đây.
export const setData = v => { S = v; }, setStore = v => { store = v; }, setLoaded = v => { loaded = v; }, setStale = v => { stale = v; }, setFamilyCode = v => { family = v; };
// Đang vẽ cho con xem (mục Học tập ở màn của con): các nút thêm, sửa không hiện.
export let RO = false;
export const setRO = v => { RO = v; };
// Mã lớp, khi máy này đang mở bằng link của cô (màn của cô, ?lop=…).
export let TEACH = null;
export const setTeach = v => { TEACH = v; };
export const FAMILY_KEY = 'be-cham-ngoan-family';
// Mã nhà do chính máy này tạo (hoặc bố mẹ đã nhận là nhà mới). Nhà mới mà trống thì mời thêm con; nhà vào bằng link mà trống thì hỏi lại link (app.js).
const NEW_KEY = 'misa-misu-nha-moi';
export const isNewFamily = () => { try { return localStorage.getItem(NEW_KEY) === family; } catch (e) { return true; } };
export const setNewFamily = v => { try { localStorage.setItem(NEW_KEY, v); } catch (e) {} };
export const getFamily = () => { try { return localStorage.getItem(FAMILY_KEY); } catch (e) { return null; } };
export const setFamily = v => { try { v ? localStorage.setItem(FAMILY_KEY, v) : localStorage.removeItem(FAMILY_KEY); } catch (e) {} };
// Máy này của ai, nhớ theo từng gia đình: 'parent' (bố mẹ) hoặc mã của một con. Chỉ có tác dụng khi nhà đã đặt mã PIN bố mẹ.
const ROLE_KEY = 'be-cham-ngoan-role';
const roleMap = () => { try { return JSON.parse(localStorage.getItem(ROLE_KEY) || '{}') || {}; } catch (e) { return {}; } };
export const getRole = () => roleMap()[family || 'local'] || null;
export const setRole = v => { try { const m = roleMap(); if (v) m[family || 'local'] = v; else delete m[family || 'local']; localStorage.setItem(ROLE_KEY, JSON.stringify(m)); } catch (e) {} };

export function writeErr(e) {
  const c = e && e.code;
  if (c === 'permission-denied') toast('Không có quyền lưu. Kiểm tra Firestore Rules (xem README).');
  else if (c === 'resource-exhausted') toast('Đã hết hạn mức miễn phí hôm nay của Firebase.');
  else toast('Chưa lưu được. Kiểm tra mạng rồi thử lại.');
  console.error(e);
}
// Ghi không chờ: Firestore tự lưu tạm khi mất mạng và gửi lại sau.
// Những nhóm quyết định ngày nào con phải làm việc gì: sửa hay xoá một mục trong đó thì chốt các ngày đã qua trước (lockPast), để tiền thưởng cũ không đổi.
const SHAPES = ['chores', 'timetables', 'lessons', 'stays', 'events'];
const before = ops => { if (ops.some(o => SHAPES.includes(o.col))) lockPast(true); for (const o of ops) if (o.col === 'chores' && o.data === null) keepGone(o.id); };
const write = (ops, hong) => ops.length ? Promise.resolve(store.many(ops)).catch(e => { if (hong) hong(); writeErr(e); }) : Promise.resolve();
export const put = (col, id, data) => { before([{ col, id, data }]); Promise.resolve(store.put(col, id, data)).catch(writeErr); };
export const del = (col, id) => { before([{ col, id, data: null }]); Promise.resolve(store.del(col, id)).catch(writeErr); };
export const setDone = (d, kid, chore, val) => { Promise.resolve(store.setDone(d, kid, chore, val)).catch(writeErr); };
// Ghi nhiều mục một lần (xem many ở store.js). Trả về hàm hoàn tác: gọi thì dữ liệu về như trước khi ghi.
export function change(ops) {
  if (!ops.length) return () => {};
  const gone = { ...S.paid[GONE_ID] }; before(ops); const back = undoOps(S, ops);
  // Tên ghi lại khi xoá việc (viec-cu) cũng về như trước: thêm lại việc đã xoá rồi hoàn tác, hay xoá việc rồi hoàn tác.
  for (const o of ops) if (o.col === 'chores' && (gone[o.id] || S.paid[GONE_ID]?.[o.id])) back.push({ col: 'paid', id: GONE_ID, data: { [o.id]: gone[o.id] || XOA }, merge: true });
  write(ops); return () => { before(back); write(back); };
}
// Tính f() như thể dữ liệu của nhà là D (ví dụ một file sao lưu), không ghi gì.
export function inData(D, f) { const keep = S; S = D; memo = {}; try { return f(); } finally { S = keep; memo = {}; } }
// Nếu ghi ops thì f() ra sao (ví dụ số dư): tính trên một bản chép.
export const whatIf = (ops, f) => { const D = Object.fromEntries(Object.entries(S).map(([c, m]) => [c, { ...m }])); applyOps(D, ops); return inData(D, f); };

// ---------- việc nhà, tiền, thưởng, chuỗi ngày ----------
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name), 'vi');
export const kidsList = () => Object.entries(S.kids).map(([id, k]) => ({ id, ...k })).sort(byOrder);
export const choresList = () => Object.entries(S.chores).map(([id, c]) => ({ id, ...c })).sort(byOrder);
// Mục giá (trang Quy định): { name, icon, kind: 'merit' | 'gift' | 'penalty' | 'fee', price (đồng; phí sử dụng là đồng mỗi 30 phút (FEE_MIN); phiếu thưởng giá 0 là miễn phí),
//   all: true = phạt mất hết tiền đang có, week: true = phạt mất tiền cả tuần: tiền việc nhà và tiền thưởng từ Thứ Hai tới lúc phạt }.
// Mục cũ chỉ có cost (sao) và không có kind là phiếu thưởng.
export const priceKind = r => ['penalty', 'fee', 'merit'].includes(r.kind) ? r.kind : 'gift';
// Phí sử dụng tính cho mỗi FEE_MIN phút dùng: giá của mục là đồng mỗi 30 phút, dùng 1 giờ trừ gấp đôi.
export const FEE_MIN = 30, FEE_UNIT = '/30 phút';
// Mua theo từng FEE_STEP phút (15 phút là nửa giá 30 phút).
export const FEE_STEP = 15;
// Mỗi mục phí sử dụng, mỗi con mua tối đa FEE_DAY_MAX phút một ngày (con tự mua lẫn bố mẹ ghi hộ).
export const FEE_DAY_MAX = 60;
// Số phút con đã mua của một mục trong ngày d: các khoản phí có rid là mục đó (khoản đã huỷ thì không còn trong sổ).
export const feeMinsOn = (kidId, rid, d = today()) => { const dk = key(d);
  return Object.values(S.ledger).filter(l => l.kid === kidId && l.kind === 'fee' && l.rid === rid && l.at && key(new Date(l.at)) === dk).reduce((a, l) => a + (Number(l.mins) || Math.round((Number(l.qty) || 0) * 60)), 0); };
export const priceVnd = r => r.price != null ? Math.max(0, Number(r.price) || 0) : (Number(r.cost) || 0) * STAR_VND;
export const pricesList = kind => Object.entries(S.rewards).map(([id, r]) => ({ id, ...r })).filter(r => !kind || priceKind(r) === kind)
  .sort((a, b) => (a.all ? 2 : a.week ? 1 : 0) - (b.all ? 2 : b.week ? 1 : 0) || priceVnd(a) - priceVnd(b) || String(a.name).localeCompare(String(b.name), 'vi'));
// Việc nhà: { name, icon, money (đồng), kids, days, order,
//   kind: 'must' (việc mỗi ngày: money = 0 là Việc phải làm, money > 0 là Việc được thưởng) | 'extra' (Việc làm thêm)
//         | 'fun' (Việc thích làm, không cộng tiền, mở khoá khi xong việc phải làm),
//   slot: 'sang' | 'chieu' | 'toi' | '' , time: "HH:MM", by: true = phải xong trước giờ đó, minutes,
//   perWeek: số lần mỗi tuần (ngày nào trong `days` cũng được), steps: [danh sách con],
//   variants: [nội dung xen kẽ], shared: true = việc chung, một con đánh dấu là tính cho cả nhà,
//   prep: true = chỉ hiện vào hôm trước ngày con có buổi học thêm (chuẩn bị sách vở, nộp bài tập), prep: 'school' = chỉ hiện vào hôm trước ngày con đi học,
//   place: tên nơi = chỉ hiện vào ngày các con ở đó (theo lịch Các con ở đâu), ví dụ hút bụi chỉ ở 6th Element,
//   unlock: true = việc mở khoá: phải xong việc này trong ngày thì việc thích làm mới mở (ví dụ đọc sách 30 phút),
//   readLog: true = bấm xong thì con phải ghi đã đọc gì, bao nhiêu trang (ví dụ đọc sách 30 phút; lưu ở done, khoá choreId + '~r'),
//   imp: true = việc quan trọng, xếp vào nhóm Việc quan trọng ở đầu mỗi buổi (màn Hôm nay và màn của con),
//   claim: true = ai làm trước thì tính: một con làm thì con kia không phải làm nữa, cùng làm thì tính cả hai và chia đều tiền }
export const isFun = c => c.kind === 'fun';
export const isExtra = c => c.kind === 'extra';
export const isMust = c => !isFun(c) && !isExtra(c);
// Tiền của một việc. Việc cũ chỉ có số sao thì quy đổi theo STAR_VND.
export const choreVnd = c => isFun(c) ? 0 : c.money != null ? Math.max(0, Math.round(Number(c.money) || 0)) : (Number(c.stars) || 1) * STAR_VND;
// done lưu số tiền nhận được. Giá trị nhỏ hơn 100 là dữ liệu cũ tính bằng sao; 0.5 là "đã làm" với việc không cộng tiền từng lần.
export const doneVnd = v => { v = Number(v) || 0; return v <= 0 ? 0 : v >= 100 ? v : Number.isInteger(v) ? v * STAR_VND : 0; };
export const doneVal = c => choreVnd(c) || 0.5;
// Sổ tài khoản: mục mới ghi amount (đồng), mục cũ ghi delta (sao).
export const ledgerVnd = l => l.amount != null ? Number(l.amount) || 0 : (Number(l.delta) || 0) * STAR_VND;
export const weekBonusOf = k => k.weekBonus != null ? Math.max(0, Number(k.weekBonus) || 0) : WEEK_BONUS_OLD;
// Thưởng theo ngày: k.dayFrom là thứ Hai của tuần bắt đầu thưởng theo ngày, k.dayBonus là số tiền mỗi ngày đủ việc.
// Các tuần trước k.dayFrom (và con chưa có k.dayFrom) vẫn tính thưởng đủ tuần như cũ, để số dư đã có không đổi.
export const isDaily = k => !!k?.dayFrom;
export const dayBonusOf = k => Math.max(0, Number(k?.dayBonus) || 0);
// Thưởng của ngày dk. k.dbLog ghi mỗi lần đổi số tiền: [{ from: ngày bắt đầu áp dụng, amount, prev }], các ngày đã qua giữ nguyên.
export function dayBonusAt(k, dk) {
  if (!k?.dayFrom || dk < k.dayFrom) return 0;
  const log = Array.isArray(k.dbLog) ? k.dbLog : [];
  let amt = log.length ? log[0].prev : dayBonusOf(k);
  for (const e of log) if (e.from <= dk) amt = e.amount;
  return Math.max(0, Number(amt) || 0);
}
// Số tiền thưởng đang áp dụng của con (theo ngày hoặc theo tuần), và câu mô tả dùng trong các dòng giải thích.
const bonusOf = k => isDaily(k) ? dayBonusOf(k) : weekBonusOf(k);
const bonusRule = k => !bonusOf(k) ? '' : isDaily(k) ? `ngày nào làm đủ việc thì thưởng ${money(bonusOf(k))}` : `làm đủ cả tuần thì thưởng ${money(bonusOf(k))}`;
// Hai con thưởng khác nhau thì ghi rõ mức nào của con nào.
export const bonusRules = kids => { const by = new Map(); for (const k of kids) { const r = bonusRule(k); if (r) by.set(r, [...(by.get(r) || []), k.name]); }
  return [...by].map(([r, ten]) => by.size > 1 || ten.length < kids.length ? `${r} (${ten.join(', ')})` : r).join('; '); };
// Việc phải làm (kind 'must', money 0): không cộng tiền từng lần, quyết định thưởng ngày đủ việc hoặc thưởng đủ tuần.
export const isWeekly = c => isMust(c) && !choreVnd(c);
// c.weeklyFrom: thứ Hai của tuần việc này bắt đầu là việc phải làm (khi chuyển từ việc được thưởng sang), để các tuần trước giữ nguyên cách tính cũ.
// Việc mới thêm (c.since) cũng chỉ là việc phải làm từ tuần được thêm.
const weeklyIn = (c, wk) => isWeekly(c) && (!c.weeklyFrom || c.weeklyFrom <= wk) && (!c.since || key(weekStart(parse(c.since))) <= wk);
// Trong tuần wk con này có việc phải làm (money 0) nào không. Nhà chưa có (dữ liệu cũ) thì mọi việc mỗi ngày đều tính là phải làm, như trước đây.
const hasWeekly = (kidId, wk) => memoize('hw' + kidId + wk, () => choresList().some(c => (c.kids || []).includes(kidId) && weeklyIn(c, wk)));
export const reqIn = (c, kidId, wk) => isMust(c) && (!hasWeekly(kidId, wk) || weeklyIn(c, wk));
// c.since: ngày thêm việc. Trước ngày đó việc này chưa có, để thêm việc mới không làm hỏng chuỗi ngày và thưởng của các tuần đã qua.
export const onDay = (c, d) => (c.days || []).includes(d.getDay()) && (!c.since || key(d) >= c.since);
// Thưởng đủ tuần của tuần bắt đầu ngày wsKey. k.wbLog ghi mỗi lần đổi số tiền: [{ from: thứ Hai của tuần bắt đầu áp dụng, amount, prev }],
// để đổi mức thưởng thì chỉ tính từ tuần đó, các tuần đã qua giữ nguyên.
export function weekBonusAt(k, wsKey) {
  const log = Array.isArray(k.wbLog) ? k.wbLog : [];
  let amt = log.length ? log[0].prev : weekBonusOf(k);
  for (const e of log) if (e.from <= wsKey) amt = e.amount;
  return Math.max(0, Number(amt) || 0);
}
export const perWeekOf = c => Math.max(0, Math.min(7, Number(c.perWeek) || 0));
export const isDone = (d, kid, chore) => (Number(S.done[key(d)]?.[kid]?.[chore]) || 0) > 0;
export const stepMask = (d, kid, chore) => Number(S.done[key(d)]?.[kid]?.[chore + '~s']) || 0;
// Việc đọc sách (readLog): con ghi đã đọc gì, bao nhiêu trang khi bấm xong. { what, pages } hoặc null.
export const readLogOf = (d, kid, chore) => { const x = S.done[typeof d === 'string' ? d : key(d)]?.[kid]?.[chore + '~r']; return x && typeof x === 'object' && x.what ? x : null; };
// Lần ghi gần nhất của con cho việc này (để điền sẵn tên sách đang đọc dở).
export const lastReadLog = (kid, chore) => { for (const dk of Object.keys(S.done).sort().reverse()) { const x = readLogOf(dk, kid, chore); if (x) return x; } return null; };
// Số lần đã làm trong tuần chứa ngày d: tính đến hết ngày d, hoặc chỉ những ngày trước d.
export function weekCount(kid, c, d, beforeOnly = false) {
  const ws = weekStart(d), dk = key(d); let n = 0;
  for (let i = 0; i < 7; i++) { const x = addDays(ws, i), xk = key(x); if (beforeOnly ? xk >= dk : xk > dk) break; if (isDone(x, kid, c.id)) n++; }
  return n;
}
// Việc "X lần mỗi tuần" hiện mỗi ngày cho tới khi đủ số lần (ngày đã làm thì vẫn hiện).
// Việc chỉ có vào hôm trước (c.prep). true: hôm sau con có buổi học thêm cần chuẩn bị (prepLessons; trừ ngày nghỉ cả học thêm trong Mốc năm học).
// 'school': hôm sau con đi học (theo thời khoá biểu, trừ ngày nghỉ trong Mốc năm học; chưa nhập thời khoá biểu thì tính Thứ Hai đến Thứ Sáu).
const schoolTomorrow = (kidId, d) => { const x = addDays(d, 1); return tkbOf(kidId) ? !!schoolOn(kidId, x) : !holidayOn(kidId, x) && x.getDay() >= 1 && x.getDay() <= 5; };
export const prepFor = (c, kidId, d) => !c.prep || (c.prep === 'school' ? schoolTomorrow(kidId, d) : prepLessons(kidId, d).length > 0);
// Các buổi học thêm của hôm sau mà tối ngày d phải chuẩn bị (sách vở, nộp bài tập). Trước đây tính cả buổi thể thao, năng khiếu (xem oldWay).
const needPrep = (l, d) => oldWay(d) || lessonHw(l);
export const prepLessons = (kidId, d) => lessonsAt(kidId, addDays(d, 1)).filter(l => needPrep(l, d));
// Hôm sau lẽ ra đi học (theo thời khoá biểu, chưa có thì Thứ Hai đến Thứ Sáu) mà nghỉ học chính: trả về mốc nghỉ, không thì null.
const schoolBreak = (kidId, d) => { const x = addDays(d, 1), h = holidayOn(kidId, x), t = tkbOf(kidId); return h && (t ? schoolDay(t, x.getDay()) : x.getDay() >= 1 && x.getDay() <= 5) ? h : null; };
// Hôm sau lẽ ra có buổi học thêm cần chuẩn bị mà nghỉ học thêm: trả về mốc nghỉ.
const lessonBreak = (kidId, d) => { const x = addDays(d, 1), h = lessonsOffOn(kidId, x); return h && lessonsOn(kidId, x.getDay()).some(l => needPrep(l, d)) ? h : null; };
// Việc chuẩn bị cho hôm sau (c.prep) mà hôm sau nghỉ: { h: mốc nghỉ, what: 'school' | 'lessons' }. Việc này hiện mờ, không cần làm.
export const prepBreak = (c, kidId, d) => { const h = !c.prep ? null : c.prep === 'school' ? schoolBreak(kidId, d) : lessonBreak(kidId, d); return h ? { h, what: c.prep === 'school' ? 'school' : 'lessons' } : null; };
// Mục con chỉ áp dụng khi hôm sau đi học: dòng kết thúc bằng "(mai đi học)". Hôm sau không đi học thì mục đó không hiện và không phải tick.
const STEP_SCHOOL = /\s*\((?:khi\s+)?(?:mai|hôm sau)\s+đi học\)\s*$/i;
export const stepText = x => String(x).replace(STEP_SCHOOL, '').trim();
// Các mục con của việc c mà con phải tick trong ngày d. t: chữ hiện ra, i: vị trí trong c.steps (cũng là bit trong mặt nạ đã tick, nên không đổi khi có mục bị ẩn).
export const stepsOf = (c, kidId, d) => (c.steps || []).filter(Boolean).map((x, i) => ({ t: stepText(x), i, school: STEP_SCHOOL.test(x) })).filter(x => x.t && (!x.school || schoolTomorrow(kidId, d)));
// Các mục con để hiện: thêm mục "(mai đi học)" mà hôm sau nghỉ học chính, đánh dấu off (hiện mờ, không phải tick, không tính vào stepsOf).
export const stepsShow = (c, kidId, d) => { const br = schoolBreak(kidId, d), on = stepsOf(c, kidId, d); if (!br) return on;
  return (c.steps || []).filter(Boolean).map((x, i) => ({ t: stepText(x), i, school: STEP_SCHOOL.test(x) })).filter(x => x.t).map(x => on.some(y => y.i === x.i) ? x : { ...x, off: true }).filter(x => !x.off || x.school); };
export const stepsAll = list => list.reduce((m, x) => m | (1 << x.i), 0);
// Phạt tăng nặng (r.again): lần đầu trong tuần trừ r.price, từ lần thứ hai trong cùng tuần (Thứ Hai đến Chủ nhật) trừ r.again.
// Mỗi lần phạt ghi mã mục (ledger.rid) để đếm.
export const penaltyTimes = (rid, kidId, d = today()) => { const a = key(weekStart(d)), b = key(addDays(weekStart(d), 6)); return Object.values(S.ledger).filter(l => l.kid === kidId && l.rid === rid && l.at && key(new Date(l.at)) >= a && key(new Date(l.at)) <= b).length; };
export const againVnd = r => r.kind === 'penalty' && !r.all && !r.week ? Math.max(0, Math.round(Number(r.again) || 0)) : 0;
export const penaltyVnd = (r, kidId) => againVnd(r) && penaltyTimes(r.id, kidId) > 0 ? againVnd(r) : priceVnd(r);
// Ngày d làm được việc c không: đúng thứ, việc chuẩn bị cho hôm sau thì hôm sau có đi học (học thêm), việc ở một nơi thì các con ở đó.
const canDo = (c, kidId, d) => onDay(c, d) && prepFor(c, kidId, d) && placeOk(c, d);
// Các việc của con trong ngày d. Ngày đã chốt (needOf): việc phải làm lấy theo danh sách đã chốt, việc khác theo bảng việc hiện tại,
// thêm mọi việc con đã đóng dấu hôm đó, kể cả việc sau này đã đổi ngày, đổi người hay đã xoá.
export function choresFor(kidId, d) {
  const f = needOf(kidId, d), more = (c, n) => !n || isDone(d, kidId, c.id) || weekCount(kidId, c, d, true) < n;
  const live = choresList().filter(c => (c.kids || []).includes(kidId) && canDo(c, kidId, d) && more(c, perWeekOf(c)));
  if (!f) return live;
  const wk = key(weekStart(d)), must = f.filter(x => (!x.pw || x.left) && more(x, x.pw)), have = new Set(must.map(x => x.id));
  const did = Object.keys(S.done[key(d)]?.[kidId] || {}).filter(id => !id.includes('~') && isDone(d, kidId, id));
  const rest = new Set([...live.filter(c => !reqIn(c, kidId, wk)).map(c => c.id), ...did].filter(id => !have.has(id)));
  return [...must.map(x => needChore(x, kidId, d)), ...[...rest].map(choreOf)].sort(byOrder);
}
// Việc chuẩn bị cho hôm sau mà hôm sau nghỉ (prepBreak): không nằm trong choresFor, không tính tiến độ, chỉ hiện mờ ở màn Hôm nay.
export const choresOff = (kidId, d) => choresList().filter(c => (c.kids || []).includes(kidId) && onDay(c, d) && placeOk(c, d) && !isExtra(c) && prepBreak(c, kidId, d));
// Ngày con dùng phiếu "Một ngày không làm việc nhà": việc phải làm được miễn (làm thì vẫn có tiền).
export const skipEntry = (kidId, d) => memoize('skips', () => { const m = {}; for (const l of Object.values(S.ledger)) if (l.skip) m[l.kid + '|' + l.skip] = l; return m; })[kidId + '|' + key(d)] || null;
export const skipOn = (kidId, d) => !!skipEntry(kidId, d);
// Việc ai làm trước thì tính (c.claim): mỗi ngày là một việc của cả nhà. claimers: các con đã làm trong ngày d;
// takenBy: những con khác đã làm khi con này chưa làm; claimVal: tiền mỗi con nhận khi n con cùng làm.
export const claimers = (c, d) => c.claim ? (c.kids || []).filter(x => S.kids[x] && isDone(d, x, c.id)) : [];
export const takenBy = (c, kidId, d) => c.claim && !isDone(d, kidId, c.id) ? claimers(c, d).filter(x => x !== kidId) : [];
export const claimVal = (c, n) => n > 1 && choreVnd(c) ? Math.max(100, Math.round(choreVnd(c) / n)) : doneVal(c);
// Việc phải làm của con trong ngày d: tính vào tiến độ ngày, chuỗi ngày và thưởng ngày đủ việc (hoặc thưởng đủ tuần).
// Việc "ai làm trước thì tính" đã có con khác làm thì con này không phải làm nữa.
// Việc X lần mỗi tuần chỉ phải làm khi không thể để sang ngày khác nữa (dueOn), hoặc đã làm hôm đó.
export function mustFor(kidId, d) {
  if (skipOn(kidId, d)) return [];
  const f = needOf(kidId, d), wk = key(weekStart(d));
  const l = f ? f.filter(x => !x.pw || (x.left && dueNow(kidId, x.id, d, x.pw, x.left))).map(x => needChore(x, kidId, d)).sort(byOrder)
    : choresFor(kidId, d).filter(c => reqIn(c, kidId, wk) && dueOn(c, kidId, d));
  return l.filter(c => !takenBy(c, kidId, d).length);
}
// ---------- việc X lần mỗi tuần: hôm nào phải làm ----------
// Phải làm trong ngày d khi số lần còn thiếu không ít hơn số ngày còn làm được trong tuần, tính cả ngày d (left): bỏ hôm đó là không đủ số lần được nữa.
const dueNow = (kidId, id, d, pw, left) => { if (isDone(d, kidId, id)) return true; const n = weekCount(kidId, { id }, d, true); return n < pw && pw - n >= left; };
// Các ngày trước ngày nhà mình dùng cách tính mới (caidat.chot, ghi ở lockPast) giữ cách cũ, để tiền thưởng đã có không đổi. Cách cũ khác ở hai chỗ:
// việc X lần mỗi tuần thì ngày nào chưa đủ số lần cũng phải làm (left luôn là 1); việc chuẩn bị cho buổi học thêm thì tính cả buổi thể thao, năng khiếu (needPrep).
const oldWay = d => key(d) < (S.paid?.[SETTINGS_ID]?.chot || '9999');
const leftOn = (c, kidId, d) => {
  if (oldWay(d)) return 1;
  let n = 0; for (let x = d; ; x = addDays(x, 1)) { if (canDo(c, kidId, x)) n++; if (x.getDay() === 0) return n; }
};
// Việc c trong ngày d có thuộc loại phải làm không (reqOn), và hôm đó đã phải làm chưa (dueOn; việc X lần mỗi tuần có thể để sang ngày khác).
export const reqOn = (c, kidId, d) => { const f = needOf(kidId, d); return f ? f.some(x => x.id === c.id && (!x.pw || x.left)) : reqIn(c, kidId, key(weekStart(d))); };
export const dueOn = (c, kidId, d) => { const x = needOf(kidId, d)?.find(x => x.id === c.id), pw = x ? x.pw : perWeekOf(c); return !pw || dueNow(kidId, c.id, d, pw, x ? x.left : leftOn(c, kidId, d)); };
// Ngày d có giao việc c cho con không (ô của bảng Cả tuần và bản in kế hoạch tuần): đúng ngày của việc, hoặc có trong danh sách đã chốt của ngày đó.
export const schedOn = (c, kidId, d) => { const f = needOf(kidId, d), x = f?.find(x => x.id === c.id); return f && (x || reqIn(c, kidId, key(weekStart(d)))) ? !!x && (!x.pw || x.left > 0) : canDo(c, kidId, d); };

// ---------- chốt việc phải làm của các ngày đã qua ----------
// Thưởng ngày đủ việc, thưởng đủ tuần và chuỗi ngày tính từ việc phải làm của từng ngày, mà việc phải làm suy ra từ bảng việc, thời khoá biểu, lịch học thêm,
// mốc năm học, lịch các con ở đâu. Để sửa hay xoá một thứ hôm nay không làm đổi tiền của các ngày cũ, mỗi ngày đã qua được chốt lại:
// done[ngày][con]['~need'] là danh sách việc phải làm của con hôm đó, mỗi việc một chuỗi "<mã việc>", kèm "|" và ghi chú nếu có:
//   c = ai làm trước thì tính; 3/2 = việc 3 lần mỗi tuần, tính cả hôm đó còn 2 ngày làm được (Chủ nhật ghi mọi việc X lần mỗi tuần, hôm đó không làm được thì ghi 3/0).
// Chỉ chốt phải làm những gì, không chốt kết quả: đóng dấu muộn, bỏ dấu, dùng phiếu nghỉ cho ngày cũ vẫn tính lại như thường.
// Ngày chưa chốt (từ hôm đó chưa máy bố mẹ nào mở app) thì tính theo bảng việc hiện tại.
export const NEED = '~need';
const needOf = (kidId, d) => { const dk = key(d); return memoize('nd' + kidId + dk, () => {
  const l = dk < key(today()) ? S.done[dk]?.[kidId]?.[NEED] : null; if (!Array.isArray(l)) return null;
  return l.map(x => { const [id, f = ''] = String(x).split('|'), m = /^(c?)(?:(\d+)\/(\d+))?$/.exec(f) || []; return { id, claim: !!m[1], pw: Number(m[2]) || 0, left: Number(m[3]) || 0 }; });
}); };
// Một việc theo mã, kể cả việc đã xoá (gone): tên, hình, tiền ghi lại lúc xoá ở paid/viec-cu (keepGone), để ngày cũ và lịch sử vẫn gọi đúng tên.
export const GONE_ID = 'viec-cu';
export const choreOf = id => S.chores[id] ? { id, ...S.chores[id] } : { name: 'Việc đã xoá', icon: '✅', money: 0, kind: 'must', kids: [], days: [], order: 9999, ...(S.paid?.[GONE_ID]?.[id] || {}), id, gone: true };
// Việc phải làm đã chốt, dạng như một việc của choresFor. Các con đã làm hôm đó được tính là người của việc, dù sau này đổi người.
const needChore = (x, kidId, d) => { const c = choreOf(x.id);
  return { ...c, kind: isMust(c) ? c.kind : 'must', perWeek: x.pw, claim: x.claim, kids: [...new Set([...(c.kids || []), kidId, ...Object.keys(S.kids).filter(y => isDone(d, y, x.id))])] }; };
function needList(kidId, d) {
  const wk = key(weekStart(d)), sun = d.getDay() === 0, away = c => Object.keys(S.kids).some(y => y !== kidId && !(c.kids || []).includes(y) && isDone(d, y, c.id));
  return choresList().filter(c => (c.kids || []).includes(kidId) && reqIn(c, kidId, wk)).map(c => {
    const pw = perWeekOf(c), ok = canDo(c, kidId, d); if (!ok && !(pw && sun && (!c.since || c.since <= key(d)))) return '';
    // Việc ai làm trước thì tính mà chỉ có con nay không còn được giao đã làm: đang tính là con này chưa làm, chốt đúng như vậy.
    const f = (c.claim && (takenBy(c, kidId, d).length || !away(c)) ? 'c' : '') + (pw ? `${pw}/${ok ? leftOn(c, kidId, d) : 0}` : '');
    return c.id + (f ? '|' + f : '');
  }).filter(Boolean);
}
// Chốt mọi ngày đã qua chưa chốt của từng con, từ đầu tuần con bắt đầu. Chỉ máy của bố mẹ làm, khi mở app và khi sang ngày mới, lúc dữ liệu đã tải mới từ máy chủ;
// force: ngay trước khi chính máy này sửa bảng việc hay lịch (put, del), kể cả lúc đang offline.
// Máy chủ đã từ chối nội dung nào (chotHong) thì không tự gửi lại nội dung đó: dữ liệu nhận về vẫn thiếu như cũ, cứ thế gửi lại là lặp mãi, treo máy và hết hạn mức.
let chotHong = '';
export function lockPast(force) {
  if (TEACH || !loaded || !store || store.broken || (stale && !force) || deviceRole() !== 'parent' || !Object.keys(S.kids).length) return;
  const ops = lockOps(), gui = JSON.stringify(ops); if (!ops.length || (!force && gui === chotHong)) return;
  write(ops, () => { chotHong = gui; }); memo = {};
}
// Các mục cần ghi để chốt. Bản sao lưu đang nhập cũng được chốt bằng hàm này (readBackup trong sao-luu.js).
export function lockOps() {
  const end = today(), days = {}, ops = [];
  for (const kidId of Object.keys(S.kids)) for (let d = weekStart(kidSince(kidId)), i = 0; d < end && i < 3660; d = addDays(d, 1), i++)
    if (!needOf(kidId, d)) (days[key(d)] = days[key(d)] || {})[kidId] = { [NEED]: needList(kidId, d) };
  for (const [dk, day] of Object.entries(days)) ops.push({ col: 'done', id: dk, data: day, merge: true });
  if (!S.paid?.[SETTINGS_ID]?.chot) ops.push({ col: 'paid', id: SETTINGS_ID, data: { chot: key(end) }, merge: true });
  return ops;
}
// Các mục cần ghi để xoá hẳn một con cùng mọi thứ của con đó. Việc nhà và mốc chung thì chỉ bỏ con ra; việc không còn con nào vẫn giữ (Quy định ghi là chưa giao cho ai).
// Số dư, thưởng các ngày đã qua của những con khác đứng yên: việc ai làm trước thì tính mà hôm đó chỉ con này làm thì các con khác vẫn không phải làm.
// Việc đó mà là việc X lần mỗi tuần thì chỉ miễn hôm đó (left = 0), không bỏ hẳn: số lần của cả tuần lấy theo danh sách của ngày Chủ nhật (weekStats).
export function kidDelOps(id) {
  const ops = [], bo = (col, x) => ops.push({ col, id: x, data: null }), con = l => (l || []).includes(id), rest = l => l.filter(k => k !== id);
  for (const [dk, day] of Object.entries(S.done)) if (day?.[id]) {
    const x = { [id]: XOA }, did = k => c => Number(day[k]?.[c]) > 0, only = c => did(id)(c) && !Object.keys(day).some(k => k !== id && S.kids[k] && did(k)(c));
    for (const [k, m] of Object.entries(day)) if (k !== id && Array.isArray(m?.[NEED])) {
      const l = m[NEED].flatMap(v => { const [c, f = ''] = String(v).split('|'); return !f.startsWith('c') || !only(c) ? [v] : f === 'c' ? [] : [`${c}|${f.replace(/\d+$/, '0')}`]; });
      if (String(l) !== String(m[NEED])) x[k] = { [NEED]: l };
    }
    ops.push({ col: 'done', id: dk, data: x, merge: true });
  }
  for (const col of ['lessons', 'tasks', 'goals', 'ledger', 'paid']) for (const [x, v] of Object.entries(S[col])) if (v?.kid === id || (col === 'paid' && x.startsWith(id + '_'))) bo(col, x);
  for (const [x, v] of Object.entries(S.events)) if (con(v.kids)) rest(v.kids).length ? ops.push({ col: 'events', id: x, data: { kids: rest(v.kids) }, merge: true }) : bo('events', x);
  for (const [x, v] of Object.entries(S.chores)) if (con(v.kids)) ops.push({ col: 'chores', id: x, data: { kids: rest(v.kids) }, merge: true });
  if (S.timetables[id]) bo('timetables', id);
  bo('kids', id); return ops;
}
// Trước khi xoá một việc đã từng có dấu hoặc đã nằm trong ngày được chốt: ghi lại tên, hình, tiền và loại.
export const goneInfo = c => ({ name: c.name || '', icon: c.icon || '', money: choreVnd(c), kind: isMust(c) ? 'must' : c.kind });
function keepGone(id) {
  const c = S.chores[id]; if (!c) return;
  if (Object.values(S.done).some(day => Object.values(day || {}).some(m => m && (id in m || (m[NEED] || []).some(x => String(x).split('|')[0] === id)))))
    write([{ col: 'paid', id: GONE_ID, data: { [id]: goneInfo(c) }, merge: true }]);
}
// Nội dung xen kẽ: lần làm thứ n dùng variants[n % số nội dung].
export function variantOf(c, kid, d) {
  const v = (c.variants || []).map(x => String(x).trim()).filter(Boolean); if (!v.length) return '';
  const dk = key(d); let n = 0;
  for (const [k2, day] of Object.entries(S.done)) if (k2 < dk && Number(day?.[kid]?.[c.id]) > 0) n++;
  return v[n % v.length];
}
// Tính lại sau mỗi lần dữ liệu đổi (xoá trong render).
let memo = {};
export const memoize = (k, f) => (k in memo ? memo[k] : (memo[k] = f()));
export const clearMemo = () => { memo = {}; };
// Tiền kiếm được từ việc nhà, từ ngày a đến ngày b (khoá "YYYY-MM-DD", không bắt buộc).
export function earned(kidId, a = '', b = '9999') {
  let s = 0;
  for (const [dk, day] of Object.entries(S.done)) {
    if (dk < a || dk > b) continue;
    const m = day && day[kidId]; if (m) for (const [k2, v] of Object.entries(m)) if (!k2.includes('~')) s += doneVnd(v);
  }
  return s;
}
// Các tuần con làm đủ mọi việc phải làm: [{ ws, amount }]. Tuần hiện tại được tính khi đã đủ.
export function weekBonuses(kidId) {
  return memoize('wb' + kidId, () => {
    const k = S.kids[kidId]; if (!k) return [];
    const first = firstDone(kidId);
    const start = weekStart(k.since ? parse(k.since) : first ? parse(first) : today()), end = weekStart(today()), out = [];
    for (let ws = start, i = 0; ws <= end && i < 520; ws = addDays(ws, 7), i++) {
      const st = weekStats({ id: kidId, ...k }, ws);
      if (k.dayFrom && key(ws) >= k.dayFrom) break;
      const amt = weekBonusAt(k, key(ws));
      if (amt && st.possible && st.done >= st.possible) out.push({ ws, amount: amt });
    }
    return out;
  });
}
// Các ngày con làm đủ mọi việc phải làm, từ khi thưởng theo ngày: [{ d, dk, amount }]. Hôm nay được tính khi đã đủ.
export function dayBonuses(kidId) {
  return memoize('db' + kidId, () => {
    const k = S.kids[kidId]; if (!k?.dayFrom) return [];
    const from = kidSince(kidId), start = parse(k.dayFrom) > from ? parse(k.dayFrom) : from, end = today(), out = [];
    for (let d = start, i = 0; d <= end && i < 3660; d = addDays(d, 1), i++) {
      const amt = dayBonusAt(k, key(d));
      if (amt && dayFull(kidId, d) === true) out.push({ d, dk: key(d), amount: amt });
    }
    return out;
  });
}
export const slotName = v => (SLOTS.find(x => x[0] === (v || '')) || SLOTS[3])[1];
// Tiền thưởng ngày đủ việc từ ngày a đến ngày b (khoá "YYYY-MM-DD").
export const dayBonusIn = (kidId, a = '', b = '9999') => dayBonuses(kidId).reduce((s, x) => s + (x.dk >= a && x.dk <= b ? x.amount : 0), 0);
// Tiền con được thưởng trong tuần chứa ngày d, tính tới hết ngày d: tiền việc nhà, thưởng ngày đủ việc, thưởng thêm,
// trừ phần đã bị phạt "mất tiền cả tuần" trước đó (ledger.wipe = thứ Hai của tuần).
export function weekGain(kidId, d = today()) {
  const a = key(weekStart(d)), b = key(d);
  let s = earned(kidId, a, b) + dayBonusIn(kidId, a, b);
  for (const l of Object.values(S.ledger)) {
    if (l.kid !== kidId) continue;
    if (l.wipe === a) s += ledgerVnd(l);
    else if (l.kind === 'bonus' && l.at) { const lk = key(new Date(l.at)); if (lk >= a && lk <= b) s += ledgerVnd(l); }
  }
  return Math.max(0, s);
}
export function balance(kidId) {
  return memoize('bal' + kidId, () => {
    let s = earned(kidId);
    for (const l of Object.values(S.ledger)) if (l.kid === kidId) s += ledgerVnd(l);
    for (const w of weekBonuses(kidId)) s += w.amount;
    for (const x of dayBonuses(kidId)) s += x.amount;
    return s;
  });
}
export function weekStats(kid, ws) {
  const sun = addDays(ws, 6), f = needOf(kid.id, sun);
  let possible = 0, done = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(ws, i); for (const c of mustFor(kid.id, d)) if (!perWeekOf(c)) { possible++; if (isDone(d, kid.id, c.id)) done++; } }
  // Việc X lần mỗi tuần tính X lần, không tính theo từng ngày. Tuần đã chốt thì lấy theo danh sách của ngày Chủ nhật.
  const pw = f ? f.filter(x => x.pw) : choresList().filter(c => perWeekOf(c) && (c.kids || []).includes(kid.id) && reqIn(c, kid.id, key(ws)) && (!c.since || c.since <= key(sun))).map(c => ({ id: c.id, pw: perWeekOf(c) }));
  for (const x of pw) { possible += x.pw; done += Math.min(x.pw, weekCount(kid.id, x, sun)); }
  return { possible, done };
}
// Ngày đủ việc: true / false, 'skip' (dùng phiếu nghỉ) hoặc 'none' (không có việc phải làm).
export const dayFull = (kidId, d) => { if (skipOn(kidId, d)) return 'skip'; const l = mustFor(kidId, d); return l.length ? l.every(c => isDone(d, kidId, c.id)) : 'none'; };
// Ngày đầu tiên con có dấu (danh sách đã chốt không tính là dấu), và ngày con bắt đầu dùng app.
export const firstDone = kidId => memoize('fd' + kidId, () => Object.keys(S.done).filter(dk => Object.keys(S.done[dk]?.[kidId] || {}).some(x => x !== NEED)).sort()[0]);
export const kidSince = kidId => { const k = S.kids[kidId]; const first = firstDone(kidId); const a = k?.since && (!first || k.since < first) ? k.since : first; return a ? parse(a) : today(); };
// Chuỗi ngày liên tiếp làm đủ việc phải làm (ngày nghỉ, ngày không có việc thì bỏ qua). Hôm nay chưa xong thì chưa làm đứt chuỗi.
export function streakOf(kidId) {
  return memoize('st' + kidId, () => {
    const from = kidSince(kidId); let n = 0, d = today();
    if (dayFull(kidId, d) !== true) d = addDays(d, -1);
    for (let i = 0; i < 400 && d >= from; i++, d = addDays(d, -1)) { const f = dayFull(kidId, d); if (f === true) n++; else if (f === false) break; }
    return n;
  });
}
export const kidName = id => S.kids[id]?.name || 'Bé';
export const modeLabel = k => isDaily(k) ? (dayBonusOf(k) ? `mỗi ngày làm đủ việc được thưởng ${money(dayBonusOf(k))}` : 'không có thưởng ngày đủ việc') : weekBonusOf(k) ? `làm đủ việc cả tuần được thưởng ${money(weekBonusOf(k))}` : 'không có thưởng đủ tuần';
export function ageOf(k, at = today()) {
  if (!k.birthday) return null;
  const b = parse(k.birthday);
  let a = at.getFullYear() - b.getFullYear();
  if (at.getMonth() < b.getMonth() || (at.getMonth() === b.getMonth() && at.getDate() < b.getDate())) a--;
  return a >= 0 ? a : null;
}
export const isBirthday = (k, d) => { if (!k.birthday) return false; const b = parse(k.birthday); return b.getDate() === d.getDate() && b.getMonth() === d.getMonth(); };

// ---------- thời khoá biểu và mốc năm học ----------
export const tkbOf = kidId => { const t = S.timetables[kidId]; return t && Array.isArray(t.rows) ? t : null; };
export const tkbDays = t => (Array.isArray(t.days) && t.days.length ? t.days : [1, 2, 3, 4, 5]).map(Number).sort();
// Các tiết có môn trong một thứ, kèm giờ vào và giờ tan.
export function schoolDay(t, wd) {
  if (!t || !tkbDays(t).includes(wd)) return null;
  const list = t.rows.map((r, i) => ({ i, s: r.s, e: r.e, subj: String((r.d || {})[wd] || '').trim() })).filter(x => x.subj);
  if (!list.length) return null;
  return { list, start: list[0].s, end: list[list.length - 1].e, subjects: [...new Set(list.map(x => x.subj))] };
}
// Buổi học tiếp theo sau ngày d, bỏ qua những ngày nghỉ trong Mốc năm học.
export function nextSchool(t, d, kidId) {
  for (let i = 1; i <= 31; i++) {
    const x = addDays(d, i), info = kidId && holidayOn(kidId, x) ? null : schoolDay(t, x.getDay());
    if (info) return { date: x, info, label: i === 1 ? 'Ngày mai' : i < 7 ? WDN(x.getDay()) : `${WDN(x.getDay())} ${dm(x)}` };
  }
  return null;
}
// Ngày nghỉ chưa ghi lý do thì tên là kiểu nghỉ hiện tại (offLabel), dù lúc lưu ghi tên gì.
export const eventsList = () => Object.entries(S.events || {}).map(([id, e]) => ({ id, ...e, ...(offNoWhy(e) ? { name: offLabel(e) } : {}), to: e.to && e.to > e.from ? e.to : e.from }))
  .filter(e => e.from).sort((a, b) => a.from.localeCompare(b.from) || String(a.name).localeCompare(String(b.name), 'vi'));
const forKid = (e, kidId) => !(e.kids || []).length || e.kids.includes(kidId);
export const eventsOf = kidId => eventsList().filter(e => forKid(e, kidId));
// Tên hiện ra của một mốc: lịch thi có ghi môn thì là "Toán · Kiểm tra học kì I".
export const eventTitle = e => e.kind === 'exam' && e.subj ? `${e.subj} · ${e.name}` : e.name;
// Ngày nghỉ nghỉ những gì (e.off): 'school' nghỉ học chính (mặc định), 'lessons' chỉ nghỉ học thêm, 'both' nghỉ cả hai.
// Dữ liệu cũ ghi noLessons: true là nghỉ cả hai.
export const OFF_KINDS = [['school', 'Nghỉ học chính'], ['lessons', 'Nghỉ học thêm'], ['both', 'Nghỉ cả hai']];
export const offOf = e => ['school', 'lessons', 'both'].includes(e?.off) ? e.off : e?.noLessons ? 'both' : 'school';
export const offLabel = e => OFF_KINDS.find(x => x[0] === offOf(e))[1];
// Ngày nghỉ chưa ghi lý do: tên bỏ trống, hoặc chỉ là kiểu nghỉ app tự điền lúc lưu (kể cả tên của các bản trước).
const OFF_NAMES = ['', 'nghỉ học', 'nghỉ học thêm', 'nghỉ học, nghỉ học thêm', 'nghỉ học chính', 'nghỉ cả hai', 'ngày nghỉ'];
export const offNoWhy = e => e?.kind === 'holiday' && OFF_NAMES.includes(norm(e.name));
// "Nghỉ học thêm: Nghỉ lễ" (lb: chữ đứng trước); chưa ghi lý do thì chỉ ghi lb.
export const offWhy = (e, lb = offLabel(e)) => offNoWhy(e) || norm(e.name) === norm(lb) ? lb : `${lb}: ${e.name}`;
const holidaysOn = (kidId, d) => { const dk = key(d); return eventsOf(kidId).filter(e => e.kind === 'holiday' && e.from <= dk && dk <= e.to); };
// Ngày nghỉ học chính (ở trường) của con.
export const holidayOn = (kidId, d) => holidaysOn(kidId, d).find(e => offOf(e) !== 'lessons') || null;
export const schoolOn = (kidId, d) => holidayOn(kidId, d) ? null : schoolDay(tkbOf(kidId), d.getDay());

// ---------- học thêm ----------
// Mỗi buổi học thêm là một mục riêng: { kid, day: 0..6, s, e, name, hw }.
// hw: buổi này cần chuẩn bị tối hôm trước không (sách vở, nộp bài tập), bố mẹ chọn ở form. Chưa chọn thì theo tên: buổi thể thao, năng khiếu là không cần.
const PLAY = /(^|\s)(bóng|bơi|nhảy|múa|dance|piano|đàn|guitar|nhạc|hát|vẽ|mĩ thuật|mỹ thuật|võ|karate|taekwondo|cờ|cầu lông|tennis|yoga)(\s|$)/;
export const lessonHw = l => typeof l?.hw === 'boolean' ? l.hw : !PLAY.test(norm(l?.name));
export const lessonsList = () => Object.entries(S.lessons || {}).map(([id, l]) => ({ id, ...l, day: Number(l.day) }))
  .filter(l => S.kids[l.kid] && toMin(l.s) !== null && toMin(l.e) !== null)
  .sort((a, b) => WEEK_ORDER.indexOf(a.day) - WEEK_ORDER.indexOf(b.day) || toMin(a.s) - toMin(b.s) || (S.kids[a.kid].order ?? 0) - (S.kids[b.kid].order ?? 0));
export const lessonsOf = kidId => lessonsList().filter(l => l.kid === kidId);
export const lessonsOn = (kidId, wd) => lessonsOf(kidId).filter(l => l.day === wd);
// Ngày nghỉ học thêm: mốc Nghỉ học nghỉ học thêm hoặc cả hai. Ngày đó không có buổi học thêm nào.
export const lessonsOffOn = (kidId, d) => holidaysOn(kidId, d).find(e => offOf(e) !== 'school') || null;
// Các buổi học thêm của con trong ngày d (theo thứ, trừ ngày nghỉ cả học thêm).
export const lessonsAt = (kidId, d) => lessonsOffOn(kidId, d) ? [] : lessonsOn(kidId, d.getDay());
export const lessonMin = l => Math.max(0, toMin(l.e) - toMin(l.s));

// ---------- các con ở đâu ----------
// stays: id = thứ ("0".."6"), { day: ban ngày ở đâu (bỏ trống = đi học / như buổi tối), night: tối ngủ ở đâu }.
export const placeName = p => { const v = String(p || '').normalize('NFC').trim().replace(/\s+/g, ' '); return (PLACE_ALIAS.find(([re]) => re.test(v)) || [, v])[1]; };
// Viết thường chữ "nhà" ở giữa câu, giữ nguyên tên riêng ("6th Element").
export const placeLow = p => placeName(p).replace(/^nhà(?=\s)/i, 'nhà');
export const placeNames = () => [...new Set([...PLACE_NAMES, ...Object.values(S.stays || {}).flatMap(x => [x.day, x.night]), ...lessonsList().map(l => l.at)]
  .map(placeName).filter(Boolean))];
// Những nơi các con ở trong ngày d: buổi sáng (chỗ ngủ đêm qua, hoặc chỗ ghi ban ngày) và buổi tối. Chưa ghi lịch thì trả về [].
const placesOn = d => { const st = stayInfo(d.getDay()); return st ? [...new Set([st.day || st.from, st.night].filter(Boolean).map(x => x.toLowerCase()))] : []; };
// Việc chỉ làm ở một nơi (c.place): chỉ hiện vào ngày các con ở đó. Ngày chưa ghi các con ở đâu thì vẫn hiện.
const placeOk = (c, d) => { const p = placeName(c.place).toLowerCase(), on = p ? placesOn(d) : []; return !p || !on.length || on.includes(p); };
const stayOf = wd => { const x = (S.stays || {})[String(wd)]; return x && (x.day || x.night) ? x : null; };
export const hasStays = () => [0, 1, 2, 3, 4, 5, 6].some(stayOf);
export const shortPlace = p => placeName(p).replace(/^nhà\s+/i, '').replace(/^./, c => c.toUpperCase());
// Thông tin trong ngày: ban ngày, buổi tối, và có đổi nhà so với tối hôm trước không.
export function stayInfo(wd) {
  const x = stayOf(wd); if (!x) return null;
  const prev = stayOf((wd + 6) % 7), night = placeName(x.night), day = placeName(x.day), from = placeName(prev?.night);
  const moved = !!(night && from && from.toLowerCase() !== night.toLowerCase());
  return { day, night, moved, from };
}
// Con đang ở đâu lúc này: tối (từ 17:00) ở chỗ ngủ đêm nay, ban ngày ở chỗ ghi ban ngày, nếu không ghi thì vẫn ở chỗ ngủ đêm qua.
export function stayNow(wd) {
  const st = stayInfo(wd); if (!st) return null;
  const evening = nowMin() >= 17 * 60, here = evening ? st.night || st.day : st.day || st.from || st.night;
  return here ? { here, next: !evening && st.night && st.night.toLowerCase() !== here.toLowerCase() ? st.night : '' } : null;
}
// Hôm nay: "📍 Đang ở 6th Element · tối nay về nhà ông bà". Ngày khác: "📍 Ở 6th Element", ngày đổi nhà "🔁 Về nhà ông bà".
export function stayLine(wd, isToday = false) {
  const st = stayInfo(wd); if (!st) return '';
  if (isToday) { const n = stayNow(wd); return n ? `📍 Đang ở ${placeLow(n.here)}${n.next ? ` · tối nay về ${placeLow(n.next)}` : ''}` : ''; }
  const where = st.night || st.day; if (!where) return '';
  return `${st.moved ? '🔁 Về' : '📍 Ở'} ${placeLow(where)}${st.day && st.night && st.day.toLowerCase() !== st.night.toLowerCase() ? ` (ban ngày ở ${placeLow(st.day)})` : ''}`;
}

// ---------- dòng thời gian trong ngày ----------
export const SLOTS = [['sang', 'Buổi sáng', '🌅'], ['chieu', 'Buổi chiều', '☀️'], ['toi', 'Buổi tối', '🌙'], ['', 'Lúc nào cũng được', '🕒']];
export const slotAt = m => m < 12 * 60 ? 'sang' : m < 18 * 60 ? 'chieu' : 'toi';
export const choreSlot = c => toMin(c.time) !== null ? slotAt(toMin(c.time)) : (c.slot || '');

// ---------- vẽ lại màn hình, con đang xem ----------
let raf = 0;
// Hàm vẽ cả màn hình do phần khởi động đặt (setDraw), để phần lõi không phải import các màn.
let drawFn = () => {};
export const setDraw = f => { drawFn = f; };
export const render = () => { memo = {}; cancelAnimationFrame(raf); raf = requestAnimationFrame(drawFn); };
// Màn Hôm nay xem từng con một: chọn con ở hàng trên cùng, máy nhớ lần chọn gần nhất.
export const TODAY_KID = 'misa-misu-today-kid';
export function todayKid(kids = kidsList()) {
  if (!S.kids[UI.todayKid]) { let v = null; try { v = localStorage.getItem(TODAY_KID); } catch (e) {} UI.todayKid = S.kids[v] ? v : kids[0]?.id || null; }
  return kids.find(k => k.id === UI.todayKid) || kids[0] || null;
}

// ---------- máy của ai: bố mẹ hay con ----------
// Nhà đặt mã PIN bố mẹ thì mỗi máy phải chọn một lần: máy của bố mẹ (nhập PIN, thấy và sửa mọi thứ) hay máy của một con
// (chỉ thấy phần của con đó, kiểu Chế độ cho bé; con làm được gì: KID_ACTS trong thao-tac.js). Mã PIN lưu dạng băm trong nhóm `paid`
// (nhóm đã có sẵn trong Rules nên không phải dán lại Rules).
// Đây là khoá ở giao diện: ai có mã gia đình vẫn đọc được dữ liệu trên Firestore, nên không thay cho việc giữ kín link mời.
export const SETTINGS_ID = 'caidat';
export const pinHash = () => S.paid?.[SETTINGS_ID]?.pin || null;
// Mã khôi phục đã băm (dùng khi quên mã PIN, xem gia-dinh.js).
export const pinMa = () => S.paid?.[SETTINGS_ID]?.pinMa || null;
// 'parent': toàn quyền. Mã của một con: máy của con đó. 'ask': nhà có PIN mà máy này chưa chọn. 'wait': máy của con, đang chờ dữ liệu.
export function deviceRole() {
  const r = getRole(), kid = r && r !== 'parent';
  if (!loaded) return kid ? 'wait' : 'parent';
  if (!pinHash()) return kid && stale ? 'wait' : 'parent';
  if (r === 'parent') return 'parent';
  return kid && S.kids[r] ? r : 'ask';
}

// iPhone/iPad: app trên màn hình chính có bộ nhớ riêng, tách khỏi Safari, nên phải mang mã gia đình (và mã của con,
// nếu là máy của con) theo địa chỉ mở app. Giữ ?gd=...&con=... trên thanh địa chỉ; iOS không được nạp manifest
// (xem phần khởi động trong app.js) nên "Thêm vào MH chính" lưu đúng địa chỉ đang hiện và biểu tượng mở thẳng vào gia đình, đúng phần của con.
export function keepFamilyInUrl() {
  if (!family) return;
  const r = getRole(), url = location.origin + location.pathname + '?gd=' + encodeURIComponent(family) + (r && r !== 'parent' ? '&con=' + encodeURIComponent(r) : '');
  if (location.origin + location.pathname + location.search !== url) history.replaceState(null, '', url + location.hash);
}
