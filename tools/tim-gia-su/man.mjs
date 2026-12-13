// Nội dung 13 màn. Tên người, số tiền, nhận xét đều là dữ liệu thử.
import { C, ic, col, row, txt, small, h1, sec, label, card, block, hr, chip, pill, pills, btn, linkbtn, ava, ico, item, list, chev,
  field, group, toggle, tick, radio, topbar, iconBtn, sheetbar, steps, nav, NAV_BO_ME, NAV_GIA_SU, rating, starFill } from './lib.mjs';

const b = (t) => `<b style="font-weight: 600; color: ${C.ink}">${t}</b>`;
const money = (t, size = 16) => `<span style="font-size: ${size}px; font-weight: 700; color: ${C.ink}; white-space: nowrap">${t}</span>`;
const dot = (color) => `<span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: ${color}; display: inline-block; flex: none"></span>`;
const line2 = (icon, html) => `<div style="display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.45; color: ${C.muted}"><span style="display: flex; padding-top: 2px">${ic(icon, 15, C.muted, 2)}</span><span style="flex: 1 1 0; min-width: 0">${html}</span></div>`;

// ---------- phụ huynh ----------

const theGiaSu = ({ init, tint, ten, mon, diem, nx, noi, gia, lich, thu, href = '' }) => {
  const inner = `${row(12, `${ava(init, tint, 56)}${col(3, `<div style="font-size: 17px; line-height: 1.3; font-weight: 600; color: ${C.ink}">${ten}</div>${small(mon)}${rating(diem, nx)}`, 'flex: 1 1 0; min-width: 0')}${chev()}`, 'align-items: flex-start')}
${pills(`${chip('Đã xác minh', 'good', 'shield')}${thu ? chip('Có buổi học thử', 'accent') : ''}`)}
${col(5, `${line2('pin', noi)}${line2('clock', lich)}`)}
${hr()}
${row(8, `${small('Học phí từ')}${money(gia)}`, 'justify-content: space-between')}`;
  const st = `background: ${C.surface}; border: 1px solid ${C.line}; border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 12px; text-decoration: none; color: ${C.ink}`;
  return href ? `<a href="${href}" style="${st}">${inner}</a>` : `<div style="${st}">${inner}</div>`;
};

export const PH1 = () => [
  topbar('Học thêm', '', iconBtn('list', 'Yêu cầu của nhà mình')),
  h1('Tìm gia sư'),
  small('Gia sư đã xác minh. Chọn gói dạy, gửi yêu cầu; gia sư nhận thì sổ học và lịch học thêm tự có.', 'font-size: 15px'),
  `<div style="display: flex; align-items: center; gap: 10px; min-height: 50px; padding: 0 14px; border-radius: 14px; background: ${C.fill}; color: ${C.muted}; font-size: 16px">${ic('search', 20, C.muted, 2)}Môn học, tên gia sư</div>`,
  pills(`${pill('Sa · lớp 7', true)}${pill('Toán', true)}${pill('Tại nhà', false, 'home')}${pill('Online', false, 'video')}${pill('Khu vực', false, 'pin')}${pill('Học phí')}${pill('Ngày rảnh', false, 'cal')}`),
  row(8, `${label('12 gia sư dạy Toán lớp 7')}${linkbtn('Xếp theo: phù hợp')}`, 'justify-content: space-between'),
  theGiaSu({ init: 'MA', tint: 2, ten: 'Cô Lê Minh Anh', mon: 'Toán · lớp 6 đến lớp 9 · 6 năm dạy', diem: '4,9', nx: 14, noi: 'Tại nhà: Cầu Giấy, Yên Hoà, Nghĩa Đô · Online', lich: 'Còn chỗ: tối Thứ 3, tối Thứ 5, sáng Chủ nhật', gia: '300.000đ/buổi 90 phút', thu: true, href: 'PH2-HoSoGiaSu.dc.html' }),
  theGiaSu({ init: 'QĐ', tint: 4, ten: 'Thầy Phạm Quốc Đạt', mon: 'Toán, Khoa học tự nhiên · lớp 6 đến lớp 8 · 3 năm dạy', diem: '4,7', nx: 6, noi: 'Online', lich: 'Còn chỗ: tối Thứ 2, tối Thứ 4, tối Thứ 6', gia: '220.000đ/buổi 60 phút', thu: true }),
  theGiaSu({ init: 'HM', tint: 0, ten: 'Cô Vũ Hà My', mon: 'Toán · lớp 7 đến lớp 9, ôn thi vào lớp 10', diem: '5,0', nx: 3, noi: 'Tại nhà gia sư: Dịch Vọng · nhóm 2 đến 4 học sinh', lich: 'Còn 1 chỗ: chiều Thứ 7', gia: '180.000đ/buổi 90 phút', thu: false }),
  btn('Xem thêm 9 gia sư', 'plain'),
  block(`${txt('Chưa thấy ai hợp?', 15, C.ink, 600)}${small('Đăng nhu cầu của nhà mình (môn, lớp, lịch, học phí mong muốn). Gia sư phù hợp sẽ gửi lời nhận dạy.')}${linkbtn('Đăng nhu cầu tìm gia sư')}`),
  small('Nhận xét chỉ đến từ những nhà đã học với gia sư ít nhất 4 buổi có ghi trong sổ học.'),
  nav(NAV_BO_ME, 1),
].join('\n');

