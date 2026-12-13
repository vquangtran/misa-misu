// Mảnh giao diện dùng chung cho các màn thiết kế Tìm gia sư. Màu, phông, bo góc lấy từ styles.css của Misa Misu.
export const C = {
  paper: '#FDF8F4', surface: '#FFFFFF', fill: 'rgba(60,40,20,.06)', line: '#EEE8E1', ring: '#CFC8BE', chev: '#9A9388',
  ink: '#1E1B16', muted: '#6E685D', accent: '#2558E0', accentSoft: '#E6E9F7',
  good: '#12803F', goodSoft: '#DDF4E4', bad: '#CF3237', badSoft: '#FDE6E4',
  star: '#FFB800', starSoft: '#FFF1C2', starInk: '#8A5A00',
  tints: ['#FFDCC7', '#CFF1DB', '#E4DCFF', '#FFEDA8', '#CFE8FF', '#FFD7E6'],
};

const P = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.800-1-8-4.500-8-9V6l8-3z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  star: '<path d="M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 16.900 6.800 19.600l1-5.800L3.500 9.700l5.900-.900L12 3.500z"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 005 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.500l5-3v9l-5-3"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>',
  book: '<path d="M4 5.500C6.500 4.500 9.500 4.500 12 6c2.500-1.500 5.500-1.500 8-.500V18c-2.500-1-5.500-1-8 .500-2.500-1.500-5.500-1.500-8-.500V5.500z"/><path d="M12 6v12.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
  cal: '<rect x="3.500" y="5" width="17" height="15" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.500h2"/><path d="M3 9.500h18"/>',
  msg: '<path d="M4 6.500A2.500 2.500 0 016.500 4h11A2.500 2.500 0 0120 6.500v7a2.500 2.500 0 01-2.500 2.500H11l-5 4v-4.200A2.500 2.500 0 014 13.500v-7z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4.500h11l-2 4 2 4H5"/>',
  up: '<path d="M12 16V5"/><path d="M7.500 9.500L12 5l4.500 4.500"/><path d="M5 19h14"/>',
  more: '<circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/>',
  phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500c1 2.200 2.800 4 5 5l1.500-2 4 1.500v3c0 1.100-.900 2-2 2C10.600 18.500 5.500 13.400 4.500 5.500c0-1.100.900-2 2-2z"/>',
  list: '<path d="M8 6.500h12M8 12h12M8 17.500h12"/><circle cx="4" cy="6.500" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="17.500" r="1"/>',
  tag: '<path d="M3.500 12.500V5a1.500 1.500 0 011.500-1.500h7.500l8 8-9 9-8-8z"/><circle cx="8" cy="8" r="1.300"/>',
  info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500"/><circle cx="12" cy="7.800" r=".600"/>',
  warn: '<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4.500"/><circle cx="12" cy="17.300" r=".600"/>',
  pig: '<path d="M4 12.500C4 9 7.500 6.500 12 6.500c1.500 0 2.800.300 4 .700L18.500 5.500v3.200c1 .900 1.500 2 1.500 3.300h1.500v3H19.500c-.500.900-1.200 1.600-2 2.100V19.500h-3v-1.300c-.800.200-1.600.300-2.500.300s-1.700-.100-2.500-.300v1.300h-3v-2.400C5 16.200 4 14.500 4 12.500z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v2.500M12 18v2.500M3.500 12H6M18 12h2.500M6 6l1.800 1.800M16.200 16.200L18 18M6 18l1.800-1.800M16.200 7.800L18 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>',
};
// đường nét viết gọn .500 ở trên là để dễ đọc; trả về SVG chuẩn
const fix = (d) => d.replace(/(\d|\b)\.(\d)00\b/g, '$1.$2');
export const ic = (name, size = 20, color = 'currentColor', sw = 1.8) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex: none">${fix(P[name])}</svg>`;
export const starFill = (size = 14) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${C.star}" stroke="${C.star}" stroke-width="1.5" stroke-linejoin="round" style="flex: none">${fix(P.star)}</svg>`;

