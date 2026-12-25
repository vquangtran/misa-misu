// Bộ xử lý thao tác: mọi nút bấm đi qua một bộ xử lý theo data-act; thêm các sự kiện change, input, phím, vuốt, giữ nút.
// Máy của con chỉ được làm các thao tác trong KID_ACTS, màn của cô trong TEACH_ACTS.
import { icon } from './icons.js';
import { $, addDays, CHEV, confetti, dateTxt, daysTo, dm, dueLabel, durTxt, esc, hm, key, money, monthTxt, newFamilyCode, norm, parse, toast, today,
  toMin, uid, WDN, weekStart } from './chung.js';
import { SAMPLE_YEAR } from './nha-minh.js';
import { XOA } from './store.js';
import { againVnd, balance, change, choresList, choreSlot, choreVnd, clearMemo, DAY_BONUS, dayBonusOf, del, deviceRole, eventTitle, FEE_DAY_MAX, FEE_STEP, isDaily, isDone, isFun,
  isWeekly, keepFamilyInUrl, kidDelOps, kidName, kidsList, lessonHw, offLabel, penaltyTimes, pinHash, pinMa, placeName, priceKind, pricesList, priceVnd, put, render, S, setDone,
  setFamily, setRole, SETTINGS_ID, skipOn, SLOTS, stepMask, stepsAll, stepsOf, TEACH, tkbOf, TODAY_KID, UI, WEEK_BONUS, weekBonusOf, weekGain } from './du-lieu.js';
import { avInner, photoOf, tipClose } from './giao-dien.js';
import { timeClear, timeOpen } from './chon-gio.js';
import { closeModal, daySet, dismissModal, growTitle, longTitle, menuRow, menuSheet, openModal, radioVal, setModalDirty } from './form.js';
import { dayOffForm, dueText, EVENT_HELP, EVENT_KINDS, eventForm, eventPh, examForm, examIsNearest, examPlan, examSubjChips, lessonForm, missingYear, nextSubjectDay, openTasks, printTkb, readTkbForm, sampleLabel, sampleTkb, schoolHas,
  planRows, setLearn, taskForm, taskKidSet, taskOf, tasksList, tkbDraft, tkbForm, tkbOffer, yearForm } from './hoc-tap.js';
import { ATT, attAdd, attClear, attDraw, attTake, bankForm, bookName, CHK, classesList, classForm, classLinkSheet, classLinksSheet, cleanFiles,
  classesOf, cleanSteps, CLS, clsDrop, clsPatch, clsPut, delFiles, feeFromShow, feeLogNext, feeOf, fileOpen, hwDueAfter, hwForm, hwList, hwRowInput, hwView, linkList,
  nextClassDay, offOf, okDate, okId, paidOf, printAsk, printSo, sessDayTitle, sessDefaults, sessForm, soErase, soImportGo, soImportPick, soOf,
  soStats, subAdd, subMay } from './so-hoc.js';
import { dayPlan, drawSheet, funNeedForm, markChore, printSheet, QA, QA_PAY, qaChips, qaData, qaReps, qaWho, quickAdd, readForm, todayMenu } from './hom-nay.js';
import { balForm, buyCost, buyDone, buyForm, buyLeft, buyMins, buySet, extraAsks, extraForm, extraReview, extraVnd, jobForm, jobReview, KM_BACK, lateAsks, lateId, funAsks, funDiff, funForm, funOf, goalDoneSheet, goalForm, goalNote, goalPaid, goalsOf, meritForm, meritSheet, skipForm, skipSay } from './tai-khoan.js';
import { CHORE_KIND_SUB, CHORE_KINDS, choreForm, choreRows, guessIcon, kindHelp, meritList, ONE_OF, PRICE_FEE, PRICE_HELP, PRICE_KINDS, priceForm, priceRows,
  printCoupons, printPrices, sampleAdds, sampleForm, sampleOps, skipOps, skipSample, TABLE_VER, tableUpdate, tableUpdateForm, tableUpdateRun, weeklyCandidates } from './quy-dinh.js';
import { hashMa, hashPin, inviteLink, kidDelSheet, kidDevMenu, kidForm, kidLink, newPinMa, photoEdit, photoLoad, photoRender, pinForm, pinLostForm, pinMaSheet, pinMenu, roleKidForm,
  setPhotoEdit, stayForm } from './gia-dinh.js';
import { decryptSeed, exportBackup, importBackup, importGo, importPick, importSheet, seedForm, setSeedChecked, setSeedMem } from './sao-luu.js';
import { addsAgain } from './mot-lan.js';
import { kidTinSeen, tinSeen } from './ban-tin.js';
import { quizAct } from './luyen-thi.js';

// ---------- nút + của các màn ----------
// Nút + ở góc phải của mỗi màn: thêm thứ thuộc về màn đó. Chỉ có một thứ thì mở thẳng form, nhiều thứ thì hỏi.
function pageAdd() {
  const kids = kidsList(); if (!kids.length) return kidForm();
  const v = UI.view;
  if (v === 'lich-hoc') {
    // Học tập: thêm đúng thứ của tab đang xem. Trên lớp theo phần đang chọn (bài tập, thời khoá biểu, mốc năm học); Thi thêm lịch thi.
    const kid = S.kids[UI.tkbKid] ? UI.tkbKid : '', tab = UI.learn;
    if (tab === 'thi') return examForm(null, kid);
    if (tab === 'hoc-them') return menuSheet('Thêm vào Học thêm', [menuRow(`data-act="lesson-form" data-kid="${kid}"`, '📚', 'Buổi học thêm', 'Học gì, ngày nào, ai đưa đón'), menuRow(`data-act="cls-form" data-kid="${kid}"`, '📒', 'Sổ học của cô', 'Cô có link riêng để ghi buổi học và giao bài')]);
    if (UI.truong === 'moc') return eventForm(null, kid);
    if (UI.truong === 'tkb') { const ks = kid ? [S.kids[kid] && { id: kid, ...S.kids[kid] }] : kids; const pre = k => !tkbOf(k.id) && tkbOffer(k); return ks.length === 1 ? tkbForm(ks[0].id, pre(ks[0]) ? sampleTkb(tkbOffer(ks[0])) : undefined) : menuSheet('Thời khoá biểu của ai?', ks.map(k => menuRow(`data-act="tkb-form" ${pre(k) ? 'data-sample="1"' : ''} data-kid="${k.id}"`, '🏫', esc(k.name), tkbOf(k.id) ? 'Sửa thời khoá biểu' : pre(k) ? `Có sẵn ${esc(sampleLabel(tkbOffer(k)))}` : 'Chưa có, tạo mới'))); }
    return taskForm(null, kid);
  }
  if (v === 'tai-khoan') {
    const ak = S.kids[UI.acctKid] ? UI.acctKid : kids[0].id, nm = esc(kidName(ak));
    return menuSheet(`Thêm cho ${nm}`, [menuRow('data-act="acct-mode" data-v="bonus"', '⭐', 'Thưởng thêm', 'Cộng một khoản ngoài việc nhà'), menuRow('data-act="acct-mode" data-v="spend"', '💸', 'Chi tiêu', 'Con tiêu tiền, rút tiền mặt'),
      menuRow(`data-act="goal-form" data-kid="${ak}"`, '🎁', 'Mục tiêu tiết kiệm', 'Con muốn để dành mua gì')]);
  }
  if (v === 'quy-dinh') return menuSheet('Thêm vào Quy định', [...CHORE_KINDS.map(([k, l, ic]) => menuRow(`data-act="chore-form" data-kind="${k}"`, ic, l, CHORE_KIND_SUB[k])),
    ...PRICE_KINDS.map(([k, l, ic]) => menuRow(`data-act="price-form" data-kind="${k}"`, ic, l, PRICE_HELP[k]))]);
  // Gia đình chỉ còn phần cài đặt: nút + thêm con. Việc nhà thêm ở trang Quy định.
  if (v === 'gia-dinh') return kidForm();
}

// ---------- máy của con và màn của cô được làm gì ----------
// Việc máy của con được làm, chỉ với phần của chính mình (kidMay):
//   - đóng dấu việc, ghi đã đọc gì; bài tập tự ghi, tick bài, nộp file, nhờ bố mẹ in, tick việc ôn thi, làm bài thử;
//   - những điều chờ bố duyệt: báo thành tích, báo việc tự do đã làm, xin việc thích làm, xin việc làm thêm, xin đóng dấu ngày cũ;
//   - tự mua thời gian bằng tiền của mình;
//   - các nút chỉ để xem: đổi tab, chọn ngày, chọn thứ, gập mở, bản tin, xem bài cô giao, lịch sử; và xin vào phần bố mẹ (nhập mã PIN).
const KID_ACTS = new Set(['close', 'tin-day', 'tick', 'step', 'read-save', 'slot-toggle', 'task-done', 'task-step', 'role-kid', 'role-kid-ok', 'role-parent', 'pin-ok', 'pin-lost', 'pin-ma-ok',
  'km-tin', 'km-tin-close', 'wk-toggle', 'tkb-go', 'learn-tab', 'tkb-day', 'exam-step', 'sess-toggle', 'quiz-open', 'quiz-home', 'quiz-part', 'quiz-hint', 'quiz-pick', 'quiz-check', 'quiz-self', 'quiz-next', 'quiz-retry', 'hist-all', 'hist-row', 'sec-toggle', 'merit-open', 'merit-pick', 'merit-ask', 'merit-cancel', 'fun-form', 'fun-ask', 'fun-cancel', 'fun-need', 'extra-form', 'extra-ask', 'extra-cancel', 'job-form', 'job-ask', 'km-day', 'late-ask', 'late-cancel', 'num-step', 'km-acct', 'task-form', 'task-save', 'task-del', 'task-subj', 'task-due', 'hw-view', 'file-open', 'print-ask', 'sub-del', 'buy-form', 'buy-min', 'buy-ok']);
// Việc màn của cô được làm: chỉ những gì thuộc sổ học.
const TEACH_ACTS = new Set(['close', 't-tab', 't-menu', 'sess-form', 'sess-toggle', 'none', 'so-plan-more', 'so-off', 'sess-save', 'hw-row-add', 'so-import', 'so-import-go', 'sess-del', 'hw-form', 'hw-save', 'hw-del', 'hw-due', 'file-open', 'sub-dl', 'att-del', 'so-print', 'sec-toggle', 'num-step', 'bank-form', 'bank-save']);
function kidMay(a, b) {
  const r = deviceRole(); if (r === 'parent') return true;
  if (!KID_ACTS.has(a)) return false;
  if (a === 'tick' || a === 'step' || a === 'read-save') return b.dataset.kid === r;
  if (a === 'task-done' || a === 'task-step' || a === 'hw-view' || a === 'print-ask' || a === 'sub-del') return taskOf(b.dataset.id)?.kid === r;
  if (a === 'file-open') return classesList().some(c => c.code === b.dataset.code && c.kid === r);
  // Ôn thi: con chỉ tick việc ôn của lịch thi ghi cho mình. Thêm, sửa lịch thi là việc của bố mẹ.
  if (a === 'exam-step') { const x = S.events[b.dataset.id]; return !!x && x.kind === 'exam' && (x.kids || []).includes(r); }
  // Làm bài thử (luyen-thi.js): con chỉ làm bài thử của lịch thi ghi cho mình.
  if (a.startsWith('quiz-')) { const x = S.events[a === 'quiz-open' ? b.dataset.id : UI.quiz?.id]; return !!x && x.kind === 'exam' && (x.kids || []).includes(r); }
  // Bài tập: con tự thêm bài cho chính mình; chỉ sửa, xoá được bài do chính con thêm (bài bố mẹ ghi thì chỉ tick).
  if (a === 'task-form' || a === 'task-save' || a === 'task-del') {
    const t = S.tasks[b.dataset.id];
    return b.dataset.id ? !!t && t.kid === r && t.by === r : a === 'task-save' || (a === 'task-form' && b.dataset.kid === r);
  }
  if (a === 'role-kid' || a === 'role-kid-ok') return r === 'ask';
  // Thành tích: con chỉ báo cho chính mình và chỉ huỷ mục của mình đang chờ duyệt. Duyệt là việc của bố mẹ.
  if (a === 'merit-open' || a === 'merit-pick' || a === 'merit-ask') return b.dataset.kid === r;
  if (a === 'merit-cancel') { const l = S.ledger[b.dataset.id]; return !!l && !!l.pending && l.kid === r; }
  // Mua thời gian: con chỉ mua cho chính mình, bằng tiền của mình.
  if (a === 'buy-form' || a === 'buy-ok') return b.dataset.kid === r;
  // Việc thích làm: con chỉ xin thêm, xin sửa cho chính mình và chỉ huỷ yêu cầu của mình. Duyệt là việc của bố mẹ.
  if (a === 'fun-form' || a === 'fun-ask') return b.dataset.kid === r;
  if (a === 'fun-cancel') return funAsks(r).some(x => x.id === b.dataset.id);
  // Việc làm thêm: con chỉ xin thêm cho chính mình, chỉ sửa, huỷ yêu cầu của mình. Duyệt là việc của bố mẹ.
  if (a === 'extra-form' || a === 'extra-ask') return b.dataset.kid === r && (!b.dataset.ask || extraAsks(r).some(x => x.id === b.dataset.ask));
  if (a === 'extra-cancel') return extraAsks(r).some(x => x.id === b.dataset.id);
  // Việc tự do con báo đã làm: con chỉ báo cho chính mình; huỷ bằng merit-cancel như thành tích.
  if (a === 'job-form' || a === 'job-ask') return b.dataset.kid === r;
  // Ngày cũ: con chỉ xin đóng dấu việc của mình và chỉ huỷ yêu cầu của mình. Duyệt là việc của bố mẹ.
  if (a === 'late-ask') return b.dataset.kid === r;
  if (a === 'late-cancel') return lateAsks(r).some(x => x.id === b.dataset.id);
  return true;
}