const goi = ({ ten, mo, gia, don, on = false, href = '' }) => {
  const st = `display: flex; align-items: flex-start; gap: 12px; padding: 14px; border-radius: 16px; border: 2px solid ${on ? C.accent : C.line}; background: ${on ? C.accentSoft : C.surface}; text-decoration: none; color: ${C.ink}`;
  const inner = `${radio(on)}${col(4, `<div style="font-size: 16px; line-height: 1.35; font-weight: 600; color: ${C.ink}">${ten}</div>${small(mo)}`, 'flex: 1 1 0; min-width: 0')}${col(2, `${money(gia)}<div style="font-size: 12px; line-height: 1.3; color: ${C.muted}; text-align: right">${don}</div>`, 'align-items: flex-end')}`;
  return href ? `<a href="${href}" style="${st}">${inner}</a>` : `<div style="${st}">${inner}</div>`;
};
const nhanXet = (ai, sao, loi) => col(6, `${row(8, `${row(2, Array.from({ length: sao }, () => starFill(14)).join(''))}${small(ai)}`)}${txt(loi)}`);
const o = (t, on = false, off = false) => `<div style="min-height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: ${on ? 700 : 500}; background: ${on ? C.accent : off ? 'transparent' : C.fill}; color: ${on ? '#FFFFFF' : off ? C.chev : C.ink}; border: ${off ? `1px dashed ${C.ring}` : '0'}; box-sizing: border-box">${t}</div>`;
const lichTuan = (rows) => `<div style="display: grid; grid-template-columns: 44px repeat(7, minmax(0, 1fr)); gap: 4px; align-items: center">
<div></div>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<div style="font-size: 12px; font-weight: 600; color: ${C.muted}; text-align: center">${d}</div>`).join('')}
${rows.map(([ten, cells]) => `<div style="font-size: 12px; font-weight: 600; color: ${C.muted}">${ten}</div>${cells.map((c) => `<div style="height: 36px; border-radius: 10px; background: ${c === 2 ? C.accent : c === 1 ? C.accentSoft : C.fill}; display: flex; align-items: center; justify-content: center">${c === 2 ? ic('check', 16, '#FFFFFF', 2.6) : ''}</div>`).join('')}`).join('\n')}
</div>`;

export const PH2 = () => [
  topbar('Tìm gia sư', 'Main.dc.html', iconBtn('more', 'Chia sẻ, báo cáo hồ sơ')),
  row(14, `${ava('MA', 2, 76)}${col(4, `<h1 style="margin: 0; font-size: 24px; line-height: 1.2; font-weight: 700; letter-spacing: -0.02em">Cô Lê Minh Anh</h1>${small('Gia sư Toán · lớp 6 đến lớp 9', 'font-size: 15px')}${rating('4,9', 14)}`, 'flex: 1 1 0; min-width: 0')}`),
  pills(`${chip('Đã xác minh danh tính', 'good', 'shield')}${chip('Có đăng ký kinh doanh', 'good', 'check')}${chip('Trả lời trong ngày', 'plain', 'clock')}`),
  `<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">${[['6 năm', 'đi dạy'], ['9', 'học sinh đang học'], ['212', 'buổi đã ghi sổ']].map(([n, t]) => `<div style="background: ${C.surface}; border: 1px solid ${C.line}; border-radius: 16px; padding: 12px 8px; text-align: center"><div style="font-size: 20px; font-weight: 700; line-height: 1.2">${n}</div><div style="font-size: 12px; line-height: 1.35; color: ${C.muted}">${t}</div></div>`).join('')}</div>`,
  sec('Giới thiệu'),
  txt('Cô tốt nghiệp Sư phạm Toán, dạy kèm học sinh trung học cơ sở từ năm 2020. Cô dạy chắc phần nền trước khi luyện đề: mỗi buổi có 15 phút kiểm tra bài cũ, cuối buổi giao bài vừa sức và chấm trước buổi sau.'),
  col(5, `${line2('pin', 'Dạy tại nhà học sinh: Cầu Giấy, Yên Hoà, Nghĩa Đô')}${line2('video', 'Dạy online qua Google Meet')}${line2('book', 'Sách: Kết nối tri thức, Cánh diều')}`),
  sec('Gói dạy'),
  goi({ ten: 'Buổi học thử', mo: '1 buổi · 90 phút · tại nhà hoặc online. Cô kiểm tra trình độ và gửi nhận xét trong sổ học.', gia: '150.000đ', don: 'một lần', href: 'PH3-GuiYeuCau.dc.html' }),
  goi({ ten: 'Toán 7 nền tảng', mo: '2 buổi mỗi tuần · 90 phút · kèm 1 học sinh · tại nhà. Theo sát chương trình trên lớp, có bài tập về nhà.', gia: '2.400.000đ', don: 'mỗi tháng · 8 buổi', on: true, href: 'PH3-GuiYeuCau.dc.html' }),
  goi({ ten: 'Ôn kiểm tra học kì', mo: '6 buổi trong 3 tuần · 90 phút · online. Ôn theo đề cương của trường, 2 đề làm thử.', gia: '1.500.000đ', don: 'trọn gói', href: 'PH3-GuiYeuCau.dc.html' }),
  small('Gói nào cũng có: Nhật ký học sau mỗi buổi, bài tập về nhà có chấm, báo cáo cuối tháng. Nghỉ báo trước 12 giờ thì được học bù.'),
  sec('Lịch còn trống', small('tuần 21/12')),
  card(`${lichTuan([['Sáng', [0, 0, 0, 0, 0, 0, 1]], ['Chiều', [0, 0, 0, 0, 0, 1, 0]], ['Tối', [0, 1, 0, 1, 0, 0, 0]]])}${small(`Ô xanh là buổi cô còn nhận. Tối: 19:00 đến 20:30.`)}`),
  sec('Đã xác minh'),
  card(list([
    item({ left: ico('shield', C.goodSoft, C.good), t: 'Danh tính', s: 'Đã xác thực bằng căn cước, ngày 02/12/2026' }),
    item({ left: ico('check', C.goodSoft, C.good), t: 'Đăng ký kinh doanh', s: 'Hộ kinh doanh dạy thêm, có mã số thuế' }),
    item({ left: ico('book', C.goodSoft, C.good), t: 'Bằng cấp', s: 'Cử nhân Sư phạm Toán, đã xem bản chụp' }),
    item({ left: ico('info', C.fill, C.muted), t: 'Không dạy ở trường của Sa', s: 'Cô khai không dạy ở trường phổ thông nào' }),
  ]), 'padding: 8px 16px'),
  sec('Nhận xét', linkbtn('Xem cả 14')),
  card(`${nhanXet('Nhà có con lớp 7 · học 5 tháng', 5, 'Cô ghi sổ rất kỹ, đọc là biết con yếu phần nào. Điểm giữa kì của con lên rõ.')}${hr()}${nhanXet('Nhà có con lớp 8 · học 11 tháng', 5, 'Đúng giờ, báo nghỉ sớm. Bài về nhà vừa sức, con tự làm được.')}`),
  btn('Gửi yêu cầu học', 'primary', 'PH3-GuiYeuCau.dc.html'),
  small('Chưa phải trả tiền. Gia sư nhận rồi hai bên mới thấy số điện thoại của nhau.', 'text-align: center'),
].join('\n');