export const col = (gap, html, extra = '') => `<div style="display: flex; flex-direction: column; gap: ${gap}px; ${extra}">${html}</div>`;
export const row = (gap, html, extra = '') => `<div style="display: flex; flex-direction: row; align-items: center; gap: ${gap}px; ${extra}">${html}</div>`;
export const txt = (html, size = 15, color = C.ink, weight = 400, extra = '') =>
  `<div style="font-size: ${size}px; line-height: 1.45; color: ${color}; font-weight: ${weight}; ${extra}">${html}</div>`;
export const small = (html, extra = '') => txt(html, 13, C.muted, 400, extra);
export const h1 = (t) => `<h1 style="margin: 0; font-size: 30px; line-height: 1.2; font-weight: 700; letter-spacing: -0.02em; color: ${C.ink}">${t}</h1>`;
export const sec = (t, right = '') =>
  `<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px"><h2 style="margin: 0; font-size: 20px; line-height: 1.2; font-weight: 700; letter-spacing: -0.02em; color: ${C.ink}">${t}</h2>${right}</div>`;
export const label = (t) => `<div style="font-size: 12px; line-height: 1.4; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: ${C.muted}">${t}</div>`;
export const card = (html, extra = '') =>
  `<div style="background: ${C.surface}; border: 1px solid ${C.line}; border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 12px; ${extra}">${html}</div>`;
export const block = (html, bg = C.fill, extra = '') =>
  `<div style="background: ${bg}; border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; ${extra}">${html}</div>`;
export const hr = () => `<div style="height: 1px; background: ${C.line}"></div>`;

const TONE = {
  plain: [C.fill, C.ink], accent: [C.accentSoft, C.accent], good: [C.goodSoft, C.good], bad: [C.badSoft, C.bad],
  star: [C.starSoft, C.starInk], on: [C.accent, '#FFFFFF'],
};
export const chip = (t, tone = 'plain', icon = '') => {
  const [bg, fg] = TONE[tone];
  return `<span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; line-height: 1.3; font-weight: 600; padding: 5px 10px; border-radius: 999px; background: ${bg}; color: ${fg}; white-space: nowrap">${icon ? ic(icon, 14, fg, 2) : ''}${t}</span>`;
};
// viên chọn (thanh lọc, chọn một trong nhiều): cao 38, bấm được
export const pill = (t, on = false, icon = '') =>
  `<button type="button" style="display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 5px 14px; border: 0; border-radius: 999px; background: ${on ? C.accent : C.fill}; color: ${on ? '#FFFFFF' : C.ink}; font-family: inherit; font-size: 14px; font-weight: ${on ? 600 : 500}; white-space: nowrap">${icon ? ic(icon, 16, on ? '#FFFFFF' : C.muted, 2) : ''}${t}</button>`;
export const pills = (html) => `<div style="display: flex; flex-wrap: wrap; gap: 8px">${html}</div>`;

const BTN = {
  primary: [C.accent, '#FFFFFF'], plain: [C.fill, C.ink], danger: [C.badSoft, C.bad], good: ['#138A43', '#FFFFFF'], soft: [C.accentSoft, C.accent],
};
export const btn = (t, kind = 'primary', href = '', opt = {}) => {
  const [bg, fg] = BTN[kind];
  const st = `display: flex; align-items: center; justify-content: center; gap: 8px; min-height: ${opt.sm ? 44 : 50}px; padding: 8px 18px; border: 0; border-radius: 14px; background: ${bg}; color: ${fg}; font-family: inherit; font-size: ${opt.sm ? 15 : 16}px; font-weight: 600; text-decoration: none; text-align: center; box-sizing: border-box; ${opt.grow ? 'flex: 1 1 0; min-width: 0;' : ''} ${opt.extra || ''}`;
  const inner = `${opt.icon ? ic(opt.icon, 18, fg, 2) : ''}${t}`;
  return href ? `<a href="${href}" style="${st}">${inner}</a>` : `<button type="button" style="${st}">${inner}</button>`;
};
export const linkbtn = (t, href = '') => {
  const st = `display: inline-flex; align-items: center; min-height: 44px; padding: 0 4px; border: 0; background: none; color: ${C.accent}; font-family: inherit; font-size: 15px; font-weight: 600; text-decoration: none`;
  return href ? `<a href="${href}" style="${st}">${t}</a>` : `<button type="button" style="${st}">${t}</button>`;
};

