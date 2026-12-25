// Chọn giờ bằng thước trong form: dòng giờ gọn, bấm vào thì mở thước, kéo ngang để đổi giờ (mỗi vạch 5 phút). Bấm vào số giờ to để gõ giờ lẻ.
// Ô input type="time" (mã id) nằm trong suốt trên số giờ to, form đọc giờ từ ô đó như cũ.
import { $, esc, pad, toMin } from './chung.js';
import { SLOTS, slotAt } from './du-lieu.js';

const STEP = 5, GAP = 10, LAST = 1440 - STEP, SEEN = 12;           // phút mỗi vạch, khoảng cách hai vạch (px), giờ muộn nhất, số vạch thấy ở mỗi bên
const TALL = m => m % 60 ? m % 15 ? 10.3 : 17 : 25;                  // vạch 5 phút, 15 phút, giờ chẵn
const FADE = [1, 1, .98, .95, .93, .88, .84, .77, .6, .435, .27, .15, .065, 0];   // độ rõ của vạch theo số vạch tính từ giữa
const hm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const btnSay = (label, v) => v ? `${label} ${v}, bấm để đổi` : `${label}: chưa có, bấm để chọn`;
const part = m => SLOTS.find(s => s[0] === slotAt(m))[1].replace('Buổi ', '');
const fade = d => { const i = Math.floor(d), a = FADE[i] ?? 0; return a + ((FADE[i + 1] ?? 0) - a) * (d - i); };

// to: mã của ô giờ kết thúc. Đổi giờ bắt đầu thì giờ kết thúc dời theo, giữ nguyên thời lượng.
// opt: giờ được để trống. Chưa có giờ thì nút ghi Chọn giờ, thước mở ra ở giờ quen dùng của buổi đang chọn (from: mã của ô chọn buổi), có chữ Bỏ giờ để xoá.
const NONE = 'Chọn giờ', START = { sang: '07:00', chieu: '17:00', toi: '19:00' };
export const timeRow = (label, id, val, { to = '', sub = '', opt = false, from = '' } = {}) => {
  const btn = `<button class="pillin num" data-act="time-open" data-t="${id}" data-label="${label}" aria-expanded="false" aria-label="${btnSay(label, val)}">${val || NONE}</button>`;
  return `<div class="fr"><div class="fl"><span class="lbl">${label}</span>${sub ? `<span class="fs">${sub}</span>` : ''}</div>${opt ? `<div class="tr-b"><button class="tr-x" data-act="time-clear" data-t="${id}" hidden>Bỏ giờ</button>${btn}</div>` : btn}</div>
  <div class="tr" id="tr-${id}" data-t="${id}" data-to="${to}" data-v="${val}"${opt ? ` data-opt="1" data-from="${from}"` : ''} hidden><div class="tr-t"><b class="num">${val}</b><span>${part(toMin(val) ?? 0)}</span><input id="${id}" type="time" value="${esc(val)}" aria-label="${label}, gõ giờ"></div>
    <div class="tr-r"><div class="tr-v" aria-hidden="true"></div><div class="tr-s" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="${LAST}" aria-orientation="horizontal"></div></div></div>`;
};

const rowBtn = tr => $(`#modal [data-act="time-open"][data-t="${tr.dataset.t}"]`), scr = tr => $('.tr-s', tr), minOf = tr => toMin(tr.dataset.v) ?? 0;
// Vẽ các vạch thấy được: càng xa giữa càng ngắn và mờ, như mặt một bánh xe.
function drawRuler(tr) {
  const x = scr(tr).scrollLeft / GAP, a = [];
  for (let i = Math.max(0, Math.ceil(x - SEEN - .9)); i <= Math.min(LAST / STEP, x + SEEN + .9); i++) {
    const d = Math.abs(i - x), m = i * STEP, px = ((i - x) * GAP).toFixed(1), o = fade(d).toFixed(3);
    a.push(`<i style="left:calc(50% + ${px}px);height:${(TALL(m) * Math.cos(d * .0752)).toFixed(1)}px;opacity:${o}"></i>`);
    if (!(m % 60)) a.push(`<span style="left:calc(50% + ${px}px);opacity:${o}">${m / 60} giờ</span>`);
  }
  $('.tr-v', tr).innerHTML = a.join('');
}
// Ghi giờ mới (phút trong ngày) vào ô, số to, nút ở dòng giờ; giờ kết thúc dời theo giờ bắt đầu.
function setTime(tr, m) {
  const v = hm(m), old = minOf(tr), btn = rowBtn(tr), to = tr.dataset.to && $('#tr-' + tr.dataset.to);
  if (to) { const len = Number(to.dataset.len) || minOf(to) - old; if (len > 0) { setTime(to, Math.min(LAST, m + len)); to.dataset.len = len; } }
  tr.dataset.v = v; tr.dataset.len = '';
  const inp = $('input', tr); if (inp.value !== v) inp.value = v;
  $('.tr-t b', tr).textContent = v; $('.tr-t span', tr).textContent = part(m);
  if (tr.hidden) btn.textContent = v;
  btn.setAttribute('aria-label', btnSay(btn.dataset.label, v));
  const s = scr(tr); s.setAttribute('aria-valuenow', m); s.setAttribute('aria-valuetext', `${v} ${part(m)}`);
}
// Đưa thước tới đúng giờ đang ghi mà không đổi giờ (giờ lẻ như 17:52 thì thước đứng ở vạch gần nhất).
const toTime = tr => { tr.dataset.live = ''; scr(tr).scrollLeft = minOf(tr) / STEP * GAP; drawRuler(tr); };
// Mở thước của một dòng giờ, đóng thước của dòng kia.
export function timeOpen(id) {
  for (const tr of document.querySelectorAll('#modal .tr')) {
    const on = tr.dataset.t === id && tr.hidden, btn = rowBtn(tr);
    tr.hidden = !on; btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Xong' : tr.dataset.v || NONE;
    if (tr.dataset.opt) btn.previousElementSibling.hidden = !on;
    if (!on) continue;
    if (!tr.dataset.v) setTime(tr, toMin(START[$('#' + tr.dataset.from)?.value] || START.chieu));
    if (!scr(tr).firstChild) scr(tr).innerHTML = '<i></i>'.repeat(LAST / STEP + 1);
    setTimeout(() => toTime(tr)); toTime(tr); setTime(tr, minOf(tr));
    tr.scrollIntoView({ block: 'nearest' });
  }
}