export const PH3 = () => [
  sheetbar('Yêu cầu học', 'Gửi', 'PH2-HoSoGiaSu.dc.html', 'PH4-YeuCauCuaNha.dc.html'),
  card(`${row(12, `${ava('MA', 2, 48)}${col(2, `${txt('Cô Lê Minh Anh', 16, C.ink, 600)}${small('Toán 7 nền tảng · 2 buổi mỗi tuần · 90 phút')}`, 'flex: 1 1 0; min-width: 0')}`)}${hr()}${row(8, `${small('Học phí')}${money('2.400.000đ/tháng')}`, 'justify-content: space-between')}${linkbtn('Đổi gói', 'PH2-HoSoGiaSu.dc.html')}`, 'gap: 10px'),
  group('Cho con', pills(`${pill('Su · lớp 4')}${pill('Sa · lớp 7', true)}`)),
  group('Bắt đầu bằng', col(8, `${row(12, `${radio(true)}${col(2, `${txt('Một buổi học thử', 16, C.ink, 500)}${small('150.000đ. Học xong nhà mình mới quyết định học tiếp.')}`, 'flex: 1 1 0; min-width: 0')}`, 'align-items: flex-start')}${row(12, `${radio(false)}${col(2, `${txt('Vào gói luôn', 16, C.ink, 500)}${small('Bỏ qua buổi học thử.')}`, 'flex: 1 1 0; min-width: 0')}`, 'align-items: flex-start')}`)),
  group('Học ở đâu', pills(`${pill('Tại nhà', true, 'home')}${pill('Online', false, 'video')}`), 'Gia sư chỉ thấy khu vực (Yên Hoà). Địa chỉ nhà gửi sau khi gia sư nhận.'),
  group('Lịch mong muốn', pills(`${pill('Thứ 3 · 19:00', true)}${pill('Thứ 5 · 19:00', true)}${pill('Thứ 7 · 15:00')}${pill('Chủ nhật · 9:00')}`), 'Chọn trong các buổi cô còn trống. Sa đã có Tiếng Việt tối Thứ 4 và sáng Chủ nhật.'),
  field('Buổi đầu tiên', 'Thứ 3, 22/12/2026', { icon: 'cal' }),
  field('Lời nhắn cho gia sư', 'Con học khá phần đại số, yếu hình học. Nhà muốn con chắc phần tam giác bằng nhau trước kiểm tra học kì.', { area: true }),
  block(`${txt('Gia sư sẽ thấy', 15, C.ink, 600)}${line2('check', 'Lớp của con, môn, gói, lịch, khu vực, lời nhắn')}${line2('x', 'Chưa thấy: tên con, địa chỉ, số điện thoại, sổ học khác của con')}`),
  small('Học phí chuyển khoản thẳng cho gia sư. App chỉ ghi sổ, không giữ tiền.'),
  btn('Gửi yêu cầu', 'primary', 'PH4-YeuCauCuaNha.dc.html'),
].join('\n');

const moc = (st, t, s, last = false) => {
  const done = st === 'xong', now = st === 'dang';
  return `<div style="display: flex; gap: 12px"><div style="display: flex; flex-direction: column; align-items: center; flex: none; width: 24px"><div style="width: 24px; height: 24px; border-radius: 50%; background: ${done ? '#138A43' : now ? C.accent : C.surface}; border: 2px solid ${done ? '#138A43' : now ? C.accent : C.ring}; box-sizing: border-box; display: flex; align-items: center; justify-content: center">${done ? ic('check', 14, '#FFFFFF', 3) : ''}</div>${last ? '' : `<div style="flex: 1 1 0; width: 2px; min-height: 18px; background: ${done ? '#138A43' : C.line}"></div>`}</div><div style="flex: 1 1 0; min-width: 0; padding-bottom: ${last ? 0 : 14}px; display: flex; flex-direction: column; gap: 2px"><div style="font-size: 15px; line-height: 1.4; font-weight: ${now ? 700 : 500}; color: ${st === 'chua' ? C.muted : C.ink}">${t}</div>${s ? `<div style="font-size: 13px; line-height: 1.45; color: ${C.muted}">${s}</div>` : ''}</div></div>`;
};

export const PH4 = () => [
  topbar('Học thêm', 'Main.dc.html'),
  h1('Yêu cầu học'),
  block(row(10, `${ic('check', 20, C.good, 2.4)}${txt('Đã gửi yêu cầu cho cô Minh Anh.', 15, C.good, 600)}`), C.goodSoft),
  label('Đang chờ'),
  card(`${row(12, `${ava('MA', 2, 48)}${col(2, `${txt('Cô Lê Minh Anh · Toán', 16, C.ink, 600)}${small('Sa · Toán 7 nền tảng · tại nhà')}`, 'flex: 1 1 0; min-width: 0')}${chip('Chờ gia sư nhận', 'star')}`, 'align-items: flex-start')}
${hr()}
${col(0, `${moc('xong', 'Đã gửi yêu cầu', 'Hôm nay 18:42')}${moc('dang', 'Chờ gia sư nhận', 'Cô thường trả lời trong ngày. Quá 3 ngày yêu cầu tự huỷ.')}${moc('chua', 'Học thử', 'Thứ 3, 22/12 · 19:00 · tại nhà')}${moc('chua', 'Nhà mình quyết định học tiếp', '', true)}`)}
${btn('Huỷ yêu cầu', 'plain', '', { sm: true })}`),
  card(`${row(12, `${ava('QĐ', 4, 48)}${col(2, `${txt('Thầy Phạm Quốc Đạt · Toán', 16, C.ink, 600)}${small('Sa · buổi học thử · online')}`, 'flex: 1 1 0; min-width: 0')}${chip('Đã nhận', 'good')}`, 'align-items: flex-start')}
${hr()}
${col(0, `${moc('xong', 'Đã gửi yêu cầu', 'Thứ 6, 11/12')}${moc('xong', 'Thầy đã nhận', 'Thầy đề xuất 20:00 thay cho 19:00, nhà mình đã đồng ý.')}${moc('dang', 'Học thử', 'Thứ 2, 14/12 · 20:00 · online. Buổi này đã có trong Lịch học thêm.')}${moc('chua', 'Nhà mình quyết định học tiếp', '', true)}`)}
${row(8, `${btn('Gọi cho thầy', 'plain', '', { sm: true, grow: true, icon: 'phone' })}${btn('Mở sổ học', 'soft', 'PH5-DaThue.dc.html', { sm: true, grow: true })}`)}`),
  label('Sau buổi học thử'),
  card(`${row(12, `${ava('HM', 0, 48)}${col(2, `${txt('Cô Vũ Hà My · Toán', 16, C.ink, 600)}${small('Sa đã học thử Thứ 7, 12/12. Cô đã ghi nhận xét trong sổ.')}`, 'flex: 1 1 0; min-width: 0')}`, 'align-items: flex-start')}${btn('Học tiếp với cô', 'primary', 'PH5-DaThue.dc.html', { sm: true })}${row(8, `${btn('Xem nhận xét', 'plain', '', { sm: true, grow: true })}${btn('Không học tiếp', 'plain', '', { sm: true, grow: true })}`)}`),
  label('Đã đóng'),
  card(list([
    item({ left: ava('NK', 3, 44), t: 'Thầy Đỗ Nam Khánh · Cờ vua', s: 'Su · thầy không nhận được: đã kín lịch tối Thứ 6', right: chip('Không nhận') }),
  ]), 'padding: 8px 16px'),
  linkbtn('Tìm gia sư khác', 'Main.dc.html'),
].join('\n');