// ---------- bộ xử lý data-act ----------
// Nút xoá và các việc khó hoàn tác: bấm lần đầu thì đổi chữ trên nút, bấm lần nữa vào đúng nút đó trong 4 giây mới làm.
// Hết 4 giây, bấm sang nút khác hay màn vẽ lại thì thôi: chữ trên nút về như cũ và lần sau lại hỏi từ đầu, nên không bao giờ làm nhầm cho con khác.
let arm = null;   // nút đang chờ bấm lần nữa: { btn, el: chỗ ghi chữ, old: chữ lúc đầu, t: hẹn giờ }
function disarm() { if (!arm) return; clearTimeout(arm.t); if (arm.el.isConnected) arm.el.innerHTML = arm.old; arm = null; }
function armed(btn, label) {
  const again = arm?.btn === btn; disarm(); if (again) return true;
  const el = btn.querySelector(':scope>.txt>.t') || btn;
  arm = { btn, el, old: el.innerHTML, t: setTimeout(disarm, 4000) }; el.textContent = label; return false;
}
// Xoá một mục, hoặc ghi một loạt ops (xem change ở du-lieu.js), rồi báo msg kèm nút Hoàn tác.
const xoa = (col, id, msg) => lamXong([{ col, id, data: null }], msg);
function lamXong(ops, msg, back = 'Đã hoàn tác.') { const undo = change(ops); return toast(msg, () => { undo(); toast(back); }); }
// Việc đọc sách: hỏi đã đọc gì, bao nhiêu trang trước khi đánh dấu (readForm).
const asksRead = cid => !!S.chores[cid]?.readLog && !isFun(S.chores[cid]);
// Ghi mã PIN, mã khôi phục (đã băm) vào cài đặt của nhà, không đụng tới các cài đặt khác. newMa: tạo mã khôi phục mới rồi hiện cho bố mẹ ghi lại.
const setPin = data => change([{ col: 'paid', id: SETTINGS_ID, data, merge: true }]);
const newMa = first => { const ma = newPinMa(); return hashMa(ma).then(h => { setPin({ pinMa: h }); render(); pinMaSheet(ma, first); }); };
// Cô xoá một buổi học hay một bài. File vừa tải lên trong form mà chưa lưu thì xoá luôn.
function soXoa(col, id, msg) {
  const at = attClear(); if (at) delFiles(TEACH, at.added);
  closeModal(); const undo = clsDrop(TEACH, col, id); return undo && toast(msg, () => { undo(); toast('Đã hoàn tác.'); });
}
// Mục tiêu đã mua lại thành mục tiêu đang để dành.
const goalReopen = id => ({ col: 'goals', id, data: { done: false, doneAt: XOA, lid: XOA }, merge: true });
// Sao chép link; máy không cho sao chép thì hiện link để bấm giữ rồi chép.
function copyLink(link, title, done) {
  const fallback = () => openModal(`<h2>${title}</h2><div class="fg ef"><input class="input" readonly value="${esc(link)}" onfocus="this.select()"></div><div class="foot"><button class="btn primary" data-act="close">Xong</button></div>`);
  if (navigator.clipboard) navigator.clipboard.writeText(link).then(() => { closeModal(); toast(done); }, fallback); else fallback();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (TEACH ? !TEACH_ACTS.has(a) : !kidMay(a, b)) return;
  // Bản tin của con (ban-tin.js): bấm nút nào trong bản tin cũng đóng bản tin (hôm đó không tự mở nữa) rồi làm việc của nút đó.
  if (UI.kmTin && b.closest('.km-tin')) { UI.kmTin = false; const kk = deviceRole() !== 'parent' ? deviceRole() : UI.km.kid; if (kk) kidTinSeen(kk); UI.kmDate = null; $('#km').scrollTop = 0; render(); if (a === 'km-tin-close') return; }
  if (a === 'km-tin') { UI.kmTin = true; UI.kmDate = null; $('#km').scrollTop = 0; return render(); }
  if (a === 'close') return closeModal();
  if (a.startsWith('quiz-')) return quizAct(a, b);
  if (a === 'role-parent') return pinForm('unlock');
  if (a === 'pin-set') return pinForm('set');
  if (a === 'pin-menu') return pinMenu();
  if (a === 'kid-dev') return kidDevMenu(b.dataset.kid);
  if (a === 'role-kid') return roleKidForm(b.dataset.kid, deviceRole() === 'parent');
  if (a === 'role-kid-ok') { if (!S.kids[b.dataset.kid]) return; setRole(b.dataset.kid); UI.km = { on: false, kid: null }; closeModal(); keepFamilyInUrl(); window.scrollTo(0, 0); return render(); }
  if (a === 'pin-ok') {
    const pin = ($('#pin')?.value || '').trim(), set = b.dataset.mode === 'set';
    if (!/^\d{4,8}$/.test(pin)) return toast('Mã PIN gồm 4 đến 8 chữ số.');
    if (set && deviceRole() !== 'parent') return;
    hashPin(pin).then(h => {
      if (set) { const first = !pinMa(); setPin({ pin: h }); setRole('parent'); closeModal(); render(); return first ? newMa(true) : toast('Đã đổi mã PIN. Mã khôi phục vẫn dùng được.'); }
      if (h !== pinHash()) { const i = $('#pin'); if (i) { i.value = ''; i.focus(); } return toast('Mã PIN chưa đúng.'); }
      setRole('parent'); closeModal(); keepFamilyInUrl(); render(); toast('Máy này là máy của bố mẹ.');
    }).catch(() => toast('Máy này không kiểm tra được mã PIN.'));
    return;
  }
  if (a === 'pin-clear') {
    if (!armed(b, 'Bấm lần nữa để bỏ mã PIN')) return;
    setPin({ pin: XOA, pinMa: XOA }); closeModal();
    return toast('Đã bỏ mã PIN. Mọi máy lại thấy như bố mẹ.');
  }
  // Mã khôi phục (khi quên mã PIN): tạo mới ở máy của bố mẹ, hiện một lần; gõ đúng ở máy nào thì máy đó thành máy của bố mẹ rồi đặt mã PIN mới.
  if (a === 'pin-ma') { if (pinMa() && !armed(b, 'Bấm lần nữa để tạo mã mới')) return; return newMa(); }
  if (a === 'pin-ma-copy') { navigator.clipboard?.writeText(b.dataset.ma).then(() => toast('Đã sao chép mã khôi phục.'), () => toast('Máy này không cho sao chép. Ghi lại mã giúp em nhé.')); return; }
  if (a === 'pin-lost') return pinLostForm();
  if (a === 'pin-ma-ok') {
    const i = $('#pinma'), ma = (i?.value || '').trim(); if (!ma) { i?.focus(); return toast('Gõ mã khôi phục nhé.'); }
    hashMa(ma).then(h => {
      if (h !== pinMa()) { i.select(); return toast('Mã khôi phục chưa đúng.'); }
      setRole('parent'); keepFamilyInUrl(); render(); pinForm('set'); toast('Đúng mã rồi. Đặt mã PIN mới nhé.');
    }).catch(() => toast('Máy này không kiểm tra được mã khôi phục.'));
    return;
  }
  if (a === 'copy-kid-link') {
    const k = S.kids[b.dataset.kid]; if (!k) return;
    return copyLink(kidLink(k.id), `Link cho máy của ${esc(k.name)}`, `Đã sao chép link cho máy của ${k.name}.`);
  }
  if (a === 'day-set') { UI.date = parse(b.dataset.d); return render(); }
  if (a === 'wk-toggle') { const f = b.dataset.km ? 'kmWkOpen' : 'wkOpen'; UI[f] = !UI[f]; return render(); }
  if (a === 'day') { const n = Number(b.dataset.n); UI.date = n === 0 ? today() : addDays(UI.date, n); return render(); }
  if (a === 'tick') {
    const d = b.dataset.km ? today() : UI.date, kid = b.dataset.kid, cid = b.dataset.chore, on = isDone(d, kid, cid);
    const sl = b.closest('.slot[data-slot]'); if (sl) UI.slotOpen[sl.dataset.slot] = true;
    if (!on && asksRead(cid)) return readForm(d, kid, cid);
    const st = b.classList.contains('stamp') ? b : b.querySelector('.stamp');
    if (!on && st) st.classList.add('on', 'pop');
    return markChore(d, kid, cid, !on);
  }
  if (a === 'read-save') {
    const kid = b.dataset.kid, cid = b.dataset.chore, d = parse(b.dataset.d); if (!S.chores[cid] || !S.kids[kid]) return;
    const what = $('#rwhat').value.trim().slice(0, 60), pages = Math.round(Number($('#rpages').value) || 0);
    if (!what) { $('#rwhat').focus(); return toast('Ghi tên sách, truyện hay báo con đã đọc nhé.'); }
    if (pages < 1) { $('#rpages').focus(); return toast('Ghi số trang con đã đọc nhé.'); }
    closeModal();
    setDone(key(d), kid, cid + '~r', { what, pages: Math.min(pages, 999) });
    return markChore(d, kid, cid, true);
  }
  if (a === 'step') {
    const d = b.dataset.km ? today() : UI.date, kid = b.dataset.kid, cid = b.dataset.chore, ch = S.chores[cid]; if (!ch) return;
    const all = stepsAll(stepsOf(ch, kid, d));
    const sl = b.closest('.slot[data-slot]'); if (sl) UI.slotOpen[sl.dataset.slot] = true;
    let mask = isDone(d, kid, cid) ? all : stepMask(d, kid, cid) & all;
    mask ^= 1 << Number(b.dataset.i);
    b.classList.toggle('on', !!((mask >> Number(b.dataset.i)) & 1));
    if (mask === all) return S.chores[cid].readLog && !isFun(ch) ? readForm(d, kid, cid) : markChore(d, kid, cid, true);
    if (isDone(d, kid, cid)) setDone(key(d), kid, cid, 0);
    setDone(key(d), kid, cid + '~s', mask);
    return;
  }
  if (a === 'tkb-go' && !$('#km').hidden) { e.preventDefault(); UI.kmTab = 'learn'; if (b.dataset.tab) setLearn(b.dataset.tab, true); UI.tkbDay = b.dataset.wd ? Number(b.dataset.wd) : null; $('#km').scrollTop = 0; return render(); }
  if (a === 'tkb-go') { UI.tkbKid = b.dataset.kid; if (b.dataset.tab) setLearn(b.dataset.tab); UI.tkbDay = b.dataset.wd ? Number(b.dataset.wd) : null; return; } // link tự chuyển sang #lich-hoc
  if (a === 'grid-week') { const n = Number(b.dataset.n); UI.gridWs = n ? addDays(UI.gridWs || weekStart(today()), n) : null; return render(); }
  if (a === 'grid-tick') { const d = parse(b.dataset.d), kid = b.dataset.kid, cid = b.dataset.chore, on = isDone(d, kid, cid); if (d > today()) return; return !on && asksRead(cid) ? readForm(d, kid, cid) : markChore(d, kid, cid, !on); }
  if (a === 'learn-tab') { setLearn(b.dataset.v, !$('#km').hidden); UI.histAll = false; UI.tkbDay = null; return render(); }
  if (a === 'tkb-day') {
    UI.tkbDay = Number(b.dataset.d); render();
    // Bấm ở bản cả tuần thì cuộn lên thẻ của ngày vừa chọn.
    if (b.dataset.kid) requestAnimationFrame(() => document.querySelector(`[data-tkb="${b.dataset.kid}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    return;
  }
  if (a === 'task-form') return taskForm(id, b.dataset.kid, !!b.dataset.lock);
  if (a === 'task-subj') {
    $('#tsubj').value = b.dataset.v;
    const kid = radioVal('tkid') || document.querySelector('#modal input[name=tkid]')?.value, nx = nextSubjectDay(kid, b.dataset.v);
    if (nx && !$('#tdue').value) { $('#tdue').value = key(nx); $('#tdue-v').textContent = dueText(key(nx)); }
    return toast(nx ? `${schoolHas(kid, b.dataset.v) ? 'Tiết' : 'Buổi'} ${b.dataset.v} tới: ${WDN(nx.getDay())} ${dm(nx)}.` : `Không thấy ${b.dataset.v} trong thời khoá biểu hay lịch học thêm.`);
  }
  if (a === 'task-due') {
    const v = b.dataset.v, t = today(), kid = radioVal('tkid') || document.querySelector('#modal input[name=tkid]')?.value;
    let d = null;
    if (v === 'next') { d = nextSubjectDay(kid, $('#tsubj').value.trim()); if (!d) return toast($('#tsubj').value.trim() ? 'Không thấy môn này trong thời khoá biểu hay lịch học thêm.' : 'Chọn môn trước nhé.'); }
    else if (v === '1') d = addDays(t, 1);
    else if (v === 'mon') d = addDays(weekStart(t), 7);
    $('#tdue').value = d ? key(d) : ''; $('#tdue-v').textContent = dueText($('#tdue').value); return;
  }
  if (a === 'task-save') {
    const title = $('#ttitle').value.trim(); if (!title) { $('#ttitle').focus(); return toast('Nhập tên bài nhé.'); }
    // Máy của con: bài luôn là của chính con, dù form gửi lên gì.
    const role = deviceRole(), kid = role !== 'parent' ? role : radioVal('tkid') || document.querySelector('#modal input[name=tkid]')?.value; if (!S.kids[kid]) return;
    const old = id ? S.tasks[id] : null, prev = old?.steps || [];
    const by = old ? old.by : role !== 'parent' ? role : $('#tby')?.value;
    const steps = $('#tsteps').value.split('\n').map(x => x.trim()).filter(Boolean).map(x => ({ t: x, done: !!prev.find(p => p.t === x)?.done }));
    if (steps.length > 15) { $('#tsteps').focus(); return toast(`Mỗi bài tối đa 15 bước, đang có ${steps.length}. Gộp bớt rồi lưu nhé.`); }
    const data = { kid, title, kind: $('#tkind').value || 'bt', subj: $('#tsubj').value.trim(), due: $('#tdue').value || '', notes: $('#tnotes').value.trim(), steps,
      done: !!old?.done, doneAt: old?.doneAt || '' };
    if (by && S.kids[by]) data.by = by;
    closeModal(); put('tasks', id || uid(), data); if (UI.view === 'lich-hoc') setLearn('bai-tap');
    return toast(data.due ? `Đã lưu. Hạn nộp: ${dueLabel(data.due)}.` : 'Đã lưu bài tập.');
  }
  if (a === 'task-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return xoa('tasks', id, 'Đã xoá bài tập.'); }
  if (a === 'task-done') {
    const t = taskOf(id); if (!t) return;
    const on = !t.done, steps = t.steps.map(x => ({ ...x, done: on ? true : x.done }));
    // Bài cô giao: ghi vào sổ của cô, chỉ ghi phần con báo xong để không đè lên điểm và nhận xét cô đang nhập.
    if (t.cls) {
      if (t.hw.got) return toast('Cô đã nhận bài này rồi.');
      const subs = cleanFiles(t.hw.sub).length;
      // Bài đã nộp là đã xong, không bỏ dấu được. Bỏ dấu bài đã làm xong (không nộp file) phải bấm hai lần, để khỏi bấm nhầm.
      if (!on && subs) return toast('Bài đã nộp rồi. Cần sửa thì mở bài, nộp thêm ảnh hoặc bỏ ảnh nộp nhầm.');
      if (!on && !armed(b, b.classList.contains('check') ? b.textContent : 'Bấm lần nữa')) return toast('Bấm lần nữa để bỏ dấu đã làm xong.');
      if (!clsPatch(t.cls.code, 'tasks', t.hw.id, { done: on, doneAt: on ? key(today()) : '', steps, ...(on && subs ? { subAt: key(today()) } : {}) })) return;
      if (b.dataset.close) closeModal(); else if (!on && !$('#modal').hidden) hwView(id);
      if (on && subs) { confetti(); return toast(`Đã nộp bài “${t.title}” (${subs} file). Cô xem được ngay.`); }
    } else put('tasks', id, { ...S.tasks[id], done: on, doneAt: on ? key(today()) : '', steps });
    if (on) { const left = openTasks(t.kid).filter(x => x.id !== id && x.due && daysTo(x.due) <= 1).length; if (!left) confetti(); return toast(left ? `Xong “${t.title}”. Còn ${left} bài cần nộp sớm.` : `Xong “${t.title}”! 🎉`); }
    return;
  }
  if (a === 'task-step') {
    const t = taskOf(id); if (!t) return;
    const steps = t.steps.map((x, i) => i === Number(b.dataset.i) ? { ...x, done: !x.done } : x), all = steps.every(x => x.done);
    if (t.cls) { if (t.hw.got) return toast('Cô đã nhận bài này rồi.'); if (!clsPatch(t.cls.code, 'tasks', t.hw.id, { steps, done: all, doneAt: all ? key(today()) : '' })) return; }
    else put('tasks', id, { ...S.tasks[id], steps, done: all, doneAt: all ? key(today()) : '' });
    if (all) { confetti(); toast(`Xong hết các bước của “${t.title}”!`); }
    return;
  }
  // ----- sổ học của cô -----
  if (a === 't-tab') { e.preventDefault(); UI.tTab = b.dataset.v; window.scrollTo(0, 0); return render(); }
  if (a === 'sess-form') return sessForm(id, b.dataset.d);
  if (a === 'so-off') {
    const dk = okDate(b.dataset.d), cur = offOf(soOf(TEACH)); if (!dk) return;
    if (!clsPut(TEACH, 'info', 'off', { ...cur, [dk]: 1 })) return;
    return toast(`Đã ghi ${dateTxt(dk)} là ngày nghỉ.`, () => clsPut(TEACH, 'info', 'off', cur));
  }
  if (a === 'hw-form') return id ? hwForm(id) : sessForm();
  if (a === 'hw-view') return hwView(id);
  if (a === 'hw-due') {
    const v = b.dataset.v; let d = null;
    if (v === 'next') { d = nextClassDay(soOf(TEACH)); if (!d) return toast('Chưa biết buổi học tới là ngày nào. Cô chọn ngày ở ô Hạn nộp nhé.'); }
    else if (v) d = addDays(today(), Number(v));
    $('#hdue').value = d ? key(d) : ''; return;
  }
  if (a === 'att-del') { if (ATT) { ATT.files = ATT.files.filter(f => f.id !== b.dataset.fid); attDraw(); } return; }
  if (a === 'sub-dl') {
    const code = TEACH, t = code && soOf(code).tasks[id], st = CLS[code]?.st; if (!t || !st) return;
    const files = cleanFiles(t.sub); toast(`Đang tải ${files.length} file…`);
    (async () => {
      for (const f of files) {
        try { const u = URL.createObjectURL(new Blob(await st.getFile(f.id, f.n), { type: f.type || 'application/octet-stream' })), el = Object.assign(document.createElement('a'), { href: u, download: f.name }); document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
        catch (e) { console.error(e); toast(`Chưa tải được “${f.name}”.`); }
      }
      toast(`Đã tải ${files.length} file về máy.`);
    })();
    return;
  }
  if (a === 'sub-del') {
    const t = tasksList().find(x => x.id === id); if (!t || !t.cls || !subMay(t) || t.hw.got) return;
    const code = t.cls.code, cur = soOf(code).tasks[t.hw.id] || {}, f = cleanFiles(cur.sub).find(x => x.id === b.dataset.fid); if (!f) return;
    if (!armed(b, '×?')) return toast('Bấm lần nữa để bỏ file này.');
    delFiles(code, [f]); clsPatch(code, 'tasks', t.hw.id, { sub: cleanFiles(cur.sub).filter(x => x.id !== f.id) });
    return hwView(id);
  }
  if (a === 'print-ask') return printAsk(id, b.dataset.who === 'send' && deviceRole() === 'parent' ? 'send' : 'bố mẹ');
  if (a === 'file-open') return okId(b.dataset.fid) && fileOpen(b.dataset.code, { id: b.dataset.fid, n: Math.min(20, Number(b.dataset.n) || 1), name: b.dataset.name || 'file', type: b.dataset.type || '', size: Number(b.dataset.size) || 0 });
  if (a === 'sess-save') {
    const state = radioVal('sstate') === 'plan' ? 'plan' : 'done', date = $('#sdate').value || '';
    if (!date && !$('#scontent').value.trim()) return toast('Chọn ngày học nhé.');
    if (state === 'done' && !date) return toast('Chọn ngày học nhé. Buổi chưa có ngày thì để Chưa học (kế hoạch).');
    // Buổi Đã học được tính ngay vào học phí, nên không nhận ngày chưa tới (thường là gõ nhầm tháng).
    if (state === 'done' && date > key(today())) { $('#sdate').focus(); return toast(`Buổi ${dateTxt(date)} chưa tới ngày. Xem lại ngày học, hoặc để Chưa học nhé.`); }
    // Buổi đã học: Nội dung, Nhận xét học sinh và Bài tập về nhà là phần bắt buộc. Buổi chưa học (kế hoạch) thì không bắt buộc.
    const hwLines = [...document.querySelectorAll('#shw-list .hw-in')].map(x => x.value.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 10);
    const hasHw = id && hwList(soOf(TEACH)).some(t => t.session === id);
    if (b.dataset.hw === 'new' && !hwLines.length && !hasHw) { $('#shw-list .hw-in')?.focus(); return toast('Ghi nhiệm vụ trước rồi đính kèm file nhé.'); }
    if (state === 'done') {
      if (!$('#scontent').value.trim()) { $('#scontent').focus(); return toast('Ghi nội dung buổi học nhé.'); }
      if (!$('#snote').value.trim()) { $('#snote').focus(); return toast('Ghi nhận xét học sinh nhé.'); }
      if (!b.dataset.hw && !hwLines.length && !(id && hwList(soOf(TEACH)).some(t => t.session === id))) { $('#shw-list .hw-in')?.focus(); return toast('Ghi bài tập về nhà nhé.'); }
    }
    if (ATT?.busy) return toast('Đợi file tải lên xong đã.');
    const old = id ? soOf(TEACH).sessions[id] : null, sid = id || uid(), topic = String(old?.topic || '');
    const data = { date, state, mode: radioVal('smode') || '', mins: Math.max(0, Math.round(Number($('#smins').value) || 0)), topic, content: $('#scontent').value.trim(), src: $('#ssrc').value.trim(),
      note: $('#snote').value.trim(), next: $('#snext').value.trim(), links: linkList($('#slinks').value), files: attTake(old?.files), at: old?.at || new Date().toISOString() };
    if (!clsPut(TEACH, 'sessions', sid, data)) return;
    // Mỗi dòng ở ô Bài tập về nhà thành một bài, gắn với buổi này, hạn nộp là buổi học tới sau ngày học.
    const due = okDate($('#shdue').value), t0 = Date.now(), newIds = hwLines.map(() => uid());
    hwLines.forEach((title, i) => clsPut(TEACH, 'tasks', newIds[i], { title, notes: '', due, session: sid, steps: [], links: [], files: [], at: new Date(t0 + i).toISOString() }));
    // Bài tập buổi trước cô đã tick: coi như cô đã nhận bài, ghi kèm mức hoàn thành. Bỏ tick (bài cô tick ở buổi này) thì trả lại như chưa nhận.
    for (const r of document.querySelectorAll('#modal .hw-chk')) {
      const tid = r.querySelector('input[name^="chk-"]')?.name.slice(4); if (!okId(tid)) continue;
      const m = radioVal('chk-' + tid), c = m === 'thieu' ? radioVal('lv-' + tid) || 'thieu-it' : m, cur = soOf(TEACH).tasks[tid]; if (!cur || !CHK[c] || cur.chk === c) continue;
      clsPatch(TEACH, 'tasks', tid, { chk: c, chkBy: sid, got: true, gotAt: cur.gotAt || date || key(today()) });
    }
    closeModal();
    // Đính kèm file: mở bài vừa ghi (nhiệm vụ đầu tiên, hoặc bài đã giao của buổi này) để đính kèm.
    if (b.dataset.hw) return hwForm(b.dataset.hw === 'new' ? newIds[0] || hwList(soOf(TEACH)).find(t => t.session === sid)?.id : b.dataset.hw);
    return toast(hwLines.length ? `Đã lưu buổi học và giao ${hwLines.length} bài${due ? `, hạn nộp ${dueLabel(due)}` : ''}.` : 'Đã lưu buổi học.');
  }
  if (a === 'none') return;
  if (a === 'so-plan-more') { UI.secOpen['so-plan-all'] = !UI.secOpen['so-plan-all']; return render(); }
  if (a === 'sess-toggle') {
    // Dòng mở sẵn (lịch thi có việc ôn hôm nay) chưa có trong UI.secOpen: đọc trạng thái đang hiện.
    const on = b.getAttribute('aria-expanded') !== 'true'; UI.secOpen[b.dataset.key] = on;
    b.classList.toggle('open', on); b.setAttribute('aria-expanded', on); const body = b.querySelector('.sess-body'); if (body) body.hidden = !on;
    return;
  }
  if (a === 'so-import') return soImportPick(TEACH ? null : id);
  if (a === 'so-import-go') return soImportGo();
  if (a === 'hw-row-add') {
    const box = $('#shw-list'); if (!box) return;
    const n = Number(box.dataset.base || 0) + box.querySelectorAll('.hw-in').length + 1; if (n > 10) return toast('Mỗi buổi giao tối đa 10 nhiệm vụ.');
    box.insertAdjacentHTML('beforeend', hwRowInput(n)); box.lastElementChild.focus(); return;
  }
  if (a === 'sess-del') {
    if (!armed(b, 'Bấm lần nữa để xoá')) return;
    return soXoa('sessions', id, 'Đã xoá buổi học.');
  }
  if (a === 'hw-save') {
    const title = $('#htitle').value.replace(/\s+/g, ' ').trim(); if (!title) { $('#htitle').focus(); return toast('Nhập tên bài nhé.'); }
    if (ATT?.busy) return toast('Đợi file tải lên xong đã.');
    const old = soOf(TEACH).tasks[id], prev = cleanSteps(old?.steps); // máy khác vừa xoá bài này thì lưu là ghi lại bài
    const steps = $('#hsteps').value.split('\n').map(x => x.trim()).filter(Boolean).map(x => ({ t: x, done: !!prev.find(p => p.t === x)?.done }));
    if (steps.length > 15) { $('#hsteps').focus(); return toast(`Mỗi bài tối đa 15 bước, đang có ${steps.length}. Gộp bớt rồi lưu nhé.`); }
    const data = { title, notes: $('#hnotes').value.trim(), due: $('#hdue').value || '', session: $('#hsess')?.value || '', steps, links: linkList($('#hlinks').value), files: attTake(old?.files), at: old?.at || new Date().toISOString() };
    // Có điểm thì coi như cô đã nhận bài.
    const score = $('#hscore').value.trim(), got = radioVal('hgot') === '1' || !!score; Object.assign(data, { got, gotAt: got ? old?.gotAt || key(today()) : '', score, review: $('#hreview').value.trim() });
    // Chỉ ghi phần của cô, giữ nguyên phần con đã báo làm xong.
    if (!clsPatch(TEACH, 'tasks', id, data)) return;
    closeModal(); return toast('Đã lưu bài tập.');
  }
  if (a === 'hw-del') {
    if (!armed(b, 'Bấm lần nữa để xoá')) return;
    return soXoa('tasks', id, 'Đã xoá bài tập.');
  }
  if (a === 't-menu') return menuSheet('Báo cáo', [menuRow('data-act="so-print"', '🖨️', 'In báo cáo', 'Số buổi, học phí và nội dung từng buổi, khổ ngang', !soStats(soOf(TEACH)).done.length),
    menuRow('data-act="so-import"', '📥', 'Nhập từ file Excel', 'Chép các buổi từ file theo dõi tiến độ vào sổ')]);
  if (a === 'so-print') { closeModal(); const info = soOf(TEACH).info.lop || {}; return printSo(TEACH, bookName(info), info.student || '', info.teacher || '', feeOf(info)); }
  if (a === 'cls-form') return classForm(id, b.dataset.kid, b.dataset.name);
  // Mở trang sổ học của một cô. Nhớ trang đang đứng để nút quay lại về đúng chỗ (Hôm nay hoặc Học thêm).
  if (a === 'cls-open') { closeModal(); UI.soBack = location.hash || '#hom-nay'; location.hash = '#lich-hoc/so/' + encodeURIComponent(id); return; }
  if (a === 'so-back') { if (UI.soBack) return history.back(); UI.learn = 'hoc-them'; location.hash = '#lich-hoc'; return; }
  if (a === 'so-menu') {
    const c = classesList().find(x => x.id === UI.so); if (!c) return;
    return menuSheet(esc(bookName(c)), [menuRow(`data-act="cls-print" data-id="${c.id}"`, '🖨️', 'In sổ học', 'Số buổi, học phí và nội dung từng buổi, khổ ngang', !soStats(soOf(c.code)).done.length),
      menuRow(`data-act="so-import" data-id="${c.id}"`, '📥', 'Nhập từ file Excel', 'Chép các buổi từ file theo dõi tiến độ vào sổ'),
      menuRow(`data-act="cls-form" data-id="${c.id}"`, '✏️', 'Sửa sổ', 'Môn, tên cô, học phí, xoá sổ')]);
  }
  if (a === 'cls-link') return classLinkSheet(id);
  if (a === 'cls-print') { closeModal(); const c = classesList().find(x => x.id === id); return c && printSo(c.code, bookName(c), kidName(c.kid), c.teacher || '', feeOf(c)); }
  if (a === 'bank-form') return bankForm(TEACH ? '' : id);
  if (a === 'bank-save') {
    const v = (i, n) => $('#' + i).value.trim().slice(0, n), data = { bank: v('bbank', 40), number: v('bnumber', 30).replace(/[^\dA-Za-z .-]/g, ''), holder: v('bholder', 60), note: v('bnote', 200), at: new Date().toISOString() };
    const code = TEACH || classesList().find(x => x.id === id)?.code; if (!code || !clsPut(code, 'info', 'bank', data)) return;
    closeModal(); if (!TEACH) return toast('Đã lưu tài khoản của cô. Cô cũng thấy ở tab Báo cáo.');
    return toast('Đã lưu tài khoản. Phụ huynh thấy ngay khi xem sổ.');
  }
  // Bố mẹ xác nhận đã chuyển khoản học phí của một tháng (hoặc huỷ khi bấm nhầm). Ghi cả danh sách các tháng trong một tài liệu của sổ.
  if (a === 'fee-paid' || a === 'fee-unpaid') {
    const c = classesList().find(x => x.id === id), mk = b.dataset.mk; if (!c || !/^\d{4}-\d{2}$/.test(mk || '')) return;
    const cur = paidOf(soOf(c.code)), next = { ...cur };
    if (a === 'fee-paid') next[mk] = { at: key(today()), amount: Math.max(0, Number(b.dataset.amount) || 0) }; else delete next[mk];
    if (!clsPut(c.code, 'info', 'paid', next)) return;
    return a === 'fee-paid' ? toast(`Đã xác nhận đóng học phí ${monthTxt(mk).toLowerCase()} cho ${c.teacher || 'cô'}.`, () => clsPut(c.code, 'info', 'paid', cur)) : toast('Đã huỷ xác nhận.');
  }
  if (a === 'cls-links') return classLinksSheet(b.dataset.kid);
  if (a === 'cls-copy') {
    const inp = b.parentElement.querySelector('input') || $('#cl-link'), link = b.dataset.link || inp?.value; if (!link) return;
    const manual = () => { if (inp) { inp.focus(); inp.select(); } toast('Bấm giữ vào link rồi chọn Sao chép.'); };
    const ok = () => toast(b.dataset.msg ? b.dataset.msg : b.dataset.who === '' ? 'Đã sao chép tất cả link kèm tên từng cô.' : `Đã sao chép link${b.dataset.who ? ' của ' + b.dataset.who : ''}. Dán vào Zalo gửi cho cô.`);
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(ok, manual); else manual();
    return;
  }
  if (a === 'cls-save') {
    const name = $('#clname').value.trim(); if (!name) { $('#clname').focus(); return toast('Nhập tên môn nhé.'); }
    const kid = radioVal('clkid') || document.querySelector('#modal input[name=clkid]')?.value; if (!S.kids[kid]) return;
    const old = id ? S.paid[id] : null, cid = id || 'lop-' + uid();
    const book = $('#clbook').value.trim();
    const data = { lop: 1, kid, name, ...(book ? { book } : {}), ...(old?.dur ? { dur: old.dur } : {}), ...(old?.hwPen ? { hwPen: old.hwPen } : {}), ...(okDate($('#clhwfrom')?.value) ? { hwFrom: $('#clhwfrom').value } : {}), ...(feeLogNext(old).length ? { feeLog: feeLogNext(old) } : {}), ...(old?.xlAuto ? { xlAuto: old.xlAuto } : {}), ...(old?.paidFix ? { paidFix: old.paidFix } : {}), ...(old?.fix1711 ? { fix1711: old.fix1711 } : {}), ...(old?.fill1 ? { fill1: old.fill1 } : {}), teacher: $('#clteacher').value.trim(), code: old?.code || newFamilyCode(), at: old?.at || new Date().toISOString(),
      fee: Math.max(0, Math.round(Number($('#clfee').value) || 0)), feeOn: Math.max(0, Math.round(Number($('#clfeeon').value) || 0)), feeBy: $('#clfeeby').value === 'gio' ? 'gio' : 'buoi', feeOff: !$('#clfeeshow').checked };
    closeModal(); put('paid', cid, data);
    if (old) return toast('Đã lưu sổ học.');
    return classLinkSheet(cid, { id: cid, ...data });
  }
  if (a === 'cls-del') {
    if (!armed(b, 'Bấm lần nữa để xoá cả sổ')) return;
    const c = S.paid[id]; if (!c) return closeModal();
    const undo = soErase([c.code], [{ col: 'paid', id, data: null }]); if (!undo) return;
    // Đang đứng ở trang của sổ vừa xoá thì về tab Học thêm.
    closeModal(); if (UI.so === id) { UI.learn = 'hoc-them'; location.hash = '#lich-hoc'; }
    return toast('Đã xoá sổ học.', () => { undo(); toast('Đã hoàn tác, sổ học vẫn như trước.'); });
  }
  if (a === 'tkb-form') return tkbForm(b.dataset.kid, b.dataset.sample ? sampleTkb(tkbOffer(S.kids[b.dataset.kid])) : undefined);
  if (a === 'tkb-sample') { const sp = tkbDraft && tkbOffer(S.kids[tkbDraft.kid]); if (!sp) return; tkbForm(tkbDraft.kid, { ...sampleTkb(sp), keep: true }); return toast(`Đã điền ${sampleLabel(sp)}. Xem lại rồi bấm Lưu.`); }
  if (a === 'tkb-print') return printTkb(b.dataset.kid);
  if (a === 'tkb-row-add' || a === 'tkb-row-del') {
    const f = readTkbForm(), rows = f.rows;
    if (a === 'tkb-row-add') {
      const last = rows[rows.length - 1], ls = toMin(last?.s), le = toMin(last?.e);
      const len = ls !== null && le !== null && le > ls ? le - ls : 35, s = le !== null ? le + 10 : 7 * 60 + 30;
      rows.push({ s: hm(Math.min(s, 23 * 60)), e: hm(Math.min(s + len, 23 * 60 + 59)), d: {} });
    } else {
      const i = Number(b.dataset.i); rows.splice(i, 1);
      if (f.lunch > i) f.lunch--;
    }
    if (f.lunch >= rows.length) f.lunch = 0;
    return tkbForm(tkbDraft.kid, { ...f, keep: true });
  }
  if (a === 'tkb-save') {
    const kidId = tkbDraft?.kid; if (!kidId || !S.kids[kidId]) return closeModal();
    const f = readTkbForm();
    for (let i = 0; i < f.rows.length; i++) {
      const s = toMin(f.rows[i].s), e = toMin(f.rows[i].e);
      if (s === null || e === null) return toast(`Tiết ${i + 1}: nhập đủ giờ bắt đầu và kết thúc.`);
      if (e <= s) return toast(`Tiết ${i + 1}: giờ kết thúc phải sau giờ bắt đầu.`);
    }
    const lunchRow = f.lunch > 0 ? f.rows[f.lunch] : null;
    f.rows.sort((x, y) => toMin(x.s) - toMin(y.s));
    f.lunch = lunchRow ? f.rows.indexOf(lunchRow) : 0;
    // Chỉ giữ môn của những ngày đang học.
    f.rows = f.rows.map(r => ({ s: r.s, e: r.e, d: Object.fromEntries(Object.entries(r.d).filter(([d]) => f.days.includes(Number(d)))) }));
    delete f.ed;
    closeModal(); put('timetables', kidId, f); UI.tkbKid = kidId;
    return toast(`Đã lưu thời khoá biểu của ${kidName(kidId)}.`);
  }
  if (a === 'tkb-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return xoa('timetables', id, 'Đã xoá thời khoá biểu.'); }
  if (a === 'lesson-form') return lessonForm(id, b.dataset.kid);
  if (a === 'time-open') return timeOpen(b.dataset.t);
  if (a === 'time-clear') return timeClear(b.dataset.t);
  if (a === 'lesson-save') {
    const name = $('#lname').value.trim(); if (!name) { $('#lname').focus(); return toast('Nhập tên buổi học thêm nhé.'); }
    const kid = radioVal('lkid'), days = [...document.querySelectorAll('#modal input[name=lday]:checked')].map(x => Number(x.value));
    const ls = $('#ls').value, le = $('#le').value;
    if (!kid || !S.kids[kid]) return toast('Chọn con nhé.');
    if (!days.length) return toast('Chọn ít nhất một ngày.');
    if (toMin(ls) === null || toMin(le) === null) return toast('Nhập đủ giờ bắt đầu và kết thúc.');
    if (toMin(le) <= toMin(ls)) return toast('Giờ kết thúc phải sau giờ bắt đầu.');
    const where = $('#lwhere').value, trip = $('#lhw').dataset.chon ? { hw: $('#lhw').checked } : {}, at = placeName($('#lat').value);
    if (at) trip.at = at;
    if (where === 'home') trip.home = true;
    if (where === 'out') Object.assign(trip, { home: false, go: $('#lgo').value.trim(), back: $('#lback').value.trim() });
    closeModal();
    if (id) put('lessons', id, { kid, day: days[0], s: ls, e: le, name, ...trip });
    else days.forEach(d => put('lessons', uid(), { kid, day: d, s: ls, e: le, name, ...trip }));
    return toast(id ? 'Đã lưu.' : `Đã thêm ${days.length} buổi học thêm cho ${kidName(kid)}.`);
  }
  if (a === 'seed-form') return seedForm();
  if (a === 'seed-forget') { setSeedMem(null); render(); return toast('Máy này không còn nhớ mật khẩu.'); }
  if (a === 'seed-load') {
    const pass = $('#seedpass').value.trim().toLowerCase(); if (!pass) { $('#seedpass').focus(); return toast('Nhập mật khẩu nhé.'); }
    if (!crypto?.subtle) return toast('Trình duyệt này không giải mã được. Mở app bằng đường dẫn https.');
    b.disabled = true; b.textContent = 'Đang mở…';
    const mem = $('#seedmem').checked;
    decryptSeed(pass).then(({ json, ver }) => { closeModal(); setSeedMem(mem ? { pass, ver } : null); setSeedChecked(true); render(); importSheet(json, true); })
      .catch(e => {
        b.disabled = false; b.textContent = 'Nạp lịch';
        toast(e.code === 'wrong' ? 'Sai mật khẩu. Thử lại nhé.' : e.code === 'missing' ? 'App chưa có lịch gia đình nào được lưu sẵn.' : 'Không nạp được. Kiểm tra mạng rồi thử lại.');
        if (e.code === 'wrong') { $('#seedpass').select(); }
        if (!['wrong', 'missing'].includes(e.code)) console.error(e);
      });
    return;
  }
  if (a === 'event-form') return eventForm(id, b.dataset.kid);
  if (a === 'dayoff-form') return dayOffForm(b.dataset.d, b.dataset.kid);
  if (a === 'year-form') return yearForm();
  if (a === 'event-save') {
    // Ngày nghỉ chưa ghi lý do thì lấy tên theo kiểu nghỉ (Nghỉ học chính, Nghỉ học thêm, Nghỉ cả hai).
    const name = $('#ename').value.trim() || ($('#ekind').value === 'holiday' ? offLabel({ off: $('#eoff')?.value }) : ''); if (!name) { $('#ename').focus(); return toast('Nhập tên mốc nhé.'); }
    const from = $('#efrom').value, to = $('#eto').value;
    if (!from) { $('#efrom').focus(); return toast('Chọn ngày nhé.'); }
    if (to && to < from) return toast('Ngày kết thúc phải sau ngày bắt đầu.');
    const data = { name, icon: radioVal('eico') || '📌', kind: $('#ekind').value || 'event', from, kids: [...document.querySelectorAll('#modal input[name=ekid]:checked')].map(x => x.value) };
    if (to && to > from) data.to = to;
    // Ngày nghỉ: nghỉ học chính (mặc định, không ghi), nghỉ học thêm, hay cả hai.
    if (data.kind === 'holiday' && ['lessons', 'both'].includes($('#eoff')?.value)) data.off = $('#eoff').value;
    closeModal(); put('events', id || uid(), data); return toast('Đã lưu mốc.');
  }
  if (a === 'event-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return xoa('events', id, 'Đã xoá mốc.'); }
  if (a === 'year-add') {
    const kids = [...document.querySelectorAll('#modal input[name=ykid]:checked')].map(x => x.value), miss = missingYear();
    miss.forEach(e => put('events', uid(), { ...e, kids }));
    closeModal(); return toast(`Đã thêm ${miss.length} mốc ${SAMPLE_YEAR.label}.`);
  }
  // Lịch thi (tab Thi): mốc kind 'exam' có thêm môn, nội dung ôn tập và kế hoạch ôn tập.
  if (a === 'exam-form') { const like = S.events[b.dataset.like]; return examForm(id, b.dataset.kid, like ? { name: like.name, icon: like.icon } : null); }
  if (a === 'exam-subj') { $('#xsubj').value = b.dataset.v; return; }
  if (a === 'plan-row-add') { const box = $('#xplan'); if (box.children.length >= 30) return toast('Kế hoạch ôn tập tối đa 30 việc.'); box.insertAdjacentHTML('beforeend', planRows([{}])); box.lastElementChild.querySelector('.plan-t').focus(); return; }
  if (a === 'plan-row-del') { const box = $('#xplan'); b.closest('.plan-row').remove(); if (!box.children.length) box.innerHTML = planRows([{}]); return; }
  if (a === 'plan-fill') {
    const lines = $('#xcontent').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 30), from = $('#xfrom').value, box = $('#xplan');
    if (!lines.length) { $('#xcontent').focus(); return toast('Ghi nội dung ôn tập trước, mỗi dòng một phần.'); }
    const n = from ? daysTo(from) : 0; if (n < 1) { $('#xfrom').focus(); return toast('Chọn ngày thi sau hôm nay trước nhé.'); }
    if ([...box.querySelectorAll('.plan-t')].some(x => x.value.trim()) && !armed(b, 'Bấm lần nữa để thay kế hoạch đang có')) return;
    // Ôn từ ngày mai tới hôm trước ngày thi (mai thi thì ôn hôm nay), các phần chia đều theo thứ tự.
    const days = Math.max(1, n - 1), first = n > 1 ? 1 : 0;
    box.innerHTML = planRows(lines.map((t, i) => ({ t: t.slice(0, 120), d: key(addDays(today(), first + Math.floor(i * days / lines.length))) })));
    b.textContent = 'Chia nội dung đều tới ngày thi';
    return toast(`Đã chia ${lines.length} phần ôn vào ${Math.min(days, lines.length)} ngày. Sửa lại tuỳ ý rồi bấm Lưu.`);
  }
  if (a === 'exam-save') {
    const subj = $('#xsubj').value.trim(), name = $('#xname').value.trim() || (subj ? 'Kiểm tra' : '');
    if (!name) { $('#xname').focus(); return toast('Nhập tên kỳ thi hoặc môn thi nhé.'); }
    const from = $('#xfrom').value, to = $('#xto').value;
    if (!from) { $('#xfrom').focus(); return toast('Chọn ngày thi nhé.'); }
    if (to && to < from) return toast('Ngày kết thúc phải sau ngày bắt đầu.');
    // q (phần bài thử của việc ôn) giữ nguyên khi sửa.
    const qOf = r => { try { const q = JSON.parse(r.dataset.q || 'null'); return Array.isArray(q) && q.length ? { q } : {}; } catch (e) { return {}; } };
    const plan = [...document.querySelectorAll('#modal .plan-row')].map(r => ({ t: r.querySelector('.plan-t').value.trim(), d: r.querySelector('.plan-d').value || '', done: !!r.dataset.done, ...qOf(r) })).filter(p => p.t).slice(0, 30);
    // Lịch thi luôn của đúng một con.
    const kid = radioVal('xkid') || document.querySelector('#modal input[name=xkid]')?.value; if (!S.kids[kid]) return toast('Chọn lịch thi của con nào nhé.');
    const data = { name, icon: radioVal('xico') || '📝', kind: 'exam', from, kids: [kid] };
    if (to && to > from) data.to = to;
    if (subj) data.subj = subj;
    if ($('#xcontent').value.trim()) data.content = $('#xcontent').value.trim();
    if (plan.length) data.plan = plan;
    // Bộ câu hỏi làm thử và kết quả các lần làm thử (luyen-thi.js) giữ nguyên khi sửa lịch thi.
    const was = id ? S.events[id] : null; if (was?.quiz) data.quiz = was.quiz; if (Array.isArray(was?.thu)) data.thu = was.thu;
    // Tab Thi chỉ hiện kỳ thi gần nhất: lịch thi vừa lưu thuộc kỳ thi khác thì mở sẵn mục Kỳ thi khác để thấy ngay.
    const xid = id || uid(); if (!examIsNearest(kid, xid, data)) UI.secOpen['thi-khac-' + kid] = true;
    closeModal(); put('events', xid, data); if (UI.view === 'lich-hoc') setLearn('thi');
    return toast(`Đã lưu lịch thi${daysTo(from) > 0 ? `, còn ${daysTo(from)} ngày` : ''}.`);
  }
  if (a === 'exam-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return xoa('events', id, 'Đã xoá lịch thi.'); }
  if (a === 'exam-step') {
    const x = S.events[id]; if (!x || x.kind !== 'exam') return;
    const plan = examPlan(x), i = Number(b.dataset.i); if (!plan[i]) return;
    plan[i].done = !plan[i].done; put('events', id, { ...x, plan });
    if (!plan[i].done) return;
    const left = plan.filter(p => !p.done).length; if (!left) confetti();
    return toast(left ? `Ôn xong “${plan[i].t}”. Còn ${left} việc ôn.` : `Ôn xong hết kế hoạch ${eventTitle({ ...x, kind: 'exam' })}! 🎉`);
  }
  if (a === 'stay-form') return stayForm();
  if (a === 'stay-save') {
    for (const d of [0, 1, 2, 3, 4, 5, 6]) {
      const day = placeName($(`#modal [data-sd="${d}"]`).value), night = placeName($(`#modal [data-sn="${d}"]`).value);
      if (day || night) put('stays', String(d), { day, night }); else if ((S.stays || {})[String(d)]) del('stays', String(d));
    }
    closeModal(); return toast('Đã lưu lịch các con ở đâu.');
  }
  if (a === 'fun-need') return funNeedForm(b.dataset.kid, b.dataset.chore, b.dataset.d);
  if (a === 'who-fill') { const i = $('#' + b.dataset.t); if (i) i.value = b.dataset.v; return; }
  if (a === 'lesson-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return xoa('lessons', id, 'Đã xoá buổi học thêm.'); }
  if (a === 'km-open') { closeModal(); const ks = kidsList(); UI.km = { on: true, kid: ks.length === 1 ? ks[0].id : null }; UI.kmTab = 'today'; return render(); }
  if (a === 'km-kid') { UI.kmTin = false; UI.km.kid = b.dataset.kid || null; UI.kmTab = 'today'; UI.kmDate = null; return render(); }
  if (a === 'sheet-open') { UI.sheet = true; return render(); }
  if (a === 'print') return printSheet();
  if (a === 'kid-form') return kidForm(id);
  if (a === 'photo-del') { setPhotoEdit({ img: null, out: '' }); const pv = $('#modal .photo-prev'); if (pv) pv.innerHTML = avInner(radioVal('kava')); b.hidden = true; $('#modal .photo-adj').hidden = true; return; }
  if (a === 'chore-form') return choreForm(id, b.dataset.kind);
  // Chọn con ở màn Hôm nay hay Tài khoản thì màn kia cũng theo con đó.
  if (a === 'today-kid' || a === 'acct-kid') { UI.todayKid = UI.acctKid = b.dataset.kid; UI.histAll = false; try { localStorage.setItem(TODAY_KID, UI.todayKid); } catch (err) {} return render(); }
  if (a === 'learn-kid') { UI.tkbKid = b.dataset.kid; return render(); }
  if (a === 'sec-toggle') { UI.secOpen[b.dataset.key] = b.getAttribute('aria-expanded') !== 'true'; return render(); }
  if (a === 'page-add') return pageAdd();
  if (a === 'acct-menu') return menuSheet('Tài khoản', [menuRow('data-act="bal-form"', '🏦', 'Khớp số dư', 'Gõ số tiền thật theo tài khoản ngân hàng'),
    `<a class="item nav" href="#quy-dinh" data-act="close"><span class="ico">🎁</span><span class="txt"><span class="t">Sửa quy định</span><span class="s">Mục phạt, phí sử dụng, phiếu thưởng</span></span>${CHEV}</a>`]);
  if (a === 'acct-mode') { closeModal(); UI.acctKind = b.dataset.v; render(); return setTimeout(() => { const i = $('#aamt'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus({ preventScroll: true }); } }, 80); }
  if (a === 'rule-full') { UI.ruleFull = !UI.ruleFull; return render(); }
  if (a === 'price-menu') return menuSheet('Quy định', [...(kidsList().length && sampleAdds(true).length ? [menuRow('data-act="mau-form"', '📋', 'Thêm từ bảng mẫu', `${sampleAdds(true).length} mục nhà mình chưa có`)] : []),
    menuRow('data-act="prices-print"', '🖨️', 'In bảng giá', 'Một tờ để dán tủ lạnh', !choresList().length && !pricesList().length), menuRow('data-act="coupons-print"', '🎟️', 'In phiếu thưởng', 'Tờ phiếu cắt rời', !pricesList('gift').length),
    menuRow('data-act="sheet-open"', '🗓️', 'In kế hoạch tuần', 'Mỗi con một trang A4 dán bàn học', !kidsList().length)]);
  if (a === 'today-menu') return todayMenu();
  // Bản tin sáng (ban-tin.js) là một cách xem của màn Hôm nay như Xem cả tuần. Rời bản tin thì hôm nay không tự mở lại nữa.
  if (a === 'today-mode') { closeModal(); if (UI.todayMode === 'tin') tinSeen(); UI.todayMode = ['week', 'tin'].includes(b.dataset.v) ? b.dataset.v : 'day'; render(); return window.scrollTo(0, 0); }
  // Bấm một con hay một việc chờ duyệt trong bản tin: sang màn Hôm nay của con đó.
  if (a === 'tin-day') { UI.tinDay = b.dataset.d; return render(); }
  // Sang màn Hôm nay của một con: từ Bản tin sáng, hoặc từ dòng chờ bố duyệt ở Tài khoản.
  if (a === 'tin-kid') {
    tinSeen(); UI.todayMode = 'day'; UI.date = today(); UI.todayKid = UI.acctKid = b.dataset.kid; try { localStorage.setItem(TODAY_KID, UI.todayKid); } catch (err) {}
    if (UI.view !== 'hom-nay') { location.hash = 'hom-nay'; return; }
    render(); return window.scrollTo(0, 0);
  }
  if (a === 'slot-toggle') { UI.slotOpen[b.dataset.slot] = b.getAttribute('aria-expanded') !== 'true'; return render(); }
  if (a === 'quick-add') return quickAdd(b.dataset.slot);
  if (a === 'qa-cycle') {
    const f = b.dataset.f, n = { slot: SLOTS.length, rep: qaReps().length, who: qaWho().length, pay: QA_PAY.length }[f]; if (!QA || !n) return;
    if (f === 'slot') QA.slot = SLOTS[(SLOTS.findIndex(x => x[0] === QA.slot) + 1) % n][0]; else QA[f] = (QA[f] + 1) % n;
    const had = document.activeElement === b;
    $('#qa-chips').innerHTML = qaChips(); if (had) $(`#qa-chips [data-f="${f}"]`)?.focus({ preventScroll: true }); return;
  }
  if (a === 'qa-more') { if (!QA) return; const q = qaData(); choreForm(null, '', q); setModalDirty(!!q.name); return; }
  if (a === 'qa-save') {
    if (!QA) return;
    const q = qaData(); if (!q.name) { $('#qname').focus(); return toast('Gõ tên việc nhé.'); }
    const cid = uid(), sl = SLOTS.find(x => x[0] === q.slot);
    put('chores', cid, { name: q.name, icon: guessIcon(q.name), money: q.money, kids: q.kids, days: q.days, order: Object.keys(S.chores).length, kind: 'must', slot: q.slot, since: key(today()) });
    closeModal();
    return toast(`Đã thêm “${q.name}” vào ${sl[0] ? sl[1].toLowerCase() : 'mục lúc nào cũng được'}.`, () => { del('chores', cid); toast('Đã bỏ việc vừa thêm.'); });
  }
  if (a === 'price-form') return priceForm(id, b.dataset.kind);
  if (a === 'prices-print') { closeModal(); return printPrices(); }
  if (a === 'coupons-print') { closeModal(); return printCoupons(); }
  if (a === 'goal-form') return goalForm(id, b.dataset.kid);
  if (a === 'goal-save') {
    const name = $('#gname').value.trim(); if (!name) { $('#gname').focus(); return toast('Nhập tên mục tiêu nhé.'); }
    const kid = radioVal('gkid') || document.querySelector('#modal input[name=gkid]')?.value; if (!S.kids[kid]) return;
    const price = Math.max(0, Math.round(Number($('#gprice').value) || 0)); if (!price) { $('#gprice').focus(); return toast('Nhập giá nhé.'); }
    const old = id ? S.goals[id] : null;
    const icon = radioVal('gico') || '🎁';
    closeModal(); put('goals', id || uid(), { ...(old || {}), kid, name, icon, price, order: old ? (old.order ?? 0) : Date.now(), done: !!old?.done });
    UI.acctKid = kid; return toast('Đã lưu mục tiêu.');
  }
  if (a === 'goal-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return xoa('goals', id, 'Đã xoá mục tiêu.'); }
  if (a === 'goal-up') {
    const g = S.goals[id]; if (!g) return;
    const list = goalsOf(g.kid), i = list.findIndex(x => x.id === id); if (i <= 0) return;
    list.forEach((x, j) => { const o = j === i - 1 ? i : j === i ? i - 1 : j; if ((x.order ?? 0) !== o) put('goals', x.id, { ...S.goals[x.id], order: o }); });
    return;
  }
  if (a === 'goal-buy') {
    const g = S.goals[id]; if (!g || g.done) return;
    const p = Number(g.price) || 0, bal = balance(g.kid); if (bal < p) return toast(`Còn thiếu ${money(p - bal)}.`);
    if (!armed(b, `Bấm lần nữa: trừ ${money(p)}`)) return;
    const lid = uid();
    confetti(); return lamXong([{ col: 'ledger', id: lid, data: { kid: g.kid, amount: -p, kind: 'spend', note: goalNote(g), icon: g.icon || '🎁', at: new Date().toISOString() } },
      { col: 'goals', id, data: { ...g, done: true, doneAt: key(today()), lid } }], `${kidName(g.kid)} đã đạt mục tiêu “${g.name}”! 🎉`, `Đã hoàn tác. ${kidName(g.kid)} vẫn còn ${money(bal)}.`);
  }
  // Mục trong nhóm Đã đạt: đưa về đang để dành (huỷ luôn khoản mua) hoặc xoá khỏi danh sách.
  if (a === 'goal-done') return goalDoneSheet(id);
  if (a === 'goal-back' || a === 'goal-drop') {
    const g = S.goals[id]; closeModal(); if (!g?.done) return;
    if (a === 'goal-drop') return xoa('goals', id, `Đã xoá “${g.name}” khỏi danh sách Đã đạt.`);
    const paid = goalPaid(g); return lamXong([...(paid ? [{ col: 'ledger', id: paid, data: null }] : []), goalReopen(id)], `“${g.name}” lại là mục tiêu đang để dành.`);
  }
  if (a === 'num-step') { const i = $('#' + b.dataset.t), min = b.dataset.min != null ? Number(b.dataset.min) : 1, max = b.dataset.max != null ? Number(b.dataset.max) : Infinity; i.value = Math.min(max, Math.max(min, Math.round(((Number(i.value) || 0) + Number(b.dataset.n)) * 100) / 100)); return feeFromShow(); }
  if (a === 'acct-go') { UI.acctKid = b.dataset.kid; UI.histAll = false; return; }
  if (a === 'hist-all') { UI.histAll = (Number(UI.histAll) || 0) + 1; return render(); }
  if (a === 'pend-all') { UI.pendAll = !UI.pendAll; return render(); }
  if (a === 'ico-toggle') { const pk = $('#modal .ico-pick'), open = pk.hidden; pk.hidden = !open; b.setAttribute('aria-expanded', open); if (open) pk.querySelector('input:checked')?.focus({ preventScroll: true }); return; }
  if (a === 'export') return exportBackup();
  if (a === 'import-go') return importGo(addsAgain);
  // Đóng bong bóng gợi ý: con trỏ sang dòng mà bong bóng đang chỉ vào.
  if (a === 'tip-x') { const g = b.closest('.goi-y'), to = g.nextElementSibling?.querySelector('.item'); tipClose(b.dataset.id); g.remove(); to?.focus({ preventScroll: true }); return; }
  if (a === 'copy-invite') return copyLink(inviteLink(), 'Link mời người nhà', 'Đã sao chép link mời.');
  if (a === 'leave') {
    if (!armed(b, 'Bấm lần nữa để rời')) return;
    setFamily(null); location.href = location.pathname; return;
  }
  if (a === 'seed') return lamXong(sampleOps(sampleAdds(true)), 'Đã thêm việc nhà và các mục thưởng, phạt mẫu.');
  if (a === 'weekly-convert') {
    const cand = weeklyCandidates(), wk = key(weekStart(today())); if (!cand.length) return;
    for (const { id: cid, ...c } of cand) put('chores', cid, { ...c, money: 0, weeklyFrom: wk });
    for (const k of kidsList()) if (!isDaily(k) && weekBonusOf(k) !== WEEK_BONUS) {
      const { id: kid, ...rest } = k, log = Array.isArray(k.wbLog) ? k.wbLog : [], same = log.find(e => e.from === wk);
      put('kids', kid, { ...rest, weekBonus: WEEK_BONUS, wbLog: [...log.filter(e => e.from !== wk), { from: wk, amount: WEEK_BONUS, prev: same ? same.prev : weekBonusOf(k) }].sort((x, y) => x.from.localeCompare(y.from)) });
    }
    return toast(`Đã chuyển ${cand.length} việc sang việc phải làm.${kidsList().every(isDaily) ? '' : ` Làm đủ cả tuần thưởng ${money(WEEK_BONUS)}.`}`);
  }
  if (a === 'table-update') return tableUpdateForm();
  if (a === 'table-apply' || a === 'table-skip') {
    if (a === 'table-skip' && !armed(b, 'Bấm lần nữa để bỏ qua')) return;
    const bals = a === 'table-apply' ? [...document.querySelectorAll('#modal [data-tb]')].filter(i => i.value.trim() !== '' && Number.isFinite(Number(i.value))).map(i => ({ kid: i.dataset.tb, target: Math.round(Number(i.value)) })) : [];
    const n = tableUpdate()?.ops.length || 0, undo = tableUpdateRun(a === 'table-apply', bals);
    closeModal(); if (!undo) return;
    return toast(a === 'table-apply' ? `Đã cập nhật quy định: ${n} thay đổi${bals.length ? ', đã khớp số dư' : ''}.` : 'Đã bỏ qua bản này, quy định giữ nguyên.', () => { undo(); toast('Đã hoàn tác, quy định như trước.'); });
  }
  // Thêm từ bảng mẫu: thêm các mục đang bật; mục để tắt (hay bấm Không cần mục nào) thì nhớ lại để không mời thêm nữa.
  if (a === 'mau-form') return sampleForm();
  if (a === 'mau-add' || a === 'mau-skip') {
    const all = sampleAdds(true), pick = a === 'mau-add' ? all.filter(o => $('#m-' + o.nid)?.checked) : [], ids = pick.map(o => o.nid);
    if (a === 'mau-add' && !pick.length) return toast('Bật mục muốn thêm, hoặc bấm Không cần mục nào.');
    closeModal();
    return lamXong([...sampleOps(pick), ...skipOps(all.map(o => o.nid).filter(x => !ids.includes(x)), ids)], pick.length ? `Đã thêm ${pick.length} mục của bảng mẫu.` : 'App không mời thêm các mục này nữa.');
  }

  if (a === 'kid-save') {
    const name = $('#kname').value.trim(); if (!name) { $('#kname').focus(); return toast('Nhập tên của con nhé.'); }
    const old = id ? S.kids[id] : null;
    const data = {
      ...(old || {}), name, birthday: $('#kbday').value || '', avatar: radioVal('kava') || '🙂', avatarChosen: true,
      tint: old ? (old.tint ?? 0) : Object.keys(S.kids).length % 6, order: old ? (old.order ?? 0) : Object.keys(S.kids).length,
      since: old?.since || key(today()),
    };
    const amt = sel => Math.max(0, Math.round(Number($(sel)?.value) || 0));
    if (!old) Object.assign(data, { dayBonus: amt('#kdb'), dayFrom: key(weekStart(today())), tableVer: TABLE_VER, tableFull: TABLE_VER });
    else if (isDaily(old)) {
      data.dayBonus = amt('#kdb');
      if (dayBonusOf(old) !== data.dayBonus) {
        const from = key(today()), log = Array.isArray(old.dbLog) ? old.dbLog : [], same = log.find(e => e.from === from);
        data.dbLog = [...log.filter(e => e.from !== from), { from, amount: data.dayBonus, prev: same ? same.prev : dayBonusOf(old) }].sort((x, y) => x.from.localeCompare(y.from));
      }
    } else {
      data.weekBonus = amt('#kwb');
      if (weekBonusOf(old) !== data.weekBonus) {
        const from = key(weekStart(today())), log = Array.isArray(old.wbLog) ? old.wbLog : [], same = log.find(e => e.from === from);
        data.wbLog = [...log.filter(e => e.from !== from), { from, amount: data.weekBonus, prev: same ? same.prev : weekBonusOf(old) }].sort((x, y) => x.from.localeCompare(y.from));
      }
      // Chuyển sang thưởng theo ngày: tính từ Thứ Hai tuần này, tuần này không còn thưởng đủ tuần.
      if ($('#kday')?.checked) Object.assign(data, { dayBonus: DAY_BONUS, dayFrom: key(weekStart(today())) });
    }
    if (photoEdit.out !== undefined) { if (photoEdit.out) data.photo = photoEdit.out; else delete data.photo; }
    closeModal(); put('kids', id || uid(), data); return toast(old ? 'Đã lưu.' : `Đã thêm ${name}.`);
  }
  if (a === 'kid-del') return kidDelSheet(id);
  if (a === 'kid-del-ok') {
    const k = S.kids[id]; if (!k) return closeModal();
    const undo = soErase(classesOf(id).map(c => c.code), kidDelOps(id)); if (!undo) return;
    closeModal(); return toast(`Đã xoá ${k.name}.`, () => { undo(); toast(`Đã hoàn tác, ${k.name} vẫn như trước.`); });
  }
  if (a === 'chore-save') {
    const name = $('#cname').value.trim(); if (!name) { $('#cname').focus(); return toast('Nhập tên việc nhé.'); }
    const kids = [...document.querySelectorAll('#modal input[name=ckid]:checked')].map(x => x.value);
    const days = [...document.querySelectorAll('#modal input[name=cday]:checked')].map(x => Number(x.value));
    if (!kids.length) return toast('Chọn ít nhất một con.');
    if (!days.length) return toast('Chọn ít nhất một ngày.');
    const old = id ? S.chores[id] : null, time = $('#ctime').value;
    const sel = $('#ckind').value, kind = ['fun', 'extra'].includes(sel) ? sel : 'must';
    const pay = kind === 'fun' || sel === 'week' ? 0 : Math.max(0, Math.round(Number($('#cmoney').value) || 0));
    // Việc được thưởng mà tiền 0 sẽ thành Việc phải làm: hỏi lại thay vì tự đổi loại.
    if (['each', 'extra'].includes(sel) && !pay) { $('#cmoney').focus(); return toast(sel === 'each' ? 'Nhập số tiền mỗi lần, hoặc chọn Loại việc là Việc phải làm.' : 'Nhập số tiền mỗi lần làm.'); }
    const data = { name, icon: radioVal('cico') || '✅', money: pay, kids, days, order: old ? (old.order ?? 0) : Object.keys(S.chores).length,
      kind, slot: sel === 'extra' ? '' : $('#cslot').value || '' };
    // Việc mới chỉ tính từ hôm nay. Việc được thưởng chuyển sang Việc phải làm thì tính từ tuần này.
    if (!old) data.since = key(today()); else if (old.since) data.since = old.since;
    if (kind === 'must' && !data.money) { if (old && !isWeekly(old)) data.weeklyFrom = key(weekStart(today())); else if (old?.weeklyFrom) data.weeklyFrom = old.weeklyFrom; }
    if (toMin(time) !== null) { data.time = time; if ($('#cby').checked) data.by = true; }
    const mins = Math.round(Number($('#cmin').value) || 0); if (mins > 0) data.minutes = mins;
    const pw = Number($('#cpw').value) || 0; if (pw) data.perWeek = Math.min(pw, days.length);
    const steps = $('#csteps').value.split('\n').map(x => x.trim()).filter(Boolean); if (steps.length) data.steps = steps;
    if (steps.length > 12) { $('#csteps').focus(); return toast(`Mỗi việc tối đa 12 mục con, đang có ${steps.length}. Gộp bớt rồi lưu nhé.`); }
    const variants = $('#cvar').value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 7); if (variants.length > 1) data.variants = variants;
    if ($('#cclaim').checked) data.claim = true; else if ($('#cshared').checked) data.shared = true;
    if ($('#cprepsch').checked) data.prep = 'school'; else if ($('#cprep').checked) data.prep = true;
    if (kind === 'must' && $('#cimp').checked) data.imp = true;
    if (kind !== 'fun' && $('#cunlock').checked) data.unlock = true;
    if (kind !== 'fun' && $('#cread').checked) data.readLog = true;
    const place = placeName($('#cplace').value); if (place) data.place = place;
    closeModal(); change([{ col: 'chores', id: id || uid(), data }, ...(old && norm(old.name) !== norm(name) ? skipSample('chores', id) : [])]);
    return toast('Đã lưu việc.');
  }
  if (a === 'chore-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return lamXong([{ col: 'chores', id, data: null }, ...skipSample('chores', id)], 'Đã xoá việc.'); }
  if (a === 'price-save') {
    const name = $('#pname').value.trim(); if (!name) { $('#pname').focus(); return toast('Nhập tên nhé.'); }
    const kind = PRICE_KINDS.some(x => x[0] === $('#pkind').value) ? $('#pkind').value : 'penalty';
    const data = { name, icon: radioVal('pico') || '•', kind, price: Math.max(0, Math.round(Number($('#pprice').value) || 0)) };
    if (kind === 'penalty' && $('#pall').checked) data.all = true;
    else if (kind === 'penalty' && $('#pweek').checked) data.week = true;
    else if (kind === 'penalty') { const ag = Math.max(0, Math.round(Number($('#pagain').value) || 0)); if (ag) data.again = ag; }
    if (kind === 'gift') { const nt = $('#pnote').value.trim().replace(/\s*\n\s*/g, ' '); if (nt) data.note = nt; if ($('#pskip').checked) data.skip = true; }
    if (!data.price && !data.all && !data.week && kind !== 'gift') { $('#pprice').focus(); return toast('Nhập số tiền nhé.'); }
    closeModal(); change([{ col: 'rewards', id: id || uid(), data }, ...(S.rewards[id] && norm(S.rewards[id].name) !== norm(name) ? skipSample('rewards', id) : [])]);
    return toast('Đã lưu.');
  }
  if (a === 'price-del') { if (!armed(b, 'Bấm lần nữa để xoá')) return; closeModal(); return lamXong([{ col: 'rewards', id, data: null }, ...skipSample('rewards', id)], 'Đã xoá mục này.'); }
  if (a === 'acct-preset' || a === 'acct-custom') {
    const kid = S.kids[UI.acctKid] ? UI.acctKid : kidsList()[0]?.id; if (!kid) return;
    UI.acctKid = kid;
    const bal = balance(kid), at = new Date().toISOString(), who = kidName(kid);
    let e;
    if (a === 'acct-preset') {
      const r = S.rewards[id]; if (!r) return;
      const k = priceKind(r), p = priceVnd(r);
      if (k === 'penalty' && r.all) {
        if (bal <= 0) return toast(`Tài khoản của ${who} đang ${money(bal)}, không còn gì để trừ.`);
        if (!armed(b, `Bấm lần nữa: ${who} mất ${money(bal)}`)) return;
        e = { amount: -bal, kind: 'penalty', note: r.name + ' (mất hết tiền)' };
      } else if (k === 'penalty' && r.week) {
        const g = weekGain(kid);
        if (g <= 0) return toast(`Tuần này ${who} chưa kiếm được đồng nào, không có gì để trừ.`);
        if (!armed(b, `Bấm lần nữa: ${who} mất ${money(g)}`)) return;
        e = { amount: -g, kind: 'penalty', note: r.name + ' (mất tiền cả tuần)', wipe: key(weekStart(today())) };
      } else if (k === 'penalty' && againVnd(r)) { const n = penaltyTimes(id, kid); e = { amount: -(n ? againVnd(r) : p), kind: 'penalty', note: `${r.name} (lần ${n + 1} trong tuần)`, rid: id }; }
      else if (k === 'penalty') e = { amount: -p, kind: 'penalty', note: r.name };
      else if (k === 'merit') e = { amount: p, kind: 'bonus', note: r.name };
      else if (k === 'fee') {
        // Giá của mục là đồng mỗi 30 phút (FEE_MIN), mua từng 15 phút (FEE_STEP), mỗi mục mỗi ngày tối đa 1 giờ; qty vẫn ghi số giờ như các khoản cũ.
        const mins = buyMins($('#amins')?.value), left = buyLeft(kid, id);
        if (left < mins) return toast(left ? `Hôm nay ${who} chỉ còn mua được ${durTxt(left)} ${r.name} (mỗi ngày tối đa ${durTxt(FEE_DAY_MAX)}).` : `Hôm nay ${who} đã mua đủ ${durTxt(FEE_DAY_MAX)} ${r.name} rồi.`);
        if (bal < buyCost(r, mins)) return toast(`${who} chỉ còn ${money(bal)}, chưa đủ để mua ${r.name} ${durTxt(mins)} (${money(buyCost(r, mins))}).`);
        e = { amount: -buyCost(r, mins), kind: 'fee', note: `${r.name} ${durTxt(mins)}`, qty: Math.round(mins / 60 * 100) / 100, rid: id, mins };
      } else {
        if (p && bal < p) return toast(`${who} còn thiếu ${money(p - bal)} để đổi “${r.name}”.`);
        e = { amount: p ? -p : 0, kind: 'reward', note: r.name };
        if (r.skip) {
          if (!b.dataset.go) return skipForm(id, kid);
          const sd = okDate($('#askip')?.value), d = parse(sd || key(today()));
          if (!sd || sd < key(today())) return toast('Phiếu nghỉ chỉ dùng cho hôm nay hoặc một ngày sau.');
          if (skipSay(kid) && !armed(b, 'Bấm lần nữa để đổi')) return;
          if (skipOn(kid, d)) return toast(`${who} đã dùng phiếu nghỉ cho ${WDN(d.getDay())} ${dm(d)} rồi.`);
          e.skip = sd; e.note = `${r.name} (${WDN(d.getDay())} ${dm(d)})`;
          closeModal();
        }
      }
      e.icon = r.icon || '';
    } else {
      const kind = UI.acctKind, n = Math.max(0, Math.round(Number($('#aamt').value) || 0)), note = $('#anote').value.trim();
      if (!n) { $('#aamt').focus(); return toast('Nhập số tiền nhé.'); }
      if (kind === 'spend' && bal < n) return toast(`${who} chỉ còn ${money(bal)}, chưa đủ để chi ${money(n)}.`);
      e = { amount: kind === 'bonus' ? n : -n, kind: kind === 'bonus' ? 'bonus' : kind === 'spend' ? 'spend' : 'penalty',
        note: note || (kind === 'bonus' ? 'Thưởng thêm' : kind === 'spend' ? 'Chi tiêu' : 'Phạt') };
    }
    const lid = uid();
    put('ledger', lid, { kid, ...e, at });
    clearMemo(); const left = balance(kid);   // tính lại sau khi ghi: phiếu nghỉ có thể làm mất thưởng của ngày được nghỉ
    if (e.amount > 0) confetti();
    if (a === 'acct-custom') { $('#aamt').value = ''; $('#anote').value = ''; }
    return toast(e.amount ? `${e.amount > 0 ? 'Đã cộng' : 'Đã trừ'} ${money(Math.abs(e.amount))} ${e.amount > 0 ? 'vào' : 'của'} ${who} (${e.note}). Còn ${money(left)}.` : `Đã đổi “${e.note}” cho ${who}, miễn phí.`,
      () => { del('ledger', lid); toast(`Đã hoàn tác. ${who} vẫn còn ${money(bal)}.`); });
  }
  if (a === 'bal-form') return balForm();
  if (a === 'bal-save') {
    const at = new Date().toISOString(), done = [];
    for (const inp of document.querySelectorAll('#modal [data-bal]')) {
      const kid = inp.dataset.bal, v = inp.value.trim(); if (!v || !S.kids[kid]) continue;
      const target = Math.round(Number(v)); if (!Number.isFinite(target)) { inp.focus(); return toast('Số tiền chưa đúng.'); }
      const diff = target - balance(kid); if (!diff) continue;
      put('ledger', uid(), { kid, amount: diff, kind: 'adjust', icon: '🏦', note: `Khớp với tài khoản ngân hàng: ${money(target)}`, at });
      done.push(`${kidName(kid)} ${money(target)}`);
    }
    closeModal();
    return toast(done.length ? `Đã khớp số dư: ${done.join(', ')}.` : 'Số dư đã đúng, không cần đổi.');
  }
  if (a === 'hist-row') return b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true');
  if (a === 'km-acct') { UI.kmTab = 'acct'; UI.histAll = false; UI.secOpen['acct-hist'] = true; $('#km').scrollTop = 0; return render(); }
  if (a === 'merit-open') return meritSheet(b.dataset.kid);
  if (a === 'merit-pick') return meritForm(b.dataset.kid, id);
  // Con tự mua thời gian (tab Tài khoản của con): trừ tiền ngay, ghi khoản phí có by = mã của con, rồi báo đã mua và việc cần làm tiếp.
  if (a === 'buy-form') return buyForm(b.dataset.kid, id);
  if (a === 'buy-min') return buySet(b.dataset.m);
  if (a === 'buy-ok') {
    const kid = b.dataset.kid, r = pricesList('fee').find(x => x.id === id); if (!r || !S.kids[kid]) return;
    const left = buyLeft(kid, id); if (left < FEE_STEP) { closeModal(); return toast(`Hôm nay con đã mua đủ ${durTxt(FEE_DAY_MAX)} ${r.name} rồi. Mai mua tiếp nhé.`); }
    const mins = buyMins(b.dataset.m, left), cost = buyCost(r, mins), bal = balance(kid);
    if (bal < cost) return toast(`Con còn thiếu ${money(cost - bal)} để mua ${r.name} ${durTxt(mins)}.`);
    put('ledger', uid(), { kid, amount: -cost, kind: 'fee', note: `${r.name} ${durTxt(mins)} (con tự mua)`, icon: r.icon || '', qty: Math.round(mins / 60 * 100) / 100, rid: id, mins, at: new Date().toISOString(), by: kid });
    return buyDone(r, mins, cost, bal - cost);
  }
  // Bố mẹ đã thêm thời gian trên máy cho con: ghi lại để màn của con hiện Bố đã thêm. Chỉ máy bố mẹ bấm được (không nằm trong KID_ACTS).
  if (a === 'buy-added') { const l = S.ledger[id]; if (!l || !l.by || l.added) return; put('ledger', id, { ...l, added: new Date().toISOString() }); return toast(`Đã báo cho ${kidName(l.kid)}: bố đã thêm thời gian.`); }
  if (a === 'merit-ask') {
    const kid = b.dataset.kid, r = meritList().find(x => x.id === id); if (!r || !S.kids[kid]) return;
    const extra = ($('#mnote')?.value || '').trim(), vnd = priceVnd(r);
    closeModal();
    put('ledger', uid(), { kid, amount: 0, ask: vnd, kind: 'bonus', note: r.name + (extra ? ` (${extra})` : ''), icon: r.icon || '🏅', at: new Date().toISOString(), pending: true });
    return toast(`Đã gửi “${r.name}”. Bố duyệt thì con được +${money(vnd)}.`);
  }
  if (a === 'fun-form') return funForm(b.dataset.kid, id, b.dataset.ask);
  if (a === 'fun-ask') {
    const kid = b.dataset.kid, c = id ? funOf(kid).find(x => x.id === id) : null; if (!S.kids[kid] || (id && !c)) return closeModal();
    const name = $('#fname').value.trim(); if (!name) { $('#fname').focus(); return toast('Con thích làm gì? Gõ tên việc nhé.'); }
    const days = $('#fdays').value.split(',').filter(Boolean).map(Number), g = guessIcon(name);
    const old = funAsks(kid).find(y => y.id === b.dataset.ask), keep = old && norm(old.name) === norm(name) ? old.icon : c && norm(c.name) === norm(name) ? c.icon : '';
    const x = { xin: 'fun', kid, name, icon: keep || (g !== '✅' ? g : c?.icon || '🎈'), minutes: Math.max(0, Math.min(600, Math.round(Number($('#fmin').value) || 0))), slot: $('#fslot').value || '', days, at: new Date().toISOString() };
    if (c) { x.chore = c.id; if (c.name === name && !funDiff(x).length) { closeModal(); if (old) del('paid', old.id); return toast('Con chưa đổi gì nên không cần gửi.'); } }
    closeModal(); put('paid', old ? old.id : 'xin-' + uid(), x);
    return toast(c ? 'Đã gửi. Bố duyệt thì việc này mới đổi nhé.' : 'Đã gửi. Bố duyệt thì việc này mới có trong lịch của con nhé.');
  }
  if (a === 'fun-cancel') { const x = S.paid[id]; if (!String(id).startsWith('xin-') || !x || !armed(b, 'Chắc chưa?')) return; closeModal(); return xoa('paid', id, 'Đã huỷ yêu cầu.'); }
  if (a === 'fun-ok' || a === 'fun-no') {
    const x = funAsks().find(y => y.id === id); if (!x) return;
    const { id: _, ...raw } = x, who = kidName(x.kid);
    if (a === 'fun-no') { del('paid', id); return toast(`Không duyệt “${x.name}” của ${who}.`, () => { put('paid', id, raw); toast('Đã hoàn tác, mục này lại chờ duyệt.'); }); }
    const data = { name: x.name, icon: x.icon || '🎈', slot: x.slot || '', days: x.days };
    if (!x.chore) {
      const cid = uid(); put('chores', cid, { ...data, ...(x.minutes ? { minutes: x.minutes } : {}), money: 0, kind: 'fun', kids: [x.kid], order: Object.keys(S.chores).length, since: key(today()) });
      del('paid', id);
      return toast(`Đã duyệt: thêm việc thích làm “${x.name}” cho ${who}.`, () => { del('chores', cid); put('paid', id, raw); toast('Đã hoàn tác, mục này lại chờ duyệt.'); });
    }
    // Sửa việc đang có. Đổi buổi thì bỏ giờ cũ (có giờ thì việc tự xếp theo giờ). Việc giao cho nhiều con: chỉ đổi cho con xin sửa,
    // các con khác giữ việc cũ, nên tách thành một việc riêng của con này.
    const c = S.chores[x.chore], { minutes, time, by, ...rest } = c, moved = choreSlot(c) !== (x.slot || '');
    const next = { ...rest, ...(moved || !time ? {} : { time, ...(by ? { by } : {}) }), ...data, ...(x.minutes ? { minutes: x.minutes } : {}) };
    const others = (c.kids || []).filter(y => y !== x.kid && S.kids[y]), nid = uid();
    if (others.length) { put('chores', x.chore, { ...c, kids: others }); put('chores', nid, { ...next, kids: [x.kid], order: Object.keys(S.chores).length }); }
    else put('chores', x.chore, { ...next, kids: [x.kid] });
    del('paid', id);
    return toast(`Đã duyệt: sửa việc thích làm “${x.name}” cho ${who}.`, () => { put('chores', x.chore, c); if (others.length) del('chores', nid); put('paid', id, raw); toast('Đã hoàn tác, mục này lại chờ duyệt.'); });
  }
  // Việc làm thêm con xin: con gửi tên, tiền mỗi lần, ngày; bố xem lại trong form (đổi được tiền, tên, ngày) rồi Duyệt thì thành Việc làm thêm của riêng con đó.
  if (a === 'extra-form') return extraForm(b.dataset.kid, b.dataset.ask);
  if (a === 'extra-ask') {
    const kid = b.dataset.kid; if (!S.kids[kid]) return closeModal();
    const name = $('#ename').value.trim(); if (!name) { $('#ename').focus(); return toast('Con muốn làm việc gì? Gõ tên việc nhé.'); }
    const vnd = extraVnd($('#emoney').value); if (vnd < 1000) { $('#emoney').focus(); return toast('Con muốn được bao nhiêu tiền mỗi lần? Gõ số tiền nhé.'); }
    const old = extraAsks(kid).find(y => y.id === b.dataset.ask), g = guessIcon(name);
    const x = { xin: 'extra', kid, name, icon: old && norm(old.name) === norm(name) ? old.icon : g !== '✅' ? g : '💪', money: vnd, days: $('#edays').value.split(',').filter(Boolean).map(Number), at: new Date().toISOString() };
    closeModal(); put('paid', old ? old.id : 'xin-' + uid(), x);
    return toast(`Đã gửi. Bố duyệt thì “${name}” mới có trong lịch của con nhé.`);
  }
  if (a === 'extra-cancel') { const x = S.paid[id]; if (!String(id).startsWith('xin-') || x?.xin !== 'extra' || !armed(b, 'Chắc chưa?')) return; closeModal(); return xoa('paid', id, 'Đã huỷ yêu cầu.'); }
  if (a === 'extra-review') return extraReview(id);
  if (a === 'extra-ok' || a === 'extra-no') {
    const x = extraAsks().find(y => y.id === id); if (!x) return closeModal();
    const { id: _, ...raw } = x, who = kidName(x.kid), back = () => { put('paid', id, raw); toast('Đã hoàn tác, mục này lại chờ duyệt.'); };
    if (a === 'extra-no') { closeModal(); del('paid', id); return toast(`Không duyệt “${x.name}” của ${who}.`, back); }
    const name = $('#ename').value.trim() || x.name, vnd = extraVnd($('#emoney').value);
    if (vnd < 1000) { $('#emoney').focus(); return toast('Nhập số tiền mỗi lần.'); }
    const days = $('#edays').value.split(',').filter(Boolean).map(Number), cid = uid();
    closeModal();
    put('chores', cid, { name, icon: x.icon || '💪', money: vnd, kind: 'extra', kids: [x.kid], days: days.length ? days : x.days, order: Object.keys(S.chores).length, slot: '', since: key(today()) });
    del('paid', id);
    return toast(`Đã duyệt: thêm việc làm thêm “${name}” cho ${who}, +${money(vnd)} mỗi lần.`, () => { del('chores', cid); back(); });
  }
  // Màn của con: xem lại một ngày trong KM_BACK ngày trước (hôm nay thì về màn hôm nay). Bấm từ tab Tài khoản thì sang tab Hôm nay.
  if (a === 'km-day') { const dk = b.dataset.d || '', t = today(); UI.kmDate = dk < key(t) && dk >= key(addDays(t, -KM_BACK)) ? dk : null; UI.kmTab = 'today'; $('#km').scrollTop = 0; return render(); }
  // Ngày cũ con quên đóng dấu: con xin, bố duyệt thì mới đóng dấu (markChore cho ngày đó). Việc ghi đã đọc gì thì hỏi trước rồi mới gửi.
  if (a === 'late-ask') {
    const kid = b.dataset.kid, cid = b.dataset.chore, dk = b.dataset.d || '', c = S.chores[cid], t = today();
    if (!S.kids[kid] || !c || isFun(c) || dk >= key(t) || dk < key(addDays(t, -KM_BACK))) return closeModal();
    const d = parse(dk); if (isDone(d, kid, cid) || !dayPlan(kid, d).some(g => g.items.some(x => x.type === 'chore' && x.c.id === cid))) return closeModal();
    let read = null;
    if (c.readLog) {
      if (!b.dataset.go) return readForm(d, kid, cid, true);
      const what = $('#rwhat').value.trim().slice(0, 60), pages = Math.round(Number($('#rpages').value) || 0);
      if (!what) { $('#rwhat').focus(); return toast('Ghi tên sách, truyện hay báo con đã đọc nhé.'); }
      if (pages < 1) { $('#rpages').focus(); return toast('Ghi số trang con đã đọc nhé.'); }
      read = { what, pages: Math.min(pages, 999) };
    }
    closeModal(); put('paid', lateId(dk, kid, cid), { xin: 'tick', kid, chore: cid, d: dk, at: new Date().toISOString(), ...(read ? { read } : {}) });
    return toast(`Đã gửi. Bố duyệt thì “${c.name}” ngày ${dm(d)} mới được tính.`);
  }
  if (a === 'late-cancel') { const x = S.paid[id]; if (x?.xin !== 'tick' || !armed(b, 'Bấm lần nữa để huỷ')) return; return xoa('paid', id, 'Đã huỷ yêu cầu.'); }
  if (a === 'late-ok' || a === 'late-no') {
    const x = lateAsks().find(y => y.id === id); if (!x) return;
    const { id: _, ...raw } = x, who = kidName(x.kid), c = S.chores[x.chore], d = parse(x.d), again = () => { put('paid', id, raw); toast('Đã hoàn tác, mục này lại chờ duyệt.'); };
    if (a === 'late-no') { del('paid', id); return toast(`Không duyệt “${c.name}” ngày ${dm(d)} của ${who}.`, again); }
    // Đóng dấu như bố đóng dấu ở màn Hôm nay cho ngày đó; markChore cũng xoá yêu cầu này.
    if (x.read) setDone(x.d, x.kid, x.chore + '~r', x.read);
    markChore(d, x.kid, x.chore, true);
    return toast(`Đã duyệt: đóng dấu “${c.name}” ngày ${dm(d)} cho ${who}${isWeekly(c) ? '' : ` (+${money(choreVnd(c))})`}.`, () => { markChore(d, x.kid, x.chore, false); again(); });
  }
  // Việc tự do con báo đã làm: một khoản chờ duyệt trong sổ tài khoản như thành tích (amount 0, ask, pending), có thêm free.
  // Bố duyệt qua form (đổi được tên, số tiền); Không và con huỷ dùng merit-no, merit-cancel.
  if (a === 'job-form') return jobForm(b.dataset.kid);
  if (a === 'job-ask') {
    const kid = b.dataset.kid; if (!S.kids[kid]) return closeModal();
    const name = $('#jname').value.trim(); if (!name) { $('#jname').focus(); return toast('Con đã làm việc gì? Gõ tên việc nhé.'); }
    const vnd = extraVnd($('#jmoney').value); if (vnd < 1000) { $('#jmoney').focus(); return toast('Con muốn được bao nhiêu tiền? Gõ số tiền nhé.'); }
    const g = guessIcon(name);
    closeModal();
    put('ledger', uid(), { kid, amount: 0, ask: vnd, kind: 'bonus', note: name, icon: g !== '✅' ? g : '💪', at: new Date().toISOString(), pending: true, free: true });
    return toast(`Đã báo bố “${name}”. Bố duyệt thì con được +${money(vnd)}.`);
  }
  if (a === 'job-review') return jobReview(id);
  if (a === 'job-ok') {
    const l = S.ledger[id]; if (!l?.pending || !l.free) return closeModal();
    const vnd = extraVnd($('#jmoney').value); if (vnd < 1000) { $('#jmoney').focus(); return toast('Nhập số tiền.'); }
    const { pending, ask, ...rest } = l, note = $('#jname').value.trim() || l.note, who = kidName(l.kid), bal = balance(l.kid);
    closeModal(); put('ledger', id, { ...rest, note, amount: vnd, okAt: new Date().toISOString() });
    confetti();
    return toast(`Đã duyệt: cộng ${money(vnd)} cho ${who} (${note}). Còn ${money(bal + vnd)}.`, () => { put('ledger', id, l); toast('Đã hoàn tác, mục này lại chờ duyệt.'); });
  }
  if (a === 'merit-cancel') { const l = S.ledger[id]; if (!l?.pending || !armed(b, 'Chắc chưa?')) return; return xoa('ledger', id, 'Đã huỷ mục này.'); }
  if (a === 'merit-ok' || a === 'merit-no') {
    const l = S.ledger[id]; if (!l?.pending) return;
    const who = kidName(l.kid), vnd = Math.max(0, Math.round(Number(l.ask) || 0)), back = () => { put('ledger', id, l); toast('Đã hoàn tác, mục này lại chờ duyệt.'); };
    if (a === 'merit-no') { if (!$('#modal').hidden) closeModal(); del('ledger', id); return toast(`Không duyệt “${l.note}” của ${who}.`, back); }
    const { pending, ask, ...rest } = l, bal = balance(l.kid);
    put('ledger', id, { ...rest, amount: vnd, okAt: new Date().toISOString() });
    confetti();
    return toast(`Đã duyệt: cộng ${money(vnd)} cho ${who} (${l.note}). Còn ${money(bal + vnd)}.`, back);
  }
  if (a === 'ledger-undo') {
    if (!S.ledger[id] || !armed(b, 'Chắc chưa?')) return;
    // Huỷ khoản mua một mục tiêu: mục tiêu đó lại đang để dành.
    const g = kidsList().flatMap(k => goalsOf(k.id, true)).find(x => goalPaid(x) === id);
    return g ? lamXong([{ col: 'ledger', id, data: null }, goalReopen(g.id)], `Đã huỷ mục này, “${g.name}” lại là mục tiêu đang để dành.`) : xoa('ledger', id, 'Đã huỷ mục này.');
  }
});

// ---------- ô chọn, ô gõ ----------
document.addEventListener('change', e => {
  // Bài tập buổi trước: chọn Thiếu thì hiện mức thiếu.
  if (e.target.name?.startsWith('chk-')) { const lv = e.target.closest('.hw-chk')?.querySelector('.hw-lv'); if (lv) lv.hidden = e.target.value !== 'thieu'; }
  if (e.target.name === 'akind') { UI.acctKind = e.target.value; render(); }
  if (e.target.id === 'askip') skipSay(UI.acctKid);
  if (e.target.name === 'planw') { UI.planNext = e.target.value === '1'; drawSheet(); }
  if (e.target.id === 'day-pick' && e.target.value) { UI.date = parse(e.target.value); render(); }
  if (e.target.name === 'kmtab') { UI.kmTab = e.target.value; UI.kmDate = null; UI.histAll = false; $('#km').scrollTop = 0; render(); }
  if (e.target.name === 'truong') { if ($('#km').hidden) UI.truong = e.target.value; else UI.kmTruong = e.target.value; UI.tkbDay = null; render(); }
  if (e.target.id === 'ckind') {
    choreRows();
    $('#ckind-help').textContent = kindHelp(e.target.value, $('#cname').dataset.wbs);
  }
  // Hai công tắc chỉ dùng được một thì bật cái này, cái kia tự tắt.
  if (e.target.checked && ONE_OF[e.target.id] && $('#' + ONE_OF[e.target.id])) $('#' + ONE_OF[e.target.id]).checked = false;
  if (e.target.id === 'cslot') e.target.className = 'pillsel s-' + (e.target.value || 'any');
  // Lặp lại: chọn sẵn một nhóm ngày, hoặc bấm từng thứ bên dưới.
  if (e.target.id === 'cdays' && e.target.value !== 'custom') { const v = e.target.value.split(','); document.querySelectorAll('#modal input[name=cday]').forEach(x => (x.checked = v.includes(x.value))); }
  if (e.target.name === 'cday') $('#cdays').value = daySet([...document.querySelectorAll('#modal input[name=cday]:checked')].map(x => x.value));
  if (e.target.closest('.ico-pick')) { const n = $('#modal .ft-input'); delete n.dataset.new; $('#modal .ico-now').innerHTML = icon(e.target.value); $('#modal .ico-pick').hidden = true; $('#modal .ico-btn').setAttribute('aria-expanded', 'false'); }
  if (e.target.id === 'pkind') { $('#pkind-help').textContent = PRICE_HELP[e.target.value] || ''; $('#pprice-help').textContent = e.target.value === 'fee' ? PRICE_FEE : ''; }
  if (['pkind', 'pall', 'pweek'].includes(e.target.id)) priceRows();
  // Mốc mới: đổi loại thì biểu tượng đổi theo, cho tới khi bố mẹ tự chọn một hình.
  if (e.target.id === 'ekind') {
    $('#ekind-help').textContent = EVENT_HELP[e.target.value] || ''; $('#ename').placeholder = $('#ename').ariaLabel = eventPh(e.target.value);
    document.querySelectorAll('#modal .ehol-f').forEach(x => (x.hidden = e.target.value !== 'holiday'));
    const ic = EVENT_KINDS.find(x => x[0] === e.target.value)?.[2], r = $('#ename').dataset.new && [...document.querySelectorAll('#modal input[name=eico]')].find(x => x.value === ic);
    if (r) { r.checked = true; $('#modal .ico-now').innerHTML = icon(ic); }
  }
  // Form lịch thi: đổi con thì môn gợi ý đổi theo thời khoá biểu của con đó.
  if (e.target.name === 'tkid') taskKidSet(e.target.value);
  if (e.target.name === 'xkid') { const box = $('#xsubj-chips'); if (box) box.innerHTML = examSubjChips(e.target.value); }
  // Form con mua thời gian: thả thanh trượt (lúc đang kéo thì sự kiện input tính tiền).
  if (e.target.id === 'bmins') buySet(e.target.value);
  if (e.target.id === 'tdue') $('#tdue-v').textContent = dueText(e.target.value);
  if (e.target.id === 'clfeeby') feeFromShow();
  // Bố mẹ đã tự chọn thì không đổi theo tên buổi nữa.
  if (e.target.id === 'lhw') e.target.dataset.chon = '1';
  if (e.target.id === 'lwhere') { const g = $('#modal .lgo'); if (g) g.hidden = e.target.value !== 'out'; }
  if ((e.target.id === 'tsat' || e.target.id === 'tlunch' || e.target.name === 'tday') && tkbDraft && !$('#modal').hidden) tkbForm(tkbDraft.kid, { ...readTkbForm(), keep: true });
  // Đọc xong thì bỏ file khỏi ô, để chọn lại đúng file đó vẫn được.
  if (e.target.id === 'import-file' && e.target.files[0]) { importBackup(e.target.files[0]); e.target.value = ''; }
  { const g = e.target.closest('#modal [data-im]'); if (g) importPick(g.dataset.im, e.target.checked); }
  if (e.target.id === 'att-file' && e.target.files.length) attAdd(e.target.files);
  if (e.target.id === 'sub-file' && e.target.files.length) subAdd(e.target.dataset.tid, e.target.files);
  if (e.target.id === 'kphoto' && e.target.files[0]) photoLoad(e.target.files[0]);
  if (e.target.name === 'kava' && !photoEdit.img && !(photoEdit.out ?? photoOf(S.kids[$('#modal [data-act=kid-save]')?.dataset.id]))) { const pv = $('#modal .photo-prev'); if (pv) pv.innerHTML = avInner(e.target.value); }
});
document.addEventListener('input', e => {
  // Tên trong form chỉ có một dòng chữ: dán vào mà có xuống dòng thì đổi thành dấu cách.
  if (e.target.matches?.('.ft-input[enterkeyhint=done]') && e.target.value.includes('\n')) e.target.value = e.target.value.replace(/\s*\n\s*/g, ' ');
  if (e.target.classList?.contains('ft-long') || e.target.classList?.contains('grow')) growTitle(e.target);
  if (e.target.id === 'ttitle' || e.target.matches?.('.ft-input[list]')) e.target.classList.toggle('long', longTitle(e.target.value));
  if (e.target.id === 'shdue') e.target.dataset.touched = '1';
  if (e.target.id === 'clfee' || e.target.id === 'clfeeon') feeFromShow();
  // Form buổi học thêm: gõ tên môn thể thao, năng khiếu thì tự tắt Cần chuẩn bị tối hôm trước.
  if (e.target.id === 'lname' && !$('#lhw').dataset.chon) $('#lhw').checked = lessonHw({ name: e.target.value });
  if (['pzoom', 'px', 'py'].includes(e.target.id)) photoRender();
  if (e.target.id === 'bmins') buySet(e.target.value);
  // Form buổi học: tên buổi đổi theo ngày học đang chọn.
  if (e.target.id === 'sdate' && $('#stitle')) {
    const sid = $('#modal [data-act="sess-save"]')?.dataset.id || '', old = soOf(TEACH).sessions[sid];
    if (!old?.topic) $('#stitle').textContent = sessDayTitle(e.target.value);
    // Hạn nộp mặc định đi theo ngày học (buổi học tới sau ngày đó), trừ khi cô đã tự chọn hạn khác.
    const hd = $('#shdue'); if (hd && !hd.dataset.touched) { const x = hwDueAfter(soOf(TEACH), e.target.value); hd.value = x ? key(x) : ''; }
    // Buổi mới: đổi ngày thì thời lượng và hình thức đổi theo thứ của ngày đó (cô Thảo: thứ 3 60 phút, chủ nhật 120 phút).
    if (!old && e.target.value) { const def = sessDefaults(soOf(TEACH), e.target.value), m = $('#smins'), r = document.querySelector(`#modal input[name="smode"][value="${def.mode}"]`); if (m) m.value = def.mins; if (r && def.sure) r.checked = true; }
  }
  // Việc mới: biểu tượng tự đổi theo tên đang gõ, cho tới khi bố mẹ tự chọn một hình.
  if (e.target.id === 'cname' && e.target.dataset.new) {
    const g = guessIcon(e.target.value), r = g !== '✅' && [...document.querySelectorAll('#modal input[name=cico]')].find(x => x.value === g);
    if (r && !r.checked) { r.checked = true; $('#modal .ico-now').innerHTML = icon(g); }
  }
});

// ---------- phím, vuốt, giữ nút ----------
// Ô thêm nhanh: Enter là thêm. Bấm các lựa chọn thì con trỏ vẫn ở ô gõ, bàn phím không bị đóng.
document.addEventListener('mousedown', e => { if (e.target.closest('.qa-chip, .qa-go') && document.activeElement?.id === 'qname') e.preventDefault(); });
// Bấm vào ngày tháng ở đầu màn Hôm nay thì mở ô chọn ngày của máy.
document.addEventListener('click', e => { if (e.target.matches?.('.day-pick input')) { try { e.target.showPicker(); } catch (err) {} } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches?.('.ft-input[enterkeyhint=done]')) { e.preventDefault(); e.target.blur(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'qname') { e.preventDefault(); $('#modal [data-act="qa-save"]')?.click(); } });
// Làm bài thử: gõ đáp số rồi Enter là kiểm tra.
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'quiz-in') { e.preventDefault(); $('#modal [data-act="quiz-check"]')?.click(); } });
// Dải tuần ở màn Hôm nay: vuốt ngang để sang tuần trước / tuần sau.
let swipe = null;
document.addEventListener('touchstart', e => { const w = e.target.closest('[data-swipe]'), p = e.touches[0]; swipe = w && e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null; }, { passive: true });
document.addEventListener('touchend', e => {
  if (!swipe) return;
  const p = e.changedTouches[0], dx = p.clientX - swipe.x, dy = p.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { UI.date = addDays(UI.date, dx < 0 ? 7 : -7); render(); }
}, { passive: true });
// Bàn phím điện thoại che mất sheet nằm sát đáy: đẩy ô thêm nhanh lên trên bàn phím.
if (window.visualViewport) {
  const vv = window.visualViewport, kb = () => document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + 'px');
  vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) dismissModal();
  if (e.key === 'Enter' && e.target.id === 'seedpass') $('#modal [data-act="seed-load"]')?.click();
  if (e.key === 'Enter' && e.target.id === 'pin') $('#modal [data-act="pin-ok"]')?.click();
  if (e.key === 'Enter' && e.target.id === 'pinma') $('#modal [data-act="pin-ma-ok"]')?.click();
});

// Giữ nút để thoát chế độ cho bé
let holdT = 0;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-hold]'); if (!h || deviceRole() !== 'parent') return;
  h.classList.add('holding');
  holdT = setTimeout(() => { UI.km = { on: false, kid: null }; UI.kmTin = false; UI.kmDate = null; render(); }, 1200);
});
const cancelHold = () => { clearTimeout(holdT); document.querySelectorAll('.hold.holding').forEach(x => x.classList.remove('holding')); };
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => document.addEventListener(t, cancelHold, true));
