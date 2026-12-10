// Danh sách ảnh của bản tổng hợp. tools/tong-hop/chup.mjs đọc file này.
// Mỗi ảnh: { file, ma, vai, man, trangThai, buoc } và vài tuỳ chọn.
//   file       tên file, theo mã mục chính của màn đó (ra anh/<file>-390.webp và anh/<file>-1280.webp)
//   ma         mọi mã mục dùng chung ảnh này (nhiều tính năng nằm trên cùng một màn thì ghi hết vào đây, không chụp trùng)
//   vai        'máy bố mẹ' | 'máy của con' | 'Chế độ cho bé' | 'màn của cô'
//   man        tên màn, hiện dưới ảnh
//   trangThai  trạng thái của màn lúc chụp (mặc định 'có dữ liệu')
//   tt         ảnh một trạng thái khác của màn: đuôi tên file, không dấu (trong, form, sua, xoa, xong, cho-duyet, da-duyet, con, be, co…),
//              ra anh/<file>-390-<tt>.webp; file là mã mục chính, trangThai ghi trạng thái bằng chữ có dấu ('trống', 'form thêm'…)
//   buoc(c, x) các bước để tới màn: cùng cách gọi với các cảnh trong tools/kiem-tra/canh.mjs
//              (c.go, c.hash, c.click, c.check, c.fill, c.files, c.hold), thêm c.doi(ms) để chờ; x.lop(mã sổ) cho mã lớp trong link của cô
//   sua(ls)    sửa dữ liệu thử trước khi mở app (ví dụ đặt mã PIN, biến máy thành máy của con)
//   gio        giờ của máy lúc chụp (mặc định thứ Hai 23/11/2026, 18:30)
//   fb         dùng Firestore giả như các cảnh firebase-… (nhà dùng Firebase mới có link mời, màn mở đầu)
//   in: true   bản in: chụp tờ in ở khổ giấy A4, ra anh/<file>-A4.webp
//   cao: 'man' chỉ chụp đúng một màn hình (mặc định chụp cả trang)
//   toi        tối: chụp ở giao diện tối
//   tam        ảnh thu nhỏ trên thẻ cắt ở đâu: 'day' là phần cuối ảnh (form mở từ dưới lên), một dòng chữ là từ chỗ có dòng chữ đó
// coChu(c, 'chữ') báo lỗi nếu màn không có dòng chữ đó, để biết ngay khi app đổi mà ảnh không còn đúng.
// Thêm ảnh mới: thêm một mục vào ANH rồi chạy `node tools/tong-hop/chup.mjs --chi <file>`.

const MAIN = 'be-cham-ngoan-v1';
const FAM = 'gia01-gia01-gia01-gia01';
const act = (a, attrs = {}) => `[data-act="${a}"]` + Object.entries(attrs).map(([k, v]) => `[data-${k}="${v}"]`).join('');
const M = '#modal ';
const data = ls => JSON.parse(ls[MAIN]);
const sua = f => (ls, x) => { const d = data(ls); f(d, ls, x); ls[MAIN] = JSON.stringify(d); return ls; };

// ---------- dữ liệu thử thêm cho vài màn ----------
// Lịch thi của Su có nội dung và kế hoạch ôn tập (việc ôn tới ngày hiện ở khối Ôn thi).
const coOnThi = d => { Object.assign(d.events['ev-1'], { subj: 'Toán', content: 'Nhân chia số có nhiều chữ số\nPhân số\nHình bình hành',
  plan: [{ t: 'Nhân chia số có nhiều chữ số', d: '2026-11-22', done: true }, { t: 'Phân số', d: '2026-11-23', done: false }, { t: 'Hình bình hành', d: '2026-11-24', done: false }] });
  d.events['ev-thi2'] = { name: 'Kiểm tra học kì I', icon: '📝', kind: 'exam', from: '2026-12-15', kids: ['k-su'], subj: 'Tiếng Việt', content: 'Luyện từ và câu\nTập làm văn', plan: [] }; };
