// Màn Gia đình: các con, các con ở đâu, chia sẻ và máy của con (link mời, mã PIN, mã khôi phục). Phần sao lưu nằm ở sao-luu.js.
import { AVATAR_SETS } from './avatars.js';
import { icon } from './icons.js';
import { $, CHEV, dm, esc, money, parse, toast, today, WDN, WDS, WEEK_ORDER } from './chung.js';
import { ageOf, balance, DAY_BONUS, dayBonusOf, family, hasStays, isDaily, kidsList, modeLabel, pinHash, pinMa, placeName, placeNames, RO, S,
  shortPlace, stayInfo, stayLine, store, weekBonusOf } from './du-lieu.js';
import { addBtn, ava, avatarOf, avInner, blankAdd, editBtn, photoOf, pillBar, plusBtn, secHead, subjTint, tintOf, tipBox } from './giao-dien.js';
import { efF, efH, formFoot, frow, menuRow, menuSheet, openModal, pillNum, titleCard, toggle } from './form.js';
import { getSeedMem, lastBackup } from './sao-luu.js';
import { classesOf } from './so-hoc.js';

// ---------- các con ở đâu ----------
function stayStrip() {
  const wd = today().getDay();
  return `<div class="stay-strip">${WEEK_ORDER.map(d => { const st = stayInfo(d);
    return `<div class="stay ${d === wd ? 'on' : ''} ${st?.moved ? 'moved' : ''}"><b>${WDS[d]}</b><span class="sd">${st?.day ? esc(shortPlace(st.day)) : ''}</span><span class="sn sj${st?.night ? subjTint(st.night) : ''} ${shortPlace(st?.night).length > 6 ? 'long' : ''}">${st?.night ? esc(shortPlace(st.night)) : '—'}</span></div>`; }).join('')}</div>`;
}
export function stayForm() {
  const names = placeNames();
  openModal(`<h2>Các con ở đâu</h2><p class="muted small lead">Mỗi thứ trong tuần, ban ngày và buổi tối các con ở nhà nào. Ban ngày bỏ trống nếu con đi học bình thường.</p>
  <div class="fg f-pad"><div class="stay-rows"><div></div><span class="lbl">Ban ngày</span><span class="lbl">Buổi tối</span>
  ${WEEK_ORDER.map(d => { const x = (S.stays || {})[String(d)] || {}; return `<b>${WDN(d)}</b>
    <input class="input" list="place-list" maxlength="24" data-sd="${d}" value="${esc(placeName(x.day))}" placeholder="Đi học" aria-label="${WDN(d)} ban ngày">
    <input class="input" list="place-list" maxlength="24" data-sn="${d}" value="${esc(placeName(x.night))}" placeholder="Chưa ghi" aria-label="${WDN(d)} buổi tối">`; }).join('')}</div>
  <datalist id="place-list">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  <span class="fs">Gõ vài chữ đầu để chọn: ${names.map(esc).join(', ')}.</span></div>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="stay-save">Lưu</button></div>`);
}

// Lịch các con ở đâu theo thứ (trang Gia đình). Màn Hôm nay và lịch đưa đón hiện chỗ ở của từng ngày.
function staysCard(wd) {
  const head = secHead('🏠', 'Các con ở đâu', { side: hasStays() && !RO ? '<button class="linkbtn" data-act="stay-form">Sửa</button>' : '' });
  return `<section class="slot tn4">${head}${hasStays()
    ? `<div class="slot-list pad">${stayStrip()}<div class="muted small" style="margin-top:6px">Dòng trên: ban ngày (nếu không đi học). Ô màu: buổi tối ngủ ở đâu. Viền đậm: ngày đổi nhà.${stayLine(wd, true) ? ` <b>Hôm nay:</b> ${esc(stayLine(wd, true).replace(/^\S+\s/, '').replace(/^./, c => c.toLowerCase()))}.` : ''}</div></div>`
    : blankAdd('Ghi ngày nào các con ở nhà B4, 6th Element hay nhà ông bà', 'stay-form')}</section>`;
}


