// Điểm vào của app (index.html nạp file này): vẽ khung và các màn, điều hướng bằng #hash, mở dữ liệu của gia đình
// (Firebase hoặc trên trình duyệt), màn mở đầu khi chưa có gia đình, màn của cô.
import { autoIcons, iconSvg } from './icons.js';
import { firebaseConfig, firebaseStore, localStore } from './store.js';
import { $, esc, key, newFamilyCode, nowMin, toast, today } from './chung.js';
import { deviceRole, family, FAMILY_KEY, getFamily, getRole, isNewFamily, keepFamilyInUrl, kidsList, loaded, lockPast, render, setData, setDraw, setFamily, setFamilyCode,
  setLoaded, setNewFamily, setRole, setStale, setStore, setTeach, slotAt, store, TEACH, UI } from './du-lieu.js';
import { brand, loading, netBar } from './giao-dien.js';
import { viewSchedule } from './hoc-tap.js';
import { drawTeacher, fileXoaNot, getLop, openClass, setLop, syncClasses } from './so-hoc.js';
import { drawSheet, viewToday } from './hom-nay.js';
import { viewAccount } from './tai-khoan.js';
import { keepRuleScroll, viewPrices } from './quy-dinh.js';
import { viewFamily } from './gia-dinh.js';
import { autoSeed } from './sao-luu.js';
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
  const body = !loaded ? loading() : deviceRole() !== 'parent' ? '' : linkHoi() ? viewLinkHoi() : ({ 'hom-nay': UI.todayMode === 'tin' ? viewBanTin : viewToday, 'lich-hoc': viewSchedule, 'tai-khoan': viewAccount, 'quy-dinh': viewPrices, 'gia-dinh': viewFamily }[UI.view] || viewToday)();
  // Máy của con (hoặc máy chưa chọn là của ai): không vẽ phần của bố mẹ bên dưới.
  const ruleScroll = keepRuleScroll();
  $('#app').innerHTML = deviceRole() === 'parent' ? topbar() + body : '';
  ruleScroll();
  $('#app').classList.toggle('wide', loaded && deviceRole() === 'parent' && UI.view === 'hom-nay' && (UI.todayMode === 'tin' || (UI.todayMode !== 'week' && !!UI.todayTwo)));
  drawKidMode();
  if (UI.sheet) drawSheet();
  const tb = $('#app .tabbar .on') || $('#km .tabbar .on'); if (tb) tb.parentElement.scrollLeft = Math.max(0, tb.offsetLeft - 60);
  // Nhà đông con: hàng tên các con kéo ngang được, cuộn sẵn tới con đang chọn.
  const kt = $('#app .kid-tabs .on'); if (kt) kt.parentElement.scrollLeft = Math.max(0, kt.offsetLeft - 60);
}
// Chỉ hiện khi có điều cần báo (đang tải, mất mạng). Bình thường không chiếm chỗ; trạng thái lưu nằm ở mục Gia đình.
const topbar = () => store && loaded ? netBar() : UI.net ? '' : '<div class="topbar"><span class="sync wait"><i></i>Đang tải…</span></div>';

// ---------- điều hướng bằng #hash ----------
const viewOf = h => { h = NAV_ALIAS[h] || h; return NAV.some(n => n.id === h) ? h : 'hom-nay'; };
// Địa chỉ trong app: #<tab>; riêng trang sổ học của một cô là #lich-hoc/so/<mã sổ>.
function parseHash() {
  const [v, sub, arg] = location.hash.slice(1).split('/'), view = viewOf(v);
  let so = null; if (view === 'lich-hoc' && sub === 'so' && arg) try { so = decodeURIComponent(arg); } catch (e) {}
  return { view, so };
}
// Đang xem bản tin sáng mà sang tab khác (bấm một dòng trong bản tin, hay thanh điều hướng): coi như đã xem, quay lại Hôm nay là màn thường.
function route() { UI.tinAuto = false; if (UI.todayMode === 'tin') { UI.todayMode = 'day'; tinSeen(); } const r = parseHash(); if (r.view !== UI.view) UI.histAll = false; UI.view = r.view; UI.so = r.so; if (!r.so) UI.soBack = null; if (UI.view !== 'lich-hoc') UI.tkbDay = null; render(); window.scrollTo(0, 0); }
window.addEventListener('hashchange', route);
// Có mạng lại mà lúc nãy chưa tải được Firebase thì mở lại app (trình duyệt không tải lại được phần đã lỗi nếu không mở lại trang).
window.addEventListener('online', () => UI.net === NET.loi ? location.reload() : render());
window.addEventListener('offline', render);

