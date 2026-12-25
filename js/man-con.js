// Màn của con: máy của con (nhà có mã PIN) và Chế độ cho bé dùng chung màn này, với ba tab Hôm nay, Học tập, Tài khoản.
import { $, addDays, CHEV, dm, DOWN, durTxt, esc, key, money, norm, nowMin, parse, PLUS, PREV, signed, STAR, today, WD, WDS, weekStart } from './chung.js';
import { againVnd, balance, dayBonusAt, dayBonuses, dayFull, deviceRole, FEE_DAY_MAX, FEE_STEP, FEE_UNIT, isBirthday, isDaily, isDone, isFun, kidSince, kidsList,
  ledgerVnd, mustFor, placeLow, pricesList, priceVnd, S, setRO, shortPlace, slotAt, stayNow, stepMask, stepsShow, streakOf, UI, weekBonusOf, weekStats } from './du-lieu.js';
import { ava, barCount, feeCard, loading, moneyChip, netBar, secHead, secIsOpen, subjChips, tintOf } from './giao-dien.js';
import { eventLines, learnPage, openTasks, studyRow, studySoon, taskRow, tasksSoon } from './hoc-tap.js';
import { choreMeta, dayPlan, markRow, needLine, stepOff, schoolNow, SEC_LABEL, skipNote, slotCount, slotMissed, slotOpenDefault, slotSecs, subHead } from './hom-nay.js';
import { acctStats, buyLeft, buyList, buyName, buyWhen, coins, extraSection, funSection, gainSection, goalProgress, goalsCard, histSection, KM_BACK, lateAsks, lateGain, moneyNote, pendingList, usedSection } from './tai-khoan.js';
import { HW_PENALTY, meritList } from './quy-dinh.js';
import { kidTinDue, viewKidTin } from './ban-tin.js';

