// Màn Tài khoản: số dư, ghi cho con (phạt, thưởng thêm, chi tiêu), chờ duyệt thành tích, việc thích làm và việc làm thêm con xin, lịch sử, mục tiêu tiết kiệm.
import { $, addDays, CHEV, DAILY, daysLabel, dm, DOWN, durTxt, esc, key, money, norm, nowMin, pad, parse, PLUS, signed, toast, today, WDN, WDS, weekStart } from './chung.js';
import { againVnd, balance, choreOf, choresList, choreSlot, choreVnd, dayBonuses, dayBonusIn, dayBonusOf, doneVnd, earned, FEE_DAY_MAX, FEE_MIN, feeMinsOn, FEE_STEP, firstDone,
  isDaily, isDone, isExtra, isFun, isWeekly, kidName, kidsList, ledgerVnd, memoize, penaltyTimes, penaltyVnd, priceKind, pricesList, priceVnd, readLogOf, RO, S, slotAt,
  slotName, SLOTS, streakOf, todayKid, UI, weekBonuses, weekBonusOf, weekGain, weekStats } from './du-lieu.js';
import { addBtn, bar, barCount, blankAdd, feeCard, kidTabs, mini, moreBtn, noKids, partBar, pillBar, plusBtn, secHead, secIsOpen } from './giao-dien.js';
import { DAY_SETS, formFoot, frow, kidRow, menuRow, menuSheet, openModal, pillNum, pillSel, setModalDirty, titleCard } from './form.js';
import { meritList, priceTag } from './quy-dinh.js';

// ---------- việc thích làm, việc làm thêm con xin, thành tích chờ duyệt ----------
// Việc thích làm con xin thêm hoặc xin sửa, chờ bố duyệt. Nằm trong nhóm `paid`, id "xin-<mã>":
//   { xin: 'fun', kid, chore: mã việc đang có (xin sửa; không có = xin thêm việc mới), name, icon, minutes, slot, days, at }.
// Chưa duyệt thì lịch của con chưa đổi. Duyệt: thêm việc mới, hoặc sửa việc đang có cho riêng con đó. Không duyệt: xoá yêu cầu.
export const funAsks = kidId => Object.entries(S.paid || {}).filter(([id, x]) => id.startsWith('xin-') && x && x.xin === 'fun' && S.kids[x.kid] && (!kidId || x.kid === kidId)
  && (!x.chore || (S.chores[x.chore] && isFun(S.chores[x.chore]) && (S.chores[x.chore].kids || []).includes(x.kid)))).map(([id, x]) => ({ id, ...x })).sort((a, b) => String(a.at).localeCompare(String(b.at)));
// Việc làm thêm con xin thêm, chờ bố duyệt. Cũng nằm trong nhóm `paid`, id "xin-<mã>": { xin: 'extra', kid, name, icon, money (đồng mỗi lần con muốn được), days, at }.
// Chưa duyệt thì chưa có trong lịch của con. Bố bấm Duyệt thì mở form xem lại tên, tiền mỗi lần (bố đổi được) và ngày; duyệt xong là một Việc làm thêm của riêng con đó.
export const extraAsks = kidId => Object.entries(S.paid || {}).filter(([id, x]) => id.startsWith('xin-') && x && x.xin === 'extra' && S.kids[x.kid] && (!kidId || x.kid === kidId))
  .map(([id, x]) => ({ id, ...x })).sort((a, b) => String(a.at).localeCompare(String(b.at)));
