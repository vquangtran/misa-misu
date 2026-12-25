// Điểm vào của app (index.html nạp file này): vẽ khung và các màn, điều hướng bằng #hash, mở dữ liệu của gia đình
// (Firebase hoặc trên trình duyệt), màn mở đầu khi chưa có gia đình, màn của cô.
import { firebaseConfig } from './config.js';
import { autoIcons, iconSvg } from './icons.js';
import { firebaseStore, localStore } from './store.js';
import { $, esc, key, newFamilyCode, nowMin, toast, today } from './chung.js';
import { deviceRole, family, FAMILY_KEY, getFamily, getRole, keepFamilyInUrl, loaded, render, setData, setDraw, setFamily, setFamilyCode, setLoaded,
  setRole, setStale, setStore, setTeach, slotAt, stale, store, TEACH, UI } from './du-lieu.js';
import { brand, loading } from './giao-dien.js';
import { viewSchedule } from './hoc-tap.js';
import { drawTeacher, getLop, openClass, setLop, syncClasses } from './so-hoc.js';
import { drawSheet, viewToday } from './hom-nay.js';
import { viewAccount } from './tai-khoan.js';
import { keepRuleScroll, viewPrices } from './quy-dinh.js';
import { autoSeed, viewFamily } from './gia-dinh.js';
import { drawKidMode } from './man-con.js';
import { autoAdds, autoFill } from './mot-lan.js';
import { tinDue, tinSeen, viewBanTin } from './ban-tin.js';
import './thao-tac.js';

// ---------- vẽ khung và các màn ----------
// Năm tab, mỗi tab trả lời một câu hỏi (xem CLAUDE.md): Hôm nay con cần làm gì; các con học gì, nộp gì, ai đưa đón;
// con có bao nhiêu tiền, vì sao; nhà mình có việc gì, thưởng phạt thế nào; cài đặt của cả nhà.
const NAV = [
  { id: 'hom-nay', label: 'Hôm nay', ic: 'checklist' },
  { id: 'lich-hoc', label: 'Học tập', ic: 'calendar' },
  { id: 'tai-khoan', label: 'Tài khoản', ic: 'piggy' },
  { id: 'quy-dinh', label: 'Quy định', ic: 'tag' },
  { id: 'gia-dinh', label: 'Gia đình', ic: 'family' },
];
// Link cũ (#bang-gia, #phan-thuong, #tien-tieu-vat) mở trang mới tương ứng.
const NAV_ALIAS = { 'bang-gia': 'quy-dinh', 'phan-thuong': 'quy-dinh', 'tien-tieu-vat': 'tai-khoan' };
function draw() {
  if (TEACH) return drawTeacher();
  // Máy bố mẹ mở app lần đầu trong ngày, trước 12:00, vào màn Hôm nay: mở bản tin sáng (ban-tin.js). Chỉ xét một lần, khi dữ liệu đã có.
  if (UI.tinAuto && loaded && deviceRole() === 'parent') { UI.tinAuto = false; if (UI.view === 'hom-nay' && !UI.km.on && tinDue()) UI.todayMode = 'tin'; }
  const navHtml = cls => NAV.map(n => `<a href="#${n.id}" class="${cls} ${UI.view === n.id ? 'on' : ''}" ${UI.view === n.id ? 'aria-current="page"' : ''}>${iconSvg(n.ic)}<span>${n.label}</span></a>`).join('');
  $('#rail').innerHTML = brand() + navHtml('');
  $('#tabs').innerHTML = navHtml('tab');
  const body = !loaded ? loading() : deviceRole() !== 'parent' ? '' : ({ 'hom-nay': UI.todayMode === 'tin' ? viewBanTin : viewToday, 'lich-hoc': viewSchedule, 'tai-khoan': viewAccount, 'quy-dinh': viewPrices, 'gia-dinh': viewFamily }[UI.view] || viewToday)();
  // Máy của con (hoặc máy chưa chọn là của ai): không vẽ phần của bố mẹ bên dưới.
  const ruleScroll = keepRuleScroll();
  $('#app').innerHTML = deviceRole() === 'parent' ? topbar() + body : '';
  ruleScroll();
  $('#app').classList.toggle('wide', loaded && deviceRole() === 'parent' && UI.view === 'hom-nay' && (UI.todayMode === 'tin' || (UI.todayMode !== 'week' && !!UI.todayTwo)));
  drawKidMode();
  if (UI.sheet) drawSheet();
  const tb = $('#app .tabbar .on') || $('#km .tabbar .on'); if (tb) tb.parentElement.scrollLeft = Math.max(0, tb.offsetLeft - 60);
}
function topbar() {
  let s;
  // Chỉ hiện khi có điều cần báo (đang tải, mất mạng). Bình thường không chiếm chỗ; trạng thái lưu nằm ở mục Gia đình.
  if (!store || !loaded) s = 'Đang tải…';
  else if (store.kind !== 'local' && (stale || !navigator.onLine)) s = 'Đang offline, sẽ đồng bộ sau';
  else return '';
  return `<div class="topbar"><span class="sync wait"><i></i>${s}</span></div>`;
}