export const ava = (initials, tint = 0, size = 48) =>
  `<div aria-hidden="true" style="width: ${size}px; height: ${size}px; border-radius: 50%; background: ${C.tints[tint]}; display: flex; align-items: center; justify-content: center; flex: none; font-size: ${Math.round(size * 0.36)}px; font-weight: 700; color: ${C.ink}">${initials}</div>`;
export const ico = (name, bg = C.fill, fg = C.ink, size = 44) =>
  `<div aria-hidden="true" style="width: ${size}px; height: ${size}px; border-radius: 50%; background: ${bg}; display: flex; align-items: center; justify-content: center; flex: none">${ic(name, Math.round(size * 0.5), fg)}</div>`;

// một dòng danh sách: hình bên trái, tên và dòng phụ, phần bên phải
export const item = ({ left = '', t, s = '', right = '', href = '', top = false }) => {
  const st = `display: flex; align-items: ${top ? 'flex-start' : 'center'}; gap: 12px; min-height: 56px; padding: 8px 0; text-decoration: none; color: ${C.ink}`;
  const inner = `${left}<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 2px"><div style="font-size: 16px; line-height: 1.35; font-weight: 500; color: ${C.ink}">${t}</div>${s ? `<div style="font-size: 13px; line-height: 1.45; color: ${C.muted}">${s}</div>` : ''}</div>${right}`;
  return href ? `<a href="${href}" style="${st}">${inner}</a>` : `<div style="${st}">${inner}</div>`;
};
export const list = (items) => `<div style="display: flex; flex-direction: column">${items.join(`<div style="height: 1px; background: ${C.line}; margin-left: 56px"></div>`)}</div>`;
export const chev = () => ic('next', 18, C.chev, 2);

// ô của form: nhãn, giá trị (đã điền) hoặc chỗ trống, dòng gợi ý
export const field = (lab, val, opt = {}) => {
  const box = `min-height: ${opt.area ? 96 : 50}px; padding: 12px 14px; border: 1px solid ${C.ring}; border-radius: 14px; background: ${C.surface}; font-size: 16px; line-height: 1.45; box-sizing: border-box; display: flex; align-items: ${opt.area ? 'flex-start' : 'center'}; justify-content: space-between; gap: 10px`;
  const inner = `<div style="color: ${opt.empty ? C.muted : C.ink}; flex: 1 1 0; min-width: 0">${val}</div>${opt.icon ? ic(opt.icon, 18, C.muted, 2) : ''}`;
  return `<div style="display: flex; flex-direction: column; gap: 6px; ${opt.extra || ''}"><div style="font-size: 13px; line-height: 1.4; font-weight: 600; color: ${C.ink}">${lab}</div><div style="${box}">${inner}</div>${opt.hint ? `<div style="font-size: 13px; line-height: 1.45; color: ${C.muted}">${opt.hint}</div>` : ''}</div>`;
};
export const group = (lab, html, hint = '') =>
  `<div style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 13px; line-height: 1.4; font-weight: 600; color: ${C.ink}">${lab}</div>${html}${hint ? `<div style="font-size: 13px; line-height: 1.45; color: ${C.muted}">${hint}</div>` : ''}</div>`;
export const toggle = (on) =>
  `<div aria-hidden="true" style="width: 50px; height: 30px; border-radius: 999px; background: ${on ? '#138A43' : C.ring}; display: flex; align-items: center; justify-content: ${on ? 'flex-end' : 'flex-start'}; padding: 3px; box-sizing: border-box; flex: none"><div style="width: 24px; height: 24px; border-radius: 50%; background: #FFFFFF"></div></div>`;
export const tick = (on) =>
  `<div aria-hidden="true" style="width: 24px; height: 24px; border-radius: 8px; border: 2px solid ${on ? C.accent : C.ring}; background: ${on ? C.accent : C.surface}; display: flex; align-items: center; justify-content: center; flex: none; box-sizing: border-box">${on ? ic('check', 16, '#FFFFFF', 2.6) : ''}</div>`;
