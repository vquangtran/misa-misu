// Mảnh giao diện dùng chung của các màn: hình của con, tiêu đề nhóm, thanh tiến độ, hàng chọn con, nút ⋯ và +, ô trống để thêm.
import { avatarPick, isSvgAvatar } from './avatars.js';
import { icon } from './icons.js';
import { CHEV, DOTS, DOWN, esc, money, PLUS, STAR } from './chung.js';
import { AV_DEFAULT } from './nha-minh.js';
import { balance, FEE_UNIT, loaded, priceVnd, RO, store, UI } from './du-lieu.js';

// ---------- bong bóng gợi ý ----------
// Bong bóng có mũi nhọn chỉ xuống thẻ ngay dưới nó, nói một lần cách dùng thẻ đó. Bấm × là không hiện lại trên máy này (chỉ nhớ trong trình duyệt).
const TIP_KEY = 'be-cham-ngoan-goi-y';
const tipMap = () => { try { return JSON.parse(localStorage.getItem(TIP_KEY) || '{}') || {}; } catch (e) { return {}; } };
export const tipClose = id => { try { localStorage.setItem(TIP_KEY, JSON.stringify({ ...tipMap(), [id]: 1 })); } catch (e) {} };
export const tipBox = (id, ic, title, text) => tipMap()[id] ? '' : `<div class="goi-y"><span class="ico">${ic}</span><div><b>${title}</b><p>${text}</p></div>
  <button data-act="tip-x" data-id="${id}" aria-label="Đóng gợi ý: ${title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20"/></svg></button></div>`;

// ---------- nút sửa, số dư, hình của con ----------
// Mũi tên ở cuối dòng: bấm vào bất kỳ chỗ nào trên dòng là mở form sửa (kiểu danh sách iOS).
export const editBtn = (act, id, name = '') => RO ? '' : `<button class="edit" data-act="${act}" data-id="${id}" aria-label="Sửa${name ? ': ' + esc(name) : ''}">${CHEV}</button>`;
// Số dư của con, đỏ khi âm.
export const moneyChip = (k, style = '') => `<span class="stars num ${balance(k.id) < 0 ? 'neg' : ''}" title="Số tiền trong tài khoản" ${style ? `style="${style}"` : ''}>${money(balance(k.id))}</span>`;
// Màu nền thẻ của con: theo bộ hình (Su vàng, Sa be) nếu dùng bộ gà, ngựa; không thì theo số màu app chia cho con lúc thêm (tint).
export const tintOf = k => { const p = avatarPick(avatarOf(k)); return p ? `var(--tint-${p.set})` : 'var(--t' + ((Number(k.tint) || 0) % 6) + ')'; };
// Ảnh của con (data URL nhỏ, lưu trong dữ liệu của gia đình), không có thì dùng emoji.
export const photoOf = k => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(k?.photo || '') ? k.photo : '';
export const avatarOf = k => k?.avatarChosen || isSvgAvatar(k?.avatar) ? (k.avatar || '🙂') : AV_DEFAULT[String(k?.name || '').trim().toLowerCase()] || k?.avatar || '🙂';
// Nội dung bên trong khung tròn cho một giá trị hình đại diện (SVG hoặc emoji).
export const avInner = v => { const p = avatarPick(v); return p ? p.svg : esc(v || '🙂'); };
export const ava = (k, cls = '') => {
  if (photoOf(k)) return `<span class="ava photo ${cls}" style="background:${tintOf(k)}"><img src="${photoOf(k)}" alt=""></span>`;
  const p = avatarPick(avatarOf(k));
  return p ? `<span class="ava svg ${cls}" style="background:${tintOf(k)}" title="${esc(p.name)}">${p.svg}</span>` : `<span class="ava ${cls}" style="background:${tintOf(k)}">${esc(avatarOf(k))}</span>`;
};
export const mini = k => photoOf(k) ? `<img class="mini" src="${photoOf(k)}" alt="">` : avatarPick(avatarOf(k)) ? `<span class="mini">${avInner(avatarOf(k))}</span>` : esc(avatarOf(k));