export const PH5 = () => [
  topbar('Học thêm', 'Main.dc.html', iconBtn('more', 'In sổ, ngừng học')),
  col(4, `${h1('Nhật ký học Toán')}${small('Học sinh: <b style="color: #1E1B16">Sa</b> · Cô Minh Anh · Thứ 3, Thứ 5 19:00', 'font-size: 15px')}`),
  block(`${row(10, `${ic('check', 20, C.good, 2.4)}${txt('Đã thuê cô Minh Anh', 15, C.good, 600)}`)}${txt('Sổ học này và 2 buổi mỗi tuần trong Lịch học thêm đã tự thêm. Cô đã thấy tên Sa và địa chỉ nhà.', 13, C.good)}`, C.goodSoft),
  sec('Gói đang học'),
  card(`${row(8, `${txt('Toán 7 nền tảng', 17, C.ink, 600)}${money('2.400.000đ')}`, 'justify-content: space-between')}${small('8 buổi mỗi tháng · 90 phút · tại nhà · kèm 1 học sinh')}
${col(6, `<div style="display: flex; gap: 4px">${Array.from({ length: 8 }, (_, i) => `<div style="flex: 1 1 0; height: 8px; border-radius: 4px; background: ${i < 2 ? '#138A43' : 'rgba(60,40,20,.12)'}"></div>`).join('')}</div>${small('Tháng 12: đã học 2 buổi, trong đó 1 buổi học thử. Buổi tới: Thứ 3, 29/12 · 19:00.')}`)}
${row(8, `${btn('Đổi lịch', 'plain', '', { sm: true, grow: true })}${btn('Báo nghỉ', 'plain', '', { sm: true, grow: true })}`)}`),
  sec('Học phí', chip('Chưa đóng', 'star')),
  card(`${row(8, `${col(2, `${label('Tháng 12, 2026')}${money('450.000đ', 22)}`, 'flex: 1 1 0; min-width: 0')}`)}${small('1 buổi học thử 150.000đ, 1 buổi 300.000đ. Tính theo các buổi cô ghi Đã học, chốt cuối tháng.')}
${hr()}
${row(12, `${ico('wallet')}${col(2, `${txt('[NGÂN HÀNG] · [SỐ TÀI KHOẢN]', 15, C.ink, 500)}${small('LE MINH ANH · tài khoản cô tự ghi')}`, 'flex: 1 1 0; min-width: 0')}`)}
${btn('Sao chép số tài khoản', 'plain', '', { sm: true })}
${small('Bố mẹ tự chuyển bằng app ngân hàng của mình, nội dung: MM Sa Toan T12. Chuyển xong thì bấm nút dưới để cô biết.')}
${btn('Đã chuyển', 'good', '', { icon: 'check' })}`),
  small('App không giữ và không chuyển tiền. Tiền đi thẳng từ tài khoản của bố mẹ sang tài khoản của gia sư.'),
  sec('Buổi vừa qua'),
  card(`${label('Buổi 1 · Thứ 5 24/12')}${txt(`${b('Nội dung học:')} Hai tam giác bằng nhau: trường hợp cạnh, góc, cạnh.`)}${txt(`${b('Nhận xét học sinh:')} Sa hiểu bài nhanh, trình bày còn thiếu bước lập luận.`)}${txt(`${b('Bài tập về nhà:')} Phiếu số 1, bài 1 đến bài 6.`)}`),
  sec('Về cô Minh Anh'),
  card(list([
    item({ left: ico('star', C.starSoft, C.starInk), t: 'Viết nhận xét về cô', s: 'Mở sau khi học đủ 4 buổi có ghi sổ', right: chip('Còn 2 buổi') }),
    item({ left: ico('user'), t: 'Xem hồ sơ của cô', href: 'PH2-HoSoGiaSu.dc.html', right: chev() }),
    item({ left: ico('flag', C.badSoft, C.bad), t: 'Báo cáo hoặc ngừng học', s: 'Ngừng học thì sổ vẫn giữ, cô không ghi thêm được', right: chev() }),
  ]), 'padding: 8px 16px'),
].join('\n');

// ---------- gia sư ----------

export const GS1 = () => [
  row(10, `<div aria-hidden="true" style="width: 40px; height: 40px; border-radius: 13px; background: ${C.star}; display: flex; align-items: center; justify-content: center; transform: rotate(-8deg)">${ic('star', 22, C.ink, 2)}</div>${txt('Misa Misu · Gia sư', 18, C.ink, 700)}`, 'margin-top: 8px'),
  h1('Dạy trên Misa Misu'),
  small('Một tài khoản cho thầy cô: hồ sơ, gói dạy, yêu cầu của phụ huynh và sổ học của mọi học sinh.', 'font-size: 15px'),
  card(list([
    item({ left: ico('tag', C.accentSoft, C.accent), t: 'Hồ sơ và gói dạy của riêng thầy cô', s: 'Tự đặt môn, lớp, số buổi, học phí', top: true }),
    item({ left: ico('msg', C.accentSoft, C.accent), t: 'Phụ huynh gửi yêu cầu, thầy cô chọn nhận', s: 'Không ai xếp lớp thay thầy cô', top: true }),
    item({ left: ico('book', C.accentSoft, C.accent), t: 'Sổ học có sẵn cho từng học sinh', s: 'Ghi buổi học, giao và chấm bài, báo cáo tháng', top: true }),
    item({ left: ico('wallet', C.accentSoft, C.accent), t: 'Học phí về thẳng tài khoản của thầy cô', s: 'Phụ huynh chuyển khoản trực tiếp. App không giữ tiền, không thu phí nhận lớp', top: true }),
  ]), 'padding: 8px 16px'),
  sec('Tạo tài khoản'),
  field('Số điện thoại', '09xx xxx xxx', { empty: true, icon: 'phone', hint: 'App gửi mã xác nhận 6 số qua tin nhắn.' }),
  btn('Nhận mã xác nhận', 'primary', 'GS2-HoSo.dc.html'),
  btn('Tiếp tục với Google', 'plain'),
  block(`${txt('Thầy cô đang dạy bằng link sổ học?', 15, C.ink, 600)}${small('Tạo tài khoản rồi mở lại link đó một lần: sổ sẽ gắn vào tài khoản, từ sau không cần giữ link.')}`),
  sec('Năm bước để hồ sơ được hiện'),
  card(list([
    item({ left: ico('phone'), t: '1. Tài khoản', s: 'Số điện thoại hoặc Google' }),
    item({ left: ico('user'), t: '2. Hồ sơ', s: 'Ảnh, môn, lớp, giới thiệu' }),
    item({ left: ico('shield'), t: '3. Xác minh', s: 'Danh tính và đăng ký kinh doanh' }),
    item({ left: ico('tag'), t: '4. Gói dạy', s: 'Ít nhất một gói có học phí rõ ràng' }),
    item({ left: ico('cal'), t: '5. Lịch rảnh', s: 'Rồi gửi duyệt' }),
  ]), 'padding: 8px 16px'),
  small('Bấm Nhận mã xác nhận là thầy cô đồng ý với Điều khoản dành cho gia sư và Chính sách dữ liệu cá nhân.'),
].join('\n');

