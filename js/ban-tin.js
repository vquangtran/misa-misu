// Bản tin sáng. Của bố mẹ: một trang tóm tắt cả nhà (việc cần bố làm, các con 7 ngày qua, lịch hôm nay, bài cần nộp và lịch thi,
// sổ học của cô, tiền kiếm được, mục tiêu tiết kiệm, một lời khen). Chỉ tóm tắt: mỗi dòng bấm sang đúng chỗ của nó để duyệt, sửa, đóng tiền.
// Máy bố mẹ mở app lần đầu trong ngày, trước 12:00, thì tự mở bản tin (app.js); xem lại ở menu ⋯ của Hôm nay. Là một cách xem của
// màn Hôm nay (UI.todayMode 'tin'), như Xem cả tuần.
// Của con (viewKidTin, cuối file): một trang cho riêng con trên màn của con (UI.kmTin), tự mở trên máy của con lần đầu mỗi sáng.
import { addDays, CHEV, daysTo, dm, dueLabel, esc, hm, key, money, nowMin, parse, PREV, today, toMin, WD, WDN, WDS } from './chung.js';
import { balance, choresList, dayBonusAt, dayBonusIn, dayFull, earned, eventsOf, eventTitle, holidayOn, isBirthday, isDone, isExtra, isFun, kidName, kidSince, kidsList, ledgerVnd,
  lessonsAt, lessonsOffOn, lessonsOn, mustFor, offWhy, readLogOf, S, schoolOn, slotAt, stayLine, streakOf, tkbOf, UI, weekGain } from './du-lieu.js';
import { ava, bar, noKids, tintOf } from './giao-dien.js';
import { dueOff, examMinor, examPlan, examWatch, placeTxt, studySoon, tasksList, tasksSoon } from './hoc-tap.js';
import { bookName, classesList, classesOf, feeOf, paidOf, soFees, soOf } from './so-hoc.js';
import { buyList, buyName, buyWhen, earnPlan, extraAsks, extraVnd, funAsks, goalProgress, lateAsks, pendingList } from './tai-khoan.js';
import { dayPlan, soTodayRow } from './hom-nay.js';

// ---------- bản tin tự mở mỗi sáng ----------
// Máy nhớ ngày đã xem bản tin. Bản tin tự mở khi mở app lần đầu trong ngày, trước 12:00; xem xong (bấm sang Hôm nay hay chỗ khác) thì hôm đó không tự mở nữa.
const TIN_KEY = 'misa-misu-ban-tin';
export const tinSeen = () => { try { localStorage.setItem(TIN_KEY, key(today())); } catch (e) {} };
export function tinDue() {
  if (nowMin() >= 12 * 60 || !kidsList().length) return false;
  try { return localStorage.getItem(TIN_KEY) !== key(today()); } catch (e) { return false; }
}

// ---------- mảnh dùng chung ----------
// Một dòng bấm được: có href thì là link (sang tab khác), không thì là nút (data-act).
const nav = (attr, ic, t, s = '', side = '') => { const tag = /href=/.test(attr) ? 'a' : 'button';
  return `<${tag} class="item nav" ${attr}><span class="ico">${ic}</span><span class="txt"><span class="t">${t}</span>${s ? `<span class="s">${s}</span>` : ''}</span>${side}${CHEV}</${tag}>`; };
const side = (html, cls = '') => `<b class="tin-side num ${cls}">${html}</b>`;
const toKid = kid => `data-act="tin-kid" data-kid="${esc(kid)}"`;
const toLearn = (tab, kid = '') => `href="#lich-hoc" data-act="tkb-go" data-tab="${tab}" data-kid="${esc(kid)}"`;
// Tiêu đề một phần, bấm để sang chỗ của nó (giống Bài cần nộp ở màn Hôm nay).
const head = (ic, label, cnt = '', link = '') => `<div class="slot-h">${link
  ? `<a class="slot-pill" ${link}>${ic}<span>${label}</span>${cnt !== '' ? `<i class="num">${cnt}</i>` : ''}${CHEV}</a>`
  : `<span class="slot-pill">${ic}<span>${label}</span>${cnt !== '' ? `<i class="num">${cnt}</i>` : ''}</span>`}</div>`;
const part = (cls, h, body) => `<section class="slot tin-part ${cls}">${h}${body}</section>`;
const dayShort = dk => `${WDS[parse(dk).getDay()]} ${dm(parse(dk))}`;

