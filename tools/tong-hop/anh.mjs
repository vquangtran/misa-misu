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
//   cu: true   ảnh chụp trước khi sửa một vấn đề: lỗi đã hết nên không chụp lại được, chỉ giữ ảnh đang có trong docs/tong-hop/anh/ (không có buoc)
//   loi        kiểu mạng hỏng của Firestore giả (KIEU_LOI trong tools/kiem-tra/firebase-gia.mjs: cham, tai, an-danh, quyen-doc…)
//   tam        ảnh thu nhỏ trên thẻ cắt ở đâu: 'day' là phần cuối ảnh (form mở từ dưới lên), một dòng chữ là từ chỗ có dòng chữ đó
// coChu(c, 'chữ') báo lỗi nếu màn không có dòng chữ đó, khongChu nếu màn vẫn còn dòng chữ đó: để biết ngay khi app đổi mà ảnh không còn đúng.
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
// Su đã đóng dấu hết việc phải làm của hôm nay (thứ Hai 23/11).
const suXongHet = d => { const su = (d.done['2026-11-23'] ||= {})['k-su'] ||= {};
  for (const id of ['hw-lesson', 'hw-school', 'mau-tu-giac-hoan-thanh-bai-tap', 'mau-hoan-thanh-bai-tap-o-lop', 'mau-tu-chuan-bi-cat-cap', 'mau-don-ban-hoc', 'mau-chuan-bi-sach-vo-cho-buoi-hoc-them-hom-sau', 'mau-khong-ken-an', 'mau-gap-chan-don-giuong', 'mau-danh-rang-rua-mat']) su[id] = 0.5; };
// Ngày sinh bịa để chụp thẻ sinh nhật (trùng ngày chụp 23/11). Không phải ngày sinh thật của ai.
const SINH_NHAT_BIA = '2016-11-23';
// Không còn gì chờ bố duyệt.
const khongChoDuyet = d => { for (const [id, l] of Object.entries(d.ledger)) if (l.pending) delete d.ledger[id]; for (const id of Object.keys(d.paid)) if (id.startsWith('xin-')) delete d.paid[id]; };
// Thêm 14 thành tích con báo để thẻ Chờ bố duyệt có 17 mục.
const choDuyetNhieu = d => { const ten = [['Được 10', '⭐', 20000], ['Được 9', '⭐', 10000], ['Được cô khen', '👏', 5000], ['Giúp bà nấu cơm', '🍚', 5000], ['Tự dọn phòng', '🧹', 5000], ['Phát biểu trong lớp', '🙋', 5000], ['Đọc xong một cuốn sách', '📚', 10000]];
  for (let i = 0; i < 14; i++) { const [note, icon, ask] = ten[i % ten.length];
    d.ledger['l-nhieu' + String(i).padStart(2, '0')] = { kid: i % 2 ? 'k-sa' : 'k-su', amount: 0, ask, kind: 'bonus', note, icon, at: `2026-11-${17 + Math.floor(i / 2)}T${10 + i % 2}:00:00.000Z`, pending: true }; } };
// Su xin sửa việc thích làm đang giao cho cả hai con: 15 phút thành 45 phút.
const suXinSua = d => { const [id, c] = Object.entries(d.chores).find(([, c]) => c.kind === 'fun');
  d.paid['xin-sua1'] = { xin: 'fun', kid: 'k-su', chore: id, name: c.name, icon: c.icon, minutes: 45, slot: c.slot, days: c.days, at: '2026-11-23T04:00:00.000Z' }; };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const trang = n => ({ name: `trang${n}.png`, mimeType: 'image/png', buffer: png });

// ---------- đoạn đường dùng lại ----------
const moCheDoBe = async (c, kid = 'k-su') => { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('km-open')); if (kid) await c.click(act('km-kid', { kid })); };
const tabCon = (c, v) => c.check(`#km input[name="kmtab"][value="${v}"]`);
// Máy của Su: con xin đóng dấu việc ngày cũ, xin thêm việc làm thêm, báo việc tự do, mua thời gian; rồi bố nhập mã PIN.
const conXinRoiBoMo = async c => {
  await c.go('/');
  await moDai(c, true); await c.click('#km ' + act('km-day', { d: '2026-11-22' }));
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
  await c.fill({ '#bmins': '60' });
  await c.click(M + act('buy-ok'));
  await c.click(M + act('close'));
  await c.click('#km ' + act('role-parent'));
  await c.fill({ '#pin': '1234' });
  await c.click(M + act('pin-ok'));
  await c.doi(3000); await khongChu(c, 'Máy này là máy của bố mẹ.'); // chờ thông báo này ẩn đi rồi mới bấm tiếp
};
// Dải 7 ngày ở màn Hôm nay (của bố mẹ và của con) gập sẵn: mở ra trước khi bấm một ngày. km: dải trên màn của con.
const moDai = (c, km) => c.click((km ? '#km ' : '#app ') + act('wk-toggle') + '[aria-expanded="false"]', { optional: true });
const khongChu = async (c, chu) => { if (await c.eval(t => document.body.innerText.toLowerCase().includes(t.toLowerCase()), chu)) c.st.errs.push(`màn vẫn còn chữ "${chu}"`); };
const coChu = async (c, chu) => { if (!(await c.eval(t => document.body.innerText.toLowerCase().includes(t.toLowerCase()), chu))) c.st.errs.push(`màn không có chữ "${chu}"`); };
// Mở hết các buổi đang gập của màn Hôm nay (mỗi lần bấm app vẽ lại màn nên phải tìm lại nút).
const moHetBuoi = async c => { for (let i = 0; i < 8; i++) if (!(await c.click('#app [data-act="slot-toggle"][aria-expanded="false"]', { optional: true }))) break; };
const BM = 'máy bố mẹ', MC = 'máy của con', BE = 'Chế độ cho bé', CO = 'màn của cô';

// ----- hàm phụ của nhóm hoc-tap (bản 2) -----
const htTrong = d => { d.tasks = {}; d.events = {}; d.lessons = {}; d.timetables = {}; };
// ----- hàm phụ của nhóm so-hoc-co (bản 2) -----
// Dùng các tên đã có sẵn trong anh.mjs: sua, act, M, coChu, BM, CO.
// (mới, so-hoc-co) Sửa nội dung một sổ học trong dữ liệu thử: f(so, d) với so = { info, sessions, tasks }.
const suaSo = (id, f) => (d, ls) => { const k = 'misa-misu-so:lop-' + d.paid[id].code, so = JSON.parse(ls[k]); f(so, d); ls[k] = JSON.stringify(so); };
// (mới, so-hoc-co) Nhà chưa có sổ học nào.
const khongSo = (d, ls) => { for (const id of Object.keys(d.paid)) if (id.startsWith('lop-')) delete d.paid[id]; for (const k of Object.keys(ls)) if (k.startsWith('misa-misu-so:')) delete ls[k]; };
// (mới, so-hoc-co) Cô Trang đã nhận và chấm bài của Su: điểm, nhận xét bài làm.
const baiDaCham = suaSo('lop-k-su-1', so => { so.tasks = { ...(so.tasks || {}), 'hw-thu': { title: 'Bài tập trang 12, 13', notes: 'Làm hết bài 1 đến bài 4', due: '2026-11-23', steps: [], links: [], files: [], at: '2026-11-19T12:00:00.000Z',
  done: true, doneAt: '2026-11-22', got: true, gotAt: '2026-11-23', score: '8/10', review: 'Trình bày sạch, còn sai câu 3. Con xem lại cách đặt tính.' } }; });
// ----- hàm phụ của nhóm man-con (bản 2) -----
// Nhà có mã PIN và máy này là máy của Sa.
const mayCuaSa = sua((d, ls, { pinHash, PIN }) => { d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; ls['be-cham-ngoan-role'] = JSON.stringify({ local: 'k-sa' }); });
// Máy của Su ở một nhà chưa có gì: chưa có việc, bài, lịch thi, sổ học, mục giá, mục tiêu, khoản nào trong sổ tài khoản.
const mayConTrong = sua((d, ls, x) => { mayCuaSu(d, ls, x); for (const k of ['chores', 'tasks', 'events', 'ledger', 'done', 'goals', 'rewards', 'lessons', 'timetables']) d[k] = {};
  for (const k of Object.keys(d.paid)) if (k !== 'caidat') delete d.paid[k]; for (const k of Object.keys(ls)) if (k.startsWith('misa-misu-so:')) delete ls[k]; });
// Cô Trang giao một bài có file đính kèm và link trong sổ Toán của Su (file lưu như app lưu khi chưa bật Firebase).
const coBaiCoFile = (d, ls) => { const code = d.paid['lop-k-su-1'].code, k = 'misa-misu-so:lop-' + code, so = JSON.parse(ls[k]);
  so.tasks = { ...(so.tasks || {}), 'hw-in': { title: 'Phiếu bài tập số 3', notes: 'In ra rồi làm vào phiếu', due: '2026-11-26', steps: [], links: ['https://example.com/de-on'], files: [{ id: 'f1', n: 1, name: 'phieu-3.png', type: 'image/png', size: 68 }], at: '2026-11-23T03:00:00.000Z' } };
  ls[k] = JSON.stringify(so); ls['misa-misu-tep:lop-' + code + ':f1'] = png.toString('base64'); };