export const GS2 = () => [
  sheetbar('Hồ sơ gia sư', 'Lưu nháp', 'GS1-DangKy.dc.html'),
  steps(2, 5, 'Hồ sơ'),
  row(14, `<div data-picture-slot style="width: 88px; height: 88px; border-radius: 50%; background: ${C.accentSoft}; color: ${C.accent}; font-size: 12px; font-weight: 600; display: flex; align-items: center; justify-content: center; text-align: center; flex: none">Ảnh chân dung</div>${col(4, `${txt('Ảnh rõ mặt, chụp một mình', 15, C.ink, 600)}${small('Phụ huynh xem ảnh này trước tiên.')}${linkbtn('Chọn ảnh')}`, 'flex: 1 1 0; min-width: 0')}`),
  group('Xưng hô', pills(`${pill('Cô', true)}${pill('Thầy')}`)),
  field('Họ và tên hiện trên hồ sơ', 'Lê Minh Anh'),
  group('Môn dạy', pills(`${pill('Toán', true)}${pill('Ngữ văn')}${pill('Tiếng Anh')}${pill('Khoa học tự nhiên')}${pill('Vẽ')}${pill('Cờ vua')}${pill('Môn khác', false, 'plus')}`)),
  group('Lớp nhận dạy', pills(`${pill('Lớp 6', true)}${pill('Lớp 7', true)}${pill('Lớp 8', true)}${pill('Lớp 9', true)}${pill('Lớp 10 đến 12')}${pill('Lớp 1 đến 5')}`), 'Lớp 1 đến 5: không nhận dạy thêm các môn trong chương trình. Chỉ nhận nghệ thuật, thể dục thể thao, kỹ năng sống và nội dung ngoài chương trình (ngoại ngữ tăng cường, STEM).'),
  group('Hình thức', pills(`${pill('Tại nhà học sinh', true, 'home')}${pill('Online', true, 'video')}${pill('Tại nhà gia sư')}`)),
  field('Khu vực nhận dạy tại nhà', 'Cầu Giấy, Yên Hoà, Nghĩa Đô', { icon: 'pin', hint: 'Chọn phường. Phụ huynh ở khu vực khác chỉ thấy gói online.' }),
  field('Giới thiệu', 'Cô tốt nghiệp Sư phạm Toán, dạy kèm học sinh trung học cơ sở từ năm 2020. Cô dạy chắc phần nền trước khi luyện đề.', { area: true, hint: 'Không ghi số điện thoại, Zalo hay link ngoài. 80 đến 600 chữ.' }),
  row(10, `${field('Bắt đầu dạy từ năm', '2020', { extra: 'flex: 1 1 0; min-width: 0' })}${field('Bằng cấp cao nhất', 'Cử nhân', { icon: 'down', extra: 'flex: 1 1 0; min-width: 0' })}`, 'align-items: flex-start'),
  field('Trường, ngành', 'Sư phạm Toán'),
  btn('Tiếp tục: Xác minh', 'primary', 'GS3-XacMinh.dc.html'),
].join('\n');

const chon = (on, t, s, more = '') => `<div style="display: flex; align-items: flex-start; gap: 12px; padding: 14px; border-radius: 16px; border: 2px solid ${on ? C.accent : C.line}; background: ${C.surface}">${radio(on)}<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: ${more ? 10 : 2}px"><div style="display: flex; flex-direction: column; gap: 2px"><div style="font-size: 16px; line-height: 1.35; font-weight: 600">${t}</div><div style="font-size: 13px; line-height: 1.45; color: ${C.muted}">${s}</div></div>${more}</div></div>`;
const tep = (t, s) => `<div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: ${C.fill}">${ic('up', 18, C.muted, 2)}<div style="flex: 1 1 0; min-width: 0"><div style="font-size: 14px; font-weight: 600; line-height: 1.35">${t}</div><div style="font-size: 12px; color: ${C.muted}; line-height: 1.35">${s}</div></div>${ic('check', 18, C.good, 2.4)}</div>`;

export const GS3 = () => [
  sheetbar('Xác minh', 'Lưu nháp', 'GS2-HoSo.dc.html'),
  steps(3, 5, 'Xác minh'),
  small('Giấy tờ chỉ người duyệt xem. Hồ sơ chỉ hiện kết quả: Đã xác minh danh tính, Có đăng ký kinh doanh.', 'font-size: 15px'),
  sec('1. Danh tính', chip('Đã xong', 'good', 'check')),
  card(`${btn('Xác thực điện tử bằng VNeID', 'soft', '', { sm: true, icon: 'shield' })}${small('App cần họ tên, ngày sinh và số định danh cá nhân. Hoặc chụp hai mặt căn cước và một ảnh chân dung.')}${tep('Căn cước mặt trước, mặt sau', '2 ảnh · gửi 02/12/2026')}${tep('Ảnh chân dung đang cầm căn cước', '1 ảnh')}`),
  sec('2. Đăng ký kinh doanh'),
  small('Dạy thêm ngoài nhà trường có thu tiền phải đăng ký kinh doanh, kể cả kèm một học sinh tại nhà hay online. Chọn đúng trường hợp của thầy cô.'),
  chon(true, 'Tôi có hộ kinh doanh hoặc doanh nghiệp', 'Tự đứng tên dạy thêm', `${field('Mã số thuế', '[MÃ SỐ THUẾ]')}${tep('Giấy chứng nhận đăng ký hộ kinh doanh', '1 file PDF')}`),
  chon(false, 'Tôi dạy cho một trung tâm đã đăng ký', 'Ghi tên và mã số thuế của trung tâm, kèm giấy xác nhận'),
  chon(false, 'Tôi chưa đăng ký', 'Hồ sơ vẫn lưu nhưng chưa hiện cho phụ huynh. Xem hướng dẫn đăng ký hộ kinh doanh'),
  sec('3. Dạy ở trường phổ thông'),
  group('Thầy cô có đang dạy ở trường phổ thông nào không?', pills(`${pill('Không', true)}${pill('Có')}`), 'Nếu có, ghi tên trường và lớp đang dạy: app không hiện hồ sơ cho học sinh của chính các lớp đó, và thầy cô cần báo cáo Hiệu trưởng trước khi dạy thêm ngoài trường.'),
  sec('4. Bằng cấp', small('không bắt buộc')),
  card(`${tep('Bằng cử nhân Sư phạm Toán', '1 ảnh')}${linkbtn('Thêm bằng cấp, chứng chỉ')}`),
  row(12, `${tick(true)}${txt('Tôi cam kết thông tin và giấy tờ trên là đúng, và đồng ý để Misa Misu dùng chúng cho việc xác minh.', 14)}`, 'align-items: flex-start'),
  btn('Tiếp tục: Gói dạy', 'primary', 'GS4-GoiDay.dc.html'),
].join('\n');