// ---------- cần bố làm ----------
// Những gì đang chờ bố: duyệt (thành tích, việc tự do, việc ngày cũ, việc thích làm, việc làm thêm con xin), thêm thời gian con đã mua,
// học phí tháng trước chưa đóng, lịch thi sắp tới chưa có kế hoạch ôn tập, buổi học thêm hôm nay chưa có người đưa đón.
function needRows() {
  const rows = [], t = today(), tk = key(t), mk = tk.slice(0, 7), wait = 'Chờ bố duyệt';
  for (const x of lateAsks()) { const c = S.chores[x.chore];
    rows.push(nav(toKid(x.kid), esc(c.icon || '✅'), `${esc(kidName(x.kid))} xin đóng dấu: ${esc(c.name)}`, `${wait} · quên đóng dấu ${esc(dayShort(x.d))}`)); }
  for (const l of pendingList()) rows.push(nav(toKid(l.kid), esc(l.icon || (l.free ? '💪' : '🏅')), `${esc(kidName(l.kid))} ${l.free ? 'báo đã làm' : 'báo thành tích'}: ${esc(l.note || 'Thành tích')}`,
    wait, side(`+${money(l.ask)}`, 'plus')));
  for (const x of funAsks()) rows.push(nav(toKid(x.kid), esc(x.icon || '🎈'), `${esc(kidName(x.kid))} xin ${x.chore ? 'sửa' : 'thêm'} việc thích làm: ${esc(x.name)}`, wait));
  for (const x of extraAsks()) rows.push(nav(toKid(x.kid), esc(x.icon || '💪'), `${esc(kidName(x.kid))} xin thêm việc làm thêm: ${esc(x.name)}`, wait, side(`+${money(extraVnd(x.money))}`, 'plus')));
  for (const l of buyList('', true)) rows.push(nav(toKid(l.kid), esc(l.icon || '📱'), `${esc(kidName(l.kid))} mua ${esc(buyName(l))}`, `Chờ bố thêm thời gian · mua ${esc(buyWhen(l.at))}`, side(money(ledgerVnd(l)), 'minus')));
  for (const c of classesList()) {
    const f = feeOf(c), d = soOf(c.code), paid = paidOf(d); if (f.off || !(f.fee || f.on)) continue;
    for (const r of soFees(d, f).filter(r => r.mk < mk && !paid[r.mk] && r.amount > 0).reverse())
      rows.push(nav(toLearn('hoc-them', c.kid), '💰', `Học phí tháng ${Number(r.mk.slice(5))} chưa đóng${c.teacher ? ` · ${esc(c.teacher)}` : ''}`, `${esc(bookName(c))} · ${esc(kidName(c.kid))} · ${r.n} buổi`, side(money(r.amount))));
  }
  for (const k of kidsList()) {
    for (const e of eventsOf(k.id).filter(e => e.kind === 'exam' && !examMinor(e) && e.from >= tk && daysTo(e.from) <= 14 && !examPlan(e).length))
      rows.push(nav(toLearn('thi', k.id), '📝', `${esc(k.name)} · ${esc(eventTitle(e))}: chưa có kế hoạch ôn tập`, `Thi ${esc(dayShort(e.from))}, còn ${daysTo(e.from)} ngày`));
    for (const l of lessonsAt(k.id, t).filter(l => l.home === false && (!String(l.go || '').trim() || !String(l.back || '').trim())))
      rows.push(nav(toLearn('hoc-them', k.id), '🚗', `Chưa có người ${!String(l.go || '').trim() ? 'đưa' : 'đón'} ${esc(k.name)} · ${esc(l.name)}`, `Hôm nay ${esc(l.s)} – ${esc(l.e)}`));
  }
  return rows;
}
function needPart() {
  const rows = needRows();
  return part('tin-need', head('📌', 'Cần bố làm', rows.length || ''), rows.length ? `<div class="slot-list list">${rows.join('')}</div>`
    : `<div class="slot-blank ro"><span>Không có gì cần bố làm. Các con không chờ duyệt gì, học phí đã đóng đủ.</span></div>`);
}