// ---------- màu môn học, biểu tượng học thêm ----------
// Màu cố định cho mỗi môn, để cùng một môn luôn cùng một màu.
export const subjTint = name => { let h = 0; for (const ch of String(name).toLowerCase().trim()) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h % 6; };
export const subjDot = s => s ? `<i class="dot sj${subjTint(s)}"></i>` : '';
export const subjChips = list => list.map(s => `<span class="sj-chip sj${subjTint(s)}">${esc(s)}</span>`).join('');
const LESSON_ICONS = [[/bóng rổ/, '🏀'], [/bóng đá/, '⚽'], [/bơi/, '🏊'], [/nhảy|múa|dance/, '💃'], [/piano|đàn|nhạc/, '🎹'], [/vẽ|mĩ thuật|mỹ thuật/, '🎨'],
  [/võ|karate|taekwondo/, '🥋'], [/cờ/, '♟️'], [/nhật/, '🗾'], [/anh|english/, '🔤'], [/toán/, '➗'], [/việt|văn/, '📖']];
export const lessonIcon = name => { const n = String(name).toLowerCase(); return (LESSON_ICONS.find(([re]) => re.test(n)) || [0, '📚'])[1]; };

// ---------- logo, đang tải, chưa có con ----------
export const brand = () => `<div class="brand"><span class="brand-mark">${STAR}</span>Misa Misu</div>`;
// Màn chờ dữ liệu. UI.net (app.js đặt): vì sao chưa có dữ liệu, [tên, lời giải thích]; có thì hiện lời đó kèm nút Thử lại, không bao giờ vẽ thành nhà trống.
export const loading = () => UI.net ? `<div class="card empty"><div class="big">📡</div><h2>${UI.net[0]}</h2><p class="muted">${UI.net[1]}</p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" data-setup="retry">Thử lại</button></div></div>`
  : `<div class="card empty"><div class="big">⏳</div><h2>Đang mở Misa Misu…</h2><p class="muted">Lịch học, việc nhà và tiền tiêu vặt cho các con.</p></div>`;
// Dòng báo mất mạng ở đầu màn, chỉ hiện khi có điều cần báo. con: màn của con, cho con biết bố chưa thấy việc con vừa làm. UI.offNow: app.js đặt.
export function netBar(con) {
  const s = !store || !loaded || store.kind === 'local' ? '' : UI.offNow || !navigator.onLine ? (con ? 'Chưa có mạng. Con cứ làm, có mạng bố sẽ nhận được.' : 'Đang offline, sẽ đồng bộ sau')
    : store.broken && !con ? 'Chưa đọc được hết dữ liệu, xem Rules trong README' : '';
  return s && `<div class="topbar"><span class="sync wait"><i></i>${s}</span></div>`;
}
export function noKids() {
  return `<div class="card empty"><div class="big">👧🧒</div><h2>Bắt đầu với các con</h2>
  <p class="muted">Thêm tên và hình đại diện cho từng con, sau đó giao việc nhà cho các con. Nếu có file sao lưu, vào mục Gia đình để nhập.</p>
  <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" data-act="kid-form">Thêm con</button><button class="btn ghost" data-act="seed-form">Nạp lịch gia đình</button></div></div>`;
}