// Bỏ giờ (chỉ ở dòng được để trống): xoá giờ, đóng thước.
function noTime(tr) {
  const btn = rowBtn(tr); if (!btn) return;
  tr.dataset.v = $('input', tr).value = ''; $('.tr-t b', tr).textContent = '--:--'; $('.tr-t span', tr).textContent = '';
  btn.setAttribute('aria-label', btnSay(btn.dataset.label, ''));
}
export function timeClear(id) {
  const tr = $('#tr-' + id); noTime(tr);
  if (!tr.hidden) timeOpen(id);
  rowBtn(tr).focus({ preventScroll: true });
}

const M = $('#modal'), at = e => e.target.closest?.('.tr-s')?.closest('.tr');
const live = tr => { tr.dataset.live = 1; };
// Chỉ khi người dùng tự kéo (live) thì cuộn thước mới đổi giờ.
M.addEventListener('scroll', e => {
  const tr = at(e); if (!tr || tr.hidden) return;
  drawRuler(tr);
  const m = Math.max(0, Math.min(LAST, Math.round(scr(tr).scrollLeft / GAP) * STEP));
  if (tr.dataset.live && m !== minOf(tr)) { setTime(tr, m); $('input', tr).dispatchEvent(new CustomEvent('change', { bubbles: true, detail: 'thuoc' })); }
}, true);
M.addEventListener('input', e => { const tr = e.target.closest('.tr'), m = tr && toMin(e.target.value); if (tr && m !== null) { setTime(tr, m); toTime(tr); } });
// Xoá trắng ô gõ giờ (nút Đặt lại của iPhone, phím xoá): dòng được để trống thì bỏ giờ, dòng khác thì trả lại giờ đang ghi.
M.addEventListener('focusout', e => { const tr = e.target.closest('.tr-t')?.closest('.tr'); if (tr && !e.target.value) { if (tr.dataset.opt) noTime(tr); else e.target.value = tr.dataset.v; } });
M.addEventListener('touchstart', e => { const tr = at(e); if (tr) live(tr); }, { passive: true });
M.addEventListener('wheel', e => { const tr = at(e); if (tr) live(tr); }, { passive: true });
M.addEventListener('keydown', e => {
  const tr = at(e), n = { ArrowLeft: -STEP, ArrowDown: -STEP, ArrowRight: STEP, ArrowUp: STEP, PageDown: -60, PageUp: 60 }[e.key]; if (!tr || !n) return;
  e.preventDefault(); setTime(tr, Math.max(0, Math.min(LAST, minOf(tr) + n))); toTime(tr);
  $('input', tr).dispatchEvent(new CustomEvent('change', { bubbles: true, detail: 'thuoc' }));
});
// Chuột: giữ rồi kéo như ngón tay. Bấm vào một vạch thì vạch đó chạy về giữa (cả ngón tay và chuột).
let drag = null;
M.addEventListener('pointerdown', e => {
  const tr = at(e); drag = null; if (!tr) return;
  live(tr); drag = { tr, x: e.clientX, left: scr(tr).scrollLeft, mouse: e.pointerType === 'mouse', moved: false };
  if (drag.mouse) scr(tr).setPointerCapture(e.pointerId);
});
M.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
  if (drag.mouse && drag.moved) { scr(drag.tr).style.scrollSnapType = 'none'; scr(drag.tr).scrollLeft = drag.left - dx; }
});
M.addEventListener('pointerup', e => {
  if (!drag) return;
  const { tr, moved, mouse } = drag, s = scr(tr), r = s.getBoundingClientRect(); drag = null; s.style.scrollSnapType = '';
  const x = Math.round((s.scrollLeft + (moved ? 0 : e.clientX - r.left - r.width / 2)) / GAP) * GAP;
  if (moved ? mouse : Math.abs(e.clientX - r.left - r.width / 2) <= SEEN * GAP) s.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
});
M.addEventListener('pointercancel', () => { drag = null; });