// ---------- các con 7 ngày qua ----------
// Mỗi con một thẻ: dải 7 ngày (✓ làm đủ việc phải làm, ✕ còn thiếu, vòng tiến độ cho hôm nay), số dư, tiền tuần này, chuỗi ngày,
// hôm qua còn thiếu việc gì. Bấm để sang màn Hôm nay của con đó.
function kidCard(k) {
  const t = today(), y = addDays(t, -1), since = kidSince(k.id);
  const cells = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map(d => {
    const f = d < since ? 'none' : dayFull(k.id, d), isT = key(d) === key(t), l = mustFor(k.id, d), n = l.filter(c => isDone(d, k.id, c.id)).length;
    const st = f === true ? 'ok' : f === false ? (isT ? 'now' : 'miss') : 'rest', ic = { ok: '✓', miss: '✕', rest: f === 'skip' ? '🎟️' : '', now: '' }[st];
    return `<span class="wd ${st} ${isT ? 'today' : ''}"><span>${WDS[d.getDay()]}</span><b class="num">${d.getDate()}</b><i class="wd-s" ${st === 'now' ? `style="--p:${Math.round(n / l.length * 100)}%"` : ''}>${ic}</i></span>`;
  }).join('');
  const fy = y < since ? 'none' : dayFull(k.id, y), miss = fy === false ? mustFor(k.id, y).filter(c => !isDone(y, k.id, c.id)) : [];
  const yLine = fy === true ? '<span class="plus">Hôm qua làm đủ việc phải làm</span>' : fy === 'skip' ? 'Hôm qua dùng phiếu nghỉ'
    : miss.length ? `<span class="minus">Hôm qua còn thiếu ${miss.length} việc: ${esc(miss.slice(0, 3).map(c => c.name).join(', '))}${miss.length > 3 ? '…' : ''}</span>` : '';
  const l = mustFor(k.id, t), n = l.filter(c => isDone(t, k.id, c.id)).length, sn = streakOf(k.id), bal = balance(k.id);
  return `<button class="tin-kid" ${toKid(k.id)} aria-label="Hôm nay của ${esc(k.name)}"><span class="tin-kid-h">${ava(k, 'sm')}<b>${esc(k.name)}</b>${sn ? `<span class="streak">🔥 ${sn} ngày liên tiếp</span>` : ''}${CHEV}</span>
    <span class="tin-wk">${cells}</span>
    <span class="tin-nums"><span><span class="cap">Đang có</span><b class="num ${bal < 0 ? 'minus' : ''}">${money(bal)}</b></span><span><span class="cap">Tuần này</span><b class="num plus">+${money(weekGain(k.id))}</b></span>
      <span><span class="cap">Hôm nay</span><b class="num">${l.length ? `${n}/${l.length} việc` : 'Không có việc'}</b></span></span>
    ${yLine ? `<span class="tin-note">${yLine}</span>` : ''}</button>`;
}
const kidsPart = kids => part('tin-kids', head('⭐', 'Các con 7 ngày qua'), `<div class="tin-kids">${kids.map(kidCard).join('')}</div>`);

// ---------- lịch hôm nay của cả nhà ----------
// Giờ vào học, tan học, buổi học thêm (ai đưa, ai đón), mốc trong ngày, ngày nghỉ. Các con cùng giờ vào học hay tan học thì gộp một dòng.
function dayPart(kids) {
  const t = today(), tk = key(t), ev = new Map(), rows = [];
  const add = (m, kind, who, txt, sub = '', ic = '') => { const g = rows.find(r => r.m === m && r.kind === kind && kind !== 'lesson' && r.txt === txt);
    if (g) g.who.push(who); else rows.push({ m, kind, who: who ? [who] : [], txt, sub, ic }); };
  for (const k of kids) {
    const sc = schoolOn(k.id, t), hol = holidayOn(k.id, t), loff = lessonsOffOn(k.id, t);
    if (hol) add(-1, 'off', k.name, offWhy(hol), '', '🏖️');
    else if (loff && lessonsOn(k.id, t.getDay()).length) add(-1, 'off', k.name, offWhy(loff, 'Nghỉ học thêm'), '', '🏖️');
    if (sc) { add(toMin(sc.start), 'in', k.name, 'vào học', '', '🏫'); add(toMin(sc.end), 'out', k.name, 'tan học', '', '🏫'); }
    for (const l of lessonsAt(k.id, t)) add(toMin(l.s), 'lesson', k.name, l.name, `${esc(l.s)} – ${esc(l.e)}${placeTxt(l) ? ' · ' + placeTxt(l) : ''}`, '📚');
    for (const e of eventsOf(k.id).filter(e => e.kind !== 'holiday' && e.from <= tk && tk <= e.to)) { const x = ev.get(e.id); if (x) x.who.push(k.name); else ev.set(e.id, { e, who: [k.name] }); }
  }
  for (const { e, who } of ev.values()) rows.push({ m: -1, kind: 'ev', who: (e.kids || []).length ? who : [], txt: eventTitle(e), sub: e.kind === 'exam' ? 'Hôm nay thi' : '', ic: e.icon || '📌' });
  rows.sort((a, b) => a.m - b.m || (a.kind === 'out' ? -1 : 0) - (b.kind === 'out' ? -1 : 0));
  const st = stayLine(t.getDay(), true);
  const body = rows.map(r => `<div class="item tin-ev"><span class="tin-time num">${r.m < 0 ? 'Cả ngày' : hm(r.m)}</span><span class="txt"><span class="t">${esc(r.who.join(', '))}${r.who.length ? (r.kind === 'lesson' ? ' · ' : ' ') : ''}${esc(r.txt)}</span>${r.sub ? `<span class="s">${r.sub}</span>` : ''}</span></div>`).join('');
  return part('tin-day', head('👪', 'Hôm nay của cả nhà', '', toLearn('hoc-them')), `${st ? `<div class="notes"><div class="stay-note">${esc(st)}</div></div>` : ''}${body
    ? `<div class="slot-list list">${body}</div>` : `<div class="slot-blank ro"><span>Hôm nay các con không có giờ học, buổi học thêm hay mốc nào.</span></div>`}`);
}