// ---------- điều hướng bằng #hash ----------
const viewOf = h => { h = NAV_ALIAS[h] || h; return NAV.some(n => n.id === h) ? h : 'hom-nay'; };
// Địa chỉ trong app: #<tab>; riêng trang sổ học của một cô là #lich-hoc/so/<mã sổ>.
function parseHash() {
  const [v, sub, arg] = location.hash.slice(1).split('/'), view = viewOf(v);
  let so = null; if (view === 'lich-hoc' && sub === 'so' && arg) try { so = decodeURIComponent(arg); } catch (e) {}
  return { view, so };
}
// Đang xem bản tin sáng mà sang tab khác (bấm một dòng trong bản tin, hay thanh điều hướng): coi như đã xem, quay lại Hôm nay là màn thường.
function route() { UI.tinAuto = false; if (UI.todayMode === 'tin') { UI.todayMode = 'day'; tinSeen(); } const r = parseHash(); UI.view = r.view; UI.so = r.so; if (!r.so) UI.soBack = null; if (UI.view !== 'lich-hoc') UI.tkbDay = null; render(); window.scrollTo(0, 0); }
window.addEventListener('hashchange', route);
window.addEventListener('online', render);
window.addEventListener('offline', render);

// Sang ngày mới khi app để mở qua đêm (ví dụ trên máy tính bảng). Sang buổi khác (12:00, 18:00) thì vẽ lại để buổi mới mở ra, buổi cũ thu gọn.
let lastDay = key(today()), lastSlot = slotAt(nowMin());
setInterval(() => {
  const k = key(today()), sl = slotAt(nowMin());
  if (k !== lastDay) { if (key(UI.date) === lastDay) UI.date = today(); lastDay = k; lastSlot = sl; return render(); }
  if (sl !== lastSlot) { lastSlot = sl; if ($('#modal').hidden) render(); }
}, 60000);