export const GS4 = () => [
  sheetbar('Gói dạy', 'Lưu nháp', 'GS3-XacMinh.dc.html'),
  steps(4, 5, 'Gói dạy'),
  small('Mỗi gói là một lời mời cụ thể: dạy gì, mấy buổi, bao nhiêu tiền. Phụ huynh chọn một gói khi gửi yêu cầu.', 'font-size: 15px'),
  card(list([
    item({ left: ico('tag', C.accentSoft, C.accent), t: 'Buổi học thử', s: '1 buổi · 90 phút · 150.000đ', right: chev() }),
    item({ left: ico('tag', C.accentSoft, C.accent), t: 'Toán 7 nền tảng', s: '8 buổi mỗi tháng · tại nhà · 2.400.000đ/tháng', right: chev() }),
  ]), 'padding: 8px 16px'),
  sec('Gói mới'),
  card([
    field('Tên gói', 'Ôn kiểm tra học kì'),
    row(10, `${field('Môn', 'Toán', { icon: 'down', extra: 'flex: 1 1 0; min-width: 0' })}${field('Lớp', 'Lớp 7', { icon: 'down', extra: 'flex: 1 1 0; min-width: 0' })}`, 'align-items: flex-start'),
    group('Hình thức', pills(`${pill('Tại nhà học sinh')}${pill('Online', true)}${pill('Tại nhà gia sư')}`)),
    group('Số học sinh', pills(`${pill('Kèm 1 học sinh', true)}${pill('Nhóm 2 đến 4')}`)),
    row(10, `${field('Số buổi', '6', { extra: 'flex: 1 1 0; min-width: 0' })}${field('Mỗi buổi', '90 phút', { icon: 'down', extra: 'flex: 1 1 0; min-width: 0' })}`, 'align-items: flex-start'),
    group('Học phí tính theo', pills(`${pill('Mỗi buổi')}${pill('Mỗi tháng')}${pill('Trọn gói', true)}`)),
    field('Học phí trọn gói', '1.500.000đ', { hint: 'Phụ huynh thấy: 1.500.000đ trọn gói, tức 250.000đ mỗi buổi 90 phút.' }),
    field('Gói này gồm những gì', 'Ôn theo đề cương của trường, 2 đề làm thử có chấm.', { area: true }),
    row(12, `${col(2, `${txt('Cho học thử trước', 16, C.ink, 500)}${small('Phụ huynh được chọn Buổi học thử trước khi vào gói')}`, 'flex: 1 1 0; min-width: 0')}${toggle(true)}`),
    field('Nghỉ và học bù', 'Báo trước 12 giờ thì học bù trong tuần', { icon: 'down' }),
  ].join('')),
  block(`${row(8, `${ic('info', 18, C.muted, 2)}${txt('Gói nào cũng kèm sổ học', 15, C.ink, 600)}`)}${small('Nhận lớp là có Nhật ký học: ghi buổi, giao và chấm bài tập về nhà, báo cáo tháng. Học phí của gói tự tính theo các buổi Đã học.')}`),
  btn('Thêm gói này', 'plain', '', { icon: 'plus' }),
  btn('Tiếp tục: Lịch rảnh', 'primary', 'GS5-LichRanh.dc.html'),
].join('\n');

export const GS5 = () => [
  sheetbar('Lịch rảnh', 'Lưu nháp', 'GS4-GoiDay.dc.html'),
  steps(5, 5, 'Lịch rảnh và gửi duyệt'),
  small('Chạm vào ô để đánh dấu buổi còn nhận học sinh. Buổi đã có lớp trong sổ học tự trừ đi.', 'font-size: 15px'),
  card(`${lichTuan([['Sáng', [0, 0, 0, 0, 0, 0, 2]], ['Chiều', [0, 0, 0, 0, 0, 2, 0]], ['Tối', [1, 2, 1, 2, 0, 0, 0]]])}${row(14, `${row(6, `${dot(C.accent)}${small('còn nhận')}`)}${row(6, `${dot('#B9C4EE')}${small('đã có lớp')}`)}${row(6, `${dot('rgba(60,40,20,.2)')}${small('không dạy')}`)}`)}`),
  group('Giờ cụ thể của buổi còn nhận', card(list([
    item({ t: 'Tối Thứ 3, Thứ 5', s: '19:00 đến 20:30', right: linkbtn('Sửa') }),
    item({ t: 'Chiều Thứ 7', s: '15:00 đến 16:30', right: linkbtn('Sửa') }),
    item({ t: 'Sáng Chủ nhật', s: '9:00 đến 10:30', right: linkbtn('Sửa') }),
  ]), 'padding: 4px 16px')),
  row(12, `${col(2, `${txt('Tạm ngừng nhận học sinh mới', 16, C.ink, 500)}${small('Hồ sơ vẫn hiện, ghi rõ Đã kín lịch')}`, 'flex: 1 1 0; min-width: 0')}${toggle(false)}`),
  sec('Trước khi gửi duyệt'),
  card(list([
    item({ left: ico('check', C.goodSoft, C.good), t: 'Hồ sơ', s: 'Đủ ảnh, môn, lớp, giới thiệu' }),
    item({ left: ico('check', C.goodSoft, C.good), t: 'Xác minh', s: 'Danh tính, hộ kinh doanh, bằng cấp' }),
    item({ left: ico('check', C.goodSoft, C.good), t: 'Gói dạy', s: '3 gói' }),
    item({ left: ico('check', C.goodSoft, C.good), t: 'Lịch rảnh', s: '4 buổi mỗi tuần' }),
  ]), 'padding: 8px 16px'),
  btn('Xem hồ sơ như phụ huynh thấy', 'plain', 'PH2-HoSoGiaSu.dc.html'),
  btn('Gửi duyệt', 'primary', 'GS6-TrangGiaSu.dc.html'),
  block(`${row(8, `${ic('clock', 18, C.starInk, 2)}${txt('Sau khi gửi: Đang chờ duyệt', 15, C.starInk, 600)}`)}${txt('Người duyệt xem giấy tờ và các gói rồi báo qua tin nhắn. Trong lúc chờ thầy cô vẫn sửa được hồ sơ; sửa phần Xác minh thì phải duyệt lại.', 13, C.starInk)}`, C.starSoft),
].join('\n');