// ---------- bài cần nộp và lịch thi ----------
// Bài quá hạn, hạn hôm nay, ngày mai; lịch thi trong 14 ngày tới kèm tiến độ ôn và việc ôn hôm nay.
function learnPart(kids) {
  const tk = key(today()), rows = [];
  for (const k of kids) {
    for (const x of tasksSoon(k.id)) {
      const nd = x.steps.filter(s => s.done).length, off = dueOff(x);
      rows.push(nav(toLearn(x.cls ? 'hoc-them' : 'bai-tap', k.id), '📝', `${esc(k.name)} · ${x.subj ? `${esc(x.subj)}: ` : ''}${esc(x.title)}`,
        [`<span class="${daysTo(x.due) < 0 ? 'late' : ''}">${daysTo(x.due) < 0 ? '' : 'hạn '}${esc(dueLabel(x.due))}</span>`, off ? 'ngày nghỉ, chưa phải nộp' : '', x.steps.length ? `${nd}/${x.steps.length} bước` : '', x.cls ? `${esc(x.cls.teacher || 'cô')} giao` : ''].filter(Boolean).join(' · ')));
    }
    // Lịch thi trong 14 ngày: mỗi kỳ thi một dòng (đã ôn bao nhiêu, mấy việc trễ, hôm nay ôn gì), rồi tối đa ba môn đáng lo (examWatch).
    const study = studySoon(k.id), exams = eventsOf(k.id).filter(e => e.kind === 'exam' && e.to >= tk && daysTo(e.from) <= 14), groups = new Map();
    for (const e of exams) { const g = groups.get(e.name) || []; g.push(e); groups.set(e.name, g); }
    for (const [name, g] of groups) {
      const plan = g.flatMap(examPlan), nd = plan.filter(p => p.done).length, now = study.filter(x => g.includes(x.e)), late = now.filter(x => x.p.d < tk).length;
      const from = g.map(e => e.from).sort()[0], to = g.map(e => e.to).sort().slice(-1)[0], n = daysTo(from), subs = g.filter(e => e.subj).length;
      rows.push(nav(toLearn('thi', k.id), '📖', `${esc(k.name)} · ${subs > 1 ? `${esc(name)}, ${subs} môn` : `Lịch thi ${esc(eventTitle(g[0]))}`}`,
        [n <= 0 ? '<span class="late">đang thi</span>' : `thi ${esc(dayShort(from))}${to !== from ? ` – ${esc(dayShort(to))}` : ''}, còn ${n} ngày`, plan.length ? `đã ôn ${nd}/${plan.length}` : '',
          late ? `<span class="late">${late} việc trễ</span>` : '', now.length - late ? `hôm nay ôn: ${esc(now.filter(x => x.p.d >= tk).map(x => `${x.e.subj ? x.e.subj + ' ' : ''}${x.p.t}`).join(', '))}` : ''].filter(Boolean).join(' · ')));
    }
    for (const { e, why } of examWatch(k.id).slice(0, 3))
      rows.push(nav(toLearn('thi', k.id), '⚠️', `${esc(k.name)} · ${esc(e.subj)} thi ${esc(e.to !== e.from ? `từ ${dayShort(e.from)}` : dayShort(e.from))}`, `<span class="late">${esc(why.join(', '))}</span>`));
  }
  return rows.length ? part('tin-learn', head('📝', 'Bài cần nộp và lịch thi', rows.length, toLearn('bai-tap')), `<div class="slot-list list">${rows.join('')}</div>`) : '';
}

// ---------- sổ học của cô ----------
// Mỗi sổ một dòng như ở màn Hôm nay (buổi gần nhất, nhận xét mới nhất, học phí tháng này, buổi cô chưa ghi), chia theo từng con.
function soPart(kids) {
  const groups = kids.map(k => ({ k, cls: classesOf(k.id) })).filter(g => g.cls.length), n = groups.reduce((a, g) => a + g.cls.length, 0);
  return n ? part('tin-so', head('📒', 'Sổ học của cô', n, toLearn('hoc-them')), `<div class="slot-list list">${groups.map(g => `${groups.length > 1 ? `<div class="day-sep">${esc(g.k.name)}</div>` : ''}${g.cls.map(c => soTodayRow(c)).join('')}`).join('')}</div>`) : '';
}

// ---------- tiền kiếm được 7 ngày qua ----------
// Mỗi ngày một cột, mỗi con một khúc: tiền việc nhà, thưởng ngày đủ việc và thưởng thêm của ngày đó.
const gainOn = (kidId, dk) => earned(kidId, dk, dk) + dayBonusIn(kidId, dk, dk)
  + Object.values(S.ledger).filter(l => l.kid === kidId && l.kind === 'bonus' && !l.pending && l.at && key(new Date(l.at)) === dk).reduce((a, l) => a + Math.max(0, ledgerVnd(l)), 0);