// Cuộn tới dòng chữ (trong màn của con) rồi mới chụp một màn hình.
const toiChu = (c, chu) => c.eval(t => { const w = document.createTreeWalker(document.getElementById('km'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.trim().toLowerCase().startsWith(t.toLowerCase()) && n.parentElement.getClientRects().length) { n.parentElement.scrollIntoView({ block: 'start' }); document.getElementById('km').scrollTop -= 70; return; } }, chu);
// ----- hàm phụ của nhóm gia-dinh-du-lieu (bản 2) -----
import { readFileSync as docFile } from 'node:fs';
// Nhà dùng Firebase (Firestore giả) với dữ liệu thử; bản có mã PIN.
const fbNha = ({ diem, firestoreFromLs }) => firestoreFromLs(diem.ls, FAM);
const fbNhaPin = ({ diem, firestoreFromLs, pinHash, PIN }) => { const d = firestoreFromLs(diem.ls, FAM), k = `families/${FAM}/paid/caidat`; d[k] = { ...d[k], pin: pinHash(PIN) }; return d; };
// Chọn một bản sao lưu có vài thứ nhà mình chưa có (khoản tiền, việc nhà, dấu, giá khác): app hiện màn xem trước.
const nhapFile = async c => {
  await c.go('/#gia-dinh'); const d = JSON.parse(await c.eval(k => localStorage.getItem(k), MAIN));
  d.ledger['l-cu'] = { kid: 'k-su', amount: 30000, kind: 'bonus', note: 'Bà ngoại cho', icon: '⭐', at: '2026-11-17T05:00:00.000Z' };
  d.done['2026-11-17']['k-su']['mau-xep-bat-vao-may'] = 10000; d.chores['mau-lau-ban'].money = 2500;
  d.chores['viec-rieng'] = { name: 'Gấp tất', icon: '🧦', money: 1000, kids: ['k-su'], days: [0, 6], kind: 'must', slot: '', order: 90, since: '2026-11-16' };
  await c.files('#import-file', [{ name: 'misa-misu-sao-luu-2026-11-22.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'be-cham-ngoan', version: 1, exportedAt: '2026-11-22T10:00:00.000Z', data: d })) }]);
};
// Bỏ các lỗi đã biết trước của một trạng thái lỗi cố ý dựng (app tự ghi console.error khi không kết nối được).
const boLoi = (c, re) => { for (let i = c.st.errs.length - 1; i >= 0; i--) if (re.test(c.st.errs[i])) c.st.errs.splice(i, 1); };
// Bản của file lịch gia đình mã hoá đang có trong repo (máy "đã nhớ mật khẩu" bản này thì không tự nạp lại).
// 400 khoản nhỏ để Lịch sử của Su có hơn 300 dòng; rồi cuộn tới dòng cũ nhất, sau khi đã bấm Xem thêm hết.
const nhieuDong = d => { for (let i = 0; i < 400; i++) d.ledger['x' + i] = { kid: 'k-su', amount: 1000, kind: 'bonus', note: 'Thưởng thử ' + (i + 1), at: new Date(Date.UTC(2026, 6, 1) + i * 216e5).toISOString() }; };
const cuoiLichSu = async (c, goc) => { const n = await c.eval(goc => [document.querySelectorAll(goc + ' [data-act="hist-row"]').length, document.querySelectorAll(goc + ' [data-act="hist-all"]').length], goc);
  if (n[0] < 401 || n[1]) c.st.errs.push(`lịch sử mới hiện ${n[0]} dòng, còn ${n[1]} nút Xem thêm`); await c.eval(goc => { const l = document.querySelectorAll(goc + ' [data-act="hist-row"]'); l[l.length - 1].scrollIntoView({ block: 'center' }); }, goc); };
const banLich = () => { const f = JSON.parse(docFile(new URL('../../data/gia-dinh.enc.json', import.meta.url), 'utf8')); return f.salt + '.' + f.iv; };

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
    async buoc(c) { await c.go('/#hom-nay'); await moDai(c); await c.click(act('day-set', { d: '2026-11-24' })); } },
  { file: 'HN-20', ma: ['HN-20', 'QD-13'], vai: BM, man: 'Hỏi đã đọc gì, bao nhiêu trang',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut' })); await coChu(c, 'bao nhiêu trang'); } },
  { file: 'HN-21', ma: ['HN-21', 'QD-06'], vai: BM, man: 'Việc thích làm đang khoá: còn phải làm gì',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('fun-need')); } },
  { file: 'HN-25', ma: ['VD-33', 'HN-25', 'TK-14'], vai: BM, man: 'Màn chúc mừng', cao: 'man',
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
  { file: 'HT-17', ma: ['HT-16', 'HT-17', 'VD-39'], vai: BM, man: 'Form buổi học thêm',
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
  { file: 'TK-01', ma: ['YT-22', 'TK-01', 'TK-03', 'TK-09', 'TK-11', 'TK-12'], vai: BM, man: 'Tài khoản của Su (Ghi cho con: Phạt)',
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
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('pin-set')); await c.fill({ '#pin': '1234' }); await c.click(M + act('pin-ok')); await coChu(c, 'Mã khôi phục'); await c.click(M + act('close')); await c.doi(3000); await coChu(c, 'Dùng máy này cho Su'); await khongChu(c, 'Đã đặt mã PIN'); } },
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
    async buoc(c) { await c.go('/'); await moDai(c, true); await c.click('#km ' + act('km-day', { d: '2026-11-22' })); await c.click('#km ' + act('late-ask'), { nth: 0 }); } },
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
  { file: 'CN-28', ma: ['YT-22', 'CN-28', 'CN-29', 'CN-30', 'CN-20'], vai: MC, man: 'Tab Tài khoản của con', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); } },
  { file: 'CN-29', ma: ['CN-29'], vai: MC, man: 'Con mua thời gian: chọn số phút muốn mua', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-choi-game' })); await c.fill({ '#bmins': '60' }); } },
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

  // ---------- Bản 2, nhóm hom-nay: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'HN-01', tt: 'trong', ma: ['HN-01'], vai: BM, man: 'Hôm nay khi nhà chưa có con', trangThai: 'trống', cao: 'man', sua: sua(d => { d.kids = {}; }),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Bắt đầu với các con'); } },
  { file: 'HN-15', tt: 'trong', ma: ['HN-15', 'HN-03', 'HN-26', 'QD-20'], vai: BM, man: 'Hôm nay khi nhà chưa có việc nào: gợi ý bảng mẫu, buổi trống có dấu +', trangThai: 'trống', sua: sua(d => { d.chores = {}; }), tam: 'Chưa biết bắt đầu',
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Dùng bảng mẫu'); await coChu(c, 'Buổi tối làm gì trước khi ngủ?'); } },
  { file: 'HN-02', tt: 'ngay-mai', ma: ['HN-02', 'HN-19'], vai: BM, man: 'Hôm nay xem ngày chưa tới (thứ Ba 24/11)', trangThai: 'ngày chưa tới',
    async buoc(c) { await c.go('/#hom-nay'); await moDai(c); await c.click(act('day-set', { d: '2026-11-24' })); await coChu(c, 'Ngày này chưa tới nên chưa đánh dấu được'); } },
  { file: 'HN-19', tt: 'xong', ma: ['HN-19'], vai: BM, man: 'Thông báo sau khi đóng dấu một việc phải làm', trangThai: 'sau khi đóng dấu', cao: 'man',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('tick', { kid: 'k-su', chore: 'mau-don-ban-hoc' })); await coChu(c, 'việc nữa là đủ việc hôm nay'); } },
  { file: 'HN-05', tt: 'da-duyet', ma: ['HN-05', 'HN-04'], vai: BM, man: 'Thông báo sau khi bố duyệt thành tích, có Hoàn tác', trangThai: 'đã duyệt', cao: 'man',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('merit-ok', { id: 'l9' })); await coChu(c, 'Đã duyệt: cộng 5.000đ cho Su'); } },
  { file: 'HN-10', tt: 'da-them', ma: ['HN-10'], vai: BM, man: 'Thông báo sau khi bố bấm Đã thêm thời gian', trangThai: 'đã thêm', cao: 'man', sua: mayConNgayCu,
    async buoc(c) { await conXinRoiBoMo(c); await c.click(act('buy-added')); await coChu(c, 'bố đã thêm thời gian'); } },
  { file: 'HN-28', tt: 'xoa', ma: ['HN-28'], vai: BM, man: 'Xoá ngày nghỉ từ menu ⋯ của Hôm nay: bấm lần nữa để xoá', trangThai: 'xác nhận xoá', cao: 'man', tam: 'day', sua: maiNghi,
    async buoc(c) { await c.go('/#hom-nay'); await moDai(c); await c.click(act('day-set', { d: '2026-11-24' })); await c.click(act('today-menu')); await c.click(M + act('dayoff-form')); await c.click(M + act('event-del')); await coChu(c, 'Bấm lần nữa để xoá'); } },
  { file: 'HN-11', tt: 'phieu-nghi', ma: ['HN-11', 'HN-02', 'HN-03'], vai: BM, man: 'Hôm nay của Sa, xem ngày đã qua 19/11 (ngày dùng phiếu nghỉ)', trangThai: 'ngày đã qua, dùng phiếu nghỉ', tam: 'dùng phiếu',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-kid', { kid: 'k-sa' })); await moDai(c); await c.click(act('day', { n: '-7' })); await c.click(act('day-set', { d: '2026-11-19' })); await coChu(c, 'dùng phiếu'); } },
  { file: 'HN-02', tt: 'ngay-thi', ma: ['HN-02', 'HN-11'], vai: BM, man: 'Hôm nay xem ngày thi (thứ Năm 26/11): dòng nhắc chỉ còn mốc của đúng ngày đó', trangThai: 'ngày khác, có lịch thi', kho: [390], tam: 'Hôm đó',
    async buoc(c) { await c.go('/#hom-nay'); await moDai(c); await c.click(act('day-set', { d: '2026-11-26' })); await coChu(c, 'Hôm đó: Kiểm tra giữa kì Toán'); } },
  { file: 'HN-02', tt: 'mo-dai', ma: ['HN-02', 'HN-01'], vai: BM, man: 'Hôm nay sau khi bấm dòng ngày tháng: dải 7 ngày mở, có dòng Chọn ngày khác', trangThai: 'dải 7 ngày đang mở', cao: 'man',
    async buoc(c) { await c.go('/#hom-nay'); await moDai(c); await coChu(c, 'Chọn ngày khác'); } },
  { file: 'CN-07', tt: 'mo-dai', ma: ['CN-07', 'CN-06'], vai: MC, man: 'Tab Hôm nay của con sau khi bấm dòng ngày tháng: dải 7 ngày mở', trangThai: 'dải 7 ngày đang mở', kho: [390], cao: 'man', sua: mayCon,
    async buoc(c) { await c.go('/'); await moDai(c, true); if (!(await c.eval(() => !!document.querySelector('#km .km-wk')))) c.st.errs.push('dải 7 ngày của con chưa mở'); } },
  { file: 'HN-03', tt: 'xong', ma: ['HN-03'], vai: BM, man: 'Hôm nay của Su khi đã xong hết việc phải làm', trangThai: 'xong hết việc phải làm', tam: 'Xong hết việc phải làm', sua: sua(suXongHet),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Xong hết việc phải làm'); } },
  { file: 'HN-03', tt: 'sinh-nhat', ma: ['HN-03'], vai: BM, man: 'Hôm nay đúng ngày sinh nhật của Su', trangThai: 'sinh nhật của con', kho: [390], cao: 'man', sua: sua(d => { d.kids['k-su'].birthday = SINH_NHAT_BIA; }),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Sinh nhật 10 tuổi'); } },
  { file: 'HN-04', tt: 'trong', ma: ['HN-04'], vai: BM, man: 'Hôm nay khi không có gì chờ bố duyệt (thẻ không hiện)', trangThai: 'trống', cao: 'man', sua: sua(khongChoDuyet),
    async buoc(c) { await c.go('/#hom-nay'); if (await c.eval(() => document.querySelector('#app').innerText.includes('Chờ bố duyệt'))) c.st.errs.push('vẫn còn thẻ Chờ bố duyệt'); } },
  { file: 'HN-04', tt: 'nhieu', ma: ['HN-04'], vai: BM, man: 'Thẻ Chờ bố duyệt khi có 17 mục: hiện 5 mục đầu, còn lại sau nút Xem thêm', trangThai: 'rất nhiều, đang gập', sua: sua(choDuyetNhieu),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Xem thêm 12 mục'); } },
  { file: 'HN-04', tt: 'nhieu-mo', ma: ['HN-04'], vai: BM, man: 'Thẻ Chờ bố duyệt khi có 17 mục, sau khi bấm Xem thêm', trangThai: 'rất nhiều, mở hết', kho: [390], sua: sua(choDuyetNhieu),
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('pend-all')); await coChu(c, 'Thu gọn'); } },
  { file: 'HN-07', tt: 'xin-sua', ma: ['HN-07'], vai: BM, man: 'Thẻ Chờ bố duyệt: con xin sửa việc thích làm', trangThai: 'con xin sửa', cao: 'man', sua: sua(suXinSua),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Su xin sửa việc thích làm'); await coChu(c, '15 phút → 45 phút'); await coChu(c, 'chỉ đổi cho Su'); } },
  { file: 'HN-10', tt: 'huy', ma: ['HN-10'], vai: BM, man: 'Thẻ Hãy thêm thời gian: bấm Huỷ lần đầu, nút đổi thành Chắc chưa?', trangThai: 'xác nhận huỷ', kho: [390], cao: 'man', sua: mayConNgayCu,
    async buoc(c) { await conXinRoiBoMo(c); await c.click('.tn2 ' + act('ledger-undo')); await coChu(c, 'Chắc chưa?'); } },
  { file: 'HN-30', tt: 'trong', ma: ['HN-30', 'HN-31', 'HN-34'], vai: BM, man: 'Bản tin sáng khi không có gì cần bố làm', trangThai: 'trống', gio: '2026-11-24T07:15:00+07:00',
    sua: sua(d => { for (const [id, l] of Object.entries(d.ledger)) if (l.pending) delete d.ledger[id]; for (const id of Object.keys(d.paid)) if (id.startsWith('xin-')) delete d.paid[id];
      for (const [id, e] of Object.entries(d.events)) if (e.kind === 'exam') delete d.events[id]; }),
    async buoc(c) { await c.go('/'); await coChu(c, 'Không có gì cần bố làm'); } },
  // ---------- Bản 2, nhóm hoc-tap: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'HT-04', tt: 'trong', ma: ['HT-04', 'HT-02', 'HT-01'], vai: BM, man: 'Bài tập khi chưa có bài nào (Cả nhà)', trangThai: 'trống', sua: sua(htTrong),
    async buoc(c) { await c.go('/#lich-hoc'); await coChu(c, 'Ghi bài cô giao ở lớp'); } },
  { file: 'HT-02', tt: 'form', ma: ['HT-02', 'HT-03'], vai: BM, man: 'Form thêm bài tập: chọn môn, hạn nộp tự đặt', trangThai: 'form thêm', cao: 'man',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('page-add')); await c.fill({ '#ttitle': 'Làm bài tập Tiếng Việt trang 50' }); await c.click(M + act('task-subj', { v: 'Tiếng Việt' })); await coChu(c, 'Tiết Tiếng Việt tới'); } },
  { file: 'HT-02', tt: 'xoa', ma: ['HT-02'], vai: BM, man: 'Form sửa bài tập: bấm Xoá lần đầu (các form khác của Học tập xoá cùng kiểu)', trangThai: 'xác nhận xoá', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('task-form', { id: 't1' })); await c.click(M + act('task-del')); await coChu(c, 'Bấm lần nữa để xoá'); } },
  { file: 'HT-04', tt: 'xong', ma: ['HT-04', 'HT-02'], vai: BM, man: 'Vừa tick xong một bài, mở mục Đã xong', trangThai: 'sau khi tick xong',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('sec-toggle', { key: 'task-done' })); await c.click(act('task-done', { id: 't2' })); await coChu(c, 'Xong “Ôn tập Văn”'); } },
  { file: 'HT-05', tt: 'trong', ma: ['HT-05', 'HT-06', 'HT-07', 'HT-08'], vai: BM, man: 'Thời khoá biểu khi các con chưa có (Cả nhà)', trangThai: 'trống', sua: sua(htTrong),
    async buoc(c) { await c.go('/#lich-hoc'); await c.check('input[name="truong"][value="tkb"]'); await coChu(c, 'Chưa có thời khoá biểu ở trường của Sa'); } },
  { file: 'HT-05', tt: 'con', ma: ['HT-05', 'HT-06'], vai: MC, man: 'Tab Học tập của con: Trên lớp › Thời khoá biểu', trangThai: 'màn của con', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.check('#km input[name="truong"][value="tkb"]'); await coChu(c, 'Soạn cặp cho buổi này'); } },
  { file: 'HT-09', tt: 'trong', ma: ['HT-09', 'HT-10'], vai: BM, man: 'Mốc năm học khi chưa có mốc nào (Cả nhà)', trangThai: 'trống', sua: sua(htTrong),
    async buoc(c) { await c.go('/#lich-hoc'); await c.check('input[name="truong"][value="moc"]'); await coChu(c, 'Ghi ngày nghỉ Tết'); } },
  { file: 'HT-09', tt: 'form', ma: ['HT-09', 'HT-11'], vai: BM, man: 'Form thêm mốc năm học, loại Nghỉ học', trangThai: 'form thêm', cao: 'man',
    async buoc(c) { await c.go('/#lich-hoc'); await c.check('input[name="truong"][value="moc"]'); await c.click(act('page-add')); await c.fill({ '#ename': 'Nghỉ Tết Dương lịch', '#efrom': '2027-01-01' }); await c.fill({ '#ekind': 'holiday' }); await coChu(c, 'Nghỉ gì'); } },
  { file: 'HT-12', tt: 'trong', ma: ['HT-12', 'HT-13', 'HT-15'], vai: BM, man: 'Tab Thi khi chưa có lịch thi (Cả nhà)', trangThai: 'trống', sua: sua(htTrong),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'thi' })); await coChu(c, 'Có lịch thi của Su thì thêm vào đây'); } },
  { file: 'HT-15', ma: ['HT-15', 'HT-12', 'HT-14'], vai: BM, man: 'Tab Thi của Su, mở mục Kỳ thi khác', trangThai: 'mở Kỳ thi khác', sua: sua(d => { coOnThi(d); d.events['ev-thi3'] = { name: 'Kiểm tra 15 phút', icon: '📝', kind: 'exam', from: '2026-11-10', kids: ['k-su'], subj: 'Tiếng Anh' }; }),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.click(act('learn-tab', { v: 'thi' })); await c.click(act('sec-toggle', { key: 'thi-khac-k-su' })); await coChu(c, 'Kiểm tra 15 phút'); } },
  { file: 'HT-16', tt: 'trong', ma: ['HT-16', 'HT-17'], vai: BM, man: 'Lịch học thêm khi chưa có buổi nào (Cả nhà)', trangThai: 'trống', sua: sua(htTrong), tam: 'Lịch học thêm',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await coChu(c, 'Thêm buổi học thêm của từng con'); } },
  // ---------- Bản 2, nhóm so-hoc-co: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'HT-18', tt: 'trong', ma: ['HT-18', 'HT-20', 'HT-24'], vai: BM, man: 'Học tập › Học thêm khi nhà chưa có sổ nào', trangThai: 'trống', sua: sua(khongSo),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await coChu(c, 'Mời cô ghi sổ học'); } },
  { file: 'HT-18', tt: 'form', ma: ['HT-18', 'HT-22'], vai: BM, man: 'Form tạo sổ học (bấm nút gợi ý Bóng rổ · Su)', trangThai: 'form thêm',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await c.click('.so-offers ' + act('cls-form'), { nth: 0 }); await coChu(c, 'Lưu xong app tạo một link riêng'); } },
  { file: 'HT-18', tt: 'xong', ma: ['HT-18', 'HT-19'], vai: BM, man: 'Vừa tạo sổ: link riêng cho cô hiện ngay', trangThai: 'sau khi tạo sổ', sua: sua(khongSo), cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await c.click('.so-offers ' + act('cls-form'), { nth: 0 });
      await c.fill({ '#clteacher': 'Cô Trang', '#clfee': '220000' }); await c.click(M + act('cls-save')); await coChu(c, 'Link cho Cô Trang'); } },
  { file: 'HT-18', tt: 'xoa', ma: ['HT-18'], vai: BM, man: 'Xoá sổ: bấm lần đầu thì nút đổi chữ', trangThai: 'xác nhận xoá', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-sa-3'); await c.click(act('so-menu')); await c.click(M + act('cls-form')); await c.click(M + act('cls-del')); await c.eval(() => document.querySelector('#modal [data-act="cls-del"]').scrollIntoView({ block: 'center' })); await coChu(c, 'Bấm lần nữa để xoá cả sổ'); } },
  { file: 'HT-21', tt: 'trong', ma: ['HT-21', 'HT-25'], vai: BM, man: 'Trang sổ Toán của Sa: sổ còn trống', trangThai: 'trống',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-sa-3'); await coChu(c, 'Sổ còn trống'); } },
  { file: 'HT-24', tt: 'chua-dong', ma: ['HT-24', 'HT-23', 'HT-25'], vai: BM, man: 'Học phí của tất cả các cô: có tháng chưa đóng', trangThai: 'chờ bố mẹ chuyển khoản', tam: 'Chưa đóng',
    sua: sua(suaSo('lop-k-su-0', so => { delete so.info.paid; so.info.bank = { bank: 'Techcombank', number: '1903 1234 5678', holder: 'TRAN THI THAO', note: '' }; })),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await coChu(c, 'Sao chép STK'); } },
  { file: 'HT-23', tt: 'xong', ma: ['HT-23', 'HT-22'], vai: BM, man: 'Trang sổ: vừa bấm Xác nhận đã chuyển', trangThai: 'sau khi xác nhận (có Hoàn tác)', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); await c.click(act('fee-paid'), { nth: 0 }); await coChu(c, 'Đã xác nhận đóng học phí'); } },
  { file: 'HT-27', tt: 'xong', ma: ['HT-27', 'CO-10'], vai: BM, man: 'Bài cô đã chấm: bố mẹ xem điểm và nhận xét', trangThai: 'cô đã nhận và cho điểm', sua: sua(baiDaCham),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-tab', { v: 'hoc-them' })); await c.click(act('sec-toggle', { key: 'so-done-lop-k-su-1' })); await c.click('[data-act="hw-view"][data-id$="~hw-thu"]'); await coChu(c, 'Cô nhận xét'); } },
  { file: 'CO-01', tt: 'trong', ma: ['CO-01', 'CO-02', 'CO-05'], vai: CO, man: 'Màn của cô: sổ chưa có buổi nào (sổ Toán của Sa)', trangThai: 'trống',
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-sa-3')); await coChu(c, 'Ghi buổi học: hôm nay học gì'); } },
  { file: 'CO-01', tt: 'loi', ma: ['CO-01'], vai: CO, man: 'Link của cô sai mã hoặc sổ đã xoá', trangThai: 'không tìm thấy sổ', cao: 'man',
    async buoc(c) { await c.go('/?lop=aaaaa-bbbbb-ccccc-ddddd'); await coChu(c, 'Không tìm thấy sổ học này'); } },
  { file: 'CO-04', tt: 'nghi', ma: ['VD-59', 'CO-04'], vai: CO, man: 'Cần điền: ngày có lịch chưa ghi buổi, có nút Nghỉ (sổ Tiếng Việt của Sa)', trangThai: 'ngày có lịch chưa ghi', cao: 'man',
    sua: sua(suaSo('lop-k-sa-2', so => { delete so.sessions['kh-2026-11-22']; })),
    async buoc(c, { lop }) { await c.go('/?lop=' + lop('lop-k-sa-2')); await coChu(c, 'chưa ghi buổi học'); } },
  // ---------- Bản 2, nhóm tai-khoan: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'TK-01', tt: 'trong', ma: ['VD-71', 'TK-01', 'TK-09', 'TK-11', 'TK-12'], vai: BM, man: 'Tài khoản của con mới: chưa có khoản nào, chưa có mục tiêu', trangThai: 'trống',
    sua: sua(d => { d.kids['k-moi'] = { name: 'Na', avatar: '🐱', order: 2, tint: 2, since: '2026-11-23', dayBonus: 15000, dayFrom: '2026-11-23' }; }),
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-moi' })); await coChu(c, 'Chưa có mục tiêu tiết kiệm'); await coChu(c, 'sẽ được ghi ở đây'); } },
  { file: 'TK-01', tt: 'form', ma: ['TK-01'], vai: BM, man: 'Nút + của Tài khoản: Thêm cho Su', trangThai: 'menu thêm', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('page-add')); await coChu(c, 'Thêm cho Su'); } },
  { file: 'TK-03', tt: 'xoa', ma: ['TK-03'], vai: BM, man: 'Mức phạt Mất tiền cả tuần: bấm lần đầu nút ghi rõ con mất bao nhiêu', trangThai: 'xác nhận (bấm lần nữa)', cao: 'man',
    sua: sua(d => { d.ledger.b2 = { kid: 'k-su', amount: 30000, kind: 'bonus', note: 'Giúp bà nấu cơm', icon: '⭐', at: '2026-11-23T03:00:00.000Z' }; }),
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-preset', { id: 'gia-danh-nhau' })); await coChu(c, 'Bấm lần nữa: Su mất 30.000đ'); await c.eval(() => document.querySelector('[data-act="acct-preset"][data-id="gia-danh-nhau"]').scrollIntoView({ block: 'center' })); } },
  { file: 'TK-09', tt: 'xoa', ma: ['VD-71', 'TK-09'], vai: BM, man: 'Lịch sử: bấm Huỷ lần đầu, nút hỏi Chắc chưa?', trangThai: 'xác nhận xoá', cao: 'man',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('ledger-undo', { id: 'l3' })); await coChu(c, 'Chắc chưa?'); await c.eval(() => document.querySelector('[data-act="ledger-undo"][data-id="l3"]').scrollIntoView({ block: 'center' })); } },
  { file: 'TK-10', tt: 'xong', ma: ['TK-10', 'TK-09'], vai: BM, man: 'Sau khi Khớp số dư: thông báo và dòng Khớp số dư trong lịch sử', trangThai: 'sau khi lưu',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-sa' })); await c.click(act('acct-menu')); await c.click(M + act('bal-form')); await c.fill({ '[data-bal="k-sa"]': '120000' }); await c.click(M + act('bal-save')); await coChu(c, 'Đã khớp số dư: Sa 120.000đ'); await coChu(c, 'Khớp với tài khoản ngân hàng'); } },
  { file: 'TK-11', tt: 'xong', ma: ['TK-11'], vai: BM, man: 'Mục tiêu đủ tiền (nút Mua) và nhóm Đã đạt sau khi mua', trangThai: 'đủ tiền, đã đạt',
    sua: sua(d => { d.goals.g1.price = 100000; d.goals.g9 = { kid: 'k-su', name: 'Truyện tranh', icon: '📚', price: 30000, order: 1, done: false }; }),
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('goal-buy', { id: 'g1' })); await c.click(act('goal-buy', { id: 'g1' })); await c.click(act('sec-toggle', { key: 'goal-done' })); await coChu(c, 'mua ngày 23/11'); await coChu(c, 'Mua Truyện tranh'); } },
  { file: 'TK-12', tt: 'cho-duyet', ma: ['VD-68', 'TK-12'], vai: BM, man: 'Tài khoản của Su khi có việc chờ bố: một dòng tóm tắt đủ mọi loại, bấm để sang đầu màn Hôm nay', trangThai: 'chờ bố duyệt', sua: mayCon, cao: 'man',
    async buoc(c) { await conXinRoiBoMo(c); await c.hash('#tai-khoan'); await coChu(c, 'mục chờ bố duyệt, 1 lần mua chờ bố thêm thời gian'); await khongChu(c, 'Hãy thêm thời gian'); } },
  { file: 'TK-12', tt: 'da-duyet', ma: ['TK-12', 'TK-04'], vai: BM, man: 'Tài khoản sau khi bố duyệt ở Hôm nay: Lịch sử có dòng Thành tích', trangThai: 'đã duyệt', cao: 'man',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('merit-ok', { id: 'l9' })); await c.hash('#tai-khoan'); await coChu(c, 'Thành tích'); await c.eval(() => { [...document.querySelectorAll('#app .hist .item, #app [data-act="hist-row"]')].find(x => x.textContent.includes('Thành tích'))?.scrollIntoView({ block: 'center' }); }); } },
  { file: 'TK-15', tt: 'xong', ma: ['TK-15'], vai: BM, man: 'Tài khoản của con còn tính thưởng đủ tuần: dòng Thưởng đủ tuần trong lịch sử', trangThai: 'đã đủ tuần',
    sua: sua(d => { delete d.kids['k-sa'].dayFrom; d.kids['k-sa'].weekBonus = 35000;
      for (let i = 16; i <= 22; i++) { const x = (d.done['2026-11-' + i] = d.done['2026-11-' + i] || {}); x['k-sa'] = x['k-sa'] || {}; for (const [id, ch] of Object.entries(d.chores)) if (ch.kind === 'must' && !ch.money) x['k-sa'][id] = 0.5; } }),
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-sa' })); await coChu(c, 'Thưởng đủ tuần'); await coChu(c, 'đủ tuần +35.000đ'); } },
  // ---------- Bản 2, nhóm quy-dinh: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'QD-01', tt: 'trong', ma: ['QD-01', 'QD-02', 'QD-04', 'QD-05', 'QD-06', 'QD-16', 'QD-17', 'QD-18', 'QD-19', 'QD-20'], vai: BM, man: 'Quy định khi nhà chưa có việc và mục giá nào', trangThai: 'trống',
    sua: sua(d => { d.chores = {}; d.rewards = {}; }),
    async buoc(c) { await c.go('/#quy-dinh'); await coChu(c, 'Bảng mẫu còn 39 mục'); await coChu(c, 'Con dùng tiền để đổi'); } },
  { file: 'QD-01', tt: 'chua-co-con', ma: ['QD-01', 'QD-02'], vai: BM, man: 'Quy định khi nhà chưa có con', trangThai: 'trống, chưa có con',
    sua: sua(d => { for (const k of ['kids', 'chores', 'rewards', 'done', 'ledger', 'lessons', 'tasks', 'goals', 'timetables', 'events']) d[k] = {}; for (const k of Object.keys(d.paid)) if (k !== 'caidat') delete d.paid[k]; }),
    async buoc(c) { await c.go('/#quy-dinh'); await coChu(c, 'Thêm con trước rồi giao việc'); } },
  { file: 'QD-01', tt: 'them', ma: ['QD-01'], vai: BM, man: 'Nút + của Quy định: chọn loại để thêm', trangThai: 'chọn loại để thêm', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('page-add')); await coChu(c, 'Thêm vào Quy định'); } },
  { file: 'QD-07', tt: 'form', ma: ['QD-07', 'QD-04'], vai: BM, man: 'Form thêm việc (Việc được thưởng)', trangThai: 'form thêm', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { kind: 'each' })); await coChu(c, 'Thêm việc'); await coChu(c, 'Tiền mỗi lần'); } },
  { file: 'QD-07', tt: 'xoa', ma: ['QD-07'], vai: BM, man: 'Form việc nhà: bấm Xoá việc này lần đầu', trangThai: 'xác nhận xoá', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-do-rac' })); await c.click(M + act('chore-del')); await c.eval(() => document.querySelector('#modal [data-act="chore-del"]').scrollIntoView({ block: 'end' })); await coChu(c, 'Bấm lần nữa để xoá'); } },
  { file: 'QD-15', tt: 'form', ma: ['QD-15', 'QD-18'], vai: BM, man: 'Form thêm mục giá (Phí sử dụng)', trangThai: 'form thêm', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-form', { kind: 'fee' })); await coChu(c, 'Thêm mục'); await coChu(c, 'Giá của mỗi 30 phút mua'); } },
  { file: 'QD-15', tt: 'sua', ma: ['QD-15', 'QD-19'], vai: BM, man: 'Form sửa mục giá (Phiếu thưởng, có công tắc Phiếu nghỉ việc nhà)', trangThai: 'form sửa', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-form', { id: 'gia-mot-ngay-khong-lam-viec-nha' })); await coChu(c, 'Phiếu nghỉ việc nhà'); await coChu(c, 'Mô tả trên phiếu'); } },
  { file: 'QD-15', tt: 'xoa', ma: ['QD-15'], vai: BM, man: 'Form mục giá: bấm Xoá lần đầu', trangThai: 'xác nhận xoá', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-form', { id: 'gia-noi-tuc' })); await c.click(M + act('price-del')); await c.eval(() => document.querySelector('#modal [data-act="price-del"]').scrollIntoView({ block: 'end' })); await coChu(c, 'Bấm lần nữa để xoá'); } },
  { file: 'QD-20', tt: 'trong', ma: ['QD-20'], vai: BM, man: 'Hôm nay khi nhà chưa có việc nào: gợi ý Dùng bảng mẫu', trangThai: 'trống', tam: 'Chưa biết bắt đầu từ đâu?',
    sua: sua(d => { d.chores = {}; }),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Dùng bảng mẫu'); } },
  { file: 'QD-21', tt: 'xong', ma: ['QD-21'], vai: BM, man: 'Cập nhật theo bảng mẫu: vừa bấm Áp dụng, thông báo có Hoàn tác', trangThai: 'sau khi áp dụng', cao: 'man', tam: 'day',
    sua: sua(d => { d.kids['k-sa'].tableVer = 1; d.kids['k-sa'].name = 'Sa'; delete d.kids['k-sa'].dayFrom; d.chores['mau-lau-ban'].money = 1000; d.rewards['gia-noi-nong'].price = 5000; }),
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('table-update')); await c.click(M + act('table-apply')); await coChu(c, 'Đã cập nhật quy định'); await coChu(c, 'Hoàn tác'); } },
  { file: 'VD-75', ma: ['VD-75'], vai: BM, man: 'Hôm nay của nhà mới vừa thêm con đầu tiên: không có gợi ý Dùng bảng mẫu', trangThai: 'bằng chứng vấn đề', kho: [390], fb: () => ({}),
    async buoc(c) { await c.go('/'); await c.click('[data-setup="new"]'); await c.click(act('kid-form'), { nth: 0 }); await c.fill({ '#kname': 'Bin' }); await c.click(M + act('kid-save')); await c.cho(800); await coChu(c, 'Hoàn thành BTVN trên lớp');
      if (await c.eval(() => !!document.querySelector('[data-act="seed"]'))) c.st.errs.push('màn đã có nút Dùng bảng mẫu: vấn đề qd-4 không còn'); } },
  // ---------- Bản 2, nhóm man-con: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'CN-06', tt: 'be', ma: ['CN-01', 'CN-05', 'CN-06', 'CN-14'], vai: BE, man: 'Chế độ cho bé: tab Hôm nay của Su, có nút Đổi bạn và Giữ để thoát', trangThai: 'Chế độ cho bé', cao: 'man',
    async buoc(c) { await moCheDoBe(c, 'k-su'); await coChu(c, 'Giữ để thoát'); await coChu(c, 'Đổi bạn'); } },
  { file: 'CN-06', tt: 'sa', ma: ['CN-03', 'CN-06'], vai: MC, man: 'Tab Hôm nay trên máy của Sa (lớp 7, số dư âm)', trangThai: 'máy của Sa, số dư âm', sua: mayCuaSa, cao: 'man',
    async buoc(c) { await c.go('/'); await coChu(c, 'Chào Sa'); await coChu(c, '−40.000đ'); } },
  { file: 'CN-06', tt: 'trong', ma: ['CN-06', 'CN-14', 'CN-17', 'CN-18', 'CN-19'], vai: MC, man: 'Tab Hôm nay của con khi chưa có việc nào', trangThai: 'trống', sua: mayConTrong, cao: 'man',
    async buoc(c) { await c.go('/'); await coChu(c, 'Hôm nay con được nghỉ'); } },
  { file: 'CN-21', tt: 'trong', ma: ['CN-21', 'CN-22'], vai: MC, man: 'Tab Học tập của con khi chưa có bài nào', trangThai: 'trống', sua: mayConTrong, cao: 'man',
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await coChu(c, 'Con không còn bài nào phải làm'); } },
  { file: 'CN-27', tt: 'trong', ma: ['CN-27'], vai: MC, man: 'Tab Thi của con khi chưa có lịch thi', trangThai: 'trống', sua: mayConTrong, cao: 'man',
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'thi' })); await coChu(c, 'Chưa có lịch thi nào sắp tới'); } },
  { file: 'CN-28', tt: 'trong', ma: ['CN-28', 'CN-29', 'CN-30', 'CN-20'], vai: MC, man: 'Tab Tài khoản của con khi số dư 0, chưa có lịch sử, nhà chưa có mục phí sử dụng', trangThai: 'trống', sua: mayConTrong, cao: 'man',
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await coChu(c, 'Chưa có mục tiêu tiết kiệm'); await coChu(c, 'sẽ hiện ở đây'); } },
  { file: 'CN-02', tt: 'form', ma: ['CN-02'], vai: 'máy chưa chọn', man: 'Máy này của ai?: xác nhận Máy của Sa', trangThai: 'form xác nhận', cao: 'man', tam: 'day',
    sua: sua((d, ls, { pinHash, PIN }) => { d.paid.caidat = { ...d.paid.caidat, pin: pinHash(PIN) }; }),
    async buoc(c) { await c.go('/'); await c.click(act('role-kid', { kid: 'k-sa' })); await coChu(c, 'Con là Sa phải không'); } },
  { file: 'CN-08', tt: 'form', ma: ['CN-08'], vai: MC, man: 'Xin đóng dấu việc đọc sách ngày cũ: hỏi đã đọc gì', trangThai: 'form xin bố duyệt', sua: mayConNgayCu, cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/'); await moDai(c, true); await c.click('#km ' + act('km-day', { d: '2026-11-22' })); await c.click('#km ' + act('late-ask', { chore: 'mau-doc-sach-30-phut' })); await c.fill({ '#rwhat': 'Truyện cổ tích', '#rpages': '15' }); await coChu(c, 'con đọc gì'); } },
  { file: 'CN-14', tt: 'khong-can-lam', ma: ['CN-14', 'HN-17'], vai: MC, man: 'Nhóm Không cần làm trên màn của con khi mai nghỉ học', trangThai: 'mai nghỉ cả hai', cao: 'man',
    sua: sua((d, ls, x) => { mayCuaSu(d, ls, x); d.events['ev-nghi'] = { name: 'Nghỉ học', icon: '🏖️', kind: 'holiday', off: 'both', from: '2026-11-24', kids: [] }; }),
    async buoc(c) { await c.go('/'); await coChu(c, 'Mai nghỉ học thêm, không cần làm'); await toiChu(c, 'Việc thích làm'); } },
  { file: 'CN-17', tt: 'cho-duyet', ma: ['CN-17', 'CN-18', 'CN-19', 'CN-16'], vai: MC, man: 'Cuối tab Hôm nay của con: thành tích, việc tự do, việc làm thêm, việc thích làm đang Chờ bố duyệt', trangThai: 'chờ bố duyệt', sua: mayCon, cao: 'man',
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('job-form', { kid: 'k-su' })); await c.fill({ '#jname': 'Rửa xe giúp bố', '#jmoney': '15000' }); await c.click(M + act('job-ask'));
      await c.click('#km .slot-blank' + act('extra-form', { kid: 'k-su' })); await c.fill({ '#ename': 'Rửa xe đạp', '#emoney': '8000' }); await c.click(M + act('extra-ask')); await c.doi(3500);
      await coChu(c, 'con đã làm 23/11'); await coChu(c, '+8.000đ mỗi lần'); await toiChu(c, 'Thành tích học tập'); } },
  { file: 'CN-09', tt: 'da-duyet', ma: ['CN-09', 'CN-16', 'CN-29'], vai: BE, man: 'Thẻ tin mới của con sau khi bố bấm Đã thêm và Duyệt (Chế độ cho bé)', trangThai: 'Bố đã thêm, Bố đã duyệt', cao: 'man',
    async buoc(c) { await moCheDoBe(c, 'k-su'); await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' })); await c.click(M + act('buy-ok')); await c.click(M + act('close'));
      await c.hold('#km [data-hold]'); await c.click(act('buy-added'), { nth: 0 }); await c.doi(3500); await moCheDoBe(c, 'k-su'); await coChu(c, 'Bố đã thêm thời gian'); await coChu(c, 'Bố đã duyệt, con được cộng'); } },
  { file: 'CN-29', tt: 'xong', ma: ['CN-29'], vai: MC, man: 'Con mua thời gian xong: Đã mua thành công', trangThai: 'sau khi mua', sua: mayCon, cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-choi-game' })); await c.click(M + act('buy-ok')); await coChu(c, 'Đã mua thành công'); } },
  { file: 'CN-29', tt: 'thieu-tien', ma: ['CN-29'], vai: MC, man: 'Sa chưa đủ tiền để mua thời gian (nút Mua tắt)', trangThai: 'thiếu tiền', sua: mayCuaSa, cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await c.click('#km ' + act('buy-form', { id: 'gia-xem-tv' })); await coChu(c, 'Con chưa đủ tiền'); } },
  { file: 'CN-26', ma: ['CN-26', 'CN-24'], vai: MC, man: 'Bài cô giao có file: nút Nhờ bố mẹ in', sua: sua((d, ls, x) => { mayCuaSu(d, ls, x); coBaiCoFile(d, ls); }),
    async buoc(c) { await c.go('/'); await c.click('#km [data-act="hw-view"][data-id$="~hw-in"]'); await coChu(c, 'Nhờ bố mẹ in'); } },
  // ---------- Bản 2, nhóm gia-dinh-du-lieu: trạng thái khác của màn và ảnh bằng chứng ----------
  { file: 'DL-07', ma: ['DL-07'], vai: BM, man: 'Hôm nay khi mất mạng: dòng Đang offline, sẽ đồng bộ sau', trangThai: 'mất mạng (Firestore giả)', cao: 'man', fb: fbNha,
    async buoc(c) { await c.go(`/?gd=${FAM}#hom-nay`); await c.page.context().setOffline(true); await c.doi(300); await coChu(c, 'Đang offline, sẽ đồng bộ sau'); } },
  { file: 'DL-07', tt: 'dang-tai', ma: ['DL-07', 'GD-15'], vai: BM, man: 'Màn chờ lúc dữ liệu của nhà chưa về', trangThai: 'đang tải (Firestore giả bản chậm)', cao: 'man', fb: fbNha, loi: 'cham',
    async buoc(c) { await c.go(`/?gd=${FAM}#hom-nay`); await coChu(c, 'Đang mở Misa Misu'); await coChu(c, 'Đang tải'); } },
  { file: 'DL-04', tt: 'loi', ma: ['VD-90', 'DL-04', 'DL-07'], vai: 'máy đã có gia đình', man: 'Không kết nối được Firebase: nói rõ lý do, có Thử lại, vẫn ở nhà mình', trangThai: 'lỗi kết nối (Firestore giả)', cao: 'man', fb: fbNha, ls: { 'be-cham-ngoan-family': FAM }, loi: 'tai',
    async buoc(c) { await c.go('/'); await c.doi(300); await coChu(c, 'Chưa kết nối được'); await coChu(c, 'Thử lại'); await khongChu(c, 'Tạo gia đình mới'); boLoi(c, /console\.error|firebase-app\.js|Failed to fetch|dynamically imported/); } },
  { file: 'DL-04', tt: 'ma-sai', ma: ['DL-04'], vai: 'máy mới', man: 'Màn mở đầu khi mã gia đình quá ngắn', trangThai: 'mã sai', cao: 'man', fb: () => ({}),
    async buoc(c) { await c.go('/'); await c.fill({ '#famcode': 'abc-123' }); await c.click('[data-setup="join"]'); await coChu(c, 'Mã gia đình chưa đúng'); } },
  { file: 'GD-09', ma: ['GD-09', 'GD-07', 'GD-10', 'GD-11'], vai: BM, man: 'Gia đình khi nhà dùng Firebase và đã có mã PIN: link riêng cho máy của từng con', trangThai: 'nhà dùng Firebase, có mã PIN (Firestore giả)', tam: 'Chia sẻ và máy của con',
    fb: fbNhaPin, ls: { 'be-cham-ngoan-role': JSON.stringify({ [FAM]: 'parent' }) },
    async buoc(c) { await c.go(`/?gd=${FAM}#gia-dinh`); await coChu(c, 'Máy của Su'); await coChu(c, 'Gửi link hoặc khoá máy này'); } },
  { file: 'GD-02', tt: 'form', ma: ['GD-02', 'GD-05'], vai: BM, man: 'Form Thêm con', trangThai: 'form thêm',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('page-add')); await coChu(c, 'Thêm con'); } },
  { file: 'GD-02', tt: 'xoa', ma: ['VD-87', 'GD-02'], vai: BM, man: 'Xoá con: ghi rõ những gì của con sẽ mất, nhắc tải bản sao lưu trước', trangThai: 'xác nhận xoá', cao: 'man',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('kid-form', { id: 'k-su' })); await c.click(M + act('kid-del')); await coChu(c, 'Xoá Su?'); await coChu(c, 'Tiền đang có'); await coChu(c, 'Tải bản sao lưu'); } },
  { file: 'GD-01', tt: 'trong', ma: ['GD-01', 'GD-15', 'DL-01'], vai: BM, man: 'Gia đình khi nhà chưa có con (lưu trên trình duyệt)', trangThai: 'trống',
    sua: sua((d, ls) => { for (const k of Object.keys(d)) d[k] = {}; for (const k of Object.keys(ls)) if (k.startsWith('misa-misu-so:')) delete ls[k]; }),
    async buoc(c) { await c.go('/#gia-dinh'); await coChu(c, 'Thêm tên và hình đại diện cho từng con'); } },
  { file: 'GD-06', tt: 'trong', ma: ['GD-06'], vai: BM, man: 'Các con ở đâu khi chưa ghi gì', trangThai: 'trống', cao: 'man', sua: sua(d => { d.stays = {}; }),
    async buoc(c) { await c.go('/#gia-dinh'); await coChu(c, 'Ghi ngày nào các con ở nhà B4'); } },
  { file: 'GD-13', tt: 'xong', ma: ['VD-86', 'GD-13'], vai: BM, man: 'Nhập từ file sao lưu xong: thông báo Đã nhập, có Hoàn tác', trangThai: 'sau khi nhập', cao: 'man',
    async buoc(c) { await nhapFile(c); await c.click(M + act('import-go')); await coChu(c, 'Đã nhập:'); await coChu(c, 'Hoàn tác'); } },
  { file: 'GD-13', tt: 'xem', ma: ['GD-13', 'VD-86', 'VD-14'], vai: BM, man: 'Nhập từ file sao lưu: xem trước số dư từng con và những gì sẽ thêm, tắt được từng nhóm', trangThai: 'xem trước khi nhập', cao: 'man',
    async buoc(c) { await nhapFile(c); await coChu(c, '140.000đ → 180.000đ'); await coChu(c, 'Thay mục đang khác theo file'); } },
  { file: 'GD-08', tt: 'ma', ma: ['GD-08', 'VD-01'], vai: BM, man: 'Vừa đặt mã PIN: app đưa mã khôi phục, chỉ hiện một lần', trangThai: 'vừa đặt mã PIN', cao: 'man',
    async buoc(c) { await c.go('/#gia-dinh'); await c.click(act('pin-set')); await c.fill({ '#pin': '2468' }); await c.click(M + act('pin-ok')); await c.cho(400); await coChu(c, 'Mã khôi phục'); } },
  { file: 'GD-08', tt: 'quen', ma: ['GD-08', 'CN-04', 'VD-01'], vai: MC, man: 'Quên mã PIN: gõ mã khôi phục thì máy này thành máy của bố mẹ', trangThai: 'quên mã PIN', cao: 'man', sua: sua((d, ls, x) => { mayCuaSu(d, ls, x); d.paid.caidat.pinMa = 'da-bam'; }),
    async buoc(c) { await c.go('/'); await c.click('#km ' + act('role-parent')); await c.click(M + act('pin-lost')); await coChu(c, 'Quên mã PIN'); await coChu(c, 'mã khôi phục'); } },
  { file: 'GD-14', tt: 'da-nho', ma: ['GD-14'], vai: BM, man: 'Mục Sao lưu khi máy đã nhớ mật khẩu lịch gia đình', trangThai: 'máy đã nhớ mật khẩu', tam: 'Sao lưu',
    sua: sua((d, ls) => { ls['be-cham-ngoan-seed'] = JSON.stringify({ pass: 'mat-khau-thu', ver: banLich() }); }),
    async buoc(c) { await c.go('/#gia-dinh'); await coChu(c, 'Máy này đã nhớ mật khẩu lịch gia đình'); } },
  // ---------- Bản 2, nhóm chung-in: trạng thái khác của màn và ảnh bằng chứng ----------
  // Ảnh bằng chứng lỗi hiển thị (giao diện chung)
  { file: 'VD-103', ma: ['VD-103'], vai: BM, man: 'Hàng chọn con khi nhà có ba con (Bảo Anh, Minh Khôi, Gia Hân): con thứ ba không thấy, không có dấu hiệu vuốt', kho: [390], cao: 'man',
    sua: sua(d => { d.kids['k-su'].name = 'Bảo Anh'; d.kids['k-sa'].name = 'Minh Khôi'; d.kids['k-c3'] = { name: 'Gia Hân', avatar: '🐱', order: 2, tint: 2, since: '2026-11-16', dayBonus: 15000, dayFrom: '2026-11-16' }; }),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Bảo Anh'); } },
  { file: 'VD-104', ma: ['VD-104'], vai: BM, man: 'Bản tin sáng: số dư từ 10 triệu chồng lên cột Tuần này', kho: [390], cao: 'man',
    sua: sua(d => { d.ledger.x1 = { kid: 'k-su', amount: 9954999, kind: 'bonus', note: 'Thưởng thêm', at: '2026-11-22T05:00:00.000Z' }; }),
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('today-mode', { v: 'tin' })); await coChu(c, '10.094.999đ'); await c.toi('.tin-kids'); } },
  // Trạng thái còn thiếu của giao diện chung
  { file: 'GC-03', tt: 'them', ma: ['GC-03'], vai: BM, man: 'Nút + của Quy định: hỏi thêm loại nào', trangThai: 'bấm nút +', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('page-add')); await coChu(c, 'Thêm vào Quy định'); } },
  { file: 'GC-04', tt: 'chua-luu', ma: ['GC-04'], vai: BM, man: 'Form đang gõ dở, bấm ra ngoài: form không đóng, app nhắc Chưa lưu', trangThai: 'gõ dở rồi bấm ra ngoài', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('page-add')); await c.click(M + act('chore-form', { kind: 'week' })); await c.fill({ '#cname': 'Tưới cây' }); await c.eval(() => document.getElementById('modal').click()); await coChu(c, 'Chưa lưu'); } },
  { file: 'GC-06', tt: 'gap', ma: ['GC-06'], vai: BM, man: 'Quy định khi đã gập hai nhóm đầu', trangThai: 'đã gập nhóm', cao: 'man',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('sec-toggle', { key: 'bg-week' })); await c.click(act('sec-toggle', { key: 'bg-each' })); await coChu(c, 'Việc làm thêm'); } },
  { file: 'GC-12', tt: 'tai-khoan', ma: ['GC-12'], vai: BM, man: 'Tài khoản ở giao diện tối', trangThai: 'giao diện tối', toi: true,
    async buoc(c) { await c.go('/#tai-khoan'); await coChu(c, 'Lịch sử'); } },
  { file: 'GC-12', tt: 'con', ma: ['GC-12'], vai: MC, man: 'Màn của con ở giao diện tối', trangThai: 'giao diện tối', toi: true, sua: mayCon,
    async buoc(c) { await c.go('/'); await coChu(c, 'Chào Su'); } },
  // Bản in: xem trước, trống, rất nhiều dữ liệu
  { file: 'IN-01', tt: 'form', ma: ['IN-01', 'IN-07'], vai: BM, man: 'Tấm Kế hoạch tuần: chọn Tuần này hoặc Tuần sau, xem trước rồi In', trangThai: 'xem trước khi in',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('sheet-open')); await coChu(c, 'Tuần sau'); } },
  { file: 'IN-01', tt: 'trong', ma: ['IN-01'], vai: BM, man: 'Tờ in kế hoạch tuần khi chưa giao việc nào', trangThai: 'trống', in: true,
    sua: sua(d => { d.chores = {}; d.lessons = {}; d.tasks = {}; d.events = {}; d.goals = {}; d.timetables = {}; }),
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('sheet-open')); await c.click(M + act('print')); } },
  { file: 'IN-02', tt: 'nhieu', ma: ['VD-100', 'IN-02'], vai: BM, man: 'Tờ in thời khoá biểu 10 tiết, có Thứ Bảy, tên môn dài, học thêm cả 7 ngày', trangThai: 'rất nhiều dữ liệu', in: true,
    sua: sua(d => { const t = d.timetables['k-su']; t.days = [1, 2, 3, 4, 5, 6]; for (const r of t.rows) r.d[6] = 'Hoạt động trải nghiệm hướng nghiệp'; t.rows[0].d[1] = 'Hoạt động trải nghiệm hướng nghiệp';
      for (let i = 0; i < 3; i++) t.rows.push({ s: `1${6 + i}:20`, e: `1${6 + i}:55`, d: { 1: 'Toán', 2: 'Tiếng Việt', 3: 'Tiếng Anh', 4: 'Toán', 5: 'Giáo dục công dân và pháp luật', 6: 'Toán' } });
      for (let i = 0; i < 8; i++) d.lessons['x' + i] = { kid: 'k-su', day: i % 7, s: '19:00', e: '20:30', name: 'Lớp năng khiếu số ' + i + ' tên khá dài' }; }),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await c.check('input[name="truong"][value="tkb"]'); await c.click(act('tkb-print')); } },
  { file: 'IN-03', tt: 'trong', ma: ['VD-101'], vai: BM, man: 'Tờ in bảng giá khi nhà chưa có việc và mục giá nào: chỉ có tiêu đề', trangThai: 'trước khi sửa', in: true, cu: true },
  { file: 'IN-04', tt: 'trong', ma: ['VD-101', 'IN-04', 'IN-03'], vai: BM, man: 'Menu ⋯ của Quy định khi chưa có việc và mục giá nào: In bảng giá, In phiếu thưởng bị khoá', trangThai: 'trống (mục in bị khoá)', cao: 'man', tam: 'day',
    sua: sua(d => { d.chores = {}; d.rewards = {}; }),
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-menu')); await coChu(c, 'In phiếu thưởng');
      if (await c.eval(() => [...document.querySelectorAll('#modal [data-act="prices-print"], #modal [data-act="coupons-print"]')].filter(b => b.disabled).length) !== 2) c.st.errs.push('In bảng giá, In phiếu thưởng chưa bị khoá'); } },
  { file: 'IN-05', tt: 'trong', ma: ['IN-05'], vai: BM, man: 'Menu ⋯ của sổ chưa có buổi đã học: In sổ học bị khoá', trangThai: 'trống (mục in bị khoá)', cao: 'man', tam: 'day',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-sa-3'); await c.click(act('so-menu')); await coChu(c, 'In sổ học'); } },
  { file: 'IN-03', tt: 'nhieu', ma: ['IN-03'], vai: BM, man: 'Tờ in bảng giá khi có rất nhiều việc và 28 phiếu thưởng: tự thu vừa một trang', trangThai: 'rất nhiều dữ liệu', in: true,
    sua: sua(d => { for (let i = 1; i <= 15; i++) d.chores['them-' + i] = { days: [0, 1, 2, 3, 4, 5, 6], kind: 'must', slot: 'toi', name: `Việc buổi tối số ${i} có tên khá là dài đó nha`, icon: '🧹', money: i % 3 ? 0 : 5000, kids: ['k-su', 'k-sa'], order: 50 + i, since: '2026-11-16' };
      for (let i = 1; i <= 22; i++) d.rewards['ph-' + i] = { name: `Phiếu thưởng số ${i}`, icon: '🎁', kind: 'gift', price: i * 5000, note: 'Ghi chú ngắn cho phiếu này' }; }),
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-menu')); await c.click(M + act('prices-print')); } },
  { file: 'IN-04', tt: 'nhieu', ma: ['IN-04'], vai: BM, man: 'Tờ in phiếu thưởng khi có 28 phiếu (in ra 2 trang, phiếu không bị cắt đôi)', trangThai: 'rất nhiều dữ liệu', in: true,
    sua: sua(d => { for (let i = 1; i <= 22; i++) d.rewards['ph-' + i] = { name: `Phiếu thưởng số ${i}`, icon: '🎁', kind: 'gift', price: i * 5000, note: 'Ghi chú ngắn cho phiếu này' }; }),
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('price-menu')); await c.click(M + act('coupons-print')); } },
  // ---------- Vấn đề đã sửa: ảnh trước khi sửa (cu, giữ ảnh cũ) và ảnh sau khi sửa ----------
  ...[['VD-35', 'Xem cả tuần, lùi về tuần trước: vẫn ghi "tuần này kiếm", "Tuần này 3 ngày đủ việc"'],
    ['VD-36', 'Thẻ Sổ học của cô: sổ chưa ghi mức học phí vẫn có nhãn "Chưa đóng HP tháng 10"'],
    ['VD-39', 'Tối thứ Sáu: "Nộp BTVN cho buổi học thêm hôm sau · mai học Bóng rổ"'],
    ['VD-45', 'Hôm nay của Sa tối 24/11: bài Toán ở trường bị ghi nghỉ học thêm, chưa phải nộp'],
    ['VD-49', 'Bài tập có một bước là link dài: cả trang tràn ngang'],
    ['VD-54', 'Tháng 10 đã xác nhận 1.200.000đ, cô ghi thêm buổi: vẫn ghi Đã đóng với 1.400.000đ'],
    ['VD-63', 'Sa đang âm tiền bấm phiếu Miễn phí: app báo còn thiếu 40.000đ'],
    ['VD-66', 'Lịch sử 411 dòng: đã bấm Xem thêm, nút "Xem thêm 111 dòng" vẫn còn và bấm không hiện thêm'],
    ['VD-66', 'Lịch sử 411 dòng trên máy của con: đã hiện 300 dòng, nút Xem thêm 111 dòng bấm không ra gì', 'con'],
    ['VD-67', 'Đã Huỷ khoản Mua Bộ Lego: tiền về 140.000đ nhưng Bộ Lego vẫn ở Đã đạt, không có nút nào'],
    ['VD-73', 'Quy định sau khi bố xoá việc Đổ rác và đổi tên Lau bàn: gợi ý Bảng mẫu còn 2 mục, chỉ có nút Thêm vào'],
    ['VD-88', 'Mạng chậm quá 10 giây: nhà đã có Su, Sa nhưng máy bố mẹ hiện Bắt đầu với các con'],
    ['VD-89', 'Mở link mời lệch một ký tự: vào thẳng một gia đình trống, không báo gì'],
    ['VD-102', 'Form sửa việc: tên dài bị cắt trong ô tên (việc "Chuẩn bị sách vở cho buổi học thêm hôm sau")']]
    .map(([ma, man, tt]) => ({ file: ma, ...(tt ? { tt } : {}), ma: [ma], vai: tt === 'con' ? MC : ma === 'VD-89' ? 'máy mới' : BM, man, trangThai: 'trước khi sửa', kho: [390], cu: true })),
  { file: 'VD-35', tt: 'sau', ma: ['VD-35', 'HN-29'], vai: BM, man: 'Xem cả tuần, lùi về tuần trước: ghi "tuần đó kiếm"', trangThai: 'tuần trước, sau khi sửa', kho: [390],
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('today-mode', { v: 'week' })); await c.click(act('grid-week', { n: '-7' })); await coChu(c, 'tuần đó kiếm'); await coChu(c, '16/11 – 22/11'); await khongChu(c, 'tuần này kiếm'); } },
  { file: 'VD-36', tt: 'sau', ma: ['VD-36', 'HN-14'], vai: BM, man: 'Thẻ Sổ học của cô: sổ chưa ghi mức học phí thì không báo chưa đóng', trangThai: 'sổ chưa ghi mức học phí, sau khi sửa', kho: [390], tam: 'Sổ học của cô',
    sua: sua((d, ls) => { const k = 'misa-misu-so:lop-' + d.paid['lop-k-su-0'].code, so = JSON.parse(ls[k]); delete so.info.paid; ls[k] = JSON.stringify(so); d.paid['lop-k-su-0'].fee = 0; }),
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Nhật ký học Tiếng Việt'); await khongChu(c, 'Chưa đóng HP'); } },
  { file: 'VD-39', tt: 'sau', ma: ['VD-39', 'HN-15', 'HN-17'], vai: BM, man: 'Tối thứ Sáu, mai chỉ có Bóng rổ: không còn việc nộp BTVN, soạn sách vở cho buổi học thêm', trangThai: 'tối trước buổi Bóng rổ, sau khi sửa', kho: [390], gio: '2026-11-27T19:00:00+07:00', tam: 'Buổi tối',
    async buoc(c) { await c.go('/#hom-nay'); await coChu(c, 'Buổi tối'); await khongChu(c, 'Nộp BTVN cho buổi học thêm'); await khongChu(c, 'mai học Bóng rổ'); } },
  { file: 'VD-45', tt: 'sau', ma: ['VD-45', 'HN-12'], vai: BM, man: 'Hôm nay của Sa tối 24/11, mai chỉ nghỉ học thêm: bài Toán ở trường vẫn ghi hạn ngày mai', trangThai: 'mai nghỉ học thêm, sau khi sửa', kho: [390], gio: '2026-11-24T18:30:00+07:00', tam: 'Bài cần nộp',
    sua: sua(d => { d.events.nghit = { name: 'Cô gia sư bận', icon: '🏖️', kind: 'holiday', off: 'lessons', from: '2026-11-25', kids: ['k-sa'] };
      d.tasks.toan = { kid: 'k-sa', title: 'Bài tập Toán SGK trang 30', kind: 'bt', subj: 'Toán', due: '2026-11-25', notes: '', steps: [], done: false, doneAt: '' }; }),
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-kid', { kid: 'k-sa' })); await coChu(c, 'Bài tập Toán SGK trang 30'); await khongChu(c, 'chưa phải nộp'); } },
  { file: 'VD-49', tt: 'sau', ma: ['VD-49', 'HT-04'], vai: BM, man: 'Bài tập có một bước là link dài: link tự xuống dòng trong thẻ', trangThai: 'bước là một link dài, sau khi sửa', kho: [390], cao: 'man',
    sua: sua(d => { d.tasks.t1.steps[2].t = 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789/edit'; }),
    async buoc(c) { await c.go('/#lich-hoc'); await c.click(act('learn-kid', { kid: 'k-su' })); await coChu(c, 'docs.google.com'); if (await c.eval(() => document.documentElement.scrollWidth > innerWidth)) c.st.errs.push('trang vẫn tràn ngang'); } },
  { file: 'VD-102', tt: 'sau', ma: ['VD-102', 'QD-07'], vai: BM, man: 'Form sửa việc: tên dài tự xuống dòng, đọc được hết', trangThai: 'tên dài, sau khi sửa', kho: [390], cao: 'man',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { id: 'mau-chuan-bi-sach-vo-cho-buoi-hoc-them-hom-sau' })); await coChu(c, 'Sửa việc'); } },
  { file: 'HT-23', tt: 'thieu', ma: ['HT-23', 'HT-22', 'VD-54'], vai: BM, man: 'Trang sổ: tháng 10 đã đóng, cô ghi thêm buổi thì báo còn thiếu 200.000đ, có nút Đã chuyển nốt', trangThai: 'đóng rồi, cô ghi thêm buổi', cao: 'man',
    sua: sua(suaSo('lop-k-su-0', so => { so.sessions['them-2910'] = { date: '2026-10-29', state: 'done', mode: 'off', mins: 120, topic: '', content: 'Học bù', src: '', note: 'Con học tốt', next: '', links: [], files: [], at: '2026-11-23T10:00:00.000Z' }; })),
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); await coChu(c, 'còn thiếu'); await coChu(c, '200.000đ'); await coChu(c, 'Đã chuyển nốt'); } },
  { file: 'HT-18', tt: 'doi-muc', ma: ['HT-18', 'HT-22', 'VD-54', 'VD-60'], vai: BM, man: 'Form Sửa sổ: đổi mức học phí thì hỏi mức mới tính từ tháng nào; Nhắc bài từ ngày', trangThai: 'đổi mức học phí',
    async buoc(c) { await c.go('/#lich-hoc/so/lop-k-su-0'); await c.click(act('so-menu')); await c.click(M + act('cls-form')); await c.fill({ '#clfee': '250000' }); await coChu(c, 'Mức mới tính từ'); await coChu(c, 'Nhắc bài từ ngày'); } },
  { file: 'TK-06', tt: 'mien-phi', ma: ['TK-06', 'VD-63'], vai: BM, man: 'Sa đang âm tiền vẫn đổi được phiếu miễn phí', trangThai: 'số dư âm, phiếu miễn phí', kho: [390], cao: 'man',
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('acct-kid', { kid: 'k-sa' })); await c.check('input[name="akind"][value="spend"]'); await c.click(act('acct-preset', { id: 'gia-moi-ban-den-choi' })); await coChu(c, 'cho Sa, miễn phí'); await c.eval(() => document.querySelector('[data-act="acct-preset"][data-id="gia-moi-ban-den-choi"]').scrollIntoView({ block: 'center' })); } },
  { file: 'TK-09', tt: 'nhieu', ma: ['TK-09', 'VD-66'], vai: BM, man: 'Lịch sử 411 dòng: bấm Xem thêm hai lần thì xem được tới dòng cũ nhất', trangThai: 'rất nhiều dữ liệu, cuối danh sách', cao: 'man', sua: sua(d => nhieuDong(d)),
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('hist-all')); await c.click(act('hist-all')); await cuoiLichSu(c, '#app'); } },
  { file: 'CN-28', tt: 'nhieu', ma: ['CN-28', 'VD-66'], vai: MC, man: 'Lịch sử 411 dòng trên máy của con: xem được tới dòng cũ nhất', trangThai: 'rất nhiều dữ liệu, cuối danh sách', kho: [390], cao: 'man', sua: sua((d, ls, x) => { mayCuaSu(d, ls, x); nhieuDong(d); }),
    async buoc(c) { await c.go('/'); await tabCon(c, 'acct'); await c.click('#km ' + act('hist-all')); await c.click('#km ' + act('hist-all')); await cuoiLichSu(c, '#km'); } },
  { file: 'TK-09', tt: 'mo-dong', ma: ['TK-09', 'VD-71'], vai: BM, man: 'Lịch sử: bấm một dòng dài thì đọc được đủ chữ', trangThai: 'một dòng đang mở', kho: [390], cao: 'man',
    async buoc(c) { await c.go('/#tai-khoan'); await c.eval(() => { const l = [...document.querySelectorAll('#app [data-act="hist-row"]')], x = l.find(e => e.querySelector('.s')?.scrollWidth > e.querySelector('.s')?.clientWidth) || l.sort((a, b) => b.textContent.length - a.textContent.length)[0]; x.click(); x.scrollIntoView({ block: 'center' }); }); await c.cho(200); } },
  { file: 'TK-11', tt: 'da-dat', ma: ['TK-11', 'VD-67'], vai: BM, man: 'Bấm mục tiêu ở nhóm Đã đạt: đưa về đang để dành (trả lại tiền) hoặc xoá khỏi danh sách', trangThai: 'mục tiêu đã mua', cao: 'man', sua: sua(d => { d.goals.g1.price = 100000; }),
    async buoc(c) { await c.go('/#tai-khoan'); await c.click(act('goal-buy', { id: 'g1' })); await c.click(act('goal-buy', { id: 'g1' })); await c.doi(7500); await c.click(act('sec-toggle', { key: 'goal-done' })); await c.click(act('goal-done', { id: 'g1' })); await coChu(c, 'Đưa về đang để dành'); await coChu(c, 'Xoá khỏi danh sách'); } },
  { file: 'QD-20', tt: 'mau', ma: ['QD-20', 'QD-01', 'VD-73'], vai: BM, man: 'Thêm từ bảng mẫu: bật từng mục muốn thêm, Để sau hoặc Không cần mục nào', trangThai: 'bảng mẫu còn mục chưa có', cao: 'man',
    sua: sua(d => { delete d.chores['mau-do-rac']; delete d.rewards['gia-noi-tuc']; d.chores['mau-lau-ban'].name = 'Lau bàn ăn'; }),
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('mau-form')); await coChu(c, 'Thêm từ bảng mẫu'); await coChu(c, 'Không cần mục nào'); await coChu(c, 'Đổ rác'); } },
  { file: 'QD-06', tt: 'form', ma: ['QD-06', 'QD-07', 'VD-72', 'VD-74'], vai: BM, man: 'Form thêm Việc thích làm: chỉ hiện các dòng dùng cho loại việc này', trangThai: 'form thêm', cao: 'man',
    async buoc(c) { await c.go('/#quy-dinh'); await c.click(act('chore-form', { kind: 'fun' })); await coChu(c, 'Thêm việc'); await coChu(c, 'Việc thích làm'); await khongChu(c, 'Tiền mỗi lần'); } },
  { file: 'HN-29', tt: 'doc', ma: ['HN-29', 'HN-20', 'VD-34'], vai: BM, man: 'Xem cả tuần: bấm ô việc đọc sách cũng hỏi đã đọc gì, bao nhiêu trang', trangThai: 'bấm ô việc đọc sách', kho: [390], cao: 'man',
    async buoc(c) { await c.go('/#hom-nay'); await c.click(act('today-menu')); await c.click(M + act('today-mode', { v: 'week' })); await c.click(act('grid-tick', { kid: 'k-su', chore: 'mau-doc-sach-30-phut', d: '2026-11-23' })); await coChu(c, 'trang'); if (await c.eval(() => document.getElementById('modal').hidden)) c.st.errs.push('không mở form đọc sách'); } },
  { file: 'CN-03', tt: 'mat-mang', ma: ['CN-03', 'DL-07', 'VD-81'], vai: MC, man: 'Máy của con khi mất mạng: con vẫn làm được, có mạng bố sẽ nhận', trangThai: 'mất mạng (Firestore giả)', cao: 'man', fb: fbNhaPin,
    async buoc(c) { await c.go(`/?gd=${FAM}&con=k-su`); await c.page.context().setOffline(true); await c.cho(600); await coChu(c, 'Chưa có mạng. Con cứ làm'); boLoi(c, /ERR_INTERNET_DISCONNECTED|không tải được/); } },
  { file: 'CN-25', tt: 'qua-10', ma: ['CN-25', 'HT-27', 'VD-51'], vai: MC, man: 'Con nộp quá 10 file: app nhận đủ 10 và nói rõ còn mấy file chưa thêm', trangThai: 'chọn 12 file', kho: [390], cao: 'man', sua: mayCon,
    async buoc(c) { await c.go('/'); await tabCon(c, 'learn'); await c.click('#km ' + act('learn-tab', { v: 'hoc-them' })); await c.click('#km [data-act="hw-view"][data-id$="~hw-thu"]'); await c.files('#sub-file', Array.from({ length: 12 }, (_, i) => trang(i + 1))); await c.doi(600); await coChu(c, 'Mỗi bài nộp tối đa 10 file'); } },
  { file: 'CO-06', tt: 'ngay-toi', ma: ['CO-06', 'VD-55'], vai: CO, man: 'Cô chọn Đã học cho một ngày chưa tới: app nhắc, chưa lưu', trangThai: 'ngày chưa tới', kho: [390], cao: 'man',
    async buoc(c, x) { await c.go('/?lop=' + x.lop('lop-k-su-0')); await c.click(act('sess-form'), { nth: 0 }); await c.check('#modal input[name="sstate"][value="done"]'); await c.fill({ '#sdate': '2026-12-20', '#snote': 'Con học tốt' }); await c.click(M + act('sess-save')); await coChu(c, 'chưa tới ngày'); } },
  { file: 'CO-09', tt: 'bai-cu', ma: ['CO-09', 'HT-26', 'VD-53', 'VD-60'], vai: CO, man: 'Màn của cô, tab Bài tập: nhóm Bài cũ, không nhắc con', trangThai: 'có bài cũ', tam: 'Bài cũ, không nhắc con',
    async buoc(c, x) { await c.go('/?lop=' + x.lop('lop-k-su-0')); await c.click(act('t-tab', { v: 'bai' })); await coChu(c, 'Bài cũ, không nhắc con'); } },
  { file: 'DL-07', tt: 'cham', ma: ['DL-07', 'GD-15', 'VD-88'], vai: BM, man: 'Mạng chậm quá 10 giây: nói rõ là chưa tải được, có Thử lại, không mời thêm con', trangThai: 'Firestore giả bản chậm, sau 10 giây', cao: 'man', fb: fbNha, loi: 'cham',
    async buoc(c) { await c.go(`/?gd=${FAM}#hom-nay`); await c.doi(10500); await coChu(c, 'Mạng chậm, chưa tải được dữ liệu của nhà'); await coChu(c, 'Thử lại'); await khongChu(c, 'Thêm con'); boLoi(c, /chưa ổn định/); } },
  { file: 'DL-04', tt: 'link-sai', ma: ['DL-04', 'GD-07', 'VD-89'], vai: 'máy mới', man: 'Mở link mời lệch một ký tự: app hỏi lại link, chưa nhớ nhà nào', trangThai: 'link mời sai (Firestore giả)', cao: 'man', fb: fbNha,
    async buoc(c) { await c.go('/?gd=gia01-gia01-gia01-gia02'); await coChu(c, 'Chưa thấy dữ liệu của gia đình này'); await coChu(c, 'Dán link khác'); } },
];