// ---------- thành tích, tin mới, bảng phạt, tài khoản của con ----------
// Thành tích học tập trên màn của con: những mục con đã báo đang chờ duyệt, và nút + để báo mục mới.
function meritSection(k) {
  const pend = pendingList(k.id).filter(l => !l.free);
  return meritList().length ? `<section class="slot tn3">${secHead('🏅', 'Thành tích học tập', { cnt: pend.length || '' })}
    ${pend.length ? `<div class="slot-list list">${pend.map(l => `<div class="item pend"><span class="ico">${esc(l.icon || '🏅')}</span><div class="txt"><div class="t">${esc(l.note || 'Thành tích')}</div><div class="s">⏳ Chờ bố duyệt · ${dm(new Date(l.at))}</div></div>
      <div class="acts col"><span class="delta num wait">+${money(l.ask)}</span><button class="linkbtn undo" data-act="merit-cancel" data-id="${l.id}">Huỷ</button></div></div>`).join('')}</div>` : ''}
    <button class="slot-blank" data-act="merit-open" data-kid="${k.id}"><span>Được cô khen, được điểm 9, điểm 10 ở trường hay ở lớp học thêm? Bấm để báo bố</span>${PLUS}</button>
    <p class="foot-note km-merits">${meritList().map(r => `${esc(r.icon || '🏅')} ${esc(r.name)} <b class="num plus">+${money(priceVnd(r))}</b>`).join(' · ')}</p></section>` : '';
}
// Tin mới trên tab Hôm nay của con: hôm nay, hôm qua bị trừ tiền vì gì (phạt, phí sử dụng bố mẹ ghi; thời gian con tự mua thì báo đang chờ bố thêm hay bố đã thêm) và thành tích nào bố vừa duyệt. Bấm để sang tab Tài khoản.
function kmNews(k, t) {
  const tk = key(t), yk = key(addDays(t, -1)), day = iso => { const dk = iso ? key(new Date(iso)) : ''; return dk === tk ? 'Hôm nay' : dk === yk ? 'Hôm qua' : ''; };
  const mine = Object.values(S.ledger).filter(l => l.kid === k.id && !l.pending).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const cuts = mine.filter(l => ['penalty', 'fee'].includes(l.kind) && !l.by && ledgerVnd(l) < 0 && day(l.at)), oks = mine.filter(l => day(l.okAt) && ledgerVnd(l) > 0);
  const card = (cls, title, list, when) => list.length ? `<button class="km-news ${cls}" data-act="km-acct"><b>${title}</b>${list.map(l => `<span>${day(when(l))} · ${esc(l.note || '')} <i class="num">${signed(ledgerVnd(l))}</i></span>`).join('')}${CHEV}</button>` : '';
  // Thời gian con tự mua: đang chờ bố thêm, hoặc hôm nay bố đã thêm.
  const buys = buyList(k.id), wait = buys.filter(l => !l.added), added = buys.filter(l => l.added && key(new Date(l.added)) === tk);
  const buyNews = (cls, title, list, line) => list.length ? `<button class="km-news ${cls}" data-act="km-acct"><b>${title}</b>${list.map(l => `<span>${esc(buyName(l))} · ${line(l)}</span>`).join('')}${CHEV}</button>` : '';
  return buyNews('ok', '✅ Bố đã thêm thời gian', added, l => esc(buyWhen(l.added))) + buyNews('', '⏳ Chờ bố thêm thời gian', wait, l => `mua ${esc(buyWhen(l.at))}`)
    + card('cut', `⚠️ Con bị trừ ${money(-cuts.reduce((a, l) => a + ledgerVnd(l), 0))}`, cuts, l => l.at) + card('ok', `🏅 Bố đã duyệt, con được cộng ${money(oks.reduce((a, l) => a + ledgerVnd(l), 0))}`, oks, l => l.okAt);
}
// Thưởng phạt cho con xem (lấy từ trang Quy định của bố mẹ): thành tích nào được cộng bao nhiêu, lỗi nào bị trừ bao nhiêu, phiếu thưởng nào đổi được bằng bao nhiêu tiền.
function kidRules() {
  const row = (r, ic, tag, cls, sub) => `<div class="item"><span class="ico">${esc(r.icon || ic)}</span><div class="txt"><div class="t">${esc(r.name)}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div><div class="acts"><span class="delta num ${cls}">${tag}</span></div></div>`;
  const ms = meritList(), ps = pricesList('penalty'), gs = pricesList('gift'), n = ms.length + ps.length + gs.length;
  if (!n) return '';
  const part = (label, list, html, note) => list.length ? `${secHead('', label, { cnt: list.length, sub: true })}<div class="slot-list list">${list.map(html).join('')}</div>${note ? `<p class="foot-note" style="margin:0 6px">${note}</p>` : ''}` : '';
  return `<section class="slot">${secHead('⚖️', 'Thưởng phạt', { cnt: n, key: 'kr-pen' })}${secIsOpen('kr-pen') ? part('Thành tích được thưởng', ms, r => row(r, '🏅', '+' + money(priceVnd(r)), 'plus'), 'Được khen, được điểm tốt thì con bấm Báo thành tích để báo bố. Bố duyệt xong là được cộng tiền.')
    + part('Lỗi bị phạt', ps, r => row(r, '⚠️', r.all ? 'Mất hết tiền' : r.week ? 'Mất thưởng tuần' : '−' + money(priceVnd(r)), 'minus',
      r.all ? 'Trừ hết số tiền con đang có' : r.week ? 'Mất tiền việc nhà và tiền thưởng từ Thứ Hai tới lúc bị phạt' : againVnd(r) ? `Từ lần 2 trong tuần: <b class="num minus">−${money(againVnd(r))}</b>` : ''), 'Mỗi lần mắc lỗi là bị trừ một lần.')
    + part('Phiếu thưởng', gs, r => row(r, '🎁', priceVnd(r) ? money(priceVnd(r)) : 'miễn phí', '', r.note ? esc(r.note) : ''), 'Con dùng tiền của mình để đổi. Muốn đổi thì nhờ bố.') : ''}</section>`;
}
// Tab Hôm nay của con: dưới Bài cần nộp nhắc mức phạt Thiếu BTVN; trong Thành tích học tập ghi mỗi thành tích được thưởng bao nhiêu.
const hwPenalty = () => pricesList('penalty').find(r => r.id === HW_PENALTY[0] || norm(r.name) === norm(HW_PENALTY[1].name));
function hwPenNote() {
  const r = hwPenalty(); if (!r || r.all || r.week) return '';
  return `<p class="foot-note km-pen">⚠️ ${esc(r.name)} bị trừ <b class="num minus">${money(priceVnd(r))}</b>${againVnd(r) ? `, từ lần 2 trong tuần trừ <b class="num minus">${money(againVnd(r))}</b>` : ''}.</p>`;
}
// Mua thời gian: các mục Phí sử dụng (xem TV, chơi game, điện thoại) kèm giá mỗi 30 phút, mỗi mục một thẻ, bấm để mua (buyForm trong tai-khoan.js).
// Mỗi mục mỗi ngày mua tối đa 1 giờ: đủ rồi thì thẻ không bấm được nữa. Bên dưới là các lần mua hôm nay và lần nào bố chưa thêm thời gian:
// đang chờ bố thêm, hay bố đã thêm.
function kidBuy(k) {
  const fs = pricesList('fee'); if (!fs.length) return '';
  const tk = key(today()), mine = buyList(k.id).filter(l => !l.added || key(new Date(l.at)) === tk);
  return `<section class="slot tn2">${secHead('📱', 'Mua thời gian', { cnt: fs.length })}<div class="ct-grid">${fs.map(r => { const left = buyLeft(k.id, r.id), had = FEE_DAY_MAX - left, can = left >= FEE_STEP;
    return feeCard(r, can ? `data-act="buy-form" data-id="${r.id}" data-kid="${k.id}"` : '', { side: can ? '<span class="ct-go">Mua</span>' : '', label: can ? `Mua ${r.name}, ${money(priceVnd(r))}${FEE_UNIT}` : '',
      note: !can ? `Đủ ${durTxt(FEE_DAY_MAX)} hôm nay` : had ? `Đã mua ${durTxt(had)}` : '' }); }).join('')}</div>
    ${mine.length ? `${secHead('', 'Con đã mua', { cnt: mine.length, sub: true })}<div class="slot-list list">${mine.map(l => `<div class="item ${l.added ? '' : 'pend'}"><span class="ico">${esc(l.icon || '📱')}</span><div class="txt"><div class="t">${esc(buyName(l))}</div><div class="s">${l.added ? `✅ Bố đã thêm ${esc(buyWhen(l.added))}` : `⏳ Chờ bố thêm thời gian · mua ${esc(buyWhen(l.at))}`}</div></div>
      <div class="acts"><span class="delta num minus">${signed(ledgerVnd(l))}</span></div></div>`).join('')}</div>` : ''}
    <p class="foot-note" style="margin:0 6px">Con dùng tiền của mình để mua. Mỗi mục mỗi ngày mua tối đa ${durTxt(FEE_DAY_MAX)}. Mua xong con gửi yêu cầu thêm thời gian và nhắn bố thêm.</p></section>`;
}
// Tab Tài khoản của con: đang có bao nhiêu, mua thời gian (con tự mua), thưởng phạt, mục tiêu tiết kiệm và toàn bộ lịch sử cộng trừ (kể cả các lần bị phạt).
function kidAcct(k) {
  const back = `<section class="slot">${secHead('📅', 'Xem lại ngày cũ')}${kmStrip(k)}<p class="foot-note" style="margin:6px 6px 0">Bấm vào một ngày để xem con đã làm những việc gì. Việc đã làm mà quên đóng dấu thì xin bố duyệt.</p></section>`;
  return `<div class="day-head"><h1>Tài khoản</h1></div>${acctStats(k)}<div class="slots">${kidBuy(k)}${kidRules()}${meritSection(k)}${goalsCard(k.id)}${back}${gainSection(k.id, true)}${usedSection(k.id)}${histSection(k.id)}${moneyNote()}</div>`;
}