// Trục đứng chỉ có ba mức 0, một nửa, cao nhất: chọn mức cao nhất là số tròn mà chia đôi vẫn tròn.
const niceTop = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 4, 5, 6, 8, 10].map(m => m * p).find(x => x >= v); };
// So tiền trung bình mỗi ngày của 6 ngày đã trọn (không tính hôm nay) với 7 ngày liền trước đó.
function versusBefore(amt, kids, t) {
  const sum = a => a.reduce((s, x) => s + x, 0), now = sum(amt.slice(0, 6).flat()) / 6, was = sum(kids.flatMap(k => Array.from({ length: 7 }, (_, i) => gainOn(k.id, key(addDays(t, i - 13)))))) / 7;
  return !was ? '' : now > was * 1.1 ? ', nhiều hơn tuần trước đó' : now < was * .9 ? ', ít hơn tuần trước đó' : ', gần bằng tuần trước đó';
}
// Một câu kết luận, biểu đồ cột (cột đang chọn có màu, kèm số tiền và ngày), rồi tiền của từng con trong ngày đang chọn.
// Bấm một cột để xem ngày đó (UI.tinDay); lúc đầu chọn ngày gần nhất có tiền.
function moneyPart(kids) {
  const t = today(), days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const amt = days.map(d => kids.map(k => gainOn(k.id, key(d)))), sums = amt.map(a => a.reduce((s, x) => s + x, 0)), max = Math.max(0, ...sums);
  const title = head('💰', 'Tiền kiếm được 7 ngày qua'), note = '<p class="foot-note set-n">Việc được thưởng, việc làm thêm, thưởng ngày đủ việc và thưởng thêm.</p>';
  if (!max) return part('tin-money', title, `<div class="slot-list pad"><p class="muted small" style="margin:0">7 ngày qua các con chưa được cộng tiền nào.</p></div>${note}`);
  const top = niceTop(max), i = days.findIndex(d => key(d) === UI.tinDay), on = i >= 0 ? i : sums.findLastIndex(x => x > 0);
  const tot = kids.map((k, i) => amt.reduce((s, a) => s + a[i], 0));
  const cols = days.map((d, j) => `<button class="${j === on ? 'on' : ''}" data-act="tin-day" data-d="${key(d)}" aria-pressed="${j === on}" aria-label="${WDN(d.getDay())} ${dm(d)}: ${kids.map((k, i) => `${esc(k.name)} ${money(amt[j][i])}`).join(', ')}">
      <span class="mc-c">${kids.map((k, i) => amt[j][i] ? `<i class="k${i % 4}" style="height:${+(amt[j][i] / top * 100).toFixed(2)}px"></i>` : '').join('')}</span><span class="mc-d">${WDS[d.getDay()]}${j ? '' : `<br>${dm(d)}`}</span></button>`).join('');
  return part('tin-money', title, `<div class="mc"><p class="mc-t">${kids.map((k, i) => `${esc(k.name)} kiếm được ${money(tot[i])}`).join(', ')}${versusBefore(amt, kids, t)}.</p>
    <div class="mc-plot"><div class="mc-in"><div class="mc-v ${on < 4 ? 'r' : ''}" style="--x:${((on + .5) / 7 * 100).toFixed(2)}%"><b class="num">${money(sums[on])}</b><span>${WDN(days[on].getDay())} ${dm(days[on])}</span></div>${cols}</div>
      <div class="mc-y num" aria-hidden="true"><span>${money(top)}</span><span>${money(top / 2)}</span><span>0đ</span></div></div>
    ${kids.length > 1 ? `<div class="mc-key">${kids.map((k, i) => `<span><i class="k${i % 4}"></i>${esc(k.name)}</span>`).join('')}</div>` : ''}
    <div class="mc-sum">${kids.map((k, i) => `<div><span>${esc(k.name)}</span><b class="num">${money(amt[on][i])}</b></div>`).join('')}</div></div>${note}`);
}

// ---------- mục tiêu tiết kiệm ----------
function goalPart(kids) {
  const rows = kids.map(k => { const g = goalProgress(k.id)[0]; if (!g) return '';
    return nav(`href="#tai-khoan" data-act="acct-go" data-kid="${esc(k.id)}"`, esc(g.icon || '🎁'), `${esc(k.name)} · ${esc(g.name)}`,
      `${money(g.have)} / ${money(g.price)}${bar(g.have, g.price)}${esc(earnPlan(k.id, g.need))}`, g.need <= 0 ? '<span class="badge ok">Đủ tiền mua</span>' : ''); }).filter(Boolean);
  return rows.length ? part('tin-goal', head('🎁', 'Mục tiêu tiết kiệm'), `<div class="slot-list list">${rows.join('')}</div>`) : '';
}