// ---------- màn Gia đình ----------
export const inviteLink = () => location.origin + location.pathname + '?gd=' + encodeURIComponent(family);

// Gia đình: cài đặt ít khi đụng tới (các con, các con ở đâu, máy của con và mã PIN, chia sẻ, sao lưu). Việc nhà và thưởng phạt nằm ở trang Quy định.
export function viewFamily() {
  const kids = kidsList();
  let h = `<div class="day-head tools"><h1>Gia đình</h1>${pillBar(plusBtn('Thêm con'))}</div><div class="slots">
  <section class="slot tn0">${secHead('👪', 'Các con', { cnt: kids.length || '', add: addBtn('kid-form', 'Thêm con') })}${kids.length
    ? `<div class="slot-list list set">${kids.map(k => `<div class="item">${ava(k, 'sm')}<div class="txt"><div class="t">${esc(k.name)}</div><div class="s">${ageOf(k) !== null ? `${ageOf(k)} tuổi (sinh ${dm(parse(k.birthday))}/${parse(k.birthday).getFullYear()}) · ` : ''}${modeLabel(k)}</div></div><div class="acts">${editBtn('kid-form', k.id, k.name)}</div></div>`).join('')}</div>`
    : blankAdd('Thêm tên và hình đại diện cho từng con', 'kid-form')}</section>${kids.length ? staysCard(today().getDay()) : ''}</div>`;
  if (kids.length) h += `<p class="foot-note set-n">Việc nhà, thưởng phạt nằm ở trang <a href="#quy-dinh">Quy định</a>.</p>`;
  // Chia sẻ và máy của con: ai mở được app trên máy nào. Mỗi thứ một dòng, trạng thái ở bên phải; việc làm được với dòng đó nằm trong menu khi bấm.
  // Thẻ đầu là máy của ai và mã PIN, có bong bóng gợi ý chỉ vào; thẻ sau là link mời và đổi gia đình.
  const fb = store?.kind === 'firebase', pin = pinHash(), share = [];
  if (fb) share.push(`<button class="item nav" data-act="copy-invite"><span class="ico">🔗</span><span class="txt"><span class="t">Link mời người nhà</span><span class="s">${pin ? 'Cho máy của bố, mẹ' : 'Ai có link cũng sửa được, chỉ gửi người nhà'}</span></span><span class="val go">Sao chép</span></button>`,
    menuRow('data-act="leave"', '🔁', 'Đổi sang gia đình khác'));
  const tip = pin ? tipBox('may-nay', '📱', 'Máy này là của bố mẹ', 'Máy khác mở app sẽ được hỏi là máy của ai. Chọn bố mẹ thì phải nhập mã PIN.')
    : tipBox('ma-pin', '🔑', 'Đặt mã PIN bố mẹ', 'Có mã PIN thì mỗi máy chọn một lần là của bố mẹ hay con nào. Máy của con chỉ thấy phần của con.');
  const devs = pin ? roleRows(kids, fb).join('') : menuRow('data-act="pin-set"', '🔑', 'Mã PIN bố mẹ', 'Chưa đặt, ai mở cũng sửa được');
  h += `<section class="slot">${secHead('🔒', 'Chia sẻ và máy của con')}
    ${kids.length ? `${tip}<div class="slot-list list set">${devs}</div>` : ''}
    ${share.length ? `<div class="slot-list list set">${share.join('')}</div>` : ''}
    ${fb ? '' : '<p class="foot-note set-n">Dữ liệu đang lưu trên trình duyệt của máy này. Muốn đồng bộ giữa điện thoại của bố, mẹ và máy của con, hãy bật Firebase theo hướng dẫn trong README của repo.</p>'}</section>`;
  // Lịch lưu sẵn chỉ để dựng nhà mới: nhà đã có con và đồng bộ qua Firebase thì lịch đang dùng luôn mới hơn, nên không hiện dòng này.
  // Máy đã nhớ mật khẩu thì vẫn hiện để biết và quên được.
  const mem = getSeedMem(), saved = lastBackup();
  h += `<section class="slot">${secHead('🔐', 'Sao lưu')}<div class="slot-list list set">
    ${fb && kids.length && !mem ? '' : menuRow('data-act="seed-form"', '🔐', 'Nạp lịch gia đình', mem ? 'Lịch lưu sẵn có bản mới thì tự nạp lúc mở app' : 'Lịch lưu sẵn, mở bằng mật khẩu', false, mem ? 'Tự nạp' : '')}
    ${menuRow('data-act="export"', '⬇️', 'Tải bản sao lưu', saved ? 'Trên máy này' : '', false, saved)}
    <label class="item nav file-btn"><span class="ico">⬆️</span><span class="txt"><span class="t">Nhập từ file sao lưu</span><span class="s">Chỉ thêm thứ còn thiếu, xem trước rồi mới nhập</span></span>${CHEV}<input type="file" id="import-file" accept=".json,application/json"></label></div>
    ${mem ? '<p class="foot-note set-n">Máy này đã nhớ mật khẩu lịch gia đình. <button class="linkbtn" data-act="seed-forget">Quên mật khẩu</button></p>' : ''}</section>`;
  return h;
}
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
export const hashPin = pin => sha('misa-misu:' + pin);
// Mã khôi phục: 8 ký tự app tự tạo, không có chữ và số dễ đọc nhầm (I, L, O, 0, 1). Hiện một lần cho bố mẹ ghi lại, trong dữ liệu chỉ lưu bản đã băm (caidat.pinMa).
const MA_CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newPinMa = () => [...crypto.getRandomValues(new Uint8Array(8))].map((x, i) => (i === 4 ? '-' : '') + MA_CHU[x % MA_CHU.length]).join('');
export const hashMa = v => sha('misa-misu-ma:' + String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));