// ---------- xem lại ngày cũ ----------
// Dải KM_BACK ngày trước và hôm nay trên màn của con (tab Hôm nay, và mục Xem lại ngày cũ ở tab Tài khoản): ✓ đủ việc, ✕ còn thiếu,
// chấm cam là ngày có việc đang chờ bố duyệt. Bấm một ngày để xem ngày đó ở tab Hôm nay (UI.kmDate).
// Ở tab Hôm nay dải gập sẵn cho gọn: con bấm dòng ngày tháng trên thẻ đầu để mở, gập (UI.kmWkOpen). Đang xem một ngày cũ thì dải luôn hiện.
function kmStrip(k, sel) {
  const t = today(), since = kidSince(k.id), lates = lateAsks(k.id);
  return `<div class="wk km-wk" role="group" aria-label="Xem lại các ngày trước">${Array.from({ length: KM_BACK + 1 }, (_, i) => addDays(t, i - KM_BACK)).map(d => {
    const l = d < since ? [] : mustFor(k.id, d), n = l.filter(c => isDone(d, k.id, c.id)).length, isT = key(d) === key(t), on = !!sel && key(d) === key(sel);
    const pct = l.length ? Math.round(n / l.length * 100) : 0, st = !l.length ? 'rest' : n >= l.length ? 'ok' : isT ? 'now' : 'miss', wait = lates.some(x => x.d === key(d));
    const lbl = { ok: 'đủ việc', miss: 'còn thiếu việc', rest: 'không có việc', now: `xong ${pct}%` }[st] + (wait ? ', có việc chờ bố duyệt' : '');
    return `<button class="wd ${st} ${isT ? 'today' : ''} ${on ? 'on' : ''}" data-act="km-day" data-d="${key(d)}" aria-label="${isT ? 'Hôm nay' : `${WD[d.getDay()]} ${dm(d)}`}: ${lbl}" ${on ? 'aria-current="date"' : ''}>
      <span>${isT ? 'Nay' : WDS[d.getDay()]}</span><b class="num">${d.getDate()}</b><i class="wd-s ${wait ? 'wait' : ''}" ${st === 'now' ? `style="--p:${pct}%"` : ''}>${wait ? '●' : { ok: '✓', miss: '✕' }[st] || ''}</i></button>`;
  }).join('')}</div>`;
}
// Một ngày đã qua trên màn của con: các việc của ngày đó theo buổi. Việc đã đóng dấu thì chỉ xem; việc chưa đóng dấu thì bấm để xin bố duyệt
// (bấm lại để huỷ yêu cầu). Con không bỏ dấu được việc của ngày đã qua.
function kmPast(k, d) {
  const t = today(), list = mustFor(k.id, d), n = list.filter(c => isDone(d, k.id, c.id)).length, asks = lateAsks(k.id).filter(x => x.d === key(d));
  const groups = dayPlan(k.id, d).map(g => ({ ...g, items: g.items.filter(x => x.type === 'chore' && !isFun(x.c)) })).filter(g => g.items.length);
  const miss = groups.some(g => g.items.some(x => !x.c.gone && !isDone(d, k.id, x.c.id)));
  const row = c => {
    const ico = `<span class="ico">${esc(c.icon || '✅')}</span>`, meta = choreMeta(c, k.id, d, false), ask = asks.find(x => x.chore === c.id);
    if (isDone(d, k.id, c.id)) return `<div class="big-item done">${ico}<span><span class="t">${esc(c.name)}</span><br><span class="s">Đã đóng dấu${meta ? ` · ${meta}` : ''}</span></span><span class="stamp on">${STAR}</span></div>`;
    if (ask) return `<button class="big-item pend" data-act="late-cancel" data-id="${ask.id}">${ico}<span><span class="t">${esc(c.name)}</span><br><span class="s">⏳ Chờ bố duyệt · ${lateGain(c)} · bấm để huỷ</span></span><span class="stamp">${STAR}</span></button>`;
    if (c.gone) return `<div class="big-item off-row">${ico}<span><span class="t">${esc(c.name)}</span><br><span class="s">${meta}</span></span></div>`;
    return `<button class="big-item" data-act="late-ask" data-kid="${k.id}" data-chore="${c.id}" data-d="${key(d)}">${ico}<span><span class="t">${esc(c.name)}</span><br><span class="s">${meta}</span></span><span class="stamp">${STAR}</span></button>`;
  };
  return `${kmStrip(k, d)}<div class="day-head"><h1>${WD[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}</h1><div class="day-side"><button class="linkbtn" data-act="km-day" data-d="${key(t)}">Về hôm nay</button></div></div>
  ${list.length ? `<section class="kid-sum km-sum"><div class="kid-sum-row"><b class="kid-sum-t">${n >= list.length ? 'Ngày này con xong hết việc 🎉' : `Ngày này con xong ${n}/${list.length} việc`}</b><span class="lv num ${n >= list.length ? 'full' : ''}">${n}/${list.length}</span></div>${barCount(n, list.length)}</section>` : ''}
  ${miss ? '<p class="note km-late">Việc con đã làm mà quên đóng dấu thì bấm vào việc đó để xin bố duyệt. Bố duyệt thì việc mới được tính, kèm tiền và thưởng ngày đủ việc.</p>' : ''}
  <div class="slots">${groups.length ? groups.map(g => `<section class="slot s-${g.extra ? 'them' : g.id || 'any'}"><div class="slot-h"><span class="slot-pill">${g.icon}<span>${g.label}</span></span></div><div class="big-list">${g.items.map(x => row(x.c)).join('')}</div></section>`).join('')
    : '<div class="card empty"><div class="big">🎈</div><h2>Ngày này con không có việc nhà nào.</h2></div>'}</div>`;
}