// Cô Trang vừa giao một bài trong sổ Toán của Su.
const coBaiCo = (d, ls) => { const k = 'misa-misu-so:lop-' + d.paid['lop-k-su-1'].code, so = JSON.parse(ls[k]);
  so.tasks = { ...(so.tasks || {}), 'hw-thu': { title: 'Bài tập trang 12, 13', notes: 'Làm hết bài 1 đến bài 4', due: '2026-11-26', steps: [], links: [], files: [], at: '2026-11-23T03:00:00.000Z' } };
  ls[k] = JSON.stringify(so); };
// Nhà có mã PIN và máy này là máy của Su.
const mayCuaSu = (d, ls, { pinHash, PIN }) => { d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-su' }); };
const mayCon = sua((d, ls, x) => { mayCuaSu(d, ls, x); coOnThi(d); coBaiCo(d, ls); });
// Hôm qua (Chủ nhật 22/11) Su quên đóng dấu việc đọc sách.
const mayConNgayCu = sua((d, ls, x) => { mayCuaSu(d, ls, x); const su = d.done['2026-11-22']['k-su']; delete su['mau-doc-sach-30-phut']; delete su['mau-doc-sach-30-phut~r']; });
// Mai (24/11) nghỉ cả học chính lẫn học thêm.
const maiNghi = sua(d => { d.events['ev-nghi'] = { name: 'Nghỉ học', icon: '🏖️', kind: 'holiday', off: 'both', from: '2026-11-24', kids: [] }; });
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const trang = n => ({ name: `trang${n}.png`, mimeType: 'image/png', buffer: png });

// ---------- đoạn đường dùng lại ----------
const moCheDoBe = async (c, kid = 'k-su') => { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('km-open')); if (kid) await c.click(act('km-kid', { kid })); };
const tabCon = (c, v) => c.check(`#km input[name="kmtab"][value="${v}"]`);
// Máy của Su: con xin đóng dấu việc ngày cũ, xin thêm việc làm thêm, báo việc tự do, mua thời gian; rồi bố nhập mã PIN.
const conXinRoiBoMo = async c => {
  await c.go('/');
  await c.click('#km ' + act('km-day', { d: '2026-11-22' }));
  await c.click('#km ' + act('late-ask'), { nth: 0 });
  await c.click('#km ' + act('km-day', { d: '2026-11-23' }));
  await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' }));
  await c.fill({ '#ename': 'Rửa xe đạp', '#emoney': '8000' });
  await c.click(M + act('extra-ask'));
  await c.click('#km ' + act('job-form', { kid: 'k-su' }));
  await c.fill({ '#jname': 'Rửa xe giúp bố', '#jmoney': '15000' });
  await c.click(M + act('job-ask'));
  await tabCon(c, 'acct');
  await c.click('#km ' + act('buy-form', { id: 'gia-choi-game' }));
  await c.check('#modal input[name="bmins"][value="60"]');
  await c.click(M + act('buy-ok'));
  await c.click(M + act('close'));
  await c.click('#km ' + act('role-parent'));
  await c.fill({ '#pin': '1234' });
  await c.click(M + act('pin-ok'));
};
const coChu = async (c, chu) => { if (!(await c.eval(t => document.body.innerText.toLowerCase().includes(t.toLowerCase()), chu))) c.st.errs.push(`màn không có chữ "${chu}"`); };
// Mở hết các buổi đang gập của màn Hôm nay (mỗi lần bấm app vẽ lại màn nên phải tìm lại nút).
const moHetBuoi = async c => { for (let i = 0; i < 8; i++) if (!(await c.click('#app [data-act="slot-toggle"][aria-expanded="false"]', { optional: true }))) break; };
const BM = 'máy bố mẹ', MC = 'máy của con', BE = 'Chế độ cho bé', CO = 'màn của cô';