// ---------- phần dùng chung của các màn ----------
// Hàng chọn con: mỗi con một viên (kèm một con số nhỏ nếu có), all = thêm viên "Cả nhà".
export const kidTabs = (kids, cur, act, badge, all) => `<div class="kid-tabs">${all ? `<button class="kid-tab all ${cur === 'all' ? 'on' : ''}" data-act="${act}" data-kid="all" ${cur === 'all' ? 'aria-current="true"' : ''}>${icon('👪')}<b>Cả nhà</b></button>` : ''}${kids.map(k => `<button class="kid-tab ${k.id === cur ? 'on' : ''}" data-act="${act}" data-kid="${k.id}" ${k.id === cur ? 'aria-current="true"' : ''}>${ava(k, 'sm')}<b>${esc(k.name)}</b>${badge ? badge(k) : ''}</button>`).join('')}</div>`;
// Cụm nút góc phải: ⋯ (những việc ít dùng) và + (thêm mới).
export const pillBar = (...btns) => `<div class="pillbar">${btns.join('')}</div>`;
export const moreBtn = (act, label) => `<button data-act="${act}" aria-label="${label}">${DOTS}</button>`;
export const plusBtn = (label, off) => `<button class="add" data-act="page-add" aria-label="${label}" ${off ? 'disabled' : ''}>${PLUS}</button>`;
// Tiêu đề nhóm. key: bấm tiêu đề để gập, mở (máy nhớ trong UI.secOpen; closed = mặc định gập). add, side: nút bên phải.
// sub: nhóm con nằm dưới một tiêu đề lớn (các tháng của Buổi học, các trạng thái của Bài tập) thì là nhãn nhỏ viết hoa, không tranh chỗ với tiêu đề lớn.
export const secIsOpen = (key, closed) => !key || (UI.secOpen[key] ?? !closed);
export function secHead(ic, label, { cnt = '', key = '', closed = false, add = '', side = '', sub = false } = {}) {
  const inner = `${ic}<span>${label}</span>${cnt !== '' ? `<i class="num">${cnt}</i>` : ''}`;
  return `<div class="slot-h ${sub ? 'sub' : ''}">${key ? `<button class="slot-pill" data-act="sec-toggle" data-key="${key}" aria-expanded="${secIsOpen(key, closed)}">${inner}${DOWN}</button>` : `<span class="slot-pill">${inner}</span>`}${side}${add}</div>`;
}
export const addBtn = (act, label, attr = '') => RO ? '' : `<button class="mini-add" data-act="${act}" ${attr} aria-label="${label}">${PLUS}</button>`;
// Chỗ chưa có gì: ô trống có dấu +, bấm để thêm ngay tại chỗ. ro: câu hiện cho con (chỉ xem, không có nút thêm).
export const blankAdd = (text, act, attr = '', ro = '') => RO ? `<div class="slot-blank ro"><span>${ro || text}</span></div>` : `<button class="slot-blank" data-act="${act}" ${attr}><span>${text}</span>${PLUS}</button>`;
// Thanh tiến độ có mốc. Đếm việc (tới 12 việc): mỗi việc một nét rời, xong việc nào sáng nét đó. Số lớn hơn hoặc phần trăm: thanh liền có khe mảnh ở 25, 50, 75%.
export function bar(done, total, attr = '') {
  const seg = Number.isInteger(total) && total > 1 && total <= 12, p = total > 0 ? Math.max(0, Math.min(1, done / total)) : 0;
  if (seg) return `<div class="bar seg" ${attr}>${Array.from({ length: total }, (_, i) => `<i${i < done ? ' class="on"' : ''}></i>`).join('')}</div>`;
  return `<div class="bar ${total > 12 ? 'q' : ''}" ${attr}><b style="width:${+(p * 100).toFixed(2)}%"></b></div>`;
}
export const barCount = (n, total) => bar(n, total, `role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"`);
// Một dòng gợi ý có nút bấm (bảng mẫu, mốc năm học mẫu...).
export const suggest = (title, text, btn, act) => `<section class="suggest"><div><b>${title}</b><span>${text}</span></div><button class="btn primary sm" data-act="${act}">${btn}</button></section>`;
// Tên của một con làm tiêu đề nhỏ (khi xem cả nhà).
export const kidChip = k => `<div class="slot-h"><span class="kid-chip">${ava(k, 'sm')}${esc(k.name)}</span></div>`;
// Thanh chia một tổng thành nhiều khúc màu, kèm chú thích (Học phí, Đã dùng vào đâu). rows: { k: số của màu (lớp p0 tới p6), name (đã esc), v: số tiền }.
// free: phần còn trống ở cuối thanh; đủ rộng thì ghi số ngay trong đó (freeTxt).
export function partBar(rows, free = 0, freeTxt = '') {
  const all = rows.reduce((a, x) => a + x.v, free);
  return `<div class="part-bar" aria-hidden="true">${rows.map(x => `<i class="p${x.k}" style="flex-grow:${x.v}"></i>`).join('')}${free > 0 ? `<b class="num" style="flex-grow:${free}">${free / all > .3 ? freeTxt : ''}</b>` : ''}</div>
      <div class="part-key">${rows.map(x => `<span><i class="p${x.k}"></i>${x.name}</span>`).join('')}</div>`;
}