// ---------- một lời khen sáng nay ----------
// Lấy từ hôm qua: đọc sách gì, bao nhiêu trang; làm đủ việc phải làm (kèm chuỗi ngày); việc làm thêm; thành tích được duyệt.
function praisePart(kids) {
  const y = addDays(today(), -1), yk = key(y);
  const lines = kids.map(k => {
    const p = [];
    for (const c of choresList().filter(c => c.readLog)) { const r = readLogOf(y, k.id, c.id); if (r) p.push(`đọc ${Number(r.pages) ? `${Number(r.pages)} trang ` : ''}${r.what}`); }
    if (y >= kidSince(k.id) && dayFull(k.id, y) === true) { const n = streakOf(k.id); p.push(n > 1 ? `làm đủ việc phải làm, ngày thứ ${n} liên tiếp` : 'làm đủ việc phải làm'); }
    const ex = choresList().filter(c => isExtra(c) && isDone(y, k.id, c.id)).map(c => c.name);
    if (ex.length) p.push(`làm thêm ${ex.join(', ').toLowerCase()}`);
    for (const l of Object.values(S.ledger).filter(l => l.kid === k.id && l.okAt && !l.free && l.at && key(new Date(l.at)) === yk)) p.push(`được thành tích “${l.note}”`);
    return p.length ? `<p>Hôm qua <b>${esc(k.name)}</b> ${esc(p.join(', '))}.</p>` : '';
  }).filter(Boolean);
  return lines.length ? `<section class="tin-praise"><span class="tin-praise-h">🌟 Một lời khen sáng nay</span>${lines.join('')}<p class="muted small">Khen con một câu trước khi đi học nhé.</p></section>` : '';
}

// ---------- màn bản tin ----------
export function viewBanTin() {
  const t = today(), kids = kidsList(), sl = slotAt(nowMin());
  const hello = { sang: 'Chào buổi sáng', chieu: 'Chào buổi chiều', toi: 'Chào buổi tối' }[sl];
  let h = `<div class="head"><button class="linkbtn back" data-act="today-mode" data-v="day">${PREV}Hôm nay</button><h1>${hello}</h1><p>${WD[t.getDay()]}, ${t.getDate()} tháng ${t.getMonth() + 1} năm ${t.getFullYear()} · Bản tin của cả nhà</p></div>`;
  if (!kids.length) return h + noKids();
  // Mỗi phần mang một thứ tự (order) cho điện thoại một cột; máy tính rộng chia hai cột cho cân (như màn Hôm nay).
  const blk = (o, html) => html ? `<div class="tin-b" style="order:${o}">${html}</div>` : '';
  const colA = blk(1, needPart()) + blk(2, kidsPart(kids)) + blk(6, moneyPart(kids)) + blk(7, goalPart(kids)) + blk(8, praisePart(kids));
  const colB = blk(3, dayPart(kids)) + blk(4, learnPart(kids)) + blk(5, soPart(kids));
  return h + `<div class="tin-cols"><div class="tin-col-a">${colA}</div><div class="tin-col-b">${colB}</div></div>
    <button class="btn primary tin-go" data-act="today-mode" data-v="day">Xem hôm nay</button>
    <p class="foot-note">Bản tin tự mở khi mở app lần đầu mỗi sáng. Xem lại ở menu ⋯ của màn Hôm nay. Mỗi dòng bấm sang đúng chỗ để duyệt, sửa hay đóng tiền.</p>`;
}