export const ANH = [
  // ---------- Hôm nay ----------
  { file: 'HN-01', ma: ['HN-01', 'HN-02', 'HN-03', 'HN-04', 'HN-05', 'HN-07', 'HN-11', 'HN-12', 'HN-14', 'HN-24', 'TK-16', 'GC-01', 'GC-03', 'GC-09', 'GC-10', 'GC-11', 'GC-13', 'GC-14'], vai: BM, man: 'Hôm nay của Su',
    async buoc(c) { await c.go('/#hom-nay'); } },
  { file: 'HN-15', ma: ['HN-15', 'HN-16', 'HN-19', 'HN-21', 'HN-22', 'HN-23', 'TK-17', 'GC-05', 'QD-03'], vai: BM, man: 'Hôm nay của Su, mở hết các buổi', trangThai: 'mở hết các buổi', tam: 'Buổi sáng',
    async buoc(c) { await c.go('/#hom-nay'); await moHetBuoi(c); } },
  { file: 'HN-04', ma: ['HN-04', 'HN-05', 'HN-06', 'HN-07', 'HN-08', 'HN-09', 'HN-10'], vai: BM, man: 'Hôm nay: Hãy thêm thời gian và Chờ bố duyệt', trangThai: 'con vừa xin, vừa báo, vừa mua', sua: mayConNgayCu,
    async buoc(c) { await conXinRoiBoMo(c); } },
  { file: 'HN-06', ma: ['HN-06'], vai: BM, man: 'Form duyệt việc tự do con báo', sua: mayConNgayCu,
    async buoc(c) { await conXinRoiBoMo(c); await c.click(act('job-review'), { nth: 0 }); } },
  { file: 'HN-08', ma: ['HN-08'], vai: BM, man: 'Form duyệt việc làm thêm con xin', sua: mayConNgayCu,
    async buoc(c) { await conXinRoiBoMo(c); await c.click(act('extra-review'), { nth: 0 }); } },
  { file: 'HN-13', ma: ['HN-13'], vai: BM, man: 'Hôm nay của Su có khối Ôn thi', trangThai: 'có việc ôn tới ngày', sua: sua(coOnThi), tam: 'Ôn thi',
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Ôn thi'); } },
  { file: 'HN-17', ma: ['HN-17'], vai: BM, man: 'Hôm nay, tối trước ngày nghỉ', trangThai: 'mai nghỉ cả hai', sua: maiNghi, tam: 'Không cần làm',
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Không cần làm'); } },
  { file: 'HN-18', ma: ['HN-18'], vai: BM, man: 'Hôm nay xem ngày nghỉ 24/11', trangThai: 'ngày nghỉ cả hai', sua: maiNghi,
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('day-set', { d: '2026-11-24' })); } },
  { file: 'HN-20', ma: ['HN-20', 'QD-13'], vai: BM, man: 'Hỏi đã đọc gì, bao nhiêu trang',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut' })); await coChu(c, 'bao nhiêu trang'); } },
  { file: 'HN-21', ma: ['HN-21', 'QD-06'], vai: BM, man: 'Việc thích làm đang khoá: còn phải làm gì',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('fun-need')); } },
  { file: 'HN-25', ma: ['HN-25', 'TK-14'], vai: BM, man: 'Màn chúc mừng', cao: 'man',
    async buoc(c) { await c.go('/#hom-nay'); await moHetBuoi(c);
      for (const id of ['hw-lesson', 'hw-school', 'mau-tu-giac-hoan-thanh-bai-tap', 'mau-hoan-thanh-bai-tap-o-lop', 'mau-tu-chuan-bi-cat-cap', 'mau-don-ban-hoc', 'mau-chuan-bi-sach-vo-cho-buoi-hoc-them-hom-sau', 'mau-khong-ken-an', 'mau-gap-chan-don-giuong', 'mau-danh-rang-rua-mat'])
        await c.click(act('tick', { kid: 'k-su', chore: id }), { optional: true });
      await c.doi(900);
      if (!(await c.eval(() => !!document.querySelector('.celebrate')))) c.st.errs.push('chưa hiện màn chúc mừng'); } },
  { file: 'HN-26', ma: ['HN-26'], vai: BM, man: 'Thêm việc nhanh', tam: 'day',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('quick-add'), { nth: 0 }); await c.fill({ '#qname': 'Tưới cây' }); } },
  { file: 'HN-27', ma: ['HN-27'], vai: BM, man: 'Menu ⋯ của Hôm nay',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); } },
  { file: 'HN-28', ma: ['HN-28', 'HT-11'], vai: BM, man: 'Form ngày nghỉ',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('dayoff-form')); } },
  { file: 'HN-29', ma: ['HN-29'], vai: BM, man: 'Xem cả tuần',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('today-mode', { v: 'week' })); } },
  { file: 'HN-30', ma: ['HN-30', 'HN-31', 'HN-32', 'HN-33', 'HN-34'], vai: BM, man: 'Bản tin sáng', gio: '2026-11-24T07:15:00+07:00',
    sua: sua(d => { const y = d.done['2026-11-23'] ||= {}, su = y['k-su'] ||= {}; su['mau-doc-sach-30-phut'] = 10000; su['mau-doc-sach-30-phut~r'] = { what: 'Dế Mèn phiêu lưu ký', pages: 32 }; su['mau-hut-bui'] = 10000; }),
    async buoc(c) { await c.go('/'); } },

  // ---------- Học tập ----------
  { file: 'HT-01', ma: ['HT-01', 'HT-04'], vai: BM, man: 'Học tập › Trên lớp › Bài tập (Cả nhà)',
    async buoc(c) { await c.go('/#lich-hoc'); } },
  { file: 'HT-02', ma: ['HT-02', 'HT-03'], vai: BM, man: 'Form bài tập',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('task-form', { id: 't2' })); } },
  { file: 'HT-05', ma: ['HT-05', 'HT-06', 'GC-10'], vai: BM, man: 'Thời khoá biểu của Su',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.check('input[name="truong"][value="tkb"]'); } },
  { file: 'HT-07', ma: ['HT-07'], vai: BM, man: 'Form thời khoá biểu',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.check('input[name="truong"][value="tkb"]'); await c.click(act('page-add')); } },
  { file: 'HT-08', ma: ['HT-08'], vai: BM, man: 'Con chưa có thời khoá biểu: gợi ý dùng bản có sẵn', trangThai: 'chưa có thời khoá biểu', sua: sua(d => { delete d.timetables['k-su']; }),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.check('input[name="truong"][value="tkb"]'); } },
  { file: 'HT-09', ma: ['HT-09', 'HT-10'], vai: BM, man: 'Mốc năm học (Cả nhà)',
    async buoc(c) { await c.go('/#lich-hoc'); await c.check('input[name="truong"][value="moc"]'); } },
  { file: 'HT-10', ma: ['HT-10'], vai: BM, man: 'Khung năm học có sẵn',
    async buoc(c) { await c.go('/#lich-hoc'); await c.check('input[name="truong"][value="moc"]'); await c.click(act('year-form')); } },
  { file: 'HT-12', ma: ['HT-12', 'HT-13', 'HT-14', 'HT-15'], vai: BM, man: 'Tab Thi của Su', sua: sua(coOnThi),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('learn-tab', { v: 'thi' })); } },
  { file: 'HT-13', ma: ['HT-12', 'HT-13'], vai: BM, man: 'Form lịch thi', sua: sua(coOnThi),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('learn-tab', { v: 'thi' })); await c.click(act('exam-form', { id: 'ev-1' })); } },
  { file: 'HT-20', ma: ['HT-20', 'HT-24', 'HT-17', 'HT-19', 'HT-18'], vai: BM, man: 'Học tập › Học thêm (Cả nhà)', sua: sua(coBaiCo),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); } },
  { file: 'HT-16', ma: ['HT-16', 'HT-20'], vai: BM, man: 'Học tập › Học thêm của Su', sua: sua(coBaiCo),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('learn-tab', { v: 'hoc-them' })); } },
  { file: 'HT-17', ma: ['HT-16', 'HT-17'], vai: BM, man: 'Form buổi học thêm',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('learn-tab', { v: 'hoc-them' })); await c.click(act('lesson-form') + '[data-id]', { nth: 0 }); } },
  { file: 'HT-18', ma: ['HT-18', 'HT-22'], vai: BM, man: 'Form sổ học',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); await c.click(act('so-menu')); await c.click(M + act('cls-form')); } },
  { file: 'HT-19', ma: ['HT-19'], vai: BM, man: 'Link cho các cô',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await c.click(act('cls-links')); } },
  { file: 'HT-21', ma: ['HT-21', 'HT-22', 'HT-23', 'HT-25'], vai: BM, man: 'Trang sổ Tiếng Việt của Su',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); } },
  { file: 'HT-26', ma: ['HT-26', 'IN-05'], vai: BM, man: 'Menu ⋯ của trang sổ',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); await c.click(act('so-menu')); } },
  { file: 'HT-27', ma: ['HT-27'], vai: BM, man: 'Bài cô giao: xem cô dặn gì, nộp hộ', sua: sua(coBaiCo),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await c.click('[data-act="hw-view"][data-id$="~hw-thu"]'); } },

  // ---------- Tài khoản ----------
  { file: 'TK-01', ma: ['TK-01', 'TK-03', 'TK-09', 'TK-11', 'TK-12'], vai: BM, man: 'Tài khoản của Su (Ghi cho con: Phạt)',
    async buoc(c) { await c.go('/#tai-khoan'); } },
  { file: 'TK-15', ma: ['TK-15', 'GD-03'], vai: BM, man: 'Form thông tin của con còn tính thưởng đủ tuần', trangThai: 'con còn tính thưởng đủ tuần', sua: sua(d => { delete d.kids['k-sa'].dayFrom; }),
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('kid-form', { id: 'k-sa' })); await coChu(c, 'Thưởng đủ tuần'); } },
  { file: 'TK-04', ma: ['TK-04'], vai: BM, man: 'Tài khoản: Thưởng thêm',
    async buoc(c) { await c.go('/#tai-khoan'); await c.check('input[name="akind"][value="bonus"]'); } },
  { file: 'TK-05', ma: ['TK-05', 'TK-06', 'TK-08'], vai: BM, man: 'Tài khoản: Chi tiêu',
    async buoc(c) { await c.go('/#tai-khoan'); await c.check('input[name="akind"][value="spend"]'); } },
  { file: 'TK-07', ma: ['TK-07'], vai: BM, man: 'Phiếu Một ngày không làm việc nhà: chọn ngày nghỉ', tam: 'day',
    async buoc(c) { await c.go('/#tai-khoan'); await c.check('input[name="akind"][value="spend"]'); await c.click(act('acct-preset', { id: 'gia-mot-ngay-khong-lam-viec-nha' })); } },
  { file: 'TK-10', ma: ['TK-10'], vai: BM, man: 'Khớp số dư',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-menu')); await c.click(M + act('bal-form')); } },
  { file: 'TK-11', ma: ['TK-11'], vai: BM, man: 'Form mục tiêu tiết kiệm',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('goal-form', { id: 'g1' })); } },

  // ---------- Quy định ----------
  { file: 'QD-01', ma: ['QD-01', 'QD-02', 'QD-03', 'QD-04', 'QD-05', 'QD-06', 'QD-14', 'QD-16', 'QD-17', 'QD-18', 'QD-19', 'GC-06'], vai: BM, man: 'Quy định',
    async buoc(c) { await c.go('/#quy-dinh'); } },
  { file: 'QD-07', ma: ['QD-07', 'QD-08', 'GC-04'], vai: BM, man: 'Form việc nhà',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-checklist-truoc-khi-di-ngu' })); } },
  { file: 'QD-09', ma: ['QD-09', 'QD-10', 'QD-11', 'QD-12', 'QD-13'], vai: BM, man: 'Form việc nhà: Thêm tuỳ chọn', trangThai: 'mở Thêm tuỳ chọn',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-doc-sach-30-phut' })); await c.eval(() => { for (const d of document.querySelectorAll('#modal details')) d.open = true; }); await c.cho(800); } },
  { file: 'QD-15', ma: ['QD-15', 'QD-17'], vai: BM, man: 'Form mục giá (Phạt)',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-form', { id: 'gia-noi-tuc' })); } },
  { file: 'QD-20', ma: ['QD-20'], vai: BM, man: 'Quy định của nhà mới: gợi ý thêm các mục của bảng mẫu', trangThai: 'nhà mới (Firestore giả)', fb: () => ({}),
    async buoc(c) { await c.go('/'); await c.click('[data-setup="new"]'); await c.click(act('kid-form'), { nth: 0 }); await c.fill({ '#kname': 'Bin' }); await c.click(M + act('kid-save')); await c.hash('#quy-dinh'); await coChu(c, 'Bảng mẫu'); } },
  { file: 'QD-21', ma: ['QD-21'], vai: BM, man: 'Cập nhật theo bảng mẫu: Xem thay đổi', trangThai: 'bảng mẫu có bản mới',
    sua: sua(d => { d.kids['k-sa'].tableVer = 1; d.kids['k-sa'].name = 'Sa'; delete d.kids['k-sa'].dayFrom; d.chores['mau-lau-ban'].money = 1000; d.rewards['gia-noi-nong'].price = 5000; }),
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('table-update')); } },

  { file: 'QD-22', ma: ['QD-22'], vai: BM, man: 'Quy định gợi ý Chuyển sang việc phải làm', trangThai: 'nhà chưa có việc phải làm',
    sua: sua(d => { for (const c of Object.values(d.chores)) if ((c.kind || 'must') === 'must' && !c.money) c.money = 2000; }),
    async buoc(c) { await c.go('/#quy-dinh'); await coChu(c, 'Chuyển sang việc phải làm'); } },

  // ---------- Gia đình ----------
  { file: 'GD-01', ma: ['GD-01', 'GD-06', 'GD-08', 'GD-12', 'GD-13', 'GD-14', 'DL-01'], vai: BM, man: 'Gia đình',
    async buoc(c) { await c.go('/#gia-dinh'); } },
  { file: 'GD-02', ma: ['GD-02', 'GD-03', 'GD-04', 'GD-05'], vai: BM, man: 'Form thông tin của con',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('kid-form', { id: 'k-su' })); } },
  { file: 'GD-06', ma: ['GD-06'], vai: BM, man: 'Form Các con ở đâu',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('stay-form')); } },
  { file: 'GD-08', ma: ['GD-08'], vai: BM, man: 'Đặt mã PIN bố mẹ', tam: 'day',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('pin-set')); } },
  { file: 'GD-10', ma: ['GD-10', 'GD-08'], vai: BM, man: 'Gia đình khi nhà đã có mã PIN', trangThai: 'nhà có mã PIN', tam: 'Chia sẻ và máy của con',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('pin-set')); await c.fill({ '#pin': '1234' }); await c.click(M + act('pin-ok')); } },
  { file: 'GD-14', ma: ['GD-14'], vai: BM, man: 'Nạp lịch gia đình',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('seed-form')); } },
  { file: 'GD-07', ma: ['GD-07', 'GD-09', 'GD-11'], vai: BM, man: 'Gia đình khi nhà dùng Firebase: link mời, link cho máy của con', trangThai: 'nhà dùng Firebase (Firestore giả)', tam: 'Chia sẻ và máy của con',
    fb: ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM),
    async buoc(c) { await c.go(`/?gd=${FAM}#gia-dinh`); } },
  { file: 'GD-15', ma: ['GD-15'], vai: BM, man: 'Nhà mới chưa có con', trangThai: 'chưa có con', fb: () => ({}),
    async buoc(c) { await c.go('/'); await c.click('[data-setup="new"]'); } },

  // ---------- Màn của con ----------
  { file: 'CN-01', ma: ['CN-01'], vai: BE, man: 'Chế độ cho bé: chọn bạn nào',
    async buoc(c) { await moCheDoBe(c, null); } },
  { file: 'CN-02', ma: ['CN-02'], vai: 'máy chưa chọn', man: 'Máy này của ai?', trangThai: 'nhà có mã PIN, máy chưa chọn',
    sua: sua((d, ls, { pinHash, PIN }) => { d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; }),
    async buoc(c) { await c.go('/'); } },
  { file: 'CN-06', ma: ['CN-03', 'CN-05', 'CN-06', 'CN-07', 'CN-10', 'CN-11', 'CN-12', 'CN-13', 'CN-14', 'CN-15', 'CN-16', 'CN-18', 'CN-19', 'CN-20'], vai: MC, man: 'Tab Hôm nay của con (Su)', sua: mayCon,
    async buoc(c) { await c.go('/'); await coChu(c, 'Cô mới giao bài'); await coChu(c, 'Ôn thi'); } },
  { file: 'CN-04', ma: ['CN-04'], vai: MC, man: 'Nút Bố mẹ: nhập mã PIN', sua: mayCon, tam: 'day',
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('role-parent')); } },
  { file: 'CN-07', ma: ['CN-07', 'CN-08'], vai: MC, man: 'Con xem lại Chủ nhật 22/11 và xin đóng dấu', trangThai: 'có việc chờ bố duyệt', sua: mayConNgayCu,
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('km-day', { d: '2026-11-22' })); await c.click('#km ' + act('late-ask'), { nth: 0 }); } },
  { file: 'CN-09', ma: ['CN-09'], vai: MC, man: 'Tab Hôm nay của con sau khi mua thời gian', trangThai: 'chờ bố thêm thời gian', sua: mayCon, cao: 'man',
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' })); await c.click(M + act('buy-ok')); await c.click(M + act('close')); await tabCon(c, 'today'); await coChu(c, 'Chờ bố thêm thời gian'); } },
  { file: 'CN-16', ma: ['CN-16'], vai: MC, man: 'Con báo thành tích', sua: mayCon,
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('merit-open', { kid: 'k-su' })); } },
  { file: 'CN-17', ma: ['CN-17'], vai: MC, man: 'Con báo việc tự do đã làm', sua: mayCon,
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('job-form', { kid: 'k-su' })); await c.fill({ '#jname': 'Rửa xe giúp bố', '#jmoney': '15000' }); } },
  { file: 'CN-18', ma: ['CN-18'], vai: MC, man: 'Con xin thêm việc làm thêm', sua: mayCon,
    async buoc(c) { await c.go('/'); await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' })); await c.fill({ '#ename': 'Rửa xe đạp', '#emoney': '8000' }); } },
  { file: 'CN-19', ma: ['CN-19'], vai: MC, man: 'Con xin thêm việc thích làm', sua: mayCon,
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('fun-form', { kid: 'k-su' })); await c.fill({ '#fname': 'Vẽ tranh' }); } },
  { file: 'CN-21', ma: ['CN-21', 'CN-22'], vai: MC, man: 'Tab Học tập của con: Trên lớp › Bài tập', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); } },
  { file: 'CN-22', ma: ['CN-22'], vai: MC, man: 'Con tự thêm bài', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('task-form'), { nth: 0 }); } },
  { file: 'CN-23', ma: ['CN-23'], vai: MC, man: 'Tab Học tập của con: Học thêm', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' })); } },
  { file: 'CN-24', ma: ['CN-24'], vai: MC, man: 'Con xem cô dặn gì', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' })); await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]'); } },
  { file: 'CN-25', ma: ['CN-25'], vai: MC, man: 'Nộp bài: đã tải lên 2 trang, chưa bấm Nộp bài', trangThai: 'đã chọn 2 file', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' })); await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]'); await c.files('#sub-file', [trang(1), trang(2)]); } },
  { file: 'CN-27', ma: ['CN-27'], vai: MC, man: 'Tab Học tập của con: Thi', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'thi' })); } },
  { file: 'CN-28', ma: ['CN-28', 'CN-29', 'CN-30', 'CN-20'], vai: MC, man: 'Tab Tài khoản của con', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); } },
  { file: 'CN-29', ma: ['CN-29'], vai: MC, man: 'Con mua thời gian: chọn số phút muốn mua', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-choi-game' })); await c.check('#modal input[name="bmins"][value="60"]'); } },
  { file: 'CN-31', ma: ['CN-31'], vai: MC, man: 'Bản tin của con', gio: '2026-11-24T07:15:00+07:00',
    sua: sua((d, ls, x) => { mayCuaSu(d, ls, x); ((d.done['2026-11-23'] ||= {})['k-su'] ||= {})['mau-hut-bui'] = 10000;
      d.ledger['l-ok'] = { kid: 'k-su', kind: 'bonus', note: 'Được cô khen', icon: '👏', amount: 5000, at: '2026-11-23T12:00:00.000Z', okAt: '2026-11-23T13:00:00.000Z' }; }),
    async buoc(c) { await c.go('/'); } },

  // ---------- Màn của cô ----------
  { file: 'CO-01', ma: ['CO-01', 'CO-02', 'CO-04', 'CO-05'], vai: CO, man: 'Màn của cô: tab Buổi học (sổ Tiếng Việt của Su)',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); } },
  { file: 'CO-03', ma: ['CO-03'], vai: CO, man: 'Màn của cô khi con vừa nộp bài', trangThai: 'có bài mới nộp', sua: mayCon,
    async buoc(c, { lop }) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' })); await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]');
      await c.files('#sub-file', [trang(1), trang(2)]); await c.click(M + act('task-done')); await c.go('/?lop=' + lop('lop-k-su-1')); await coChu(c, 'bài mới nộp'); } },
  { file: 'CO-06', ma: ['CO-06', 'CO-07', 'CO-08', 'CO-11'], vai: CO, man: 'Form ghi buổi học',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('sess-form'), { nth: 0 }); } },
  { file: 'CO-09', ma: ['CO-09'], vai: CO, man: 'Màn của cô: tab Bài tập',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bai' })); } },
  { file: 'CO-10', ma: ['CO-10', 'CO-09', 'CO-11'], vai: CO, man: 'Form bài tập của cô: nhận bài, điểm, nhận xét',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bai' })); await c.click(act('hw-form'), { nth: 1 }); } },
  { file: 'CO-12', ma: ['CO-12', 'CO-13'], vai: CO, man: 'Màn của cô: tab Báo cáo',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bao-cao' })); } },
  { file: 'CO-13', ma: ['CO-13'], vai: CO, man: 'Form tài khoản nhận học phí',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bao-cao' })); await c.click(act('bank-form')); } },
  { file: 'CO-14', ma: ['CO-14', 'IN-06'], vai: CO, man: 'Menu ⋯ của tab Báo cáo',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bao-cao' })); await c.click(act('t-menu')); } },

  // ---------- Giao diện chung, dữ liệu ----------
  { file: 'GC-07', ma: ['GC-07'], vai: BM, man: 'Thông báo có nút Hoàn tác (vừa ghi phạt)', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-preset', { id: 'gia-noi-nong' })); } },
  { file: 'GC-08', ma: ['GC-08'], vai: BM, man: 'Nút xoá: bấm lần đầu thì đổi chữ', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-do-rac' })); await c.click(M + act('chore-del')); await c.eval(() => document.querySelector('#modal [data-act="chore-del"]')?.scrollIntoView({ block: 'end' })); } },
  { file: 'GC-12', ma: ['GC-12'], vai: BM, man: 'Hôm nay ở giao diện tối', trangThai: 'giao diện tối', toi: true,
    async buoc(c) { await c.go('/#hom-nay'); } },
  { file: 'DL-04', ma: ['DL-04'], vai: 'máy mới', man: 'Màn mở đầu', trangThai: 'máy chưa vào gia đình nào (Firestore giả)', fb: () => ({}), cao: 'man',
    async buoc(c) { await c.go('/'); } },

  // ---------- Bản in ----------
  { file: 'IN-01', ma: ['IN-01', 'IN-07'], vai: BM, man: 'Tờ in kế hoạch tuần', in: true,
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('sheet-open')); await c.click(M + act('print')); } },
  { file: 'IN-02', ma: ['IN-02'], vai: BM, man: 'Tờ in thời khoá biểu', in: true,
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.check('input[name="truong"][value="tkb"]'); await c.click(act('tkb-print')); } },
  { file: 'IN-03', ma: ['IN-03'], vai: BM, man: 'Tờ in bảng giá', in: true,
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-menu')); await c.click(M + act('prices-print')); } },
  { file: 'IN-04', ma: ['IN-04'], vai: BM, man: 'Tờ in phiếu thưởng', in: true,
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-menu')); await c.click(M + act('coupons-print')); } },
  { file: 'IN-05', ma: ['IN-05'], vai: BM, man: 'Tờ in sổ học', in: true,
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); await c.click(act('so-menu')); await c.click(M + act('cls-print')); } },
  { file: 'IN-06', ma: ['IN-06'], vai: CO, man: 'Tờ in báo cáo của cô', in: true,
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bao-cao' })); await c.click(act('t-menu')); await c.click(M + act('so-print')); } },
];