// Sang ngày mới khi app để mở qua đêm (ví dụ trên máy tính bảng) hay nằm ở nền từ hôm trước. Sang buổi khác (12:00, 18:00) thì vẽ lại để buổi mới mở ra, buổi cũ thu gọn.
// Bản tin sáng cũng xét lại như khi mở app, nhưng từ 5:00 và khi không có form nào đang mở, để không chen ngang lúc nhà còn đang dùng app quanh nửa đêm.
let lastDay = key(today()), lastSlot = slotAt(nowMin()), tinDay = lastDay;
function newDay() {
  const k = key(today()), sl = slotAt(nowMin()), moi = k !== lastDay, tin = k !== tinDay && nowMin() >= 5 * 60 && $('#modal').hidden;
  if (tin) { tinDay = k; UI.tinAuto = true; UI.kmTinAuto = true; }
  if (moi && key(UI.date) === lastDay) UI.date = today();
  if (moi || tin || (sl !== lastSlot && $('#modal').hidden)) render();
  lastDay = k; lastSlot = sl; if (moi) lockPast();
}
setInterval(newDay, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) newDay(); });

// ---------- màn mở đầu, mở gia đình trên Firebase ----------
const cleanCode = v => String(v || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
// Mã gia đình và mã lớp đều gồm bốn nhóm năm ký tự (newFamilyCode trong chung.js).
const okCode = v => /^[a-z0-9]{5}(-[a-z0-9]{5}){3}$/.test(v || '');
// Tách mã gia đình và mã của con (nếu là link riêng của một con, ...?gd=...&con=...) từ thứ được dán vào: cả link, cả tin nhắn có link, hoặc chỉ mã.
function parseInvite(v) {
  const s = String(v || '').trim(), gd = /[?&]gd=([^&#\s]*)/i.exec(s), con = /[?&]con=([\w-]{1,40})(?![\w-])/i.exec(s);
  const ma = /(?:^|[^a-z0-9-])([a-z0-9]{5}(?:-[a-z0-9]{5}){3})(?![a-z0-9-])/i.exec(s);
  return { code: cleanCode(gd ? gd[1] : ma ? ma[1] : ''), con: gd && con ? con[1] : null, lop: !gd && /[?&]lop=/i.test(s) };
}
// Nhớ mã gia đình trên máy. Máy đang nhớ một nhà khác thì chờ tới khi nhà vừa mở có con (hoặc bố mẹ nhận là nhà mới) mới đổi:
// một link sai không làm máy rời khỏi nhà mình.
function rememberFamily(sure) { const cu = getFamily(); if (sure || !cu || cu === family || (loaded && kidsList().length)) setFamily(family); }
const otherHome = () => { const cu = getFamily(); return cu && cu !== family ? cu : ''; };
const openLink = (code, con) => { location.href = location.pathname + '?gd=' + encodeURIComponent(code) + (con ? '&con=' + encodeURIComponent(con) : ''); };
// Vào nhà bằng link mà nhà đó chưa có con nào: có thể link bị thiếu hay sai ký tự (mã nào cũng mở ra được một nhà trống), nên hỏi lại thay vì mời thêm con.
const linkHoi = () => loaded && store?.kind === 'firebase' && !kidsList().length && !isNewFamily();
const viewLinkHoi = () => `<div class="empty nk"><div class="big">🔗</div><h2>Chưa thấy dữ liệu của gia đình này</h2>
  <p class="muted">Link mời có thể bị thiếu hoặc sai ký tự. Kiểm tra lại link, hoặc nhờ người gửi chia sẻ lại từ màn Gia đình trên máy của họ.</p>
  <div class="row" style="justify-content:center;margin-top:20px"><button class="btn primary" data-setup="other">Dán link khác</button>${otherHome() ? '<button class="btn ghost" data-setup="back">Về nhà đang dùng trên máy này</button>' : ''}</div>
  <p class="center"><button class="linkbtn" data-setup="fresh">Đây là nhà mới, bắt đầu thêm con</button></p></div>`;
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
      ${otherHome() ? '<button class="op-btn" data-setup="back">Về nhà đang dùng trên máy này</button>' : '<button class="op-btn" data-setup="new">Tạo gia đình mới</button>'}</div>
    ${err ? `<div class="note">${esc(err)}</div>` : ''}
    <div class="op-sheet"><div class="op-sh"><label for="famcode">Link mời hoặc mã</label><button class="op-go" data-setup="join">Vào gia đình</button></div>
      <input id="famcode" class="input" placeholder="xxxxx-xxxxx-xxxxx-xxxxx" autocomplete="off" autocapitalize="off">
      <div class="op-none">${TWO_PEOPLE}<h2>Nhà mình đã dùng app?</h2><p>Dán link mời gửi từ máy đang dùng. Chỉ máy đầu tiên mới tạo gia đình mới.</p></div></div>
  </div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-setup]'); if (!b) return;
  const w = b.dataset.setup;
  if (w === 'retry') return location.reload();
  if (w === 'other') return showSetup();
  if (w === 'back') return openLink(otherHome());
  if (w === 'fresh') { setNewFamily(family); rememberFamily(true); return render(); }
  if (w === 'paste') {
    try { $('#famcode').value = await navigator.clipboard.readText(); }
    catch (err) { return toast('Không đọc được bộ nhớ tạm. Bấm giữ vào ô bên dưới rồi chọn Dán.'); }
  }
  const moi = w === 'new', inv = moi ? { code: newFamilyCode() } : parseInvite($('#famcode').value);
  if (inv.lop) return toast('Đây là link của cô dạy thêm. Mở thẳng link đó để vào sổ học.');
  if (!okCode(inv.code)) return toast('Mã gia đình chưa đúng. Hãy dán cả link mời hoặc mã 23 ký tự.');
  if (moi) setNewFamily(inv.code);
  // Đang mở dở một nhà khác (link sai ở trên) thì mở lại trang với link mới, để không còn nghe dữ liệu của nhà kia.
  if (store) return openLink(inv.code, inv.con);
  setFamilyCode(inv.code); rememberFamily();
  // Dán link riêng của một con: máy chưa chọn là của ai thì thành máy của con đó, như khi mở thẳng link.
  if (inv.con && !getRole()) setRole(inv.con);
  $('#setup').hidden = true; $('#shell').hidden = false; $('#tabs').hidden = false;
  startFirebase();
});