// ---------- bản tin của con ----------
// Trên màn của con (máy của con và Chế độ cho bé), viết cho con: chuỗi ngày, hôm qua thế nào, hôm nay con cần làm gì, lịch thi sắp tới,
// tiền và mục tiêu tiết kiệm, tin vui. Không có nhận xét học sinh, học phí hay phần của anh chị em, đúng như màn của con.
// Máy của con mở app lần đầu trong ngày, trước 12:00, thì tự mở (man-con.js); xem lại bằng nút Bản tin ở đầu màn của con.
// Bấm bất cứ chỗ nào trong bản tin (thao-tac.js) là đóng bản tin và hôm đó không tự mở nữa.
const KID_TIN_KEY = 'misa-misu-ban-tin-con';
const kidTinMap = () => { try { return JSON.parse(localStorage.getItem(KID_TIN_KEY) || '{}') || {}; } catch (e) { return {}; } };
export const kidTinSeen = kidId => { try { const m = kidTinMap(); m[kidId] = key(today()); localStorage.setItem(KID_TIN_KEY, JSON.stringify(m)); } catch (e) {} };
export const kidTinDue = kidId => nowMin() < 12 * 60 && !!S.kids[kidId] && kidTinMap()[kidId] !== key(today());
// Một dòng to kiểu màn của con, bấm được.
const big = (attr, ic, t, s = '', side = '') => `<button class="big-item" ${attr}><span class="ico">${ic}</span><span><span class="t">${t}</span>${s ? `<br><span class="s">${s}</span>` : ''}</span>${side}</button>`;
const kidPart = (ic, label, body, cls = '') => `<section class="slot ${cls}"><div class="slot-h"><span class="slot-pill">${ic}<span>${label}</span></span></div>${body}</section>`;
export function viewKidTin(k) {
  const t = today(), tk = key(t), y = addDays(t, -1), yk = key(y), since = kidSince(k.id), close = 'data-act="km-tin-close"';
  const hello = isBirthday(k, t) ? `Chúc mừng sinh nhật ${esc(k.name)}! 🎂` : `${{ sang: 'Chào buổi sáng', chieu: 'Chào buổi chiều', toi: 'Chào buổi tối' }[slotAt(nowMin())]}, ${esc(k.name)}!`;
  const info = schoolOn(k.id, t), hol = holidayOn(k.id, t);
  const today1 = hol ? offWhy(hol) : info ? `Hôm nay đi học ${info.start} – ${info.end}` : tkbOf(k.id) ? 'Hôm nay không đi học' : '';
  let h = `<div class="km-hero" style="--tint:${tintOf(k)}">${ava(k)}<div class="km-hi"><div class="km-date">${WD[t.getDay()]}, ${t.getDate()} tháng ${t.getMonth() + 1}</div><div class="km-bubble">${hello}</div>${today1 ? `<div class="km-chips"><span class="km-chip">${esc(today1)}</span></div>` : ''}</div></div>`;
  // Chuỗi ngày: hôm nay làm đủ việc phải làm thì chuỗi dài thêm một ngày, kèm thưởng ngày đủ việc.
  const list = mustFor(k.id, t), n = list.filter(c => isDone(t, k.id, c.id)).length, sn = streakOf(k.id), db = dayBonusAt(k, tk), full = list.length && n === list.length;
  if (list.length) h += `<div class="tin-fire"><b class="num">🔥${sn ? ` ${sn}` : ''}</b><span><b>${sn ? `ngày liền con làm đủ việc` : 'Bắt đầu chuỗi ngày mới nào!'}</b><br><span class="muted">${full
    ? `Hôm nay con làm đủ rồi${db ? `, được thưởng ${money(db)}` : ''} ⭐` : `Làm đủ ${list.length} việc phải làm hôm nay là ${sn ? `${sn + 1} ngày liền` : 'có ngày đầu tiên'}${db ? `, được thưởng ${money(db)}` : ''}`}</span></span></div>`;
  // Hôm qua: làm đủ thì khen; còn thiếu thì nhắc, việc đã làm mà quên đóng dấu thì bấm để xin bố duyệt.
  const fy = y < since ? 'none' : dayFull(k.id, y), gy = earned(k.id, yk, yk) + dayBonusIn(k.id, yk, yk);
  const miss = fy === false ? mustFor(k.id, y).filter(c => !isDone(y, k.id, c.id)) : [];
  const yRow = fy === true ? big(`data-act="km-day" data-d="${yk}"`, '⭐', 'Hôm qua con làm đủ việc phải làm', gy ? `Con được cộng ${money(gy)}` : '', '')
    : miss.length ? big(`data-act="km-day" data-d="${yk}"`, '📅', `Hôm qua con còn thiếu ${miss.length} việc`, `${esc(miss.slice(0, 3).map(c => c.name).join(', '))}${miss.length > 3 ? ` và ${miss.length - 3} việc khác` : ''}. Đã làm mà quên đóng dấu thì bấm vào đây để xin bố duyệt.`)
    : gy ? big(`data-act="km-day" data-d="${yk}"`, '💰', `Hôm qua con được cộng ${money(gy)}`) : '';
  if (yRow) h += kidPart('📅', 'Hôm qua', `<div class="big-list">${yRow}</div>`);
  // Hôm nay con cần: việc phải làm theo buổi (việc quan trọng nêu tên trước), buổi học thêm, bài cần nộp, việc ôn thi.
  const rows = [];
  for (const g of dayPlan(k.id, t).filter(g => !g.extra)) {
    const must = g.items.filter(x => x.type === 'chore' && x.req && !isFun(x.c)), left = must.filter(x => !isDone(t, k.id, x.c.id));
    if (!must.length) continue;
    const imp = left.filter(x => x.c.imp), names = [...imp, ...left.filter(x => !x.c.imp)].map(x => x.c.name);
    rows.push(big(close, g.icon, `${g.label}: ${left.length ? `${left.length} việc phải làm` : 'xong hết rồi'}`, left.length ? `${imp.length ? `Việc quan trọng: ${esc(imp.map(x => x.c.name).join(', '))}${names.length > imp.length ? ' · ' : ''}` : ''}${esc(names.slice(imp.length, imp.length + 4).join(', '))}${names.length > imp.length + 4 ? '…' : ''}` : '⭐'));
  }
  for (const l of lessonsAt(k.id, t)) rows.push(big(close, '📚', `${esc(l.s)} học ${esc(l.name)}`, `${esc(l.s)} – ${esc(l.e)}${placeTxt(l) ? ' · ' + placeTxt(l) : ''}`));
  for (const x of tasksSoon(k.id)) rows.push(big(close, '📝', `Nộp ${x.subj ? `${esc(x.subj)}: ` : ''}${esc(x.title)}`, `<span class="${daysTo(x.due) < 0 ? 'late' : ''}">${daysTo(x.due) < 0 ? '' : 'hạn '}${esc(dueLabel(x.due))}</span>${dueOff(x) ? ' · ngày nghỉ, chưa phải nộp' : ''}`));
  for (const x of studySoon(k.id)) rows.push(big(close, '📖', `Ôn thi ${esc(x.e.subj || x.e.name)}: ${esc(x.p.t)}`, x.p.d < tk ? '<span class="late">Lẽ ra ôn từ hôm trước</span>' : ''));
  h += kidPart('☀️', 'Hôm nay con cần', rows.length ? `<div class="big-list">${rows.join('')}</div>` : `<div class="slot-blank ro"><span>Hôm nay con được nghỉ! 🎈</span></div>`);
  // Lịch thi trong 14 ngày tới: còn mấy ngày, đã ôn bao nhiêu. Chỉ môn thi thật (bỏ môn chỉ đánh giá trong giờ), ba môn gần nhất.
  const exams = eventsOf(k.id).filter(e => e.kind === 'exam' && !examMinor(e) && e.to >= tk && daysTo(e.from) <= 14).sort((a, b) => a.from.localeCompare(b.from) || (a.to !== a.from) - (b.to !== b.from));
  if (exams.length) h += kidPart('📝', 'Lịch thi sắp tới', `<div class="big-list">${exams.slice(0, 3).map(e => { const plan = examPlan(e), nd = plan.filter(p => p.done).length, d = daysTo(e.from);
    return big('data-act="tkb-go" data-tab="thi"', '📖', `${d <= 0 ? (e.to !== e.from ? 'Đang trong đợt thi' : 'Hôm nay thi') : `Còn ${d} ngày thi`} ${esc(eventTitle(e))}`, `${esc(dayShort(e.from))}${plan.length ? ` · con đã ôn ${nd}/${plan.length}${bar(nd, plan.length)}` : ''}`); }).join('')}${exams.length > 3 ? big('data-act="tkb-go" data-tab="thi"', '🗓️', `Và ${exams.length - 3} môn thi nữa`, 'Xem cả lịch ở Học tập › Thi') : ''}</div>`);
  // Tiền của con và mục tiêu số 1.
  const bal = balance(k.id), g = goalProgress(k.id)[0];
  h += kidPart('💰', 'Tiền của con', `<button class="big-item tin-money-k" data-act="km-acct"><span class="tin-nums"><span><span class="cap">Đang có</span><b class="num ${bal < 0 ? 'minus' : ''}">${money(bal)}</b></span><span><span class="cap">Tuần này</span><b class="num plus">+${money(weekGain(k.id))}</b></span></span>
    ${g ? `<span class="tin-goal-k"><span class="t">${esc(g.icon || '🎁')} Để dành mua ${esc(g.name)}</span>${bar(g.have, g.price)}<span class="s">${g.need > 0 ? esc(earnPlan(k.id, g.need)) : 'Đủ tiền rồi! Nhờ bố mẹ mua cho con nhé 🎉'}</span></span>` : ''}</button>`);
  // Tin vui hôm qua và hôm nay: bố đã duyệt, bố thưởng thêm, bố đã thêm thời gian, cô đã nhận bài (kèm điểm, nhận xét bài làm).
  const recent = iso => { const dk = iso ? key(new Date(iso)) : ''; return dk === tk ? 'Hôm nay' : dk === yk ? 'Hôm qua' : ''; };
  const good = [];
  for (const l of Object.values(S.ledger).filter(l => l.kid === k.id && !l.pending && ledgerVnd(l) > 0 && (recent(l.okAt) || (l.kind === 'bonus' && recent(l.at)))).sort((a, b) => String(a.at).localeCompare(String(b.at))))
    good.push(big('data-act="km-acct"', esc(l.icon || (l.okAt ? '🏅' : '⭐')), `${l.okAt ? 'Bố đã duyệt' : 'Bố thưởng thêm'}: ${esc(l.note || '')}`, recent(l.okAt || l.at), `<b class="delta num plus">+${money(ledgerVnd(l))}</b>`));
  for (const l of buyList(k.id).filter(l => l.added && recent(l.added))) good.push(big('data-act="km-acct"', esc(l.icon || '📱'), `Bố đã thêm thời gian: ${esc(buyName(l))}`, recent(l.added)));
  for (const x of tasksList().filter(x => x.kid === k.id && x.cls && x.hw.got && (x.hw.gotAt === tk || x.hw.gotAt === yk)))
    good.push(big(`data-act="hw-view" data-id="${esc(x.id)}"`, '📒', `${esc(x.cls.teacher || 'Cô')} đã nhận bài ${esc(x.title)}`, [x.hw.score ? `Điểm ${esc(x.hw.score)}` : '', x.hw.review ? esc(x.hw.review) : ''].filter(Boolean).join(' · ')));
  if (good.length) h += kidPart('🎉', 'Tin vui', `<div class="big-list">${good.join('')}</div>`);
  return h + `<button class="btn go tin-go" ${close}>Bắt đầu ngày mới</button>`;
}