// ---------- màn mở đầu, mở gia đình trên Firebase ----------
const cleanCode = v => String(v || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
// Tách mã gia đình và mã của con (nếu là link riêng của một con, ...?gd=...&con=...) từ thứ được dán vào: cả link hoặc chỉ mã.
function parseInvite(v) {
  const s = String(v || '').trim(), gd = /[?&]gd=([^&#\s]*)/i.exec(s), con = /[?&]con=([\w-]{1,40})(?![\w-])/i.exec(s);
  return { code: cleanCode(gd ? gd[1] : s), con: gd && con ? con[1] : null };
}
const STAR_D = 'M12 2.6l2.85 5.900 6.500.850-4.750 4.500 1.200 6.450L12 17.200l-5.800 3.100 1.200-6.450L2.650 9.350l6.500-.850z';
// Ngôi sao của app, vẽ khối cho màn mở đầu; nửa dưới khuất sau nút đầu tiên.
const BIG_STAR = `<svg class="op-star" viewBox="0 0 168 160" aria-hidden="true"><defs><linearGradient id="op-a" x1=".2" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#FFC62E"/><stop offset="1" stop-color="#F59E0B"/></linearGradient><linearGradient id="op-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E08A00"/><stop offset="1" stop-color="#B86400"/></linearGradient><radialGradient id="op-c" cx=".32" cy=".2" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <g transform="translate(84 84) rotate(-8) scale(7) translate(-12 -11.6)" stroke-width="3.4" stroke-linejoin="round"><path d="${STAR_D}" transform="translate(.35 1.25)" fill="url(#op-b)" stroke="url(#op-b)"/><path d="${STAR_D}" fill="url(#op-a)" stroke="url(#op-a)"/><path d="${STAR_D}" fill="url(#op-c)" stroke="none"/><ellipse cx="9.7" cy="7.6" rx=".8" ry="2.5" transform="rotate(26 9.7 7.6)" fill="#fff" opacity=".7"/></g></svg>`;
const TWO_PEOPLE = `<svg class="op-ico" viewBox="0 0 62 41" aria-hidden="true"><circle cx="17" cy="11.5" r="8"/><path d="M0 37.5C0 29 7.200 23.500 17 23.500c3.700 0 7 .8 9.700 2.200C22.600 28.800 20.200 33 20.200 38c0 .9.1 1.800.4 2.600H3C1 40.600 0 39.500 0 37.500Z"/><circle cx="43" cy="9.500" r="9.500"/><path d="M23.500 37.200C23.500 28.500 32 23 43 23s19 5.500 19 14.200c0 2.300-1.100 3.400-3.300 3.400H26.800c-2.200 0-3.300-1.100-3.300-3.400Z"/></svg>`;
// Màn mở đầu (TK-APP-15): tên app, ngôi sao, hai lối vào là hai nút rộng; tấm bên dưới để gõ mã và lời giải thích.
function showSetup(err) {
  $('#shell').hidden = true; $('#tabs').hidden = true;
  const el = $('#setup'); el.hidden = false;
  el.innerHTML = `<div class="op"><div class="op-hero"><h1>Misa<br>Misu</h1><p>Bảng việc nhà<br>của gia đình</p>${BIG_STAR}</div>
    <div class="op-acts">${navigator.clipboard?.readText ? `<button class="op-btn" data-setup="paste">Dán link mời</button>` : ''}
      <button class="op-btn" data-setup="new">Tạo gia đình mới</button></div>
    ${err ? `<div class="note">${esc(err)}</div>` : ''}
    <div class="op-sheet"><div class="op-sh"><label for="famcode">Link mời hoặc mã</label><button class="op-go" data-setup="join">Vào gia đình</button></div>
      <input id="famcode" class="input" placeholder="xxxxx-xxxxx-xxxxx-xxxxx" autocomplete="off" autocapitalize="off">
      <div class="op-none">${TWO_PEOPLE}<h2>Nhà mình đã dùng app?</h2><p>Dán link mời gửi từ máy đang dùng. Chỉ máy đầu tiên mới tạo gia đình mới.</p></div></div>
  </div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-setup]'); if (!b) return;
  if (b.dataset.setup === 'paste') {
    try { $('#famcode').value = await navigator.clipboard.readText(); }
    catch (err) { return toast('Không đọc được bộ nhớ tạm. Bấm giữ vào ô bên dưới rồi chọn Dán.'); }
  }
  let con = null;
  if (b.dataset.setup === 'new') { setFamilyCode(newFamilyCode()); }
  else {
    const inv = parseInvite($('#famcode').value);
    if (inv.code.length < 20) return toast('Mã gia đình chưa đúng. Hãy dán cả link mời hoặc mã 23 ký tự.');
    setFamilyCode(inv.code); con = inv.con;
  }
  setFamily(family);
  // Dán link riêng của một con: máy chưa chọn là của ai thì thành máy của con đó, như khi mở thẳng link.
  if (con && !getRole()) setRole(con);
  $('#setup').hidden = true; $('#shell').hidden = false; $('#tabs').hidden = false;
  startFirebase();
});

async function startFirebase() {
  keepFamilyInUrl();
  render();
  try {
    setStore(await firebaseStore(firebaseConfig, family, (data, meta) => {
      setData(data); setLoaded(true); setStale(!!meta.fromCache); render(); autoSeed(); autoFill(); autoAdds(); syncClasses();
    }, (type, err) => {
      console.error(err);
      if (err?.code === 'permission-denied') toast('Firestore từ chối truy cập. Kiểm tra Rules trong README.');
      setStale(true); setLoaded(true); render();
    }));
    store.start();
    setTimeout(() => { if (!loaded) { setLoaded(true); setStale(true); render(); } }, 10000);
  } catch (err) {
    console.error(err);
    const c = err?.code || '';
    const msg = c.includes('operation-not-allowed') || c.includes('admin-restricted')
      ? 'Firebase chưa bật đăng nhập Ẩn danh (Anonymous). Vào Firebase Console → Authentication → Sign-in method để bật.'
      : c.includes('api-key') ? 'apiKey trong js/config.js chưa đúng.'
      : 'Không kết nối được Firebase. Kiểm tra mạng và file js/config.js.';
    showSetup(msg);
  }
}

// ---------- khởi động ----------
// Manifest chỉ nạp ngoài iOS. Trên iPhone/iPad, Safari đọc manifest ngay lúc mở trang và dùng start_url cố định trong đó ("./")
// khi Thêm vào MH chính, làm rơi mất ?gd=...&con=...; không có manifest thì iOS lưu đúng địa chỉ đang hiện.
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (!IOS) document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.webmanifest' }));
autoIcons(); // emoji có hình trong js/icons.js được thay bằng hình vẽ 3D ở mọi chỗ app vẽ ra
setDraw(draw);
{ const r = parseHash(); UI.view = r.view; UI.so = r.so; UI.tinAuto = ['', 'hom-nay'].includes(location.hash.slice(1)); }
// Link riêng của cô (…?lop=<mã lớp>): máy này chỉ mở sổ học của lớp đó, không mở phần của gia đình.
// Máy nhớ mã lớp để biểu tượng trên màn hình chính (mở không kèm ?lop=) vẫn vào đúng sổ, trừ khi máy này cũng là máy của nhà.
const QS = new URLSearchParams(location.search), qLop = cleanCode(QS.get('lop')), okLop = v => /^[a-z0-9]{5}(-[a-z0-9]{5}){3}$/.test(v || '');
const hasHome = () => { try { return !!(localStorage.getItem(FAMILY_KEY) || localStorage.getItem('be-cham-ngoan-v1')); } catch (e) { return false; } };
if (okLop(qLop)) setLop(qLop);
setTeach(okLop(qLop) ? qLop : !QS.get('gd') && !hasHome() && okLop(getLop()) ? getLop() : null);
if (TEACH) {
  if (!okLop(qLop)) history.replaceState(null, '', location.pathname + '?lop=' + encodeURIComponent(TEACH));
  openClass(TEACH);
  render();
} else if (firebaseConfig) {
  const q = new URLSearchParams(location.search).get('gd');
  if (q && cleanCode(q).length >= 20) setFamily(cleanCode(q));
  setFamilyCode(getFamily());
  // Bản trước dán link riêng của con (...&con=...) vào màn mở đầu thì mã của con dính luôn vào mã gia đình, thành một gia đình trống: tách lại.
  const glued = /^([a-z0-9]{5}(?:-[a-z0-9]{5}){3})con([a-z0-9-]{1,40})$/.exec(family || '');
  if (glued) { setFamilyCode(glued[1]); setFamily(family); if (!getRole()) setRole(glued[2]); }
  // Link riêng của một con (?gd=...&con=...): máy chưa chọn là của ai thì thành máy của con đó. Máy đã chọn rồi thì giữ nguyên.
  const con = new URLSearchParams(location.search).get('con');
  if (family && con && /^[\w-]{1,40}$/.test(con) && !getRole()) setRole(con);
  if (family) startFirebase(); else showSetup();
} else {
  setStore(localStore((data) => { setData(data); setLoaded(true); render(); autoFill(); autoAdds(); syncClasses(); }));
  store.start();
  autoSeed();
}
