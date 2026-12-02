// Bản tin sáng của bố mẹ: một trang tóm tắt cả nhà (việc cần bố làm, các con 7 ngày qua, lịch hôm nay, bài cần nộp và lịch thi,
// sổ học của cô, tiền kiếm được, mục tiêu tiết kiệm, một lời khen). Chỉ tóm tắt: mỗi dòng bấm sang đúng chỗ của nó để duyệt, sửa, đóng tiền.
// Máy bố mẹ mở app lần đầu trong ngày, trước 12:00, thì tự mở bản tin (app.js); xem lại ở menu ⋯ của Hôm nay. Là một cách xem của
// màn Hôm nay (UI.todayMode 'tin'), như Xem cả tuần.
import { addDays, CHEV, daysTo, dm, dueLabel, esc, hm, key, money, nowMin, parse, PREV, today, toMin, WD, WDN, WDS } from './chung.js';
import { balance, choresList, dayBonusIn, dayFull, earned, eventsOf, eventTitle, holidayOn, isDone, isExtra, kidName, kidSince, kidsList, ledgerVnd,
  lessonsAt, lessonsOffOn, lessonsOn, mustFor, offWhy, readLogOf, S, schoolOn, slotAt, stayLine, streakOf, weekGain } from './du-lieu.js';
import { ava, bar, noKids } from './giao-dien.js';
import { dueOff, examPlan, placeTxt, studySoon, tasksSoon } from './hoc-tap.js';
import { bookName, classesList, classesOf, feeOf, paidOf, soFees, soOf } from './so-hoc.js';
import { buyList, buyName, buyWhen, earnPlan, extraAsks, extraVnd, funAsks, goalProgress, lateAsks, pendingList } from './tai-khoan.js';
import { soTodayRow } from './hom-nay.js';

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
    for (const e of eventsOf(k.id).filter(e => e.kind === 'exam' && e.from >= tk && daysTo(e.from) <= 14 && !examPlan(e).length))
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
    const study = studySoon(k.id);
    for (const e of eventsOf(k.id).filter(e => e.kind === 'exam' && e.to >= tk && daysTo(e.from) <= 14)) {
      const plan = examPlan(e), nd = plan.filter(p => p.done).length, now = study.filter(x => x.e.id === e.id), n = daysTo(e.from);
      rows.push(nav(toLearn('thi', k.id), '📖', `${esc(k.name)} · Lịch thi ${esc(eventTitle(e))}`,
        [n <= 0 ? '<span class="late">đang thi</span>' : `thi ${esc(dayShort(e.from))}, còn ${n} ngày`, plan.length ? `đã ôn ${nd}/${plan.length}` : '', now.length ? `hôm nay ôn: ${esc(now.map(x => x.p.t).join(', '))}` : ''].filter(Boolean).join(' · ')));
    }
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
function moneyPart(kids) {
  const t = today(), days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)), tone = i => `var(--tin-k${i % 4})`;
  const amt = days.map(d => kids.map(k => gainOn(k.id, key(d)))), top = Math.max(0, ...amt.map(a => a.reduce((s, x) => s + x, 0)));
  const tot = kids.map((k, i) => amt.reduce((s, a) => s + a[i], 0));
  const cols = days.map((d, j) => `<div class="tin-col" role="img" aria-label="${WDN(d.getDay())} ${dm(d)}: ${kids.map((k, i) => `${esc(k.name)} ${money(amt[j][i])}`).join(', ')}">${kids.map((k, i) => amt[j][i] ? `<i style="height:${+(amt[j][i] / top * 100).toFixed(2)}%;background:${tone(i)}"></i>` : '').join('')}</div>`).join('');
  return part('tin-money', head('💰', 'Tiền kiếm được 7 ngày qua'), `<div class="slot-list pad tin-chart">${top ? `<div class="tin-bars">${cols}</div><div class="tin-bl">${days.map(d => `<span>${WDS[d.getDay()]}</span>`).join('')}</div>` : '<p class="muted small">7 ngày qua các con chưa được cộng tiền nào.</p>'}
    <div class="tin-key">${kids.map((k, i) => `<span><i style="background:${tone(i)}"></i>${esc(k.name)} <b class="num">${money(tot[i])}</b></span>`).join('')}</div>
    <p class="muted small">Việc được thưởng, việc làm thêm, thưởng ngày đủ việc và thưởng thêm.</p></div>`);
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