const yeuCau = (lop, goiTen, chiTiet, loi, moi, href = '') => card(`${row(8, `${txt(lop, 16, C.ink, 600, 'flex: 1 1 0; min-width: 0')}${moi ? chip(moi, 'accent') : ''}`)}${small(goiTen)}${col(5, chiTiet.map(([i, t]) => line2(i, t)).join(''))}${loi ? `<div style="font-size: 14px; line-height: 1.45; color: ${C.ink}; background: ${C.fill}; border-radius: 12px; padding: 10px 12px">${loi}</div>` : ''}${btn('Xem và trả lời', 'soft', href, { sm: true })}`);

export const GS6 = () => [
  row(12, `${ava('MA', 2, 48)}${col(2, `${txt('Cô Minh Anh', 18, C.ink, 700)}${row(6, `${dot('#138A43')}${small('Hồ sơ đang hiện cho phụ huynh')}`)}`, 'flex: 1 1 0; min-width: 0')}${iconBtn('gear', 'Cài đặt tài khoản')}`, 'margin-top: 4px'),
  h1('Yêu cầu'),
  pills(`${pill('Mới 2', true)}${pill('Đang học thử 1')}${pill('Đã đóng')}`),
  yeuCau('Phụ huynh có con lớp 7', 'Toán 7 nền tảng · bắt đầu bằng buổi học thử', [['home', 'Tại nhà · Yên Hoà'], ['cal', 'Thứ 3, Thứ 5 · 19:00 · từ 22/12']], 'Con học khá phần đại số, yếu hình học. Nhà muốn con chắc phần tam giác bằng nhau trước kiểm tra học kì.', 'Mới · 18:42', 'GS7-NhanYeuCau.dc.html'),
  yeuCau('Phụ huynh có con lớp 9', 'Ôn kiểm tra học kì · vào gói luôn', [['video', 'Online'], ['cal', 'Thứ 7 · 15:00 · từ 19/12']], '', 'Mới · hôm qua'),
  small('Yêu cầu quá 3 ngày chưa trả lời sẽ tự huỷ và tính vào Tỉ lệ trả lời trên hồ sơ.'),
  sec('Học sinh của tôi', linkbtn('Xem cả 9')),
  card(list([
    item({ left: ava('L7', 1, 44), t: 'Nhật ký học Toán · lớp 7', s: 'Buổi tới: Thứ 3 19:00 · 1 bài mới nộp', right: chev() }),
    item({ left: ava('L8', 3, 44), t: 'Nhật ký học Toán · lớp 8', s: 'Buổi tới: Thứ 4 19:00 · 1 buổi cần điền', right: chev() }),
    item({ left: ava('L6', 5, 44), t: 'Nhật ký học Toán · lớp 6', s: 'Buổi tới: Thứ 7 9:00', right: chev() }),
  ]), 'padding: 8px 16px'),
  small('Mỗi dòng mở đúng sổ học của học sinh đó: ba tab Buổi học, Bài tập, Báo cáo như hiện nay.'),
  sec('Tháng 12'),
  `<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">${[['31 buổi', 'đã dạy, 3 buổi cần điền'], ['6 trên 9 nhà', 'đã chuyển học phí']].map(([n, t]) => `<div style="background: ${C.surface}; border: 1px solid ${C.line}; border-radius: 16px; padding: 14px"><div style="font-size: 20px; font-weight: 700; line-height: 1.25">${n}</div><div style="font-size: 13px; line-height: 1.4; color: ${C.muted}">${t}</div></div>`).join('')}</div>`,
  nav(NAV_GIA_SU, 0),
].join('\n');

export const GS7 = () => [
  topbar('Yêu cầu', 'GS6-TrangGiaSu.dc.html'),
  col(4, `${h1('Phụ huynh có con lớp 7')}${small('Gửi hôm nay 18:42 · còn 3 ngày để trả lời', 'font-size: 15px')}`),
  card(list([
    item({ left: ico('tag', C.accentSoft, C.accent), t: 'Toán 7 nền tảng', s: '2 buổi mỗi tuần · 90 phút · 2.400.000đ/tháng' }),
    item({ left: ico('star', C.starSoft, C.starInk), t: 'Bắt đầu bằng buổi học thử', s: '150.000đ · Thứ 3, 22/12 · 19:00' }),
    item({ left: ico('home'), t: 'Tại nhà học sinh', s: 'Yên Hoà. Địa chỉ hiện sau khi nhận lớp' }),
    item({ left: ico('cal'), t: 'Thứ 3 và Thứ 5 · 19:00 đến 20:30', s: 'Cả hai buổi thầy cô đang để trống' }),
  ]), 'padding: 8px 16px'),
  group('Lời nhắn của phụ huynh', `<div style="font-size: 15px; line-height: 1.5; background: ${C.surface}; border: 1px solid ${C.line}; border-radius: 16px; padding: 14px 16px">Con học khá phần đại số, yếu hình học. Nhà muốn con chắc phần tam giác bằng nhau trước kiểm tra học kì.</div>`),
  block(`${txt('Nhận lớp thì', 15, C.ink, 600)}${line2('check', 'Thầy cô thấy tên học sinh, địa chỉ và số điện thoại của phụ huynh')}${line2('check', 'Phụ huynh thấy số điện thoại của thầy cô')}${line2('check', 'Một sổ Nhật ký học Toán được tạo, buổi học thử vào lịch của hai bên')}`),
  btn('Nhận lớp', 'good', 'GS6-TrangGiaSu.dc.html', { icon: 'check' }),
  btn('Đề xuất giờ khác', 'plain', '', { icon: 'clock' }),
  btn('Không nhận được', 'danger'),
  group('Nếu không nhận, cho phụ huynh biết lý do', pills(`${pill('Đã kín lịch')}${pill('Ngoài khu vực')}${pill('Không hợp lớp, môn')}${pill('Lý do khác')}`), 'Phụ huynh chỉ thấy lý do thầy cô chọn, không thấy gì thêm.'),
].join('\n');