export const radio = (on) =>
  `<div aria-hidden="true" style="width: 24px; height: 24px; border-radius: 50%; border: 2px solid ${on ? C.accent : C.ring}; display: flex; align-items: center; justify-content: center; flex: none; box-sizing: border-box">${on ? `<div style="width: 12px; height: 12px; border-radius: 50%; background: ${C.accent}"></div>` : ''}</div>`;

// thanh trên: nút quay lại kiểu viên, bên phải tuỳ màn
export const topbar = (back, href = '', right = '') => {
  const st = `display: inline-flex; align-items: center; gap: 4px; min-height: 44px; padding: 0 14px 0 8px; border-radius: 999px; background: ${C.surface}; border: 1px solid ${C.line}; color: ${C.ink}; font-size: 15px; font-weight: 600; text-decoration: none; font-family: inherit`;
  const b = back ? (href ? `<a href="${href}" style="${st}">${ic('back', 18, C.ink, 2.2)}${back}</a>` : `<button type="button" style="${st}">${ic('back', 18, C.ink, 2.2)}${back}</button>`) : '<div></div>';
  return `<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">${b}${right}</div>`;
};
export const iconBtn = (name, lab) =>
  `<button type="button" aria-label="${lab}" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid ${C.line}; background: ${C.surface}; display: flex; align-items: center; justify-content: center; color: ${C.ink}">${ic(name, 20, C.ink, 2)}</button>`;
// thanh trên của form: Huỷ, tên form, Lưu
export const sheetbar = (title, done = 'Lưu', cancelHref = '', doneHref = '') =>
  `<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px">${linkbtn('Huỷ', cancelHref)}<div style="font-size: 16px; font-weight: 700; color: ${C.ink}">${title}</div>${linkbtn(done, doneHref)}</div>`;
export const steps = (n, total, name) =>
  `<div style="display: flex; flex-direction: column; gap: 8px"><div style="display: flex; gap: 6px">${Array.from({ length: total }, (_, i) => `<div style="flex: 1 1 0; height: 6px; border-radius: 3px; background: ${i < n ? C.accent : 'rgba(60,40,20,.15)'}"></div>`).join('')}</div><div style="font-size: 13px; line-height: 1.4; color: ${C.muted}">Bước ${n}/${total} · ${name}</div></div>`;

// thanh điều hướng đáy
export const nav = (tabs, on) =>
  `<div style="display: flex; background: ${C.surface}; border: 1px solid ${C.line}; border-radius: 26px; padding: 6px; gap: 2px; margin-top: 8px">${tabs.map(([name, t], i) => `<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 2px; border-radius: 20px; background: ${i === on ? C.accentSoft : 'transparent'}; color: ${i === on ? C.accent : C.muted}; font-size: 11px; font-weight: ${i === on ? 700 : 500}; white-space: nowrap">${ic(name, 22, i === on ? C.accent : C.muted)}${t}</div>`).join('')}</div>`;
export const NAV_BO_ME = [['sun', 'Hôm nay'], ['book', 'Học tập'], ['pig', 'Tài khoản'], ['tag', 'Quy định'], ['home', 'Gia đình']];
export const NAV_GIA_SU = [['msg', 'Yêu cầu'], ['user', 'Học sinh'], ['cal', 'Lịch'], ['tag', 'Hồ sơ']];

export const rating = (score, n) => `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; color: ${C.ink}; white-space: nowrap">${starFill(14)}${score}<span style="font-weight: 400; color: ${C.muted}">· ${n} nhận xét</span></span>`;

// một màn: khung 390, nền kem
export const page = ({ file, title, body, h = 0, w = 390 }) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap">
<style>
body{margin:0}
a{color:#2558E0}a:hover{color:#1B44B4}
</style>
</helmet>
<div style="width: ${w}px; ${h ? `height: ${h}px;` : 'min-height: 844px;'} box-sizing: border-box; padding: 12px 16px 28px; background: ${C.paper}; color: ${C.ink}; font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 15px; line-height: 1.5; display: flex; flex-direction: column; gap: 16px">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h || 844}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
