// Form và sheet: mở, đóng form (modal), các dòng của form dạng nhóm thẻ, sheet liệt kê lựa chọn (menu ⋯ và +).
import { icon } from './icons.js';
import { $, CHEV, esc, toast } from './chung.js';
import { kidsList, UI } from './du-lieu.js';
import { ava, mini } from './giao-dien.js';

// ---------- form dạng nhóm thẻ: mỗi dòng một nhãn bên trái và giá trị bên phải ----------
// Một dòng: nhãn (kèm dòng giải thích nhỏ) bên trái, giá trị bên phải. cls 'col': giá trị nằm dưới nhãn, rộng hết dòng.
// ic: tên một icon nét ở đầu dòng (FORM_ICO), chỉ dùng trong thẻ kiểu .ef (mọi form).
// Mỗi icon ghi [rộng, cao, nét, hình] theo đúng cỡ hiện ra (pt), đo theo ảnh: form buổi học thêm cao khoảng 20 (TK-APP-11), các form khác khoảng 16 (TK-APP-12).
export const FORM_ICO = Object.fromEntries(Object.entries({
  at: [20.5, 20.5, 1.5, '<path d="M19.7.8.8 8.6l8.2 2.9 2.9 8.2z"/>'],
  car: [25, 19.7, 0, '<path fill="currentColor" fill-rule="evenodd" d="M5.3 1.9C5.7.7 6.6 0 7.9 0h9.2c1.3 0 2.2.7 2.6 1.9l1.9 5.6c1.9.8 3.4 2.2 3.4 4.6v6c0 .9-.7 1.6-1.6 1.6h-1.4c-.9 0-1.6-.7-1.6-1.6v-1.4H4.6v1.4c0 .9-.7 1.6-1.6 1.6H1.6C.7 19.7 0 19 0 18.1v-6c0-2.4 1.5-3.8 3.4-4.6zM7.3 2.2 5.7 7h13.6l-1.6-4.8a.7.7 0 0 0-.7-.5H8a.7.7 0 0 0-.7.5zM3.8 11.9a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM18.2 11.9a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z"/>'],
  go: [29.7, 19.7, 1.4, '<circle cx="9.8" cy="5" r="4.2"/><path d="M.8 18.2c0-4.2 4-6.9 9-6.9s9 2.7 9 6.9c0 .5-.3.8-.8.8H1.6c-.5 0-.8-.3-.8-.8zM20.3 12.2c4.8-.6 8.6 2.2 8.6 6 0 .5-.3.8-.8.8h-6.6"/><circle cx="21.3" cy="6" r="3.5"/>'],
  home: [22, 20, 1.5, '<path d="m1 9.9 9.2-8.4a1.2 1.2 0 0 1 1.6 0L21 9.9M3.7 7.7v9.9c0 .9.6 1.5 1.5 1.5h11.6c.9 0 1.5-.6 1.5-1.5V7.7M8.6 19v-5.3c0-.6.4-1 1-1h2.8c.6 0 1 .4 1 1V19"/>'],
  kids: [20.4, 14, 1.35, '<circle cx="7" cy="3.8" r="3.1"/><path d="M.7 12.6c0-2.9 2.8-4.7 6.3-4.7s6.3 1.8 6.3 4.7c0 .4-.2.7-.7.7H1.4c-.5 0-.7-.3-.7-.7zM14.5 8.8c3-.2 5.2 1.5 5.2 3.9 0 .4-.2.6-.6.6h-3.4"/><circle cx="15" cy="4.5" r="2.5"/>'],
  kind: [17, 17, 1.4, '<path d="M.7 2.3v5.5c0 .5.2 1 .5 1.3l7 7c.7.7 1.8.7 2.5 0l5.4-5.4c.7-.7.7-1.8 0-2.5l-7-7C8.8.9 8.3.7 7.8.7H2.3C1.4.7.7 1.4.7 2.3z"/><circle cx="4.7" cy="4.7" r="1.1" fill="currentColor" stroke="none"/>'],
  book: [17.6, 14.6, 1.4, '<path d="M8.8 2.7C7.3 1.4 4.9.7 1.7.7c-.6 0-1 .4-1 1v9.5c0 .6.4 1 1 1 3.2 0 5.6.4 7.1 1.7 1.5-1.3 3.9-1.7 7.1-1.7.6 0 1-.4 1-1V1.7c0-.6-.4-1-1-1-3.2 0-5.6.7-7.1 2zM8.8 2.7v11.2"/>'],
  day: [16.7, 15.3, 1.3, '<rect x=".65" y=".65" width="15.4" height="14" rx="2.3"/><path fill="currentColor" stroke="none" d="M0 5V2.9A2.9 2.9 0 0 1 2.9 0h10.9a2.9 2.9 0 0 1 2.9 2.9V5zM4 7.4h1.7v1.6H4zM7.5 7.4h1.7v1.6H7.5zM11 7.4h1.7v1.6H11zM4 10.5h1.7v1.6H4zM7.5 10.5h1.7v1.6H7.5z"/>'],
  steps: [17, 13, 1.4, '<path d="M5.7 1.2h10.6M5.7 6.5h10.6M5.7 11.8h10.6"/><path fill="currentColor" stroke="none" d="M0 1.2a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0zM0 6.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0zM0 11.8a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0z"/>'],
  note: [17, 13.4, 1.4, '<path d="M.7 1h15.6M.7 4.8h15.6M.7 8.6h15.6M.7 12.4h9.6"/>'],
  clip: [16, 17, 1.4, '<path d="m14.9 7.9-6.5 6.5a4.2 4.2 0 0 1-6-6l6.7-6.6a2.8 2.8 0 0 1 4 4l-6.6 6.5a1.4 1.4 0 0 1-2-2l6-5.9"/>'],
  link: [17, 17, 1.4, '<path d="M7 9.2a3.5 3.5 0 0 0 5.3.4l2.9-2.9a3.5 3.5 0 0 0-5-5L9 2.9M10 7.8a3.5 3.5 0 0 0-5.3-.4l-2.9 2.9a3.5 3.5 0 0 0 5 5L8 14.1"/>'],
  goal: [16.4, 16.4, 1.4, '<circle cx="8.2" cy="8.2" r="7.5"/><circle cx="8.2" cy="8.2" r="3.4"/>'],
}).map(([k, [w, h, n, p]]) => [k, `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" ${n ? `stroke="currentColor" stroke-width="${n}" ` : ''}stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`]));
export const ei = ic => ic ? `<span class="ei">${FORM_ICO[ic]}</span>` : '';
export const frow = (label, right, { sub = '', id = '', cls = '', hidden = false, subId = '', ic = '' } = {}) => `<div class="fr ${cls}${ic ? ' ei-r' : ''}" ${hidden ? 'hidden' : ''}>${ei(ic)}<div class="fl">${id ? `<label for="${id}">${label}</label>` : `<span class="lbl">${label}</span>`}${sub || subId ? `<span class="fs" ${subId ? `id="${subId}"` : ''}>${sub}</span>` : ''}</div>${right}</div>`;
// Tên nhóm nằm trên thẻ, lời giải thích nằm dưới thẻ, và thẻ chỉ có một ô ghi nhiều dòng (tên nhóm ở trên đã nói ô đó là gì).
export const efH = t => `<h3 class="ef-h">${t}</h3>`;
export const efF = t => `<p class="ef-f">${t}</p>`;
export const areaCard = (id, label, ic, val, ph, attr = 'rows="3"') => `<div class="fg ef ef-w"><div class="fr ei-r step-r">${ei(ic)}<textarea id="${id}" class="input" ${attr} placeholder="${ph}" aria-label="${label}">${esc(val || '')}</textarea></div></div>`;
// Giá trị dạng viên: bấm vào là mở danh sách chọn của máy.
export const pillSel = (id, opts, val, cls = '') => `<select id="${id}" class="pillsel ${cls}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
// Ô số dạng viên, có đơn vị; step > 0 thì thêm nút − và +.
export const pillNum = (id, val, { step = 0, unit = 'đ', attr = '', ph = '' } = {}) => `<div class="pillnum">${step ? `<button data-act="num-step" data-t="${id}" data-n="${-step}" data-min="0" aria-label="Bớt ${step.toLocaleString('vi-VN')}">−</button>` : ''}<input id="${id}" class="num" type="number" inputmode="numeric" value="${val}" placeholder="${ph}" ${attr}><span>${unit}</span>${step ? `<button data-act="num-step" data-t="${id}" data-n="${step}" data-min="0" aria-label="Thêm ${step.toLocaleString('vi-VN')}">+</button>` : ''}</div>`;
// more: ô ghi chú nằm ngay dưới tên, chung một thẻ (form bài tập); tên ở đó to hơn, tên dài thì nhỏ lại (longTitle) cho khỏi bị cắt.
export const longTitle = v => String(v || '').length > 20;
// Ô nhiều dòng tự cao theo chữ đang có.
export const growTitle = el => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } };
// Thẻ trên cùng của form: tên thật to, dài thì xuống dòng cho thấy đủ; nếu có bộ biểu tượng thì hình đang chọn nằm bên phải, bấm để đổi.
// Ô có danh sách gợi ý (attr có list) phải là input một dòng, nên tên dài thì chữ nhỏ lại. enterkeyhint="done": bấm Enter là xong, không xuống dòng (thao-tac.js).
export const titleCard = (id, val, ph, { max = 40, icoName = '', icons = [], ico = '', attr = '', more = '' } = {}) => {
  const cur = ico || icons[0] || '', one = attr.includes('list='), v = esc(val || ''), long = (more || one) && longTitle(val) ? ' long' : '';
  const at = `id="${id}" maxlength="${max}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" ${attr}`;
  return `<div class="fg f-title${more ? ' f-note' : ''}"><div class="ft">${one ? `<input class="input ft-input${long}" value="${v}" ${at}>` : `<textarea class="input ft-input ft-long${long}" rows="1" enterkeyhint="done" ${at}>${v}</textarea>`}
    ${icoName ? `<button class="ico-btn" data-act="ico-toggle" aria-expanded="false" aria-label="Chọn biểu tượng"><span class="ico-now">${icon(cur)}</span></button>` : ''}</div>
    ${icoName ? `<div class="ico-pick" hidden>${pickGrid(icoName, icons.includes(cur) ? icons : [cur, ...icons], cur)}</div>` : ''}${more}</div>`;
};
// Dòng chọn con: một con (radio) hoặc nhiều con (checkbox). Nhà đông con thì các viên xuống dòng dưới nhãn.
export const kidRow = (label, name, type, sel, sub = '', ic = '') => { const kids = kidsList();
  return frow(label, `<div class="seg kids">${kids.map(k => `<label><input type="${type}" name="${name}" value="${k.id}" ${sel.includes(k.id) ? 'checked' : ''}><span>${mini(k)} ${esc(k.name)}</span></label>`).join('')}</div>`, { sub, cls: kids.length > 2 ? 'col' : '', ic: kids.length > 2 ? '' : ic }); };
// Công tắc bật/tắt cho một lựa chọn đơn.
export const toggle = (id, label, on, cls = '', attr = '') => `<label class="toggle ${cls}" ${attr}><span>${label}</span><input type="checkbox" id="${id}" ${on ? 'checked' : ''}></label>`;
export const formFoot = (delAct, id, saveAct, saveLabel = 'Lưu', delLabel = 'Xoá') => `<div class="foot">${delAct ? `<button class="btn danger left" data-act="${delAct}" data-id="${id}">${delLabel}</button>` : ''}<button class="btn quiet" data-act="close">Huỷ</button><button class="btn primary" data-act="${saveAct}" data-id="${id || ''}">${saveLabel}</button></div>`;

// ---------- sheet: menu ⋯ và nút + ----------
// Sheet liệt kê vài lựa chọn (menu ⋯ và nút + của các màn).
// Dòng bấm được có mũi tên. ic: emoji, hoặc một con (hiện hình của con). val: trạng thái hiện tại, chữ xám cạnh mũi tên. off: chưa dùng được.
export const menuRow = (attr, ic, t, sub = '', off = false, val = '') => `<button class="item nav" ${attr} ${off ? 'disabled' : ''}>${ic?.id ? ava(ic, 'sm') : `<span class="ico">${ic}</span>`}<span class="txt"><span class="t">${t}</span>${sub ? `<span class="s">${sub}</span>` : ''}</span>${val ? `<span class="val">${val}</span>` : ''}${CHEV}</button>`;
// more: phần nằm dưới thẻ, trên nền (ví dụ hướng dẫn ở bảng Máy của con).
export const menuSheet = (title, rows, more = '') => openModal(`<h2>${title}</h2><div class="fg"><div class="list menu">${rows.join('')}</div></div>${more}<div class="foot"><button class="btn quiet" data-act="close">Đóng</button></div>`);

// ---------- modal: mở, đóng form ----------
export function openModal(html, wide, keep) {
  const m = $('#modal');
  // keep: vẽ lại form đang mở (ví dụ đổi ngày), giữ nguyên vị trí cuộn và không nhảy con trỏ.
  const top = keep && !m.hidden ? m.querySelector('.dialog')?.scrollTop || 0 : 0;
  m.innerHTML = `<div class="dialog ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  const dlg = m.querySelector('.dialog'), h2 = dlg.querySelector(':scope > h2'), foot = dlg.querySelector(':scope > .foot');
  // Thanh trên cùng như sheet của iOS: Huỷ bên trái, tên form ở giữa, nút chính (Lưu) bên phải, luôn trong tầm mắt dù form dài.
  // Nút Xoá ở lại cuối form.
  if (h2 && foot) {
    const bar = document.createElement('div'); bar.className = 'sheet-bar';
    const side = b => b || document.createElement('span');
    bar.append(side(foot.querySelector('[data-act=close]:not(.primary)')), h2, side(foot.querySelector('.btn.primary')));
    dlg.prepend(bar);
    if (!foot.children.length) foot.remove();
  }
  m.hidden = false;
  dlg.querySelectorAll('.ft-long').forEach(growTitle);
  if (keep) { dlg.scrollTop = top; return; }
  modalDirty = false;
  // Form thêm mới thì đặt con trỏ vào ô đầu tiên. Form sửa không bật bàn phím che mất nội dung.
  const f = dlg.querySelector('.ft-input,input.input:not([type=date]):not([type=time]):not([type=number])');
  if (f && !f.value && !wide) f.focus(); else dlg.focus();
  dlg.querySelectorAll('.pick input:checked').forEach(x => { const sp = x.nextElementSibling, box = x.closest('.pick'); if (sp && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, sp.offsetLeft - box.clientWidth / 2); });
}
// Việc cần làm trước khi đóng form, do module khác thêm vào bằng onCloseModal (sổ học: xoá file vừa tải lên mà chưa lưu).
const modalClosers = [];
export const onCloseModal = f => { modalClosers.push(f); };
export function closeModal() { for (const f of modalClosers) f(); $('#modal').hidden = true; $('#modal').innerHTML = ''; UI.sheet = false; modalDirty = false; }
// Form đã gõ hoặc chọn gì đó thì bấm ra ngoài / phím Esc không đóng, tránh mất công nhập. Muốn bỏ thì bấm Huỷ.
let modalDirty = false;
export const setModalDirty = v => { modalDirty = v; };
export function dismissModal() {
  if (modalDirty && !UI.sheet && !$('#modal .qa')) return toast('Chưa lưu. Bấm Lưu để giữ, hoặc Huỷ để bỏ.');
  closeModal();
}