// ---------- màn của con: ba tab ----------
export function drawKidMode() {
  const el = $('#km'), role = deviceRole(), lock = role !== 'parent';
  document.body.classList.toggle('locked', lock);
  el.hidden = !lock && !UI.km.on;
  if (el.hidden) { el.innerHTML = ''; return; }
  el.classList.remove('plain');
  const kids = kidsList(), t = today();
  if (role === 'wait') { el.innerHTML = `<div class="wrap">${loading()}</div>`; return; }
  if (role === 'ask') {
    // Nhà có mã PIN mà máy này chưa chọn: hỏi một lần. Không hiện tiền hay việc của ai, để con không xem được phần của nhau.
    el.innerHTML = `<div class="wrap"><div class="km-top"><span></span></div>${netBar(true)}<div class="day-head"><h1>Máy này của ai?</h1></div>
    <div class="who-grid">${kids.map(x => `<button class="who-btn" data-act="role-kid" data-kid="${x.id}">${ava(x)}<b>${esc(x.name)}</b></button>`).join('')}</div>
    <button class="btn ghost role-parent" data-act="role-parent">🔒 Bố mẹ</button>
    <p class="foot-note center">Chỉ chọn một lần. Máy của con chỉ hiện phần của con; muốn đổi phải có mã PIN của bố mẹ.</p></div>`;
    return;
  }
  const off = netBar(true), hold = lock ? `<button class="hold" data-act="role-parent"><span>🔒 Bố mẹ</span></button>` : `<button class="hold" data-hold="1"><span>Giữ để thoát</span></button>`;
  const kmKid = lock ? role : UI.km.kid;
  const k = kmKid && S.kids[kmKid] ? kids.find(x => x.id === kmKid) : null;
  if (!k) {
    // Chọn bạn nào: mỗi con một thẻ to, kèm hôm nay còn mấy việc và số dư.
    const who = x => { const l = mustFor(x.id, t), n = l.filter(c => isDone(t, x.id, c.id)).length; return `<button class="who-btn" data-act="km-kid" data-kid="${x.id}">${ava(x)}<b>${esc(x.name)}</b><span class="who-s ${l.length && n === l.length ? 'full' : ''}">${!l.length ? 'Hôm nay được nghỉ' : n === l.length ? '✓ Xong hết rồi' : `Còn ${l.length - n} việc`}</span>${moneyChip(x)}</button>`; };
    el.innerHTML = `<div class="wrap"><div class="km-top"><span></span>${hold}</div>${off}<div class="day-head"><h1>Ai đang làm việc nhà?</h1></div>
    <div class="who-grid">${kids.map(who).join('')}</div></div>`;
    return;
  }
  // Ba tab của con: việc hôm nay, Học tập (Trên lớp, Học thêm, Thi) và Tài khoản (số dư, lịch sử cộng trừ). Hai tab sau là của riêng con, chỉ xem.
  const tab = ['learn', 'acct'].includes(UI.kmTab) ? UI.kmTab : 'today';
  const top = `<div class="km-top">${kids.length > 1 && !lock ? `<button class="linkbtn back" data-act="km-kid" data-kid="">${PREV}Đổi bạn</button>` : '<span></span>'}${hold}</div>${off}
  <div class="seg modes km-tabs" role="tablist" aria-label="Chọn màn">${[['today', '☀️ Hôm nay'], ['learn', '📚 Học tập'], ['acct', '💰 Tài khoản']].map(([v, l]) => `<label><input type="radio" name="kmtab" value="${v}" ${v === tab ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  el.classList.toggle('plain', tab !== 'today');
  // Bản tin của con (ban-tin.js): máy của con mở app lần đầu trong ngày, trước 12:00, thì tự mở (chỉ xét một lần mỗi lần mở app).
  // Chế độ cho bé trên máy bố mẹ thì con bấm nút Bản tin ở đầu tab Hôm nay.
  if (lock && UI.kmTinAuto !== false) { UI.kmTinAuto = false; if (tab === 'today' && kidTinDue(k.id)) UI.kmTin = true; }
  if (UI.kmTin && tab === 'today') {
    el.innerHTML = `<div class="wrap km-tin"><div class="km-top"><button class="linkbtn back" data-act="km-tin-close">${PREV}Hôm nay</button>${hold}</div>${off}${viewKidTin(k)}</div>`;
    return;
  }
  if (tab !== 'today') {
    // Tab Học tập của con nhớ tab riêng (UI.kmLearn), mở ở Trên lớp › Bài tập, không theo tab bố mẹ xem lần cuối trên cùng máy.
    const parent = [UI.learn, UI.truong]; setRO(true); UI.learn = UI.kmLearn || 'tren-lop'; UI.truong = UI.kmTruong || 'bai';
    try { el.innerHTML = `<div class="wrap">${top}${tab === 'learn' ? learnPage([k], false) : kidAcct(k)}</div>`; } finally { setRO(false); [UI.learn, UI.truong] = parent; }
    return;
  }
  // Đang xem lại một ngày đã qua (bấm vào dải ngày).
  const pd = UI.kmDate && UI.kmDate < key(t) && UI.kmDate >= key(addDays(t, -KM_BACK)) ? parse(UI.kmDate) : null;
  if (pd) { el.innerHTML = `<div class="wrap">${top}${kmPast(k, pd)}</div>`; return; }
  const list = mustFor(k.id, t), n = list.filter(c => isDone(t, k.id, c.id)).length, plan = dayPlan(k.id, t), cur = slotAt(nowMin());
  const sc = schoolNow(k, t, true);
  const kst = stayNow(t.getDay());
  const kts = tasksSoon(k.id), study = studySoon(k.id), g1 = goalProgress(k.id)[0];
  const goal = g1 ? `<div class="km-goal"><div class="t">${esc(g1.icon || '🎁')} Con đang để dành mua <b>${esc(g1.name)}</b></div>${coins(g1, true)}<div class="muted">${g1.need ? `Còn thiếu ${money(g1.need)}` : 'Đủ tiền rồi! Nhờ bố mẹ mua cho con nhé 🎉'}</div></div>` : '';
  // Trên danh sách việc: những gì con phải làm hôm nay (bài cần nộp, việc ôn thi tới ngày, soạn cặp). Dưới danh sách: mốc sắp tới và mục tiêu tiết kiệm.
  // Bài cô vừa giao trong hai ngày qua (chưa tới hạn nên chưa nằm trong Bài cần nộp): báo để con biết có bài mới.
  const fresh = openTasks(k.id).filter(x => x.cls && x.hw.at && Date.now() - new Date(x.hw.at) < 2 * 864e5 && !kts.some(y => y.id === x.id));
  const school = (fresh.length ? `<section class="slot tn2">${secHead('📒', 'Cô mới giao bài', { cnt: fresh.length })}<div class="big-list">${fresh.map(x => taskRow(x, false, 'big')).join('')}</div></section>` : '')
    + (kts.length ? `<section class="slot s-task">${secHead('📝', 'Bài cần nộp', { cnt: kts.length })}<div class="big-list">${kts.map(t => taskRow(t, false, 'big')).join('')}</div>${hwPenNote()}</section>` : '')
    + (study.length ? `<section class="slot s-task">${secHead('📖', 'Ôn thi', { cnt: study.length })}<div class="big-list">${study.map(x => studyRow(x, 'big')).join('')}</div></section>` : '')
    + (sc ? `<section class="slot tn4">${secHead(sc.bag ? '🎒' : '🏫', esc(sc.title))}<div class="slot-list pad"><div class="sj-list">${subjChips(sc.subjects)}</div></div></section>` : '');
  const after = eventLines(k, 'km-event') + goal;
  const merit = meritSection(k) + extraSection(k) + funSection(k);
  const bigChore = (x, g) => {
    const c = x.c, on = isDone(t, k.id, c.id), steps = stepsShow(c, k.id, t), mask = stepMask(t, k.id, c.id);
    const sub = `<span class="s">${choreMeta(c, k.id, t, true)}</span>`;
    if (isFun(c)) return x.locked
      ? `<button class="big-item fun locked" data-act="fun-need" data-kid="${k.id}" data-chore="${c.id}" data-d="${key(t)}"><span class="ico">${esc(c.icon || '🎈')}</span><span><span class="t">${esc(c.name)}</span><br><span class="s">${esc(needLine(g.need))}. Bấm để xem cần làm gì.</span></span><span class="lockic">🔒</span></button>`
      : `<div class="big-item fun open"><span class="ico">${esc(c.icon || '🎈')}</span><span><span class="t">${esc(c.name)}</span><br><span class="s">Mở khoá rồi, con được làm việc này!</span></span><span class="lockic"></span></div>`;
    if (!steps.length) return `<button class="big-item ${on ? 'done' : ''}" data-act="tick" data-kid="${k.id}" data-chore="${c.id}" data-km="1" aria-pressed="${on}"><span class="ico">${esc(c.icon || '✅')}</span><span><span class="t">${esc(c.name)}</span><br>${sub}</span><span class="stamp ${on ? 'on' : ''}">${STAR}</span></button>`;
    return `<div class="big-item has-steps ${on ? 'done' : ''}"><div class="big-top"><span class="ico">${esc(c.icon || '✅')}</span><span><span class="t">${esc(c.name)}</span><br>${sub}</span>
      <button class="stamp ${on ? 'on' : ''}" data-act="tick" data-kid="${k.id}" data-chore="${c.id}" data-km="1" aria-pressed="${on}" aria-label="${on ? 'Bỏ dấu' : 'Xong hết'}: ${esc(c.name)}">${STAR}</button></div>
      <div class="big-steps">${steps.map(st => { const ok = on || (mask >> st.i) & 1; return st.off ? stepOff(st, true) : `<button class="step ${ok ? 'on' : ''}" data-act="step" data-kid="${k.id}" data-chore="${c.id}" data-i="${st.i}" data-km="1" aria-pressed="${!!ok}">${esc(st.t)}</button>`; }).join('')}</div></div>`;
  };
  // Mỗi buổi một nhãn màu như màn Hôm nay, chữ và nút to hơn. Chỉ buổi đang diễn ra mở sẵn (xem slotOpenDefault trong hom-nay.js); bấm nhãn để mở buổi khác.
  const timeline = plan.map(g => {
    const sk = `km|${key(t)}|${k.id}|${g.id}|${cur}`, isNow = !g.extra && g.id && g.id === cur;
    const sc = slotCount(g, k.id, t), full = sc.full, cnt = sc.cnt, hasFun = g.items.some(x => x.type === 'chore' && isFun(x.c));
    const open = UI.slotOpen[sk] ?? slotOpenDefault(g, cur, full, sc.nd, hasFun);
    return `<section class="slot s-${g.extra ? 'them' : g.id || 'any'} ${isNow ? 'now' : ''} ${full ? 'full' : ''}" data-slot="${sk}"><div class="slot-h"><button class="slot-pill" data-act="slot-toggle" data-slot="${sk}" aria-expanded="${!!open}">${g.icon}<span>${g.label}</span>${cnt ? `<i class="num ${slotMissed(g, cur, full, sc.n) ? 'late' : ''}">${cnt}</i>` : ''}${DOWN}</button>${isNow ? '<span class="nowpill">Bây giờ</span>' : ''}</div>
      ${open ? slotSecs(g).map(part => `${SEC_LABEL[part.sec] ? subHead(part.sec, part.items, k.id, t) : ''}<div class="big-list">${part.items.map(x => x.type === 'chore' ? bigChore(x, g) : markRow(x, true)).join('')}</div>`).join('') : ''}</section>`;
  }).join('');
  const stk = streakOf(k.id), left = list.length - n;
  const wst = weekStats(k, weekStart(t)), wb = weekBonusOf(k);
  const db = dayBonusAt(k, key(t)), nFull = dayBonuses(k.id).filter(x => x.dk >= key(weekStart(t))).length;
  const weekLine = isDaily(k) ? (db && list.length ? `<div class="km-week">${dayFull(k.id, t) === true ? `⭐ Hôm nay đủ việc rồi! Con được thưởng ${money(db)}` : `Làm đủ việc hôm nay được thưởng ${money(db)}`}${nFull ? ` · tuần này <span class="num">${nFull}</span> ngày đủ việc` : ''}</div>` : '')
    : wb && wst.possible ? `<div class="km-week">${wst.done >= wst.possible ? `🏆 Đủ việc cả tuần rồi! Con được thưởng ${money(wb)}` : `Tuần này <span class="num">${wst.done}/${wst.possible}</span> việc · làm đủ cả tuần được thưởng ${money(wb)}`}</div>` : '';
  const bubble = isBirthday(k, t) ? `Chúc mừng sinh nhật ${esc(k.name)}! 🎂` : !list.length ? `Chào ${esc(k.name)}! Hôm nay thảnh thơi nhé!` : left ? `Chào ${esc(k.name)}! Cùng làm việc nào!` : `${esc(k.name)} giỏi quá! 🎉`;
  // Đầu màn gọn trong một thẻ: hình của con, lời chào, rồi tiền đang có, chuỗi ngày và con đang ở đâu.
  el.innerHTML = `<div class="wrap">${top}
  <div class="km-hero" style="--tint:${tintOf(k)}">${ava(k)}<div class="km-hi"><button class="km-date" data-act="wk-toggle" data-km="1" aria-expanded="${!!UI.kmWkOpen}" aria-label="${WD[t.getDay()]}, ${t.getDate()} tháng ${t.getMonth() + 1}: ${UI.kmWkOpen ? 'gập' : 'mở'} dải 7 ngày để xem lại ngày cũ">${WD[t.getDay()]}, ${t.getDate()} tháng ${t.getMonth() + 1}${DOWN}</button><div class="km-bubble">${bubble}</div>
    <div class="km-chips"><span class="km-chip num ${balance(k.id) < 0 ? 'minus' : ''}">💰 ${money(balance(k.id))}</span>${stk ? `<span class="km-chip num">🔥 ${stk} ngày</span>` : ''}${kst ? `<span class="km-chip ${kst.next ? 'moved' : ''}">📍 ${esc(shortPlace(kst.here))}${kst.next ? ` · tối về ${esc(placeLow(kst.next))}` : ''}</span>` : ''}<button class="km-chip tin-open" data-act="km-tin">🌅 Bản tin</button></div></div></div>
  ${UI.kmWkOpen ? kmStrip(k, t) : ''}
  ${list.length ? `<section class="kid-sum km-sum"><div class="kid-sum-row"><b class="kid-sum-t">${left ? `Hôm nay còn ${left} việc` : 'Xong hết việc hôm nay 🎉'}</b><span class="lv num ${left ? '' : 'full'}">${n}/${list.length}</span></div>
    ${barCount(n, list.length)}${weekLine}</section>` : ''}
  ${kmNews(k, t)}${skipNote(k, t)}
  <div class="slots">${school}${list.length || plan.length ? timeline
    : `<div class="card empty"><div class="big">🎈</div><h2>${school ? 'Hôm nay con không có việc nhà nào.' : 'Hôm nay con được nghỉ!'}</h2></div>`}${merit}</div>
  ${after}</div>`;
}