// ---------- thẻ phí sử dụng ----------
// Mỗi mục Phí sử dụng một thẻ, hai thẻ một hàng: hình trắng trong vòng tròn màu, giá ở góc phải, tên ở dưới. Dùng ở Quy định, Tài khoản › Chi tiêu
// và Mua thời gian trên máy của con. Biểu tượng khác năm hình này thì để nguyên emoji trên nền xám. attr: thuộc tính của nút (trống: thẻ chỉ xem);
// side: chữ bên phải tên; note: dòng nhỏ dưới tên.
const FEE_ART = {
  '🎮': ['#0070F5', '<path fill-rule="evenodd" d="M7.6 6h8.8c2.4 0 4.1 1.5 4.6 3.8l1 5c.4 2-.8 3.7-2.6 3.7-1.2 0-2-.6-2.7-1.6l-1.1-1.5H8.4l-1.1 1.5c-.7 1-1.5 1.6-2.7 1.6-1.8 0-3-1.7-2.6-3.7l1-5C3.5 7.5 5.2 6 7.6 6ZM7.3 8.3v1.5H5.8v1.5h1.5v1.5h1.5v-1.5h1.5V9.8H8.8V8.3ZM16.9 8.2a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3ZM14.7 10.8a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"/>'],
  '📱': ['#1DC337', '<path fill-rule="evenodd" d="M9 2.5h6A2.5 2.5 0 0 1 17.5 5v14a2.5 2.5 0 0 1-2.5 2.5H9A2.5 2.5 0 0 1 6.5 19V5A2.5 2.5 0 0 1 9 2.5ZM10.3 18a.7.7 0 0 0 0 1.4h3.4a.7.7 0 0 0 0-1.4Z"/>'],
  '📺': ['#F58B00', '<path d="M4.5 4.5h15A2.5 2.5 0 0 1 22 7v7.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 14.5V7a2.5 2.5 0 0 1 2.5-2.5ZM8 18.4h8a.9.9 0 0 1 0 1.8H8a.9.9 0 0 1 0-1.8Z"/>'],
  '💻': ['#41AFDC', '<path d="M6 5h12a2 2 0 0 1 2 2v8.5H4V7a2 2 0 0 1 2-2ZM2.3 16.8h19.4c0 1.3-.9 2.2-2.2 2.2h-15c-1.3 0-2.2-.9-2.2-2.2Z"/>'],
  '🎧': ['#F5C200', '<path d="M4.5 14.5V12a7.5 7.5 0 0 1 15 0v2.5" fill="none" stroke="#fff" stroke-width="2"/><rect x="3" y="13" width="5" height="7.5" rx="2"/><rect x="16" y="13" width="5" height="7.5" rx="2"/>'],
};
export const feeCard = (r, attr, { side = '', note = '', label = '' } = {}) => { const [col, art] = FEE_ART[r.icon] || [], el = attr ? 'button' : 'div';
  return `<${el} class="ct" title="${esc(r.name)}"${attr ? ` ${attr}` : ''}${label ? ` aria-label="${esc(label)}"` : ''}><span class="ct-top">${art ? `<span class="ct-ico" style="--c:${col}"><svg viewBox="0 0 24 24" aria-hidden="true">${art}</svg></span>` : `<span class="ct-ico">${esc(r.icon || '📱')}</span>`}<span class="v num">${money(priceVnd(r))}<small>${FEE_UNIT}</small></span></span><span class="ct-b"><span class="t">${esc(r.name)}</span>${side}</span>${note ? `<span class="ct-n">${note}</span>` : ''}</${el}>`; };