// ---------- vận hành ----------

const kiem = (ok, t, s) => item({ left: ico(ok ? 'check' : 'warn', ok ? C.goodSoft : C.starSoft, ok ? C.good : C.starInk), t, s, top: true });

export const VH1 = () => [
  topbar('Gia đình', ''),
  h1('Duyệt hồ sơ gia sư'),
  pills(`${pill('Chờ duyệt 3', true)}${pill('Cần bổ sung 1')}${pill('Báo cáo 1')}${pill('Đang hiện 27')}`),
  card(`${row(12, `${ava('MA', 2, 56)}${col(2, `${txt('Lê Minh Anh', 17, C.ink, 600)}${small('Toán · lớp 6 đến lớp 9 · gửi duyệt 02/12/2026')}`, 'flex: 1 1 0; min-width: 0')}`)}
${hr()}
${list([
    kiem(true, 'Danh tính khớp', 'Tên trên căn cước trùng tên hồ sơ; ảnh chân dung khớp ảnh căn cước'),
    kiem(true, 'Đăng ký kinh doanh', 'Hộ kinh doanh, ngành giáo dục khác; mã số thuế tra được, đang hoạt động'),
    kiem(true, 'Bằng cấp', 'Cử nhân Sư phạm Toán, bản chụp đọc được'),
    kiem(true, 'Không dạy ở trường phổ thông', 'Tự khai'),
    kiem(false, 'Gói dạy', '3 gói, không có gói dạy môn trong chương trình cho lớp 1 đến 5. Gói Ôn kiểm tra học kì chưa ghi rõ số đề làm thử'),
    kiem(true, 'Giới thiệu', 'Không có số điện thoại, link ngoài, lời hứa điểm số'),
  ])}
${row(8, `${btn('Xem giấy tờ', 'plain', '', { sm: true, grow: true })}${btn('Xem hồ sơ', 'plain', 'PH2-HoSoGiaSu.dc.html', { sm: true, grow: true })}`)}
${field('Ghi chú gửi gia sư', 'Hồ sơ tốt. Cô ghi thêm số đề làm thử ở gói Ôn kiểm tra học kì nhé.', { area: true })}
${btn('Duyệt, cho hiện hồ sơ', 'good', '', { icon: 'check' })}
${row(8, `${btn('Yêu cầu bổ sung', 'plain', '', { sm: true, grow: true })}${btn('Từ chối', 'danger', '', { sm: true, grow: true })}`)}`),
  label('Còn chờ'),
  card(list([
    item({ left: ava('TH', 1, 44), t: 'Trần Thu Hà · Tiếng Anh', s: 'Gửi 05/12 · thiếu đăng ký kinh doanh', right: chev() }),
    item({ left: ava('BL', 5, 44), t: 'Bùi Gia Long · Bóng rổ', s: 'Gửi 08/12 · đủ giấy tờ', right: chev() }),
  ]), 'padding: 8px 16px'),
  label('Báo cáo từ phụ huynh'),
  card(`${row(12, `${ico('flag', C.badSoft, C.bad)}${col(2, `${txt('Gia sư nghỉ 3 buổi không báo', 16, C.ink, 500)}${small('Nhà có con lớp 8 · 09/12 · sổ học ghi 3 buổi Nghỉ liên tiếp')}`, 'flex: 1 1 0; min-width: 0')}`, 'align-items: flex-start')}${row(8, `${btn('Xem sổ liên quan', 'plain', '', { sm: true, grow: true })}${btn('Tạm ẩn hồ sơ', 'danger', '', { sm: true, grow: true })}`)}`),
  small('Người duyệt chỉ xem được giấy tờ xác minh và hồ sơ công khai, không xem được sổ học của nhà khác trừ khi nhà đó gửi báo cáo kèm sổ.'),
].join('\n');

export const MAN = [
  { file: 'Main.dc.html', title: 'Phụ huynh 1 · Tìm gia sư', body: PH1, nhom: 0, link: true },
  { file: 'PH2-HoSoGiaSu.dc.html', title: 'Phụ huynh 2 · Hồ sơ gia sư', body: PH2, nhom: 0, link: true },
  { file: 'PH3-GuiYeuCau.dc.html', title: 'Phụ huynh 3 · Gửi yêu cầu học', body: PH3, nhom: 0, link: true },
  { file: 'PH4-YeuCauCuaNha.dc.html', title: 'Phụ huynh 4 · Yêu cầu của nhà mình', body: PH4, nhom: 0, link: true },
  { file: 'PH5-DaThue.dc.html', title: 'Phụ huynh 5 · Đã thuê: sổ học và học phí', body: PH5, nhom: 0, link: true },
  { file: 'GS1-DangKy.dc.html', title: 'Gia sư 1 · Đăng ký tài khoản', body: GS1, nhom: 1, link: true },
  { file: 'GS2-HoSo.dc.html', title: 'Gia sư 2 · Hồ sơ', body: GS2, nhom: 1, link: true },
  { file: 'GS3-XacMinh.dc.html', title: 'Gia sư 3 · Xác minh', body: GS3, nhom: 1, link: true },
  { file: 'GS4-GoiDay.dc.html', title: 'Gia sư 4 · Gói dạy', body: GS4, nhom: 1, link: true },
  { file: 'GS5-LichRanh.dc.html', title: 'Gia sư 5 · Lịch rảnh và gửi duyệt', body: GS5, nhom: 1, link: true },
  { file: 'GS6-TrangGiaSu.dc.html', title: 'Gia sư 6 · Trang của gia sư', body: GS6, nhom: 1, link: true },
  { file: 'GS7-NhanYeuCau.dc.html', title: 'Gia sư 7 · Nhận yêu cầu', body: GS7, nhom: 1, link: true },
  { file: 'VH1-DuyetHoSo.dc.html', title: 'Vận hành · Duyệt hồ sơ gia sư', body: VH1, nhom: 2, link: true },
];
export const NHOM = ['Phụ huynh: tìm và thuê gia sư', 'Gia sư: đăng ký, hồ sơ, gói dạy, nhận lớp', 'Vận hành: duyệt hồ sơ'];