// ---------- ô chọn trong form ----------
export const pickGrid = (name, list, val) => `<div class="pick" role="radiogroup">${list.map((e, i) => `<label><input type="radio" name="${name}" value="${e}" ${(val ? val === e : i === 0) ? 'checked' : ''} aria-label="${e}"><span>${e}</span></label>`).join('')}</div>`;
export const radioVal = n => { const r = document.querySelector(`#modal input[name="${n}"]:checked, #app input[name="${n}"]:checked`); return r ? r.value : null; };
// Nhóm ngày chọn sẵn ở ô Lặp lại (form việc nhà, form việc thích làm con xin).
export const DAY_SETS = [['0,1,2,3,4,5,6', 'Mỗi ngày'], ['1,2,3,4,5', 'Ngày thường'], ['0,6', 'Cuối tuần']];
export const daySet = days => { const k = [...days].map(Number).sort().join(); return DAY_SETS.some(x => x[0] === k) ? k : 'custom'; };

// Bấm ra ngoài form thì đóng (xem dismissModal); gõ hoặc bấm trong form thì coi là đã sửa.
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') dismissModal(); else if (e.target.closest('button:not([data-act=close])')) modalDirty = true; });
$('#modal').addEventListener('input', () => { modalDirty = true; });
$('#modal').addEventListener('change', () => { modalDirty = true; });