// Chưa có dữ liệu thì giữ màn chờ và nói rõ vì sao (UI.net, vẽ ở loading() trong giao-dien.js), không vẽ như nhà chưa có gì: ở đó có nút Thêm con,
// bấm vào là nhà thật có thêm một con trùng tên. Máy đã có gia đình cũng không bị đưa về màn mở đầu.
const NET = {
  cham: ['Mạng chậm, chưa tải được dữ liệu của nhà', 'App tự mở ngay khi tải được. Đợi lâu quá thì kiểm tra mạng rồi bấm Thử lại.'],
  loi: ['Chưa kết nối được', 'Kiểm tra mạng rồi bấm Thử lại. Dữ liệu của nhà không bị ảnh hưởng.'],
  quyen: ['Chưa đọc được dữ liệu của nhà', 'Firestore từ chối truy cập. Kiểm tra lại Rules theo hướng dẫn trong README.'],
  andanh: ['Chưa đăng nhập được Firebase', 'Firebase chưa bật đăng nhập Ẩn danh (Anonymous). Vào Firebase Console → Authentication → Sign-in method để bật.'],
  khoa: ['Chưa đăng nhập được Firebase', 'apiKey trong js/config.js chưa đúng.'],
};
let offT = 0;   // dữ liệu đang là bản lưu tạm quá 3 giây mới báo offline: lúc mở app, bản lưu tạm luôn về trước dữ liệu từ máy chủ một chút
function markStale(cu) {
  setStale(cu); clearTimeout(offT);
  if (!cu) UI.offNow = false; else if (!UI.offNow) offT = setTimeout(() => { UI.offNow = true; render(); }, 3000);
}
async function startFirebase() {
  keepFamilyInUrl();
  render();
  const wait = why => { if (!loaded) { UI.net = why; render(); } }, slow = setTimeout(() => wait(NET.cham), 10000);
  try {
    setStore(await firebaseStore(firebaseConfig, family, (data, meta) => {
      setData(data);
      // Chưa nối được máy chủ mà máy cũng chưa có bản lưu tạm thì Firestore báo về một nhà trống: chưa tin, chờ tiếp.
      if (!loaded && !kidsList().length && (meta.fromCache || meta.noKids)) return;
      clearTimeout(slow); UI.net = null; setLoaded(true); markStale(!!meta.fromCache); rememberFamily();
      render(); lockPast(); autoSeed(); autoFill(); autoAdds(); syncClasses();
    }, (col, err) => {
      console.error(err);
      const no = err?.code === 'permission-denied';
      if (!loaded && col === 'kids') { clearTimeout(slow); return wait(no ? NET.quyen : NET.loi); }
      if (no && loaded) toast('Firestore từ chối truy cập. Kiểm tra Rules trong README.');
      setStale(true); render();
    }));
    store.start();
  } catch (err) {
    console.error(err); clearTimeout(slow);
    const c = err?.code || '';
    wait(c.includes('operation-not-allowed') || c.includes('admin-restricted') ? NET.andanh : c.includes('api-key') ? NET.khoa : NET.loi);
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
const QS = new URLSearchParams(location.search), qLop = cleanCode(QS.get('lop'));
const hasHome = () => { try { return !!(localStorage.getItem(FAMILY_KEY) || localStorage.getItem('be-cham-ngoan-v1')); } catch (e) { return false; } };
if (okCode(qLop)) setLop(qLop);
setTeach(okCode(qLop) ? qLop : !QS.get('gd') && !hasHome() && okCode(getLop()) ? getLop() : null);
if (TEACH) {
  if (!okCode(qLop)) history.replaceState(null, '', location.pathname + '?lop=' + encodeURIComponent(TEACH));
  openClass(TEACH);
  render();
} else if (firebaseConfig) {
  // Bản trước dán link riêng của con (...&con=...) vào màn mở đầu thì mã của con dính luôn vào mã gia đình, thành một gia đình trống: tách lại.
  const tach = v => /^([a-z0-9]{5}(?:-[a-z0-9]{5}){3})con([a-z0-9-]{1,40})$/.exec(v || '');
  // Link mời sai dạng thì mở nhà máy này đang nhớ (chưa có thì về màn mở đầu), kèm lời báo.
  const q = cleanCode(QS.get('gd')), cu = getFamily(), ok = q && (okCode(q) || tach(q) || q === cu), goc = ok ? q : cu, glued = tach(goc);
  setFamilyCode(glued ? glued[1] : goc);
  if (family) rememberFamily(!!glued);
  if (glued && !getRole()) setRole(glued[2]);
  // Link riêng của một con (?gd=...&con=...): máy chưa chọn là của ai thì thành máy của con đó. Máy đã chọn rồi thì giữ nguyên.
  const con = QS.get('con');
  if (family && (ok || !q) && con && /^[\w-]{1,40}$/.test(con) && !getRole()) setRole(con);
  if (family) startFirebase(); else showSetup(q ? 'Link mời vừa mở bị thiếu hoặc sai ký tự. Nhờ người gửi chia sẻ lại, rồi dán link vào đây.' : '');
  if (family && q && !ok) toast('Link vừa mở bị sai nên app mở lại nhà đang dùng trên máy này.');
} else {
  setStore(localStore((data) => { setData(data); setLoaded(true); render(); lockPast(); autoFill(); autoAdds(); syncClasses(); }));
  store.start();
  autoSeed();
}
fileXoaNot();   // file của bài, buổi, sổ đã xoá mà lần trước app đóng sớm nên chưa kịp xoá