// Tiền con xin cho mỗi lần làm: từ 1.000đ tới 200.000đ.
const EXTRA_MAX = 200000;
export const extraVnd = v => Math.max(0, Math.min(EXTRA_MAX, Math.round(Number(v) || 0)));
const extraLine = x => `<b class="num plus">+${money(extraVnd(x.money))}</b> mỗi lần · ${esc(daysLabel(x.days))}`;
// Những lần con báo đã làm một việc tự do, đang chờ bố duyệt.
const jobList = kidId => pendingList(kidId).filter(l => l.free);
// Con xin đóng dấu việc của một ngày đã qua (quên đóng dấu hôm đó). Nằm trong nhóm `paid`, id "xin-t-<ngày>-<mã con>-<mã việc>":
//   { xin: 'tick', kid, chore, d: "YYYY-MM-DD", at, read: { what, pages } (việc ghi đã đọc gì) }.
// Chưa duyệt thì việc chưa được tính. Bố duyệt thì đóng dấu việc đó cho ngày d như bố đóng dấu ở màn Hôm nay (tiền, thưởng ngày đủ việc tự tính lại).
// Con xem lại và xin được KM_BACK ngày trước; việc đã được đóng dấu (bố tự đóng dấu) thì yêu cầu không còn hiện.
export const KM_BACK = 6;
export const lateId = (dk, kid, cid) => `xin-t-${dk}-${kid}-${cid}`;
export const lateAsks = kidId => Object.entries(S.paid || {}).filter(([id, x]) => id.startsWith('xin-') && x && x.xin === 'tick' && S.kids[x.kid] && S.chores[x.chore] && (!kidId || x.kid === kidId)
  && /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') && !isDone(parse(x.d), x.kid, x.chore)).map(([id, x]) => ({ id, ...x })).sort((a, b) => String(a.d).localeCompare(String(b.d)) || String(a.at).localeCompare(String(b.at)));
// Tiền của việc nếu được đóng dấu: "+5.000đ", hoặc "việc phải làm" (không cộng tiền từng lần).
export const lateGain = c => isWeekly(c) ? 'việc phải làm' : `<b class="num plus">+${money(choreVnd(c))}</b>`;
export const funOf = kidId => choresList().filter(c => isFun(c) && (c.kids || []).includes(kidId));
// Một dòng tả việc thích làm: số phút, buổi, ngày.
const funLine = x => [Number(x.minutes) ? `${Number(x.minutes)} phút` : '', slotName(choreSlot(x)).toLowerCase(), daysLabel(x.days)].filter(Boolean).join(' · ');
// Con xin sửa thì đổi những gì so với việc đang có: ['30 phút → 45 phút', ...].
export function funDiff(x) {
  const c = S.chores[x.chore]; if (!c) return [];
  const mins = v => Number(v) ? `${Number(v)} phút` : 'không ghi số phút', p = [];
  if ((Number(c.minutes) || 0) !== (Number(x.minutes) || 0)) p.push(`${mins(c.minutes)} → ${mins(x.minutes)}`);
  if (choreSlot(c) !== (x.slot || '')) p.push(`${slotName(choreSlot(c)).toLowerCase()} → ${slotName(x.slot).toLowerCase()}`);
  if (daysLabel(c.days) !== daysLabel(x.days)) p.push(`${daysLabel(c.days)} → ${daysLabel(x.days)}`);
  return p;
}
// Thành tích con đã báo, đang chờ bố duyệt. Nằm trong sổ tài khoản với amount = 0 (chưa tính vào số dư, cả với máy chưa cập nhật app),
// số tiền sẽ cộng ghi ở ask. Duyệt: amount = ask, bỏ pending. Không duyệt: xoá.
// Việc tự do con báo đã làm (không có trong lịch, ví dụ rửa xe giúp bố) cũng nằm ở đây, có thêm free: true; ask là số tiền con xin, bố đổi được khi duyệt.
export const pendingList = kidId => Object.entries(S.ledger).filter(([, l]) => l.pending && S.kids[l.kid] && (!kidId || l.kid === kidId)).map(([id, l]) => ({ id, ...l })).sort((a, b) => String(a.at).localeCompare(String(b.at)));


// ---------- màn Tài khoản ----------
const LEDGER_KIND = {
  bonus: ['Thưởng thêm', '⭐'], penalty: ['Phạt', '⚠️'], fee: ['Phí sử dụng', '📱'], spend: ['Chi tiêu', '💸'],
  reward: ['Đổi phiếu thưởng', '🎁'], week: ['Thưởng đủ tuần', '🏆'], day: ['Thưởng ngày đủ việc', '⭐'], chores: ['Việc nhà', '🧹'], adjust: ['Khớp số dư', '🏦'],
};
// Tên và hình của một khoản trong lịch sử. Khoản cộng (bonus) gọi theo nguồn: việc tự do con báo là Việc làm thêm; con báo thành tích, hay bố mẹ bấm
// một mục Thành tích, là Thành tích; còn lại là Thưởng thêm.
function kindOf(l) {
  const plus = l.vnd > 0, [t, ic] = LEDGER_KIND[l.kind] || (plus ? ['Cộng tiền', '⭐'] : ['Trừ tiền', '⚠️']);
  if (l.kind !== 'bonus') return [t, ic];
  return l.free ? ['Việc làm thêm', '💪'] : l.okAt || meritList().some(r => norm(l.note).startsWith(norm(r.name))) ? ['Thành tích', '🏅'] : [t, ic];
}
// Ghi cho con: ba mục. Phí sử dụng (xem TV, chơi game, điện thoại, tính theo mỗi 30 phút) nằm trong Chi tiêu, vẫn ghi là khoản phí (kind 'fee').
const ACCT_KINDS = [['penalty', 'Phạt'], ['bonus', 'Thưởng thêm'], ['spend', 'Chi tiêu']];
// Lịch sử tài khoản của một con: sổ tài khoản, thưởng ngày đủ việc hoặc thưởng đủ tuần, và tiền việc nhà gộp theo ngày.
export function statement(kidId) {
  const rows = Object.entries(S.ledger).filter(([, l]) => l.kid === kidId && !l.pending).map(([id, l]) => ({ id, ...l, vnd: ledgerVnd(l), legacy: l.amount == null }));
  for (const w of weekBonuses(kidId)) {
    const end = addDays(w.ws, 6); end.setHours(23, 59);
    rows.push({ kind: 'week', vnd: w.amount, note: `Làm đủ việc phải làm tuần ${dm(w.ws)} – ${dm(addDays(w.ws, 6))}`, at: end.toISOString() });
  }
  for (const x of dayBonuses(kidId)) {
    const end = new Date(x.d); end.setHours(23, 59);
    rows.push({ kind: 'day', vnd: x.amount, note: `Làm đủ việc phải làm ${WDN(x.d.getDay())} ${dm(x.d)}`, at: end.toISOString() });
  }
  for (const dk of Object.keys(S.done)) {
    const v = earned(kidId, dk, dk); if (!v) continue;
    // Việc đọc sách ghi kèm đã đọc gì, bao nhiêu trang.
    const names = Object.entries(S.done[dk][kidId] || {}).filter(([cid, x]) => !cid.includes('~') && doneVnd(x) > 0)
      .map(([cid]) => { const r = readLogOf(dk, kidId, cid); return choreOf(cid).name + (r ? ` (${r.what}${Number(r.pages) ? `, ${Number(r.pages)} trang` : ''})` : ''); });
    const end = parse(dk); end.setHours(23, 58);
    rows.push({ kind: 'chores', vnd: v, note: `Ngày ${dm(parse(dk))} · ${names.length ? `${names.length} việc: ${names.join(', ')}` : 'việc nhà'}`, at: end.toISOString() });
  }
  return rows.sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
// Số tiền viết gọn cho viên chọn con: 120.000đ là "120k", 12.500đ là "12,5k".
const kShort = n => (n < 0 ? '−' : '') + (Math.abs(n) / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'k';
// Hai con số đầu màn Tài khoản: đang có bao nhiêu (kèm mục tiêu tiết kiệm số 1) và tuần này kiếm được bao nhiêu.
export function acctStats(k) {
  const ak = k.id, ws = weekStart(today()), st = weekStats(k, ws), we = key(addDays(ws, 6)), dbw = dayBonusIn(ak, key(ws), we), wk = weekGain(ak), wb = weekBonusOf(k), bal = balance(ak);
  const fullDays = dayBonuses(ak).filter(x => x.dk >= key(ws)).length;
  const bonusNote = isDaily(k) ? (dayBonusOf(k) ? (fullDays ? ` · ⭐ ${fullDays} ngày đủ việc +${money(dbw)}` : ` · ngày đủ việc +${money(dayBonusOf(k))}`) : '') : wb ? (st.done >= st.possible ? ` · 🏆 thưởng ${money(wb)}` : ` · đủ tuần +${money(wb)}`) : '';
  const g = goalProgress(ak)[0], gp = g ? goalPct(g) : 0, sn = streakOf(ak);
  return `<section class="stat2"><div class="stat"><b class="stat-n num ${bal < 0 ? 'neg' : ''}">${money(bal)}</b><span class="cap">Đang có</span>
      ${g ? `${bar(g.have, g.price)}<span class="stat-c">${esc(g.icon || '🎁')} ${esc(g.name)} · ${gp}%</span>` : `<span class="stat-c">${sn ? `🔥 ${sn} ngày liên tiếp` : 'Chưa có mục tiêu tiết kiệm'}</span>`}</div>
    <div class="stat"><b class="stat-n num ${wk ? 'plus' : ''}">+${money(wk)}</b><span class="cap">Tuần này</span>
      ${st.possible ? `${barCount(st.done, st.possible)}<span class="stat-c"><span class="num">${st.done}/${st.possible}</span> việc phải làm${bonusNote}</span>` : '<span class="stat-c">Chưa có việc phải làm</span>'}</div></section>`;
}
export function viewAccount() {
  const kids = kidsList();
  if (!kids.length) return `<div class="day-head"><h1>Tài khoản</h1></div>` + noKids();
  const ak = UI.acctKid = S.kids[UI.acctKid] ? UI.acctKid : todayKid(kids).id, kind = ACCT_KINDS.some(x => x[0] === UI.acctKind) ? UI.acctKind : 'penalty';
  const k = kids.find(x => x.id === ak);
  let h = `<div class="tbar">${kidTabs(kids, ak, 'acct-kid', x => `<i class="num ${balance(x.id) < 0 ? 'neg' : ''}">${kShort(balance(x.id))}</i>`)}${pillBar(moreBtn('acct-menu', 'Khớp số dư, sửa quy định'), plusBtn('Thưởng thêm, chi tiêu, mục tiêu tiết kiệm'))}</div>
  <div class="day-head"><h1>Tài khoản</h1></div>${acctStats(k)}`;

  const kidName1 = esc(kidName(ak));
  h += `<div class="slots">${waitRow(ak)}<section class="slot">${secHead('✏️', `Ghi cho ${kidName1}`)}<div class="acct-form">
    <div class="seg modes">${ACCT_KINDS.map(([v, l]) => `<label><input type="radio" name="akind" value="${v}" ${v === kind ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  // Mỗi nhóm mục giá là một thẻ có tên nhóm, bên trong là lưới ô hai cột: hình, tên, số tiền. Mô tả của phiếu xem ở Quy định (và khi rê chuột).
  const tagOf = r => againVnd(r) ? `−${money(penaltyVnd(r, ak))} <i>· lần ${penaltyTimes(r.id, ak) + 1}</i>` : priceTag(r);
  const presets = (title, list) => `<div class="gcard"><div class="gcard-h">${title}</div><div class="presets">${list.map(r => `<button class="preset ${priceKind(r)}" data-act="acct-preset" data-id="${r.id}"${r.note ? ` title="${esc(r.note)}"` : ''}><span class="ico">${esc(r.icon || '•')}</span><span class="txt"><span class="t">${esc(r.name)}</span><b class="num">${tagOf(r)}</b></span></button>`).join('')}</div></div>`;
  const custom = (label, btn, ph) => `<div class="row2"><div class="field"><label for="aamt">${label}</label><input id="aamt" class="input num" type="number" min="0" step="1000" inputmode="numeric" placeholder="Ví dụ: 10000"></div>
    <div class="field"><label for="anote">Lý do</label><input id="anote" class="input" maxlength="80" placeholder="${ph}"></div></div>
    <div class="row"><button class="btn ${kind === 'bonus' ? 'primary' : 'danger'}" data-act="acct-custom">${btn}</button></div>`;
  // Ô số phút muốn mua cho phí sử dụng (xem TV, chơi game, điện thoại): giá ở trang Quy định tính cho mỗi 30 phút, mỗi mục mỗi ngày tối đa 1 giờ.
  const hoursField = `<div class="gcard-n"><label for="amins">Số phút muốn mua</label><div class="stepper"><button class="iconbtn" data-act="num-step" data-t="amins" data-n="-${FEE_STEP}" data-min="${FEE_STEP}" data-max="${FEE_DAY_MAX}" aria-label="Bớt ${FEE_STEP} phút">−</button><input id="amins" class="input num" type="number" min="${FEE_STEP}" max="${FEE_DAY_MAX}" step="${FEE_STEP}" value="${FEE_MIN}" inputmode="numeric"><button class="iconbtn" data-act="num-step" data-t="amins" data-n="${FEE_STEP}" data-min="${FEE_STEP}" data-max="${FEE_DAY_MAX}" aria-label="Thêm ${FEE_STEP} phút">+</button></div></div>`;
  if (kind === 'penalty') {
    const ps = pricesList('penalty');
    h += ps.length ? `${presets('Lỗi bị phạt', ps)}<p class="foot-note">Bấm vào lỗi để trừ tiền của ${kidName1}. Bấm nhầm thì bấm Hoàn tác ngay sau đó, hoặc Huỷ trong lịch sử.</p>` : `<p class="muted small" style="margin:0">Chưa có mục phạt nào. Thêm ở trang <a href="#quy-dinh">Quy định</a>.</p>`;
    h += `<details class="adv"><summary>Phạt số tiền khác</summary>${custom('Số tiền trừ (đồng)', 'Trừ tiền', 'Ví dụ: Làm vỡ cốc')}</details>`;
  } else if (kind === 'bonus') {
    h += `${pricesList('merit').length ? presets('Thành tích', pricesList('merit')) : ''}<p class="foot-note">Tiền việc nhà và ${isDaily(k) ? 'thưởng ngày đủ việc' : 'thưởng đủ tuần'} được cộng tự động. Ở đây ghi các khoản thưởng thêm khác.</p>${custom('Số tiền thưởng (đồng)', 'Thưởng tiền', 'Ví dụ: Được điểm 10, giúp bà nấu cơm')}`;
  } else {
    const gs = pricesList('gift'), fs = pricesList('fee');
    // Phí sử dụng (xem TV, chơi game, điện thoại): bố mẹ mua hộ con, chọn số phút muốn mua rồi bấm một mục; giá mỗi 30 phút ở trang Quy định.
    if (fs.length) h += `<div class="fee-buy"><div class="gcard"><div class="gcard-h">Phí sử dụng</div>${hoursField}</div><div class="ct-grid">${fs.map(r => feeCard(r, `data-act="acct-preset" data-id="${r.id}"`)).join('')}</div></div><p class="foot-note">Giá tính cho mỗi ${FEE_MIN} phút. Mỗi mục mỗi ngày mua tối đa ${durTxt(FEE_DAY_MAX)}.</p>`;
    if (gs.length) h += presets('Phiếu thưởng', gs);
    if (!fs.length && !gs.length) h += `<p class="muted small" style="margin:0">Chưa có mục phí sử dụng hay phiếu thưởng nào. Thêm ở trang <a href="#quy-dinh">Quy định</a>.</p>`;
    h += custom('Số tiền chi (đồng)', 'Ghi chi tiêu', 'Ví dụ: Rút tiền mặt, mua truyện');
  }
  h += `</div></section>`;

  return h + goalsCard(ak) + gainSection(ak) + usedSection(ak) + histSection(ak) + moneyNote() + `</div>`;
}
// Tiền trong tài khoản là tiền thật của con: bố mẹ chuyển vào tài khoản ngân hàng của con hoặc đưa tiền mặt đúng số đang có, con được tiêu.
// App chỉ ghi sổ: không giữ tiền, không nạp, không chuyển tiền, không kết nối ngân hàng. Ghi chú này ở cuối tab Tài khoản của bố mẹ và của con.
export const moneyNote = () => `<p class="foot-note" style="margin:0 6px">${RO
  ? 'Đây là tiền thật của con. Bố mẹ chuyển vào tài khoản ngân hàng của con hoặc đưa tiền mặt đúng số con đang có, con được tiêu. App chỉ ghi sổ, không giữ tiền.'
  : 'Tiền trong tài khoản là tiền thật của con: bố mẹ chuyển vào tài khoản ngân hàng của con hoặc đưa tiền mặt đúng số đang có, con được tiêu. App chỉ ghi sổ, không giữ tiền, không chuyển tiền, không kết nối ngân hàng. Số dư lệch với tài khoản ngân hàng của con thì dùng Khớp số dư ở nút ⋯.'}</p>`;
// ---------- biểu đồ tiền kiếm được 7 ngày qua ----------
// Tiền con kiếm được trong một ngày: tiền việc nhà, thưởng ngày đủ việc và các khoản cộng đã duyệt (thành tích, việc con tự báo, thưởng thêm).
// Thưởng đủ tuần không tính vào đây vì không thuộc về một ngày nào.
const bonusOn = (kidId, dk) => dayBonusIn(kidId, dk, dk)
  + Object.values(S.ledger).filter(l => l.kid === kidId && l.kind === 'bonus' && !l.pending && l.at && key(new Date(l.at)) === dk).reduce((a, l) => a + Math.max(0, ledgerVnd(l)), 0);
export const gainOn = (kidId, dk) => earned(kidId, dk, dk) + bonusOn(kidId, dk);
const GAIN_OF = 'thành tích, việc con tự báo, thưởng ngày đủ việc và thưởng thêm';
export const gainNote = (kids, own) => `<p class="foot-note set-n">${own ? `Tiền thưởng gồm ${GAIN_OF}.` : `Gồm tiền việc nhà, ${GAIN_OF}.`} Chưa trừ tiền phạt và chi tiêu${kids.some(k => !isDaily(k) && weekBonusOf(k)) ? ', chưa cộng thưởng đủ tuần' : ''}.</p>`;
// Trục đứng chỉ có ba mức 0, một nửa, cao nhất: chọn mức cao nhất là số tròn mà chia đôi vẫn tròn.
const niceTop = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 4, 5, 6, 8, 10].map(m => m * p).find(x => x >= v); };
// So tiền trung bình mỗi ngày của 6 ngày đã trọn (không tính hôm nay) với 7 ngày liền trước đó.
function versusBefore(sums, rows, t) {
  const sum = a => a.reduce((s, x) => s + x, 0), now = sum(sums.slice(0, 6)) / 6, was = sum(rows.flatMap(r => Array.from({ length: 7 }, (_, i) => r.get(key(addDays(t, i - 13)))))) / 7;
  return !was ? '' : now > was * 1.1 ? 'nhiều hơn' : now < was * .9 ? 'ít hơn' : 'gần bằng';
}
// Một câu kết luận, biểu đồ cột (cột đang chọn có màu, kèm số tiền và ngày), rồi tiền từng khúc của ngày đang chọn. Chưa có tiền ngày nào thì trả về ''.
// rows: mỗi khúc của cột một dòng { name, get(ngày) }; say(tổng từng khúc, so với tuần trước đó) trả về câu kết luận.
// Bấm một cột để xem ngày đó (UI.tinDay); lúc đầu chọn ngày gần nhất có tiền.
// brief: bản rút gọn cho Bản tin sáng, bỏ trục và số treo trên cột, thay bằng hai con số Trung bình và ngày đang chọn, vạch ngang là mức trung bình
// của 6 ngày đã trọn (không tính hôm nay).
export function moneyChart(rows, say, brief = false) {
  const t = today(), days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const amt = days.map(d => rows.map(r => r.get(key(d)))), sums = amt.map(a => a.reduce((s, x) => s + x, 0)), max = Math.max(0, ...sums);
  if (!max) return '';
  const top = brief ? max : niceTop(max), pick = days.findIndex(d => key(d) === UI.tinDay), on = pick >= 0 ? pick : sums.findLastIndex(x => x > 0);
  const cols = days.map((d, j) => `<button class="${j === on ? 'on' : ''}" data-act="tin-day" data-d="${key(d)}" aria-pressed="${j === on}" aria-label="${WDN(d.getDay())} ${dm(d)}: ${rows.map((r, i) => `${esc(r.name)} ${money(amt[j][i])}`).join(', ')}">
      <span class="mc-c">${rows.map((r, i) => amt[j][i] ? `<i class="k${i % 4}" style="height:${+(amt[j][i] / top * 100).toFixed(2)}px"></i>` : '').join('')}</span><span class="mc-d">${WDS[d.getDay()]}${j || brief ? '' : `<br>${dm(d)}`}</span></button>`).join('');
  const avg = Math.round(sums.slice(0, 6).reduce((s, x) => s + x, 0) / 6000) * 1000, big = v => money(v).replace('đ', '<small>đ</small>');
  const two = `<div class="mc-two"><div><span>Trung bình</span><b class="num">${big(avg)}</b></div><div class="on"><span>${on === 6 ? 'Hôm nay' : on === 5 ? 'Hôm qua' : `${WDN(days[on].getDay())} ${dm(days[on])}`}</span><b class="num">${big(sums[on])}</b></div></div>`;
  return `<div class="mc${brief ? ' brief' : ''}"><p class="mc-t">${say(rows.map((r, i) => amt.reduce((s, a) => s + a[i], 0)), versusBefore(sums, rows, t))}</p>
    ${brief ? `${two}<div class="mc-plot"><div class="mc-in">${cols}</div>${avg ? `<div class="mc-avg" style="--y:${(avg / top * 100).toFixed(1)}px" aria-hidden="true"><span>Trung bình</span></div>` : ''}</div>` : `<div class="mc-plot"><div class="mc-in"><div class="mc-v ${on < 4 ? 'r' : ''}" style="--x:${((on + .5) / 7 * 100).toFixed(2)}%"><b class="num">${money(sums[on])}</b><span>${WDN(days[on].getDay())} ${dm(days[on])}</span></div>${cols}</div>
      <div class="mc-y num" aria-hidden="true"><span>${money(top)}</span><span>${money(top / 2)}</span><span>0đ</span></div></div>`}
    ${rows.length > 1 ? `<div class="mc-key">${rows.map((r, i) => `<span><i class="k${i % 4}"></i>${esc(r.name)}</span>`).join('')}</div>` : ''}
    <div class="mc-sum">${rows.map((r, i) => `<div><span>${esc(r.name)}</span><b class="num">${money(amt[on][i])}</b></div>`).join('')}</div></div>`;
}
// Biểu đồ của một con ở màn Tài khoản (bố mẹ và con): tiền việc nhà và tiền thưởng. Trên màn của con không ghi "ít hơn tuần trước đó".
export function gainSection(kidId, own = false) {
  const html = moneyChart([{ name: 'Tiền việc nhà', get: dk => earned(kidId, dk, dk) }, { name: 'Tiền thưởng', get: dk => bonusOn(kidId, dk) }],
    (tot, vs) => `${own ? 'Con' : esc(kidName(kidId))} kiếm được ${money(tot[0] + tot[1])}${vs && !(own && vs === 'ít hơn') ? `, ${vs} tuần trước đó` : ''}.`);
  return html && `<section class="slot tin-money">${secHead('💰', 'Tiền kiếm được 7 ngày qua')}${html}${gainNote([S.kids[kidId]], true)}</section>`;
}

// ---------- tiền đã dùng vào đâu ----------
// Các khoản đã trừ khỏi tài khoản, gom theo loại: từng mục phí sử dụng (ba mục đầu ở Quy định có màu riêng, còn lại gom chung), phiếu thưởng, chi tiêu, phạt.
// Khớp số dư không phải là dùng tiền nên không nằm trong đây.
const USED = { gift: [4, '🎁', 'Phiếu thưởng'], spend: [3, '💸', 'Chi tiêu'], penalty: [6, '⚠️', 'Phạt'], fee: [5, '📱', 'Phí sử dụng khác'] }, USED_ORDER = [0, 1, 2, 5, 4, 3, 6];
export function usedOf(kidId) {
  const fees = pricesList('fee').slice(0, 3), by = {};
  for (const l of Object.values(S.ledger)) {
    const v = -ledgerVnd(l); if (l.kid !== kidId || l.pending || l.kind === 'adjust' || v <= 0) continue;
    const n = l.kind === 'fee' ? fees.findIndex(r => l.rid ? r.id === l.rid : norm(l.note).startsWith(norm(r.name))) : -1;
    const [k, icon, name] = n >= 0 ? [n, fees[n].icon || '📱', fees[n].name] : USED[l.kind === 'reward' ? 'gift' : l.kind] || USED.spend;
    const x = by[k] ||= { k, icon, name, v: 0, n: 0, at: '' };
    x.v += v; x.n++; if (l.at && String(l.at) > x.at) x.at = String(l.at);
  }
  return USED_ORDER.filter(k => by[k]).map(k => by[k]);
}
// Màn Tài khoản (bố mẹ và con): thanh chia số tiền đã dùng, phần trống là số con đang có. Tổng = đã dùng + đang có, nên luôn khớp với số dư.
// Danh sách từng khoản gập sẵn, bấm Xem từng khoản để mở. Chưa dùng đồng nào thì không hiện mục này.
export function usedSection(kidId) {
  const rows = usedOf(kidId); if (!rows.length) return '';
  const used = rows.reduce((a, x) => a + x.v, 0), left = Math.max(0, balance(kidId)), open = secIsOpen('acct-used', true);
  const last = at => { const dk = key(new Date(at)); return dk === key(today()) ? 'hôm nay' : dk === key(addDays(today(), -1)) ? 'hôm qua' : dm(parse(dk)); };
  return `<section class="slot">${secHead('💸', 'Đã dùng vào đâu')}
    <div class="slot-list part"><div class="part-h"><span>Đã dùng</span><span class="num">${money(used)} trong ${money(used + left)}</span></div>
      ${partBar(rows.map(x => ({ k: x.k, name: esc(x.name), v: x.v })), left, money(left))}</div>
    <button class="linkbtn part-more" data-act="sec-toggle" data-key="acct-used" aria-expanded="${open}">${open ? 'Thu gọn' : 'Xem từng khoản'}${DOWN}</button>
    ${open ? `<div class="slot-list list set fee">${[...rows].sort((a, b) => b.v - a.v).map(x => `<div class="item"><span class="ico">${esc(x.icon)}</span><div class="txt"><div class="t">${esc(x.name)}</div>
      <div class="s">${x.n} lần${x.at ? ` · gần nhất ${last(x.at)}` : ''}</div></div><span class="val num">${money(x.v)}</span></div>`).join('')}</div>` : ''}</section>`;
}

// ---------- lịch sử ----------
// Lịch sử tài khoản của một con. Chỉ xem (máy của con) thì không có nút Huỷ.
export function histSection(kidId) {
  // UI.histAll: số lần đã bấm Xem thêm. Lúc đầu 30 dòng, mỗi lần bấm hiện tới 300 dòng nữa, cho tới hết.
  const rows = statement(kidId), n = Number(UI.histAll) || 0, shown = rows.slice(0, 300 * n || 30), rest = rows.length - shown.length, next = Math.min(rest, 300 * (n + 1) - shown.length);
  let h = `<section class="slot">${secHead('🧾', 'Lịch sử', { cnt: rows.length || '', key: 'acct-hist' })}`;
  if (!secIsOpen('acct-hist')) return h + `</section>`;
  if (!rows.length) h += `<p class="foot-note" style="margin:0 6px">${RO ? 'Tiền việc nhà, tiền thưởng, phạt, phí sử dụng và chi tiêu của con sẽ hiện ở đây.' : 'Mỗi việc nhà được tiền, mỗi lần thưởng, phạt, phí sử dụng hay chi tiêu sẽ được ghi ở đây.'}</p>`;
  else h += `<div class="slot-list list hist">${shown.map(l => {
    const plus = l.vnd > 0, dt = l.at ? new Date(l.at) : null, [kt, ki] = kindOf(l), note = norm(l.note) === norm(kt) ? '' : l.note;
    const sub = [note ? esc(note) : '', dt && l.id ? `${dm(dt)} ${pad(dt.getHours())}:${pad(dt.getMinutes())}` : '', l.legacy ? `quy đổi từ ${Math.abs(Number(l.delta) || 0)} sao` : ''].filter(Boolean).join(' · ');
    // Ghi chú dài chỉ hiện hai dòng, bấm vào chữ thì hiện đủ.
    return `<div class="item"><span class="ico">${esc(['chores', 'week', 'day'].includes(l.kind) ? ki : l.icon || ki)}</span><button class="txt" data-act="hist-row" aria-expanded="false"><span class="t">${kt}</span><span class="s">${sub}</span></button>
    <div class="acts"><span class="delta num ${plus ? 'plus' : 'minus'}">${signed(l.vnd)}</span>${l.id && !RO ? `<button class="linkbtn undo" data-act="ledger-undo" data-id="${l.id}">Huỷ</button>` : ''}</div></div>`;
  }).join('')}</div>${rest ? `<div class="row"><button class="btn quiet sm" data-act="hist-all">Xem thêm ${next} dòng${rest > next ? ` (còn ${rest})` : ''}</button></div>` : ''}`;
  return h + `</section>`;
}

// ---------- con tự mua thời gian ----------
// Tab Tài khoản của con: con dùng tiền của mình mua thời gian xem TV, chơi game, điện thoại (các mục Phí sử dụng ở trang Quy định),
// không cần bố mẹ ghi hộ. Mua là trừ tiền ngay: một khoản phí trong sổ tài khoản có by = mã của con, rid = mã mục, mins = số phút.
// Mua theo từng 15 phút (FEE_STEP), giá tính cho mỗi 30 phút (FEE_MIN); mỗi mục mỗi ngày tối đa 1 giờ (FEE_DAY_MAX, tính cả phần bố mẹ ghi hộ); không đủ tiền thì không mua được.
// Mua xong con gửi yêu cầu thêm thời gian trên máy và nhắn bố. Màn của bố mẹ hiện "… vừa mua, hãy thêm thời gian" (buyCard); bố thêm xong
// bấm Đã thêm (khoản đó có added) thì màn của con hiện "Bố đã thêm". Bố mẹ bấm Huỷ thì xoá khoản đó, tiền về lại tài khoản của con.
export const buyLeft = (kidId, rid) => Math.max(0, FEE_DAY_MAX - feeMinsOn(kidId, rid));
export const buyMins = (m, left = FEE_DAY_MAX) => Math.max(FEE_STEP, Math.min(left, Math.round((Number(m) || FEE_MIN) / FEE_STEP) * FEE_STEP));
export const buyCost = (r, mins) => Math.round(priceVnd(r) * mins / FEE_MIN);
// Các lần con tự mua, mới nhất trước. waiting: chỉ những lần bố chưa bấm Đã thêm.
export const buyList = (kidId, waiting) => Object.entries(S.ledger).filter(([, l]) => l.by && l.kind === 'fee' && S.kids[l.kid] && (!kidId || l.kid === kidId) && (!waiting || !l.added))
  .map(([id, l]) => ({ id, ...l })).sort((a, b) => String(b.at).localeCompare(String(a.at)));
export const buyName = l => String(l.note || '').replace(' (con tự mua)', '');
const clock = iso => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
// "lúc 18:30" nếu là hôm nay, ngày khác thì kèm ngày.
export const buyWhen = iso => { const d = new Date(iso); return key(d) === key(today()) ? `lúc ${clock(iso)}` : `${WDN(d.getDay())} ${dm(d)} ${clock(iso)}`; };
// Form mua: thanh trượt chọn số phút muốn mua (15, 30, 45 phút, 1 giờ; chỉ hiện mức còn mua được hôm nay), kéo hoặc bấm vào mốc.
// Mở ra ở mức 30 phút; con chỉ đủ tiền cho 15 phút thì ở mức 15 phút.
export function buyForm(kidId, rid) {
  const r = pricesList('fee').find(x => x.id === rid); if (!r || !S.kids[kidId]) return;
  const left = buyLeft(kidId, rid), had = FEE_DAY_MAX - left;
  if (left < FEE_STEP) return toast(`Hôm nay con đã mua đủ ${durTxt(FEE_DAY_MAX)} ${r.name} rồi. Mai mua tiếp nhé.`);
  const mins = buyMins(balance(kidId) < buyCost(r, FEE_MIN) ? FEE_STEP : FEE_MIN, left), max = Math.floor(left / FEE_STEP) * FEE_STEP, opts = [];
  for (let x = FEE_STEP; x <= max; x += FEE_STEP) opts.push(x);
  openModal(`<h2>Mua ${esc(r.name)}</h2>
  <p class="foot-note set-n sl-n">${money(priceVnd(r))} mỗi ${FEE_MIN} phút. Mỗi ngày mua tối đa ${durTxt(FEE_DAY_MAX)}${had ? `, hôm nay con đã mua ${durTxt(had)}` : ''}.</p>
  <div class="sl-h" id="bmins-l">Số phút muốn mua</div>
  <div class="fg">${opts.length > 1 ? `<div class="sl"><input type="range" id="bmins" data-id="${r.id}" data-kid="${kidId}" min="${FEE_STEP}" max="${max}" step="${FEE_STEP}" value="${mins}" aria-labelledby="bmins-l">
      ${opts.map((x, i) => `<button type="button" data-act="buy-min" data-m="${x}" tabindex="-1" style="--i:${+(i / (opts.length - 1)).toFixed(4)}">${durTxt(x)}</button>`).join('')}</div>`
    : `<div class="sl one"><input type="hidden" id="bmins" data-id="${r.id}" data-kid="${kidId}" max="${max}" value="${mins}"><b>${durTxt(mins)}</b></div>`}<div class="buy-sum"></div></div>
  <p class="note buy-low" hidden></p>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="buy-ok" data-id="${r.id}" data-kid="${kidId}">Mua</button></div>`);
  buySet(mins);
}
// Đổi số phút trong form mua: tính lại tiền tại chỗ, không vẽ lại form để không đứt tay kéo.
export function buySet(m) {
  const f = $('#bmins'), r = f && pricesList('fee').find(x => x.id === f.dataset.id); if (!r) return;
  const mins = buyMins(m, Number(f.max)), cost = buyCost(r, mins), bal = balance(f.dataset.kid), ok = bal >= cost;
  if (Number(f.value) !== mins) f.value = mins;
  f.setAttribute('aria-valuetext', `${durTxt(mins)}, hết ${money(cost)}`);
  document.querySelectorAll('#modal [data-act="buy-min"]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.m) === mins));
  $('#modal .buy-sum').innerHTML = `${frow('Hết', `<b class="num minus">−${money(cost)}</b>`)}
    ${frow('Con đang có', `<b class="num">${money(bal)}</b>`)}
    ${frow('Mua xong còn', ok ? `<b class="num">${money(bal - cost)}</b>` : `<b class="late">Thiếu ${money(cost - bal)}</b>`)}`;
  const low = $('#modal .buy-low'), go = $('#modal [data-act="buy-ok"]');
  low.hidden = ok; low.textContent = ok ? '' : `Con chưa đủ tiền để mua ${r.name} ${durTxt(mins)}. Làm thêm việc nhà để có thêm tiền nhé.`;
  go.dataset.m = mins; go.disabled = !ok;
  setModalDirty(false);
}
// Mua xong: báo đã mua, hết bao nhiêu, còn bao nhiêu, và nhắc con việc cần làm tiếp để được thêm thời gian trên máy.
export function buyDone(r, mins, cost, left) {
  openModal(`<div class="empty buy-done"><div class="big">✅</div><h2>Đã mua thành công</h2>
    <p class="buy-what">${esc(r.icon || '📱')} ${esc(r.name)} ${durTxt(mins)} · <b class="num minus">−${money(cost)}</b></p><p class="muted">Con còn ${money(left)}</p>
    <p class="note buy-next">Con hãy gửi yêu cầu thêm thời gian và nhắn bố thêm.</p></div>
  <div class="foot"><button class="btn primary" data-act="close">Xong</button></div>`);
}
// Đầu màn Hôm nay của bố mẹ: con vừa mua thời gian, bố mẹ thêm thời gian trên máy cho con rồi bấm Đã thêm. Huỷ: xoá khoản đó, trả lại tiền cho con.
function buyCard() {
  const list = buyList('', true); if (!list.length) return '';
  return `<section class="slot tn2">${secHead('📱', 'Hãy thêm thời gian', { cnt: list.length })}<div class="slot-list list">${list.map(l => `<div class="item pend"><span class="ico">${esc(l.icon || '📱')}</span><div class="txt"><div class="t">${esc(kidName(l.kid))} vừa mua ${esc(buyName(l))}</div><div class="s">Mua ${esc(buyWhen(l.at))} · <b class="num minus">−${money(-ledgerVnd(l))}</b> · hãy thêm thời gian</div></div>
      <div class="acts"><button class="linkbtn undo" data-act="ledger-undo" data-id="${l.id}">Huỷ</button><button class="btn primary sm" data-act="buy-added" data-id="${l.id}">Đã thêm</button></div></div>`).join('')}</div></section>`;
}

// Thẻ Chờ bố duyệt ở đầu màn Hôm nay, nơi duy nhất để duyệt mọi thứ các con gửi: thành tích và việc tự do (chưa duyệt thì chưa tính vào số dư),
// việc thích làm con xin thêm, xin sửa, việc làm thêm con xin thêm, việc ngày cũ con xin đóng dấu.
// Đứng trước là thẻ Hãy thêm thời gian (buyCard): những lần con tự mua thời gian mà bố mẹ chưa bấm Đã thêm.
const PEND_MAX = 5;
export function pendingCard() {
  const list = pendingList(), asks = funAsks(), ex = extraAsks(), lates = lateAsks();
  if (!list.length && !asks.length && !ex.length && !lates.length) return buyCard();
  const rows = [...lates.map(x => {
    const c = S.chores[x.chore], d = parse(x.d), r = x.read ? ` · đã đọc ${esc(x.read.what)}${Number(x.read.pages) ? `, ${Number(x.read.pages)} trang` : ''}` : '';
    return `<div class="item pend"><span class="ico">${esc(c.icon || '✅')}</span><div class="txt"><div class="t">${esc(c.name)}</div><div class="s">${esc(kidName(x.kid))} quên đóng dấu ${WDN(d.getDay())} ${dm(d)} · ${lateGain(c)}${r}</div></div>
      <div class="acts"><button class="linkbtn undo" data-act="late-no" data-id="${x.id}">Không</button><button class="btn primary sm" data-act="late-ok" data-id="${x.id}">Duyệt</button></div></div>`;
  }), ...list.map(l => {
    const dt = new Date(l.at);
    return `<div class="item pend"><span class="ico">${esc(l.icon || (l.free ? '💪' : '🏅'))}</span><div class="txt"><div class="t">${esc(l.note || 'Thành tích')}</div><div class="s">${esc(kidName(l.kid))} báo ${l.free ? 'đã làm ' : ''}${WDN(dt.getDay())} ${dm(dt)} · <b class="num plus">+${money(l.ask)}</b></div></div>
      <div class="acts"><button class="linkbtn undo" data-act="merit-no" data-id="${l.id}">Không</button><button class="btn primary sm" data-act="${l.free ? 'job-review' : 'merit-ok'}" data-id="${l.id}">Duyệt</button></div></div>`;
  }), ...asks.map(x => {
    const c = x.chore ? S.chores[x.chore] : null, who = esc(kidName(x.kid)), diff = c ? funDiff(x) : [];
    const shared = c && (c.kids || []).filter(y => S.kids[y]).length > 1;
    const sub = c ? `${who} xin sửa việc thích làm${norm(c.name) !== norm(x.name) ? ` “${esc(c.name)}”` : ''}${diff.length ? ` · ${diff.map(esc).join(' · ')}` : ''}${shared ? ` · chỉ đổi cho ${who}` : ''}` : `${who} xin thêm việc thích làm · ${esc(funLine(x))}`;
    return `<div class="item pend"><span class="ico">${esc(x.icon || '🎈')}</span><div class="txt"><div class="t">${esc(x.name)}</div><div class="s">${sub}</div></div>
      <div class="acts"><button class="linkbtn undo" data-act="fun-no" data-id="${x.id}">Không</button><button class="btn primary sm" data-act="fun-ok" data-id="${x.id}">Duyệt</button></div></div>`;
  }), ...ex.map(x => `<div class="item pend"><span class="ico">${esc(x.icon || '💪')}</span><div class="txt"><div class="t">${esc(x.name)}</div><div class="s">${esc(kidName(x.kid))} xin thêm việc làm thêm · ${extraLine(x)}</div></div>
      <div class="acts"><button class="linkbtn undo" data-act="extra-no" data-id="${x.id}">Không</button><button class="btn primary sm" data-act="extra-review" data-id="${x.id}">Duyệt</button></div></div>`)];
  // Thẻ quá dài (hơn PEND_MAX + 2 mục) thì chỉ hiện PEND_MAX mục đầu, còn lại gập sau nút Xem thêm (UI.pendAll), để thẻ không đẩy các buổi
  // trong ngày xuống quá sâu. Chỉ dư một hai mục thì hiện hết, khỏi phải bấm thêm.
  const more = rows.length > PEND_MAX + 2 ? rows.length - PEND_MAX : 0, shown = more && !UI.pendAll ? rows.slice(0, PEND_MAX) : rows;
  return buyCard() + `<section class="slot tn3">${secHead(list.some(l => !l.free) ? '🏅' : list.length || ex.length ? '💪' : lates.length ? '⭐' : '🎈', 'Chờ bố duyệt', { cnt: rows.length })}<div class="slot-list list">${shown.join('')}</div>${more > 0 ? `<div class="row"><button class="btn quiet sm" data-act="pend-all" aria-expanded="${!!UI.pendAll}">${UI.pendAll ? 'Thu gọn' : `Xem thêm ${more} mục`}</button></div>` : ''}</section>`;
}

// Màn Tài khoản của bố mẹ: một dòng ghi con đang xem có mấy mục đang chờ (đủ mọi loại như hai thẻ trên), bấm thì sang đầu màn Hôm nay để duyệt.
function waitRow(kidId) {
  const n = pendingList(kidId).length + funAsks(kidId).length + extraAsks(kidId).length + lateAsks(kidId).length, b = buyList(kidId, true).length;
  if (!n && !b) return '';
  return `<div class="slot-list list"><button class="item nav" data-act="tin-kid" data-kid="${esc(kidId)}"><span class="ico">${n ? '🏅' : '📱'}</span><span class="txt"><span class="t">${[n ? `${n} mục chờ bố duyệt` : '', b ? `${b} lần mua chờ bố thêm thời gian` : ''].filter(Boolean).join(', ')}</span><span class="s">Của ${esc(kidName(kidId))}, xem và duyệt ở đầu màn Hôm nay</span></span>${CHEV}</button></div>`;
}

// Việc thích làm trên màn của con: các việc con đang có (bấm để xin sửa), việc con xin thêm đang chờ duyệt, và nút + để xin thêm.
export function funSection(k) {
  const asks = funAsks(k.id), rows = funOf(k.id).map(c => {
    const x = asks.find(y => y.chore === c.id);
    return `<div class="item ${x ? 'pend' : ''}"><span class="ico">${esc(c.icon || '🎈')}</span><div class="txt"><div class="t">${esc(c.name)}</div><div class="s">${x ? `⏳ Chờ bố duyệt: ${norm(x.name) !== norm(c.name) ? `đổi thành “${esc(x.name)}”` : 'đổi'}${funDiff(x).length ? ` · ${funDiff(x).map(esc).join(' · ')}` : ''}` : esc(funLine(c))}</div></div>
      <div class="acts"><button class="edit" data-act="fun-form" data-kid="${k.id}" data-id="${c.id}" aria-label="Sửa: ${esc(c.name)}">${CHEV}</button></div></div>`;
  }).concat(asks.filter(x => !x.chore).map(x => `<div class="item pend"><span class="ico">${esc(x.icon || '🎈')}</span><div class="txt"><div class="t">${esc(x.name)}</div><div class="s">⏳ Chờ bố duyệt · ${esc(funLine(x))}</div></div>
      <div class="acts"><button class="edit" data-act="fun-form" data-kid="${k.id}" data-ask="${x.id}" aria-label="Sửa: ${esc(x.name)}">${CHEV}</button></div></div>`));
  return `<section class="slot tn5">${secHead('🎈', 'Việc con thích làm', { cnt: rows.length || '' })}
    ${rows.length ? `<div class="slot-list list">${rows.join('')}</div>` : ''}
    <button class="slot-blank" data-act="fun-form" data-kid="${k.id}"><span>${rows.length ? 'Con thích làm gì nữa? Bấm để xin bố thêm' : 'Con thích làm gì khi xong việc? Bấm để xin bố thêm'}</span>${PLUS}</button></section>`;
}
// Ô Lặp lại của các form con xin: thêm dòng cho bộ ngày đang có nếu nó không nằm trong DAY_SETS.
const daySets = days => { const dk = [...(days || [])].map(Number).sort().join(); return [dk, DAY_SETS.some(y => y[0] === dk) ? DAY_SETS : [[dk, daysLabel(days).replace(/^./, m => m.toUpperCase())], ...DAY_SETS]]; };
// Con xin thêm một việc thích làm, hoặc xin sửa việc đang có (choreId), hoặc sửa lại yêu cầu đang chờ (askId). Gửi xong phải chờ bố duyệt.
export function funForm(kidId, choreId, askId) {
  if (!S.kids[kidId]) return;
  const asks = funAsks(kidId), c = choreId ? funOf(kidId).find(x => x.id === choreId) : null; if (choreId && !c) return;
  const x = c ? asks.find(y => y.chore === c.id) : asks.find(y => y.id === askId && !y.chore);
  const cur = x || (c ? { name: c.name, minutes: c.minutes, slot: choreSlot(c), days: c.days } : { name: '', minutes: 30, slot: slotAt(nowMin()), days: DAILY });
  const [dk, sets] = daySets(cur.days);
  openModal(`<h2>${c ? 'Sửa việc thích làm' : 'Thêm việc thích làm'}</h2>
  <p class="muted small lead">${x ? 'Yêu cầu này đang chờ bố duyệt. Con sửa lại rồi gửi lần nữa cũng được.' : c ? 'Con sửa xong thì gửi; bố xem và duyệt thì việc này mới đổi.' : 'Việc con thích làm khi đã xong việc phải làm. Bố xem và duyệt thì việc này mới có trong lịch của con.'}</p>
  ${titleCard('fname', cur.name, 'Con thích làm gì?')}
  <div class="fg ef">
    ${frow('Làm trong bao lâu', pillNum('fmin', Number(cur.minutes) || '', { step: 5, unit: 'phút', attr: 'min="0" max="600"', ph: '0' }), { id: 'fmin' })}
    ${frow('Buổi', pillSel('fslot', SLOTS.map(([v, label]) => [v, label]), cur.slot || ''), { id: 'fslot', sub: 'Xong việc phải làm của buổi đó là được làm' })}
    ${frow('Lặp lại', pillSel('fdays', sets, dk), { id: 'fdays' })}
  </div>
  <div class="foot">${x ? `<button class="btn danger left" data-act="fun-cancel" data-id="${x.id}">Huỷ yêu cầu</button>` : ''}<button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="fun-ask" data-kid="${kidId}" data-id="${c ? c.id : ''}" data-ask="${x ? x.id : ''}">Gửi bố duyệt</button></div>`);
  if (!c && !x) $('#fname').focus();
}
// Việc làm thêm trên màn của con, hai cách để có thêm tiền:
//   - báo đã làm một việc tự do (không có trong lịch): chờ bố duyệt thì mới cộng tiền, con huỷ được khi chưa duyệt;
//   - xin thêm một việc làm thêm vào lịch (bấm để sửa yêu cầu). Việc đã duyệt nằm ở nhóm Việc làm thêm trong các buổi như mọi việc làm thêm khác.
export function extraSection(k) {
  const jobs = jobList(k.id).map(l => `<div class="item pend"><span class="ico">${esc(l.icon || '💪')}</span><div class="txt"><div class="t">${esc(l.note)}</div><div class="s">⏳ Chờ bố duyệt · con đã làm ${dm(new Date(l.at))}</div></div>
      <div class="acts col"><span class="delta num wait">+${money(l.ask)}</span><button class="linkbtn undo" data-act="merit-cancel" data-id="${l.id}">Huỷ</button></div></div>`);
  const rows = jobs.concat(extraAsks(k.id).map(x => `<div class="item pend"><span class="ico">${esc(x.icon || '💪')}</span><div class="txt"><div class="t">${esc(x.name)}</div><div class="s">⏳ Chờ bố duyệt · ${extraLine(x)}</div></div>
      <div class="acts"><button class="edit" data-act="extra-form" data-kid="${k.id}" data-ask="${x.id}" aria-label="Sửa: ${esc(x.name)}">${CHEV}</button></div></div>`));
  return `<section class="slot tn4">${secHead('💪', 'Việc làm thêm con xin', { cnt: rows.length || '' })}
    ${rows.length ? `<div class="slot-list list">${rows.join('')}</div>` : ''}
    <button class="slot-blank" data-act="job-form" data-kid="${k.id}"><span>Con vừa làm giúp một việc không có trong lịch? Bấm để báo bố</span>${PLUS}</button>
    <button class="slot-blank" data-act="extra-form" data-kid="${k.id}"><span>Con muốn có thêm việc làm thêm trong lịch? Bấm để xin bố thêm</span>${PLUS}</button></section>`;
}
// Con xin thêm một việc làm thêm (tên, tiền mỗi lần con muốn được, ngày), hoặc sửa lại yêu cầu đang chờ (askId). Gửi xong phải chờ bố duyệt.
export function extraForm(kidId, askId) {
  if (!S.kids[kidId]) return;
  const x = askId ? extraAsks(kidId).find(y => y.id === askId) : null, cur = x || { name: '', money: 5000, days: DAILY }, [dk, sets] = daySets(cur.days);
  openModal(`<h2>${x ? 'Sửa việc làm thêm' : 'Thêm việc làm thêm'}</h2>
  <p class="muted small lead">${x ? 'Việc này đang chờ bố duyệt. Con sửa lại rồi gửi lần nữa cũng được.' : 'Việc con muốn làm thêm để có thêm tiền. Bố xem và duyệt thì việc này mới có trong lịch của con, làm lần nào được tiền lần đó.'}</p>
  ${titleCard('ename', cur.name, 'Con muốn làm việc gì?')}
  <div class="fg ef">
    ${frow('Tiền mỗi lần', pillNum('emoney', extraVnd(cur.money) || '', { step: 1000, attr: `min="0" max="${EXTRA_MAX}" step="1000"`, ph: '0' }), { id: 'emoney', sub: 'Con muốn được bao nhiêu mỗi lần làm. Bố có thể đổi khi duyệt' })}
    ${frow('Lặp lại', pillSel('edays', sets, dk), { id: 'edays' })}
  </div>
  <div class="foot">${x ? `<button class="btn danger left" data-act="extra-cancel" data-id="${x.id}">Huỷ yêu cầu</button>` : ''}<button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="extra-ask" data-kid="${kidId}" data-ask="${x ? x.id : ''}">Gửi bố duyệt</button></div>`);
  if (!x) $('#ename').focus();
}
// Máy bố mẹ: xem lại việc làm thêm con xin trước khi duyệt. Bố sửa được tên, tiền mỗi lần, ngày; các tuỳ chọn khác sửa sau ở trang Quy định.
export function extraReview(id) {
  const x = extraAsks().find(y => y.id === id); if (!x) return;
  const who = esc(kidName(x.kid)), [dk, sets] = daySets(x.days);
  openModal(`<h2>Duyệt việc làm thêm</h2>
  <p class="muted small lead">${who} xin thêm việc này. Duyệt thì việc có trong lịch của ${who}, không bắt buộc, làm lần nào được tiền lần đó. Muốn đổi buổi, giờ hay giao cho con khác thì sửa ở trang Quy định.</p>
  ${titleCard('ename', x.name, 'Tên việc')}
  <div class="fg ef">
    ${frow('Tiền mỗi lần', pillNum('emoney', extraVnd(x.money) || '', { step: 1000, attr: `min="0" max="${EXTRA_MAX}" step="1000"`, ph: '0' }), { id: 'emoney', sub: `${who} xin ${money(extraVnd(x.money))} mỗi lần` })}
    ${frow('Lặp lại', pillSel('edays', sets, dk), { id: 'edays' })}
  </div>
  <div class="foot"><button class="btn danger left" data-act="extra-no" data-id="${x.id}">Không duyệt</button><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="extra-ok" data-id="${x.id}">Duyệt</button></div>`);
}
// Con báo đã làm một việc tự do (không có trong lịch): tên việc, tiền con muốn được. Bố duyệt thì mới cộng tiền.
export function jobForm(kidId) {
  if (!S.kids[kidId]) return;
  openModal(`<h2>Con đã làm việc gì?</h2>
  <p class="muted small lead">Việc con vừa làm giúp mà không có trong lịch. Bố xem và duyệt thì tiền mới vào tài khoản của con. Việc đã có trong lịch thì con đóng dấu ở đó, không cần báo.</p>
  ${titleCard('jname', '', 'Ví dụ: Rửa xe giúp bố')}
  <div class="fg ef">${frow('Tiền con muốn được', pillNum('jmoney', 5000, { step: 1000, attr: `min="0" max="${EXTRA_MAX}" step="1000"`, ph: '0' }), { id: 'jmoney', sub: 'Bố có thể đổi khi duyệt' })}</div>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="job-ask" data-kid="${kidId}">Gửi bố duyệt</button></div>`);
  $('#jname').focus();
}
// Máy bố mẹ: xem lại việc con báo đã làm trước khi duyệt; bố sửa được tên và số tiền.
export function jobReview(id) {
  const l = S.ledger[id]; if (!l?.pending || !l.free || !S.kids[l.kid]) return;
  const who = esc(kidName(l.kid)), dt = new Date(l.at);
  openModal(`<h2>Duyệt việc con đã làm</h2>
  <p class="muted small lead">${who} báo đã làm việc này ${WDN(dt.getDay())} ${dm(dt)}. Duyệt thì cộng tiền vào tài khoản của ${who}, chỉ lần này.</p>
  ${titleCard('jname', l.note, 'Tên việc')}
  <div class="fg ef">${frow('Số tiền', pillNum('jmoney', extraVnd(l.ask) || '', { step: 1000, attr: `min="0" max="${EXTRA_MAX}" step="1000"`, ph: '0' }), { id: 'jmoney', sub: `${who} xin ${money(extraVnd(l.ask))}` })}</div>
  <div class="foot"><button class="btn danger left" data-act="merit-no" data-id="${id}">Không duyệt</button><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="job-ok" data-id="${id}">Duyệt</button></div>`);
}
// Con báo thành tích: chọn một mục có sẵn, ghi thêm môn nếu muốn, rồi gửi bố duyệt.
export function meritSheet(kidId) {
  if (!S.kids[kidId]) return;
  openModal(`<h2>Con đạt được gì?</h2><p class="muted small lead">Ở trường hay ở lớp học thêm đều tính như nhau. Chọn một mục rồi gửi; bố xem và duyệt thì tiền mới vào tài khoản của con.</p>
  <div class="fg"><div class="list menu">${meritList().map(r => `<button class="item nav" data-act="merit-pick" data-id="${r.id}" data-kid="${kidId}"><span class="ico">${esc(r.icon || '🏅')}</span><span class="txt"><span class="t">${esc(r.name)}</span><span class="s"><b class="num plus">+${money(priceVnd(r))}</b></span></span>${CHEV}</button>`).join('')}</div></div>
  <div class="foot"><button class="btn quiet" data-act="close">Đóng</button></div>`);
}
export function meritForm(kidId, rid) {
  const r = meritList().find(x => x.id === rid); if (!r || !S.kids[kidId]) return;
  openModal(`<h2>${esc(r.icon || '🏅')} ${esc(r.name)}</h2><p class="muted small lead">Bố duyệt thì con được cộng <b class="num plus">+${money(priceVnd(r))}</b>.</p>
  <div class="fg ef">${frow('Môn gì, bài gì?', `<input id="mnote" class="input" maxlength="60" placeholder="Ví dụ: Toán ở trường, Tiếng Anh học thêm">`, { id: 'mnote', cls: 'col', sub: 'Không bắt buộc, ghi để bố dễ xem' })}</div>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="merit-ask" data-id="${rid}" data-kid="${kidId}">Gửi bố duyệt</button></div>`);
}
// Phiếu nghỉ việc nhà: hỏi con muốn nghỉ ngày nào rồi mới trừ tiền.
export function skipForm(rid, kidId) {
  const r = S.rewards[rid]; if (!r) return;
  openModal(`<h2>${esc(r.icon || '🎟️')} ${esc(r.name)}</h2>
  <p class="muted small lead">${esc(kidName(kidId))} đổi phiếu này mất ${money(priceVnd(r))}. Việc phải làm của ngày được chọn được miễn${isDaily(S.kids[kidId]) ? ', chuỗi ngày không bị đứt. Ngày nghỉ không có thưởng ngày đủ việc' : ', vẫn giữ thưởng đủ tuần'}.</p>
  <div class="fg ef">${frow('Nghỉ ngày nào', `<input id="askip" class="pillin num" type="date" value="${key(today())}" min="${key(today())}">`, { id: 'askip', sub: 'Hôm nay hoặc một ngày sau' })}</div>
  <p class="note" id="askip-n" hidden></p>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="acct-preset" data-id="${rid}" data-go="1">Đổi phiếu</button></div>`);
  skipSay(kidId);
}
// Ngày đang chọn đã làm đủ việc thì nói trước: dùng phiếu cho ngày đó sẽ mất thưởng của ngày đó (ngày nghỉ không có thưởng). Trả về số tiền sẽ mất.
export function skipSay(kidId) {
  const dk = $('#askip').value, had = dk ? dayBonusIn(kidId, dk, dk) : 0, n = $('#askip-n');
  n.hidden = !had; n.textContent = had ? `${kidName(kidId)} đã làm đủ việc ${dk === key(today()) ? 'hôm nay' : `${WDN(parse(dk).getDay())} ${dm(parse(dk))}`} và đã được thưởng ${money(had)}. Dùng phiếu cho ngày này thì mất khoản thưởng đó.` : '';
  return had;
}

// Khớp số dư: bố mẹ gõ số tiền thật của từng con, app ghi một khoản "Khớp số dư" bằng phần chênh lệch.
export function balForm() {
  openModal(`<h2>Khớp số dư</h2><p class="muted small lead">Gõ số tiền thật đang có của từng con (ví dụ theo tài khoản ngân hàng). App ghi một khoản điều chỉnh bằng phần chênh lệch, lịch sử cũ giữ nguyên. Bỏ trống nếu không đổi.</p>
  <div class="fg ef">${kidsList().map(k => frow(`${mini(k)} ${esc(k.name)}`, pillNum(`bal-${k.id}`, '', { attr: `step="1" data-bal="${k.id}"`, ph: Math.max(0, balance(k.id)) }), { id: `bal-${k.id}`, sub: `Trong app: ${money(balance(k.id))}` })).join('')}</div>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="bal-save">Lưu số dư</button></div>`);
}

// ---------- mục tiêu tiết kiệm ----------
// goals: { kid, name, icon, price, order, done, doneAt }. Tiền trong tài khoản được chia cho các mục tiêu
// theo thứ tự ưu tiên: mục tiêu đầu tiên đầy rồi mới sang mục tiếp theo.
const GOAL_ICONS = ['🚲', '🛴', '🎮', '📚', '🧸', '🎨', '⚽', '🎧', '👟', '🎒', '🧩', '🏊', '🎁', '✈️', '🐶', '💻'];
export const goalsOf = (kidId, done = false) => Object.entries(S.goals || {}).map(([id, g]) => ({ id, ...g, price: Math.max(0, Number(g.price) || 0) }))
  .filter(g => g.kid === kidId && !!g.done === done).sort((a, b) => done ? String(b.doneAt).localeCompare(String(a.doneAt)) : (a.order ?? 0) - (b.order ?? 0));
// have: đã để dành được bao nhiêu cho mục tiêu này; need: còn phải kiếm bao nhiêu. Con đang âm tiền thì phải bù phần âm trước (owe), tính vào mục tiêu số 1.
export function goalProgress(kidId) {
  const bal = balance(kidId); let left = Math.max(0, bal);
  return goalsOf(kidId).map((g, i) => { const have = Math.min(g.price, left), owe = i ? 0 : Math.max(0, -bal); left -= have; return { ...g, have, owe, need: g.price - have + owe }; });
}
// Trung bình mỗi tuần kiếm được (tiền việc nhà và thưởng ngày đủ việc hoặc thưởng đủ tuần), tính trên tối đa 4 tuần trước.
function weeklyRate(kidId) {
  return memoize('rate' + kidId, () => {
    const ws = weekStart(today()), k = S.kids[kidId] || {};
    const first = firstDone(kidId) || k.since;
    const start = first ? weekStart(parse(first)) : ws, bonus = Object.fromEntries(weekBonuses(kidId).map(w => [key(w.ws), w.amount]));
    let s = 0, n = 0;
    for (let i = 1; i <= 4; i++) {
      const w = addDays(ws, -7 * i); if (w < start) break;
      s += earned(kidId, key(w), key(addDays(w, 6))) + (bonus[key(w)] || 0) + dayBonusIn(kidId, key(w), key(addDays(w, 6))); n++;
    }
    if (!n) { const d = (today() - ws) / 864e5 + 1; return Math.round((earned(kidId, key(ws), key(today())) + dayBonusIn(kidId, key(ws), key(today()))) * 7 / d); }
    return Math.round(s / n);
  });
}
export function earnPlan(kidId, { need, owe }) {
  if (need <= 0) return 'Đủ tiền rồi! 🎉';
  const rate = weeklyRate(kidId), parts = [];
  if (rate > 0) { const w = Math.ceil(need / rate); parts.push(`khoảng ${w} tuần nữa nếu mỗi tuần kiếm ${money(rate)} như gần đây`); }
  const top = choresList().filter(c => isExtra(c) && (c.kids || []).includes(kidId) && choreVnd(c)).sort((a, b) => choreVnd(b) - choreVnd(a))[0];
  if (top) parts.push(`hoặc làm thêm ${Math.ceil(need / choreVnd(top))} lần “${top.name}”`);
  return `Còn thiếu ${money(need)}${owe ? ` (tính cả ${money(owe)} đang âm)` : ''}${parts.length ? ': ' + parts.join(', ') : ''}.`;
}
// Đồng xu: mỗi xu một mệnh giá, chọn sao cho không quá 40 xu. Tô màu những xu đã để dành được.
export function coinUnit(price) { for (const u of [5000, 10000, 20000, 50000, 100000, 200000, 500000]) if (price / u <= 40) return u; return 1000000; }
export function coins(g, big = false) {
  const u = coinUnit(g.price), n = Math.ceil(g.price / u), on = g.need > 0 ? Math.floor(g.have / u) : n;
  return `<div class="coins ${big ? 'big' : ''}" aria-label="Đã để dành ${on} trên ${n} xu, mỗi xu ${money(u)}">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on sj' + (i % 6) : ''}"></i>`).join('')}</div>
    <div class="muted small">Mỗi xu là ${money(u)}. Đã tô ${on}/${n} xu.</div>`;
}
// Phần trăm đã để dành. Chưa đủ tiền thì không làm tròn lên 100%.
const goalPct = g => g.price ? Math.max(0, Math.min(g.need > 0 ? 99 : 100, Math.round(g.have / g.price * 100))) : 0;
// Mỗi mục tiêu một thẻ: phần trăm chữ lớn, tên và số tiền trên một dòng, thanh tiến độ, rồi các xu và còn thiếu bao nhiêu.
export function goalsCard(kidId) {
  const gs = goalProgress(kidId), done = goalsOf(kidId, true), kidAttr = `data-kid="${kidId}"`;
  let h = `<section class="slot tn3">${secHead('🎁', 'Mục tiêu tiết kiệm', { cnt: gs.length || '', add: addBtn('goal-form', 'Thêm mục tiêu tiết kiệm', kidAttr) })}`;
  if (!gs.length) h += blankAdd('Con muốn để dành mua gì? Ví dụ: xe đạp 500.000đ', 'goal-form', kidAttr, 'Con chưa có mục tiêu tiết kiệm. Muốn để dành mua gì thì nói với bố mẹ nhé');
  gs.forEach((g, i) => {
    const pct = goalPct(g);
    h += `<div class="card goal"><div class="goal-h"><b class="goal-n num">${pct}<small>%</small></b>${gs.length > 1 ? `<span class="goal-r">${i === 0 ? 'Mục tiêu số 1' : `Ưu tiên ${i + 1}`}</span>` : ''}<span class="goal-ico">${esc(g.icon || '🎁')}</span></div>
      <p class="goal-t"><b>${esc(g.name)}:</b> <span class="num">${money(g.have)} trong ${money(g.price)}</span></p>
      <div class="goal-bar" role="progressbar" aria-label="Đã để dành ${pct}%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
      ${coins(g)}
      <p class="small goal-p">${esc(earnPlan(kidId, g))}</p>
      ${RO ? '' : `<div class="row">${!g.need ? `<button class="btn primary sm" data-act="goal-buy" data-id="${g.id}">Mua ${esc(g.name)}</button>` : ''}${i > 0 ? `<button class="btn quiet sm" data-act="goal-up" data-id="${g.id}">↑ Ưu tiên hơn</button>` : ''}<button class="btn quiet sm" data-act="goal-form" data-id="${g.id}">Sửa</button></div>`}</div>`;
  });
  h += `</section>`;
  if (done.length) h += `<section class="slot">${secHead('', 'Đã đạt', { cnt: done.length, key: 'goal-done', closed: true })}${secIsOpen('goal-done', true) ? `<div class="slot-list list">${done.map(g => { const [tag, end] = RO ? ['div', ''] : [`button`, CHEV];
    return `<${tag} class="item${RO ? '' : ' nav'}" ${RO ? '' : `data-act="goal-done" data-id="${g.id}"`}><span class="ico">${esc(g.icon || '🎁')}</span><span class="txt"><span class="t">${esc(g.name)}</span><span class="s">${money(g.price)}${g.doneAt ? ` · mua ngày ${dm(parse(g.doneAt))}` : ''}</span></span><span class="badge ok">Đã đạt 🎉</span>${end}</${tag}>`; }).join('')}</div>` : ''}</section>`;
  return h;
}
// Khoản chi ghi lúc mua mục tiêu g: mục tiêu nhớ mã khoản ở lid; mục tiêu mua từ trước khi có lid thì tìm theo ghi chú và số tiền. Khoản đã huỷ thì ''.
export const goalNote = g => `Mua ${g.name} (mục tiêu tiết kiệm)`;
export const goalPaid = g => (g.lid ? [g.lid] : Object.keys(S.ledger)).find(id => { const l = S.ledger[id]; return l && l.kid === g.kid && (g.lid || (l.kind === 'spend' && l.note === goalNote(g) && ledgerVnd(l) === -(Number(g.price) || 0))); }) || '';
// Bấm một mục trong nhóm Đã đạt: đưa về đang để dành (bấm Mua nhầm), hoặc xoá khỏi danh sách.
export function goalDoneSheet(id) {
  const g = S.goals[id]; if (!g?.done) return; const paid = goalPaid(g);
  menuSheet(esc(g.name), [menuRow(`data-act="goal-back" data-id="${id}"`, esc(g.icon || '🎁'), 'Đưa về đang để dành', paid ? `Huỷ khoản mua, trả lại ${money(-ledgerVnd(S.ledger[paid]))} cho ${esc(kidName(g.kid))}` : 'Khoản mua đã huỷ rồi, số dư không đổi'),
    menuRow(`data-act="goal-drop" data-id="${id}"`, '🗑️', 'Xoá khỏi danh sách', paid ? 'Khoản mua vẫn còn trong Lịch sử' : '')]);
}
export function goalForm(id, kidPre) {
  const g = id ? S.goals[id] : null, kids = kidsList();
  const kid = g?.kid || (S.kids[kidPre] ? kidPre : kids[0]?.id); if (!kid) return;
  openModal(`<h2>${g ? 'Sửa mục tiêu' : 'Thêm mục tiêu'}</h2>
  ${titleCard('gname', g?.name, 'Con muốn mua gì?', { icoName: 'gico', icons: GOAL_ICONS, ico: g?.icon })}
  <div class="fg ef">
    ${kids.length > 1 ? kidRow('Của con', 'gkid', 'radio', [kid]) : `<input type="hidden" name="gkid" value="${kid}">`}
    ${frow('Giá', pillNum('gprice', g ? Number(g.price) || 0 : 200000, { step: 50000, attr: 'min="0" step="1000"' }), { id: 'gprice' })}
  </div>
  ${formFoot(g ? 'goal-del' : '', id, 'goal-save')}`);
}