// ---------- mã PIN, máy của con ----------
export const kidLink = id => inviteLink() + '&con=' + encodeURIComponent(id);
// mode 'unlock': nhập PIN để máy này thành máy của bố mẹ. mode 'set': đặt hoặc đổi PIN (chỉ máy của bố mẹ).
export function pinForm(mode) {
  const set = mode === 'set';
  openModal(`<h2>${set ? (pinHash() ? 'Đổi mã PIN' : 'Đặt mã PIN bố mẹ') : 'Bố mẹ'}</h2>
  <p class="muted small lead">${set ? 'Từ 4 đến 8 chữ số. Có mã PIN rồi thì máy nào cũng phải chọn một lần: máy của bố mẹ (nhập mã này) hay máy của một con. Đừng cho các con biết mã.' : 'Nhập mã PIN của bố mẹ để máy này thấy và sửa được mọi thứ.'}</p>
  <div class="fg ef">${frow('Mã PIN', `<input id="pin" class="pillin txt num" type="${set ? 'text' : 'password'}" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off" placeholder="••••">`, { id: 'pin' })}</div>
  ${set ? '' : efF('<button class="linkbtn" data-act="pin-lost">Quên mã PIN?</button>')}
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="pin-ok" data-mode="${set ? 'set' : 'unlock'}">${set ? 'Lưu' : 'Mở'}</button></div>`);
}
// Mã khôi phục vừa tạo: hiện một lần cho bố mẹ ghi lại. first: vừa đặt mã PIN.
export function pinMaSheet(ma, first) {
  openModal(`<h2>Mã khôi phục</h2>
  <p class="muted small lead">${first ? 'Đã đặt mã PIN, máy này là máy của bố mẹ. ' : ''}Quên mã PIN thì dùng mã này để đặt lại. Ghi ra giấy hoặc chụp màn hình rồi cất đi, đừng để trên máy của con. App không xem lại được mã này.</p>
  <div class="fg ef">${frow(`<b class="num pin-ma">${ma}</b>`, `<button class="linkbtn" data-act="pin-ma-copy" data-ma="${ma}">Sao chép</button>`)}</div>
  <div class="foot"><button class="btn primary" data-act="close">Đã ghi lại</button></div>`);
}
// Quên mã PIN: gõ mã khôi phục thì máy này thành máy của bố mẹ, rồi đặt mã PIN mới. Nhà chưa có mã khôi phục thì chỉ cách khác.
export function pinLostForm() {
  if (!pinMa()) return openModal(`<h2>Quên mã PIN</h2>
  <p class="muted small lead">Nhà mình chưa tạo mã khôi phục nên phải đặt lại mã PIN bằng cách khác.</p>
  <div class="fg ef">${store?.kind === 'firebase' ? frow('Còn máy khác là máy của bố mẹ', '', { sub: 'Trên máy đó mở Gia đình, bấm Mã PIN bố mẹ rồi chọn Đổi mã PIN' })
    + frow('Không còn máy nào của bố mẹ', '', { sub: 'Vào Firebase Console, mở Firestore Database, tìm mã gia đình, nhóm paid, mục caidat, rồi xoá riêng dòng pin. Đừng xoá cả mục caidat' })
    : frow('Thử lại các mã nhà mình hay dùng', '', { sub: 'Dữ liệu chỉ lưu trên trình duyệt của máy này nên không có máy khác để đặt lại' })
    + frow('Có bản sao lưu', '', { sub: 'Mở app ở một trình duyệt khác rồi nhập bản sao lưu vào đó, bản sao lưu không kèm mã PIN' })}</div>
  <div class="foot"><button class="btn primary" data-act="close">Đã hiểu</button></div>`);
  openModal(`<h2>Quên mã PIN</h2>
  <p class="muted small lead">Gõ mã khôi phục, là mã 8 ký tự app đưa cho bố mẹ ghi lại lúc đặt mã PIN. Đúng mã thì máy này thành máy của bố mẹ và đặt được mã PIN mới.</p>
  <div class="fg ef">${frow('Mã khôi phục', '<input id="pinma" class="pillin txt num" type="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX">', { id: 'pinma' })}</div>
  <div class="foot"><button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="pin-ma-ok">Tiếp tục</button></div>`);
}
// Màn giới thiệu trước khi máy thành máy của con (theo màn tham khảo TK-APP-10): hình của con, máy này làm được gì, hai nút ở đáy.
export function roleKidForm(id, fromParent) {
  const k = S.kids[id]; if (!k) return;
  const row = (ic, t, s) => `<div class="hello-r"><span class="hello-i">${icon(ic)}</span><div><b>${t}</b><p>${s}</p></div></div>`;
  openModal(`<div class="hello"><div class="hello-ava">${ava(k)}</div>
    <h2>${fromParent ? `Máy của ${esc(k.name)}` : `Con là ${esc(k.name)} phải không?`}</h2>
    <p class="hello-s">${fromParent ? `Máy này sẽ chỉ hiện phần của ${esc(k.name)}.` : 'Máy này sẽ là của con, chỉ hiện phần của con.'}</p>
    <div class="hello-l">${row('☀️', 'Hôm nay', 'Xem việc cần làm, làm xong thì bấm để đóng dấu.')}
      ${row('📚', 'Học tập', 'Xem lịch học, bài cần nộp và lịch thi, ghi thêm bài.')}
      ${row('💰', 'Tài khoản', 'Xem số dư, mục tiêu tiết kiệm và mua thời gian.')}</div>
    <div class="hello-b"><p class="hello-n">Muốn đổi lại phải có mã PIN của bố mẹ.</p>
    <button class="btn primary" data-act="role-kid-ok" data-kid="${id}">${fromParent ? `Dùng máy này cho ${esc(k.name)}` : 'Đúng rồi'}</button>
    <button class="btn hello-no" data-act="close">${fromParent ? 'Để sau' : 'Không phải'}</button></div></div>`);
}
// Các dòng máy của từng con và mã PIN trong mục Chia sẻ và máy của con (trang Gia đình), khi nhà đã có mã PIN.
function roleRows(kids, fb) {
  return [...kids.map(k => fb ? menuRow(`data-act="kid-dev" data-kid="${k.id}"`, k, `Máy của ${esc(k.name)}`, 'Gửi link hoặc khoá máy này')
    : menuRow(`data-act="role-kid" data-kid="${k.id}"`, k, `Dùng máy này cho ${esc(k.name)}`, 'Khoá máy đang cầm vào phần của con')),
  menuRow('data-act="pin-menu"', '🔑', 'Mã PIN bố mẹ', pinMa() ? '' : 'Chưa có mã khôi phục', false, 'Đã đặt')];
}
// Hướng dẫn theo từng loại máy (theo màn tham khảo TK-APP-09): hình là nút cần tìm trên máy đó.
const SHARE_ICO = '<svg viewBox="0 0 26 32" width="26" height="32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 11.5H5a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 5 29.5h16a2.5 2.5 0 0 0 2.5-2.5V14a2.5 2.5 0 0 0-2.5-2.5h-3.5M13 20V2.5M7.8 7.5 13 2.300l5.200 5.200"/></svg>';
const DOTS_ICO = '<svg viewBox="0 0 8 28" width="8" height="28" fill="currentColor" aria-hidden="true"><circle cx="4" cy="4" r="3.2"/><circle cx="4" cy="14" r="3.2"/><circle cx="4" cy="24" r="3.2"/></svg>';
const guide = (ico, title, steps) => `<div class="guide"><span class="guide-i">${ico}</span><div><p>${title}</p><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></div></div>`;
export function kidDevMenu(id) {
  const k = S.kids[id]; if (!k) return;
  menuSheet(`Máy của ${esc(k.name)}`, [menuRow(`data-act="copy-kid-link" data-kid="${id}"`, '🔗', `Sao chép link cho máy của ${esc(k.name)}`, `Mở link này trên máy của ${esc(k.name)} là vào thẳng phần của con`),
    menuRow(`data-act="role-kid" data-kid="${id}"`, '📱', `Dùng máy này cho ${esc(k.name)}`, 'Khoá máy đang cầm vào phần của con')],
  guide(SHARE_ICO, 'Trên iPhone, iPad', [`Gửi link sang máy của ${esc(k.name)}, mở bằng Safari.`, `Đợi hiện phần của ${esc(k.name)}, bấm nút Chia sẻ (có máy nằm trong nút&nbsp;⋯), chọn Thêm vào MH chính.`])
  + guide(DOTS_ICO, 'Trên máy Android', [`Gửi link sang máy của ${esc(k.name)}, mở bằng Chrome.`, 'Bấm nút ba chấm, chọn Thêm vào màn hình chính.']));
}
export const pinMenu = () => menuSheet('Mã PIN bố mẹ', [menuRow('data-act="pin-set"', '🔑', 'Đổi mã PIN'),
  menuRow('data-act="pin-ma"', '🗝️', pinMa() ? 'Tạo mã khôi phục mới' : 'Tạo mã khôi phục', pinMa() ? 'Mã cũ sẽ hết dùng được' : 'Để đặt lại được khi quên mã PIN'),
  menuRow('data-act="pin-clear"', '🔓', 'Bỏ mã PIN', 'Mọi máy lại thấy và sửa được như bố mẹ')]);

// ---------- form thông tin của con: ảnh, hình đại diện ----------
// Cắt ảnh vuông theo mức phóng to và vị trí đã chọn, thu về 320px JPEG (khoảng 20–40KB).
export let photoEdit = { img: null, out: undefined };
export const setPhotoEdit = v => { photoEdit = v; };
export function photoRender() {
  const img = photoEdit.img; if (!img) return;
  const z = Number($('#pzoom')?.value) || 1, fx = Number($('#px')?.value ?? .5), fy = Number($('#py')?.value ?? .3);
  const side = Math.min(img.naturalWidth, img.naturalHeight) / z, sx = (img.naturalWidth - side) * fx, sy = (img.naturalHeight - side) * fy;
  const c = document.createElement('canvas'); c.width = c.height = 320;
  c.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, 320, 320);
  photoEdit.out = c.toDataURL('image/jpeg', .85);
  const pv = $('#modal .photo-prev'); if (pv) pv.innerHTML = `<img src="${photoEdit.out}" alt="">`;
}
export function photoLoad(file) {
  if (!file || !/^image\//.test(file.type)) return toast('Hãy chọn một file ảnh nhé.');
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { photoEdit.img = img; $('#modal .photo-adj').hidden = false; const d = $('#modal [data-act=photo-del]'); if (d) d.hidden = false; photoRender(); URL.revokeObjectURL(url); };
  img.onerror = () => { URL.revokeObjectURL(url); toast('Không mở được ảnh này. Thử ảnh JPG hoặc PNG.'); };
  img.src = url;
}
// Emoji chọn làm hình đại diện của con.
const AVATARS = ['🐔', '🐓', '🐣', '🐤', '🐥', '🐴', '🐎', '🦓', '🎠', '🦊', '🐯', '🐼', '🐨', '🦁', '🐸', '🐵', '🦄', '🐲', '🦖', '🐰', '🐱', '🐶', '🐧', '🐳', '🦋'];
// Ô chọn hình: bộ gà, bộ ngựa (mỗi ngày một kiểu hoặc một kiểu cố định), rồi tới emoji.
function avatarGrid(val) {
  const opt = (v, inner, label, cls = '') => `<label><input type="radio" name="kava" value="${esc(v)}" ${v === val ? 'checked' : ''} aria-label="${esc(label)}"><span class="${cls}" title="${esc(label)}">${inner}</span></label>`;
  const sets = Object.entries(AVATAR_SETS);
  let h = `<div class="av-group"><span class="av-h">Mỗi ngày một kiểu</span><div class="pick av">${sets.map(([id, st]) => opt('set:' + id, avInner('set:' + id) + `<i class="av-badge">${icon('🔀')}</i>`, `${st.label}, mỗi ngày một kiểu`, 'rot')).join('')}</div></div>`;
  for (const [id, st] of sets) h += `<div class="av-group"><span class="av-h">${st.label}</span><div class="pick av">${st.items.map((it, i) => opt(`svg:${id}-${i}`, avInner(`svg:${id}-${i}`), it[0])).join('')}</div></div>`;
  h += `<div class="av-group"><span class="av-h">Emoji</span><div class="pick" data-noic>${AVATARS.map(e => opt(e, e, e)).join('')}</div></div>`;
  if (!val) h = h.replace('name="kava" value="set:ga"', 'name="kava" value="set:ga" checked');
  return h;
}
// Xoá một con: nói rõ sẽ mất những gì trước khi xoá (kid-del-ok ở thao-tac.js), xoá xong còn hoàn tác được ngay lúc đó.
export function kidDelSheet(id) {
  const k = S.kids[id]; if (!k) return;
  const n = col => Object.values(S[col]).filter(x => x.kid === id).length, marks = Object.values(S.done).filter(d => Object.entries(d?.[id] || {}).some(([c, v]) => !c.includes('~') && Number(v) > 0)).length;
  const own = Object.values(S.events).filter(e => e.kids?.length === 1 && e.kids[0] === id).length, led = n('ledger'), so = classesOf(id).length;
  const rows = [['Tiền đang có', led || marks ? money(balance(id)) : ''], ['Sổ tài khoản', led && `${led} khoản`], ['Việc đã đóng dấu', marks && `${marks} ngày`], ['Thời khoá biểu', S.timetables[id] && 'đã nhập'],
    ['Buổi học thêm', n('lessons') && `${n('lessons')} buổi mỗi tuần`], ['Sổ học của cô', so && `${so} sổ`, 'Link của cô hết dùng được'], ['Lịch thi, mốc của riêng con', own && `${own} mục`],
    ['Bài tập', n('tasks') && `${n('tasks')} bài`], ['Mục tiêu tiết kiệm', n('goals') && `${n('goals')} mục tiêu`]].filter(x => x[1]);
  openModal(`<h2>Xoá ${esc(k.name)}?</h2>
  <p class="muted small lead">${rows.length ? `Xoá ${esc(k.name)} là xoá luôn mọi thứ của ${esc(k.name)} trên tất cả các máy của nhà:` : `${esc(k.name)} chưa có dấu, khoản tiền hay lịch nào.`}</p>
  ${rows.length ? `<div class="fg ef">${rows.map(([l, v, sub]) => frow(l, `<span class="fv-val num">${v}</span>`, { sub })).join('')}</div>` : ''}
  ${efF(`Việc nhà của ${esc(k.name)} vẫn còn ở Quy định.${rows.length ? ' Tải bản sao lưu trước thì sau này vẫn thêm lại được. <button class="linkbtn" data-act="export">Tải bản sao lưu</button>' : ''}`)}
  <div class="foot"><button class="btn danger left" data-act="kid-del-ok" data-id="${id}">Xoá ${esc(k.name)}</button><button class="btn quiet" data-act="close">Huỷ</button></div>`);
}
export function kidForm(id) {
  const k = id ? S.kids[id] : null;
  photoEdit = { img: null, out: undefined };
  openModal(`<h2>${k ? 'Sửa thông tin con' : 'Thêm con'}</h2>
  ${titleCard('kname', k?.name, 'Tên của con', { max: 30 })}
  <div class="fg ef">
    ${frow('Ngày sinh', `<input id="kbday" class="pillin num" type="date" value="${esc(k?.birthday || '')}">`, { id: 'kbday' })}
    ${!k || isDaily(k) ? frow('Thưởng ngày đủ việc', pillNum('kdb', k ? dayBonusOf(k) : DAY_BONUS, { step: 5000, attr: 'min="0" step="1000"' }), { id: 'kdb', sub: `Ngày nào con xong hết việc phải làm thì app tự cộng tiền này. Để 0 nếu không thưởng.${k ? ' Đổi số tiền thì tính từ hôm nay.' : ''}` })
      : frow('Thưởng đủ tuần', pillNum('kwb', weekBonusOf(k), { step: 5000, attr: 'min="0" step="5000"' }), { id: 'kwb', sub: 'Xong hết việc phải làm từ Thứ Hai đến Chủ nhật thì app tự cộng tiền này. Để 0 nếu không thưởng. Đổi số tiền thì tính từ tuần này.' })
        + `<div class="fr">${toggle('kday', `Chuyển sang thưởng theo ngày <span class="fs">Ngày nào đủ việc thì thưởng ${money(DAY_BONUS)}, thay cho thưởng đủ tuần. Tính từ Thứ Hai tuần này, các tuần trước giữ nguyên</span>`, false)}</div>`}
  </div>
  ${efH('Ảnh của con')}
  <div class="fg ef"><div class="fr col">
    <div class="photo-pick"><span class="ava photo-prev" style="background:${k ? tintOf(k) : 'var(--t3)'}">${photoOf(k) ? `<img src="${photoOf(k)}" alt="">` : k ? avInner(avatarOf(k)) : icon('📷')}</span>
      <div class="col"><div class="row"><label class="btn quiet sm file-btn">Chọn ảnh<input type="file" id="kphoto" accept="image/*"></label><button class="btn quiet sm" data-act="photo-del" ${photoOf(k) ? '' : 'hidden'}>Bỏ ảnh</button></div>
      <div class="photo-adj" hidden><label class="small">Phóng to<input type="range" id="pzoom" min="1" max="4" step="0.05" value="2"></label><label class="small">Lên xuống<input type="range" id="py" min="0" max="1" step="0.01" value="0.4"></label><label class="small">Trái phải<input type="range" id="px" min="0" max="1" step="0.01" value="0.5"></label></div></div></div></div></div>
  ${efF('Ảnh được thu nhỏ và chỉ lưu trong dữ liệu của gia đình. Không có ảnh thì dùng hình đại diện bên dưới.')}
  ${efH('Hình đại diện')}
  <div class="fg ef"><div class="fr col"><div>${avatarGrid(k ? avatarOf(k) : '')}</div></div></div>
  ${formFoot(k ? 'kid-del' : '', id, 'kid-save')}`);
}
