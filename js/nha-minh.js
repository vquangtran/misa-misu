// Dữ liệu riêng của nhà mình: tên các con, thời khoá biểu, lịch năm học, các nơi các con ở, các cô dạy thêm (lịch cố định, học phí),
// số dư lúc chốt bảng. Phần còn lại của app gần như không ghi tên ai (trừ bảng mẫu ở quy-dinh.js và vài câu gợi ý trong form).
// Các bước sửa dữ liệu một lần cho riêng nhà mình nằm ở mot-lan.js.
import { norm } from './chung.js';

// ---------- các con ----------
// Tên các con viết thường, kèm tên cũ (Misu, Misa). Dữ liệu riêng của từng con trong app nhận con theo tên.
export const SU = ['su', 'misu'], SA = ['sa', 'misa'];
export const isSu = name => SU.includes(norm(name)), isSa = name => SA.includes(norm(name));
// Su mặc định là bộ gà, Sa là bộ ngựa (mỗi ngày một kiểu), cho tới khi bố mẹ chọn hình khác trong thông tin của con.
export const AV_DEFAULT = { misu: 'set:ga', su: 'set:ga', misa: 'set:ngua', sa: 'set:ngua' };
// Số dư thật của từng con lúc chốt bảng bản 2 (21/11/2026), theo tên. "Cập nhật theo bảng mẫu" điền sẵn để khớp số dư, sửa được trước khi áp dụng.
export const TABLE_BALANCES = { su: 875000, misu: 875000, sa: 703270, misa: 703270 };
export const TABLE_BAL_DATE = '21/11';

// ---------- ở trường ----------
// Thời khoá biểu mẫu: 7 tiết, nghỉ trưa sau tiết 4, Thứ Hai đến Thứ Sáu.
export const SAMPLE_PERIODS = [['08:00', '08:35'], ['08:45', '09:20'], ['09:40', '10:15'], ['10:25', '11:00'], ['14:10', '14:45'], ['14:55', '15:30'], ['15:40', '16:15']];
// Thời khoá biểu có sẵn của từng con, năm học 2026 – 2027. Bản lớp 4A của Su là bản học kì I. Mỗi dòng của `subj` là một tiết, các cột từ Thứ Hai đến Thứ Sáu.
// Chỉ gợi ý cho con có tên trong `kids`.
export const SAMPLE_TKBS = [
  { kids: SU, cls: 'Lớp 4A', year: '2026 – 2027', days: [1, 2, 3, 4, 5], lunch: 4, times: SAMPLE_PERIODS, subj: [
    ['SHĐT', 'Toán', 'Mĩ thuật', 'GDTC', 'GDTC'],
    ['HĐTN', 'Âm nhạc', 'Toán', 'LS-ĐL', 'Tiếng Anh'],
    ['Toán', 'Tiếng Anh', 'Tiếng Việt', 'Tiếng Anh', 'Toán'],
    ['LS-ĐL', 'Khoa học', 'HSTN', 'Toán', 'Tiếng Anh TC'],
    ['Tiếng Việt', 'Tiếng Việt', 'Tin học', 'Tiếng Việt', 'Tiếng Việt TC'],
    ['Toán TC', 'Tiếng Việt', 'Tiếng Việt', 'Tiếng Việt', 'HSTN'],
    ['Tiếng Anh', 'Đạo đức', 'Công nghệ', 'Khoa học', 'SHS'],
  ] },
  { kids: SA, cls: 'Lớp 7A', year: '2026 – 2027', days: [1, 2, 3, 4, 5], lunch: 4,
    times: [['07:30', '08:15'], ['08:20', '09:05'], ['09:25', '10:10'], ['10:15', '11:00'], ['13:45', '14:30'], ['14:35', '15:20'], ['15:25', '16:10']], subj: [
    ['Sinh hoạt Đội', 'Thể dục', 'Anh', 'Nhạc', 'Sử'],
    ['HĐTN', 'Thể dục', 'Anh TC', 'GDĐP', 'Địa'],
    ['Toán', 'Mĩ thuật', 'Công nghệ', 'KHTN Vật sống', 'Tự học'],
    ['Toán', 'Sử', 'KHTN Chất', 'KHTN Vật sống', 'Tự học'],
    ['Văn', 'Anh', 'Văn', 'Toán', 'Toán TC'],
    ['KHTN Năng lượng', 'Anh', 'Văn', 'Văn', 'Kĩ năng sống'],
    ['GDCD', 'Tin', 'Toán', 'Văn TC', 'Sinh hoạt lớp'],
  ] },
];
// Khung thời gian năm học 2026 – 2027 theo hướng dẫn của Bộ GD&ĐT và Sở GD&ĐT Hà Nội (khối 4).
// Không gồm các đợt kiểm tra: lịch thi do bố mẹ nhập ở tab Thi khi trường báo.
export const SAMPLE_YEAR = { label: 'năm học 2026 – 2027', items: [
  { name: 'Khối 4 tập trung, sinh hoạt lớp đầu năm', icon: '🎒', kind: 'event', from: '2026-09-03' },
  { name: 'Lễ khai giảng', icon: '🏫', kind: 'event', from: '2026-09-05' },
  { name: 'Kết thúc học kì I', icon: '📘', kind: 'event', from: '2027-01-15' },
  { name: 'Họp phụ huynh cuối kì I', icon: '👪', kind: 'meeting', from: '2027-01-17' },
  { name: 'Bắt đầu chương trình học kì II', icon: '🌱', kind: 'event', from: '2027-01-18' },
  { name: 'Lễ hội chào Xuân 2027', icon: '🌸', kind: 'event', from: '2027-01-27', to: '2027-01-28' },
  { name: 'Nghỉ Tết Nguyên đán', icon: '🧧', kind: 'holiday', from: '2027-02-04', to: '2027-02-22' },
  { name: 'Kết thúc chương trình học kì II', icon: '🎓', kind: 'event', from: '2027-05-21' },
  { name: 'Họp phụ huynh cuối năm học', icon: '👪', kind: 'meeting', from: '2027-05-23' },
  { name: 'Kết thúc năm học (bế giảng)', icon: '🏆', kind: 'event', from: '2027-05-24', to: '2027-05-30' },
] };

// Nghỉ học Thứ Ba 24/11/2026 (Ngày Văn hóa Việt Nam, trường thông báo 19/11); các cô dạy thêm cũng nghỉ. autoAdds (cờ nghi2411) thêm một lần.
export const NGHI_2411 = { name: 'Nghỉ học nhân Ngày Văn hóa Việt Nam', icon: '🏖️', kind: 'holiday', from: '2026-11-24', off: 'both' };
// Cô chủ nhiệm lớp 4A nhắn nhóm phụ huynh 25/11/2026 (thông báo chung): bài của Su. autoAdds (cờ tbc2511) thêm một lần vào Học tập › Trên lớp › Bài tập,
// hạn nộp theo thời khoá biểu (Tiếng Việt, Tiếng Anh Thứ Năm 26/11; Mĩ thuật tiết tuần sau là Thứ Tư 2/12). Mục Toán chỉ là lời khen các bạn, không thêm.
export const TBC_2511 = { last: '2026-12-02', tasks: {
  'tbc-2511-tv': { title: 'Chữa đoạn văn, chuẩn bị bài viết trang 99', kind: 'bt', subj: 'Tiếng Việt', due: '2026-11-26',
    steps: ['Chữa đoạn văn vào vở ghi theo hướng dẫn', 'Chuẩn bị bài viết trang 99'],
    notes: 'Cô nhắn 25/11: GV đã trả vở ghi bài. Cả lớp chữa đoạn văn vào vở theo hướng dẫn. Em chuẩn bị bài viết s/99.' },
  'tbc-2511-ta': { title: 'Ôn lại Unit 7', kind: 'bt', subj: 'Tiếng Anh', due: '2026-11-26', steps: ['Làm bài 1', 'Làm bài 2'],
    notes: 'Cô nhắn 25/11: GVBM gửi links ôn luyện lại Unit 7.\nhttps://yourhomework.net/quiz/test/000000092085\nhttps://yourhomework.net/quiz/test/000000408029' },
  'tbc-2511-mt': { title: 'Mang đủ đồ dùng học tập môn Mĩ thuật', kind: 'bt', subj: 'Mĩ thuật', due: '2026-12-02',
    notes: 'Cô nhắn 25/11: tiết Mĩ thuật tuần sau cô kiểm tra đồ dùng học tập môn học.' },
} };

// ---------- các con ở đâu ----------
export const PLACE_NAMES = ['Nhà B4', '6th Element', 'Nhà ông bà'];
// Tên cũ được hiện bằng tên mới: nhà gọi theo tên toà nhà, không theo bố hay mẹ (dữ liệu cũ ghi "Nhà mẹ", "Nhà bố", "bên mẹ", "Mẹ"...).
export const PLACE_ALIAS = [[/^(?:(?:nhà|bên|chỗ|ở)\s+)?(?:mẹ|má)$/i, '6th Element'], [/^(?:(?:nhà|bên|chỗ|ở)\s+)?(?:bố|ba)$/i, 'Nhà B4']];

// ---------- các cô dạy thêm ----------
// Sổ Tiếng Việt của Su (cô Thảo): tên sổ, thời lượng và hình thức theo thứ.
export const SU_TV_BOOK = 'Nhật ký học Tiếng Việt';
// Thời lượng mỗi buổi theo thứ (dur: 7 số, CN = 0 … T7 = 6; 0 = theo lịch học thêm). Cô Thảo: thứ 3 học 60 phút, chủ nhật 120 phút.
export const SU_TV_DUR = [120, 0, 60, 0, 0, 0, 0];
// Bài cô giao có hạn nộp trước ngày này không hiện ở phần của con (bài cũ nhập từ file), sổ Tiếng Việt của Su và của Sa.
export const SU_TV_HW_FROM = '2026-11-22', SA_TV_HW_FROM = '2026-11-22';
// Hình thức theo thứ của sổ Tiếng Việt của Su: chủ nhật học Offline (2 tiếng), thứ 3 học Online (1 tiếng).
export const SU_TV_MODE = ['off', '', 'on', '', '', '', ''];
export const isSuTV = (kidNm, subj) => isSu(kidNm) && norm(subj) === 'tiếng việt';
// Lịch cố định theo thứ của các cô nhà mình (CN = 0 … T7 = 6): thời lượng (phút) và hình thức. Cô Thảo (Tiếng Việt của Su): CN Offline 2 tiếng,
// T3 Online 1 tiếng. Cô Trang (Toán của Su): T2 và T5 Offline 2 tiếng, 17:45–19:45. Cô Ngân (Tiếng Việt của Sa): T4 Online 18:30–19:30, CN Offline 9:00–11:00.
// Cô Hải (Toán của Sa): T3 Online 17:30–19:30, T5 Offline 18:00–20:00.
// Dùng để điền sẵn form ghi buổi, tính ngày cần điền và hạn nộp bài. time: giờ học theo thứ (nếu biết).
export const FIXED_SCHED = [
  { kids: SU, subj: 'tiếng việt', dur: SU_TV_DUR, mode: SU_TV_MODE },
  { kids: SU, subj: 'toán', dur: [0, 120, 0, 0, 120, 0, 0], mode: ['', 'off', '', '', 'off', '', ''], time: { 1: ['17:45', '19:45'], 4: ['17:45', '19:45'] } },
  { kids: SA, subj: 'tiếng việt', dur: [120, 0, 0, 60, 0, 0, 0], mode: ['off', '', '', 'on', '', '', ''], time: { 0: ['09:00', '11:00'], 3: ['18:30', '19:30'] } },
  { kids: SA, subj: 'toán', dur: [0, 0, 120, 0, 120, 0, 0], mode: ['', '', 'on', '', 'off', '', ''], time: { 2: ['17:30', '19:30'], 4: ['18:00', '20:00'] } },
];
// Các cô dạy thêm của nhà mình và học phí: app tự tạo sẵn sổ học một lần trên máy của bố mẹ (xem autoAdds trong mot-lan.js), mỗi con chỉ nhận sổ của mình.
// Cô Ngân: buổi Offline 140.000đ, buổi Online một tiếng 65.000đ. Cô Hải chưa có học phí nên tạm ẩn phần học phí (feeOff), bật lại ở Sửa sổ.
// Tên sổ (book): để trống thì sổ gọi là "Nhật ký học <môn>".
export const SAMPLE_CLASSES = [
  { kids: SU, name: 'Tiếng Việt', book: SU_TV_BOOK, dur: SU_TV_DUR, teacher: 'Cô Thảo', fee: 200000 }, { kids: SU, name: 'Toán', dur: [0, 120, 0, 0, 120, 0, 0], teacher: 'Cô Trang', fee: 220000 },
  { kids: SA, name: 'Tiếng Việt', dur: [120, 0, 0, 60, 0, 0, 0], teacher: 'Cô Ngân', fee: 140000, feeOn: 65000 }, { kids: SA, name: 'Toán', dur: [0, 0, 120, 0, 120, 0, 0], teacher: 'Cô Hải', feeOff: true },
];

// ---------- kiểm tra học kì I lớp 4 (Su) ----------
// Đề cương ôn tập kiểm tra học kì I lớp 4A, năm học 2026 – 2027 (bố gửi 12/12/2026). autoAdds (cờ hk1l4) thêm một lần vào tab Thi của Su: mỗi môn
// một lịch thi tên "Kiểm tra học kì I", có nội dung ôn tập, kế hoạch ôn tập và bộ câu hỏi làm thử (quiz: data/on-tap/hk1-lop4.json, xem luyen-thi.js).
// Các môn nhóm 2 kiểm tra trong giờ học theo thời khoá biểu, từ 14/12 đến 25/12; biết ngày cụ thể thì bố mẹ sửa ở tab Thi. Âm nhạc, Mĩ thuật, GDTC chỉ nhắc lịch.
// Mỗi việc ôn: [ngày, ôn gì, tên các phần bài thử của việc đó ('*': trộn ngẫu nhiên)]; nút Làm bài thử của việc ôn mở thẳng các phần ấy (q, luyen-thi.js).
// Phần bài thử gắn thêm một lần vào các lịch thi đã thêm (cờ hk1q).
const HK1 = { from: '2026-12-14', to: '2026-12-25' };
// Trường báo 7/12/2026: các môn nhóm 2 kiểm tra từ 14/12 đến 25/12 trong giờ học, theo thời khoá biểu (thứ có tiết của môn đó, theo SAMPLE_TKBS lớp 4A).
// autoAdds (cờ hk1l4b) sửa một lần các lịch thi đã thêm với đợt 14/12 – 27/12.
const nhom2 = d => `Kiểm tra trong giờ học, từ 14/12 đến 25/12 theo thời khoá biểu (tiết của môn: ${d})`;
export const HK1_NHOM2 = { to: '2026-12-25', old: 'Ngày thi: trường chưa báo (trong đợt 14/12 – 27/12)', days: {'lsdl': 'Thứ Hai, Thứ Năm', 'kh': 'Thứ Ba, Thứ Năm', 'cn': 'Thứ Tư', 'tin': 'Thứ Tư', 'am-nhac': 'Thứ Ba', 'mi-thuat': 'Thứ Tư', 'gdtc': 'Thứ Năm, Thứ Sáu'}, line: nhom2 };
export const HK1_LOP4 = { name: 'Kiểm tra học kì I', icon: '📘', last: '2026-12-25', base: ['2026-12-01', '2026-12-31'], items: [
  { id: 'tv-doc', subj: 'Tiếng Việt (đọc)', from: '2026-12-14', to: '2026-12-21', quiz: 'hk1-lop4/tv-doc', content: [
    'Đọc thành tiếng và trả lời câu hỏi các bài tuần 10–15, SGK Tiếng Việt 4 tập 1 (Bài 17 Vẽ màu đến Bài 28 Bốn mùa mơ ước)',
    'Danh từ, động từ, tính từ', 'Biện pháp nhân hoá', 'Dấu gạch ngang'], plan: [
    ['2026-12-12', 'Đọc lại Bài 17–20, làm bài thử các bài này', ['Bài 17', 'Bài 18', 'Bài 19', 'Bài 20']], ['2026-12-13', 'Đọc lại Bài 21–24, làm bài thử các bài này', ['Bài 21', 'Bài 22', 'Bài 23', 'Bài 24']],
    ['2026-12-14', 'Đọc lại Bài 25–28, làm bài thử các bài này', ['Bài 25', 'Bài 26', 'Bài 27', 'Bài 28']], ['2026-12-15', 'Ôn danh từ, động từ, tính từ, làm bài thử', ['Danh từ, động từ, tính từ']],
    ['2026-12-16', 'Ôn nhân hoá và dấu gạch ngang, làm bài thử', ['Nhân hoá và dấu gạch ngang']], ['2026-12-17', 'Làm bài thử Đọc hiểu bài mới, luyện đọc thành tiếng', ['Đọc hiểu bài mới', 'Luyện đọc thành tiếng']]] },
  { id: 'tv-viet', subj: 'Tiếng Việt (viết)', from: '2026-12-22', quiz: 'hk1-lop4/tv-viet', content: [
    'Viết đoạn văn tưởng tượng', 'Viết hướng dẫn thực hiện một công việc', 'Viết bài văn miêu tả con vật'], plan: [
    ['2026-12-17', 'Viết một đoạn văn tưởng tượng', ['Cách viết bài']], ['2026-12-18', 'Viết hướng dẫn thực hiện một công việc'],
    ['2026-12-19', 'Lập dàn ý bài văn tả con vật'], ['2026-12-20', 'Viết cả bài văn tả con vật'], ['2026-12-21', 'Đọc lại các bài đã viết, sửa chính tả, dấu câu']] },
  { id: 'toan', subj: 'Toán', from: '2026-12-23', quiz: 'hk1-lop4/toan', content: [
    'Đọc, viết số; hàng và lớp; so sánh các số có nhiều chữ số; làm tròn số đến hàng trăm nghìn', 'Bốn phép tính cộng, trừ, nhân, chia',
    'Biểu thức có chữ; tìm thành phần chưa biết; tính nhanh', 'Giải toán có ba bước tính; tìm hai số khi biết Tổng và Hiệu',
    'Đơn vị đo khối lượng, độ dài, thời gian, diện tích', 'Hai đường thẳng vuông góc, song song; chu vi, diện tích'], plan: [
    ['2026-12-15', 'Số có nhiều chữ số: hàng, lớp, so sánh, làm tròn', ['Số có nhiều chữ số']], ['2026-12-16', 'Bốn phép tính: đặt tính rồi tính', ['Bốn phép tính']],
    ['2026-12-17', 'Biểu thức có chữ, tìm thành phần chưa biết, tính nhanh', ['Biểu thức có chữ, tìm thành phần chưa biết, tính nhanh']], ['2026-12-18', 'Giải toán ba bước tính, Tổng – Hiệu', ['Giải toán']],
    ['2026-12-19', 'Đổi đơn vị đo khối lượng, độ dài, thời gian, diện tích', ['Đơn vị đo']], ['2026-12-20', 'Góc, vuông góc, song song, chu vi, diện tích', ['Hình học']],
    ['2026-12-22', 'Làm bài thử trộn ngẫu nhiên, xem lại câu sai', ['*']]] },
  { id: 'ta-viet', subj: 'Tiếng Anh (viết)', from: '2026-12-21', quiz: 'hk1-lop4/ta', content: [
    'Unit 6: Where\'s your school? How many … are there? There is / There are …', 'Unit 7: What subjects do you have today? When do you have …?',
    'Unit 8: What\'s your favourite subject? Why? Because I want to be …', 'Unit 9: Sports day. When\'s …? Is … in …?',
    'Unit 10: Were you … last weekend? Where were you last summer?', 'Từ vựng: trường học, môn học, nghề nghiệp, ngày tháng, nơi du lịch, thành phố'], plan: [
    ['2026-12-12', 'Unit 6 và Unit 7, làm bài thử', ['Unit 6', 'Unit 7']], ['2026-12-13', 'Unit 8, làm bài thử', ['Unit 8']], ['2026-12-14', 'Unit 9 và Unit 10, làm bài thử', ['Unit 9', 'Unit 10']],
    ['2026-12-18', 'Làm bài thử trộn ngẫu nhiên', ['*']], ['2026-12-20', 'Viết lại từ vựng: trường học, môn học, nghề nghiệp, tháng, nơi chốn']] },
  { id: 'ta-noi', subj: 'Tiếng Anh (nói)', from: '2026-12-16', to: '2026-12-25', quiz: 'hk1-lop4/ta', content: [
    'Trả lời các câu hỏi của Unit 6–10 (trường học, môn học, môn yêu thích, ngày hội thể thao, kỳ nghỉ)'], plan: [
    ['2026-12-15', 'Luyện nói 10 câu hỏi (bài thử phần Luyện nói)', ['Luyện nói']], ['2026-12-19', 'Luyện nói lại, nhờ bố mẹ hỏi', ['Luyện nói']], ['2026-12-22', 'Luyện nói lại các câu chưa trôi chảy', ['Luyện nói']]] },
  { id: 'lsdl', subj: 'LS-ĐL', ...HK1, quiz: 'hk1-lop4/lsdl', content: [
    nhom2('Thứ Hai, Thứ Năm'),
    'Hà Nội: thiên nhiên, tên gọi trong lịch sử, cảnh đẹp, lễ hội, ẩm thực, nghề truyền thống, bảo vệ môi trường',
    'Vùng Trung du và miền núi phía Bắc', 'Vùng Đồng bằng Bắc Bộ: vị trí, địa hình, văn hoá'], plan: [
    ['2026-12-13', 'Ôn Hà Nội, làm bài thử', ['Hà Nội']], ['2026-12-16', 'Ôn Trung du và miền núi phía Bắc, làm bài thử', ['Trung du và miền núi phía Bắc']], ['2026-12-19', 'Ôn Đồng bằng Bắc Bộ, làm bài thử', ['Đồng bằng Bắc Bộ']]] },
  { id: 'kh', subj: 'Khoa học', ...HK1, quiz: 'hk1-lop4/kh', content: [
    nhom2('Thứ Ba, Thứ Năm'), 'Chủ đề Chất: bài 1–6 (nước, không khí)', 'Chủ đề Năng lượng: bài 8–13 (ánh sáng, âm thanh, nhiệt)'], plan: [
    ['2026-12-14', 'Ôn nước (bài 1–3), làm bài thử', ['Chất: nước']], ['2026-12-15', 'Ôn không khí (bài 4–6), làm bài thử', ['Chất: không khí']],
    ['2026-12-18', 'Ôn ánh sáng, âm thanh (bài 8–11), làm bài thử', ['Năng lượng: ánh sáng', 'Năng lượng: âm thanh']], ['2026-12-21', 'Ôn nhiệt (bài 12–13), làm bài thử', ['Năng lượng: nhiệt']]] },
  { id: 'cn', subj: 'Công nghệ', ...HK1, quiz: 'hk1-lop4/cn', content: [
    nhom2('Thứ Tư'), 'Bài 1–5: hoa và cây cảnh, gieo hạt, trồng hoa và cây cảnh trong chậu'], plan: [
    ['2026-12-20', 'Ôn bài 1–5, làm bài thử', ['Hoa và cây cảnh trong chậu']]] },
  { id: 'tin', subj: 'Tin học', ...HK1, quiz: 'hk1-lop4/tin', content: [
    nhom2('Thứ Tư') + '. Thi thực hành trên máy',
    'Phần cứng, phần mềm', 'Tìm kiếm thông tin, sao chép, lưu tệp đúng đường dẫn', 'Thư mục, tệp, cây thư mục; tắt máy nhanh bằng bàn phím',
    'Làm bài trình chiếu PowerPoint', 'Chủ đề 1 bài 1–5, Chủ đề 5 bài 7–8 (Tin học 4 Kết nối tri thức)'], plan: [
    ['2026-12-17', 'Ôn lí thuyết, làm bài thử', ['Phần cứng, phần mềm, bàn phím', 'Tìm kiếm, sao chép, lưu tệp', 'Thư mục, tệp, cây thư mục, tắt máy', 'PowerPoint']], ['2026-12-21', 'Thực hành trên máy: tạo thư mục, làm 3 trang trình chiếu, lưu đúng chỗ, tắt máy', ['Thực hành trên máy']]] },
  { id: 'am-nhac', subj: 'Âm nhạc', ...HK1, content: [
    nhom2('Thứ Ba'), 'Hát bài “Nếu em là” và “Tết là Tết”', 'Đọc nhạc số 1 và số 2'], plan: [
    ['2026-12-16', 'Hát “Nếu em là”, “Tết là Tết”; đọc nhạc số 1, 2']] },
  { id: 'mi-thuat', subj: 'Mĩ thuật', ...HK1, content: [
    nhom2('Thứ Tư'), 'Vẽ tranh “Chiếc ô tô mơ ước”', 'Mang đủ đồ dùng vẽ'], plan: [
    ['2026-12-13', 'Chuẩn bị bút màu, giấy vẽ; nghĩ ý tưởng “Chiếc ô tô mơ ước”']] },
  { id: 'gdtc', subj: 'GDTC', ...HK1, content: [nhom2('Thứ Năm, Thứ Sáu'), 'Mặc đồ thể thao, đi giày'], plan: [
    ['2026-12-13', 'Chuẩn bị đồ thể thao, giày cho các buổi GDTC']] },
] };

// ---------- kiểm tra học kì I lớp 7 (Sa) ----------
// Lịch kiểm tra học kỳ 1 khối THCS và Hướng dẫn ôn tập các môn học kỳ I lớp 7, năm học 2026 – 2027 (bố gửi 12/12/2026). autoAdds (cờ hk1l7)
// thêm một lần vào tab Thi của Sa, giống lịch của Su (HK1_LOP4); bộ câu hỏi ở data/on-tap/hk1-lop7.json. Các môn đánh giá theo thời khoá biểu
// (14/12 – 25/12) ghi thứ có tiết của môn theo SAMPLE_TKBS lớp 7A.
const theoTkb = d => `Giáo viên bộ môn đánh giá trong giờ học, từ 14/12 đến 25/12 theo thời khoá biểu (tiết của môn: ${d})`;
export const HK1_LOP7 = { name: 'Kiểm tra học kì I', icon: '📗', last: '2026-12-25', base: ['2026-12-01', '2026-12-31'], items: [
  { id: 'toan', subj: 'Toán', from: '2026-12-15', quiz: 'hk1-lop7/toan', content: [
    'Thứ Ba 15/12, tiết 3, 4. Tự luận 90 phút',
    'Đại số: các phép tính với số hữu tỉ, số thực; biểu đồ hình quạt tròn, biểu đồ đoạn thẳng',
    'Hình học: góc ở vị trí đặc biệt, tia phân giác; hai đường thẳng song song; tổng ba góc trong tam giác; tam giác bằng nhau',
    'Đề cương: Bài 1–14 và 3 đề tham khảo'], plan: [
    ['2026-12-12', 'Tính, tìm x với số hữu tỉ (Bài 1–3), làm bài thử', ['Số hữu tỉ: tính', 'Tìm x']], ['2026-12-13', 'Bài toán giảm giá, biểu đồ (Bài 4–8)', ['Bài toán thực tế, thống kê']],
    ['2026-12-13', 'Góc, tia phân giác, song song, tổng ba góc', ['Hình học']], ['2026-12-14', 'Chứng minh tam giác bằng nhau (Bài 9–13)', ['Tự luận hình học']],
    ['2026-12-14', 'Làm Đề số 1 trong 90 phút, xem lại câu sai']] },
  { id: 'van', subj: 'Ngữ văn', from: '2026-12-16', quiz: 'hk1-lop7/van', content: [
    'Thứ Tư 16/12, tiết 1, 2. Tự luận 90 phút: Đọc hiểu 6 điểm, Viết 4 điểm',
    'Truyện: ngôi kể, nhân vật, chi tiết, chủ đề, bài học', 'Thơ năm chữ và thơ tự do: thể thơ, vần, nhịp, biện pháp tu từ, cảm xúc',
    'Tiếng Việt: từ láy, biện pháp tu từ, số từ, phó từ, dấu ngoặc đơn, dấu ngoặc kép, nghĩa của từ trong ngữ cảnh',
    'Viết: bài văn phân tích đặc điểm nhân vật; bài văn biểu cảm về con người hoặc sự việc'], plan: [
    ['2026-12-12', 'Ôn đặc trưng truyện, thơ năm chữ, thơ tự do', ['Đề số 1']], ['2026-12-13', 'Ôn từ láy, biện pháp tu từ, số từ, phó từ, dấu ngoặc', ['Thực hành tiếng Việt']],
    ['2026-12-14', 'Lập dàn ý phân tích nhân vật (thầy Đuy-sen)', ['Bài viết']], ['2026-12-15', 'Làm Đề số 1 hoặc Đề số 2, viết bài biểu cảm', ['Đề số 2']]] },
  { id: 'ta', subj: 'Tiếng Anh', from: '2026-12-17', quiz: 'hk1-lop7/ta', content: [
    'Thứ Năm 17/12, 9h25 – 10h25. Trắc nghiệm và tự luận 60 phút',
    'Unit 1 Hobbies (Present Simple), Unit 2 Healthy living (Simple sentences), Unit 3 Community service (Past Simple)',
    'Unit 4 Music and arts (as … as, the same as, different from, like), Unit 5 Food and drink (some, a lot of, lots of)',
    'Phát âm: /ə/, /ɜː/, /f/, /v/, /ɪd/, /t/, /d/, /ʃ/, /ʒ/, /ɒ/, /ɔː/; trọng âm', 'Đề cương: 100 câu luyện tập'], plan: [
    ['2026-12-13', 'Từ vựng, ngữ pháp Unit 1–2', ['Từ vựng, ngữ pháp, giao tiếp']], ['2026-12-14', 'Từ vựng, ngữ pháp Unit 3–5', ['Từ vựng, ngữ pháp, giao tiếp']],
    ['2026-12-15', 'Phát âm, trọng âm (câu 1–20)', ['Phát âm và trọng âm']], ['2026-12-16', 'Bài đọc, biển báo, viết câu (câu 46–100)', ['Bài đọc The Beatles', 'Điền từ: Listening to music', 'Biển báo, sắp xếp câu', 'Điền câu vào đoạn văn']]] },
  { id: 'cn', subj: 'Công nghệ', from: '2026-12-22', quiz: 'hk1-lop7/cn', content: [
    'Thứ Ba 22/12, 13h45 – 14h45. Trắc nghiệm và tự luận 45 phút',
    'Trắc nghiệm: bài 1 đến bài 6',
    'Tự luận: nguyên tắc, biện pháp phòng trừ sâu bệnh; vì sao tăng biện pháp sinh học, hạn chế hoá học',
    'Tự luận: xử lí thùng rau cải mầm mọc dày, đọng nước, vàng lá'], plan: [
    ['2026-12-18', 'Ôn bài 1–3, làm bài thử', ['Trồng trọt']], ['2026-12-19', 'Ôn bài 4–6, làm bài thử', ['Trồng trọt', 'Câu gợi ý trong đề cương']], ['2026-12-20', 'Viết hai câu tự luận', ['Tự luận']], ['2026-12-21', 'Làm lại bài thử, xem câu sai', ['*']]] },
  { id: 'gdcd', subj: 'GDCD', from: '2026-12-23', quiz: 'hk1-lop7/gdcd', content: [
    'Thứ Tư 23/12, 9h25 – 10h25. Trắc nghiệm 45 phút (32 câu một đáp án, 2 câu đúng – sai)',
    'Giữ chữ tín', 'Bảo tồn di sản văn hoá'], plan: [
    ['2026-12-19', 'Ôn Giữ chữ tín'], ['2026-12-20', 'Ôn Bảo tồn di sản văn hoá'], ['2026-12-22', 'Làm đề minh hoạ 34 câu', ['Đề minh hoạ']]] },
  { id: 'lsdl', subj: 'Lịch sử và Địa lí', from: '2026-12-24', quiz: 'hk1-lop7/lsdl', content: [
    'Thứ Năm 24/12, 13h45 – 14h45. Trắc nghiệm và tự luận 60 phút (Lịch sử 5 điểm, Địa lí 5 điểm)',
    'Lịch sử: Trung Quốc từ thế kỉ III TCN đến giữa thế kỉ XIX; Ấn Độ từ thế kỉ IV đến giữa thế kỉ XIX',
    'Phát kiến địa lí: nguyên nhân, điều kiện, tác động',
    'Địa lí châu Phi: vị trí, hình dạng; khí hậu; địa hình, khoáng sản; di sản lịch sử'], plan: [
    ['2026-12-18', 'Ôn Trung Quốc', ['Lịch sử']], ['2026-12-19', 'Ôn Ấn Độ và phát kiến địa lí', ['Lịch sử']], ['2026-12-21', 'Ôn châu Phi', ['Địa lí']],
    ['2026-12-22', 'Viết 3 câu tự luận châu Phi', ['Tự luận']], ['2026-12-23', 'Làm lại bài thử, xem câu sai', ['*']]] },
  { id: 'khtn', subj: 'KHTN', from: '2026-12-25', quiz: 'hk1-lop7/khtn', content: [
    'Thứ Sáu 25/12, 13h45 – 14h45. Trắc nghiệm và tự luận 60 phút',
    'Chất (25%): nguyên tử, nguyên tố hoá học, bảng tuần hoàn (bài 2–4)',
    'Năng lượng (25%): tốc độ, đồ thị quãng đường – thời gian, tốc độ an toàn giao thông, sóng âm (bài 7, 8, 11, 12)',
    'Vật sống (50%): vai trò của nước và chất dinh dưỡng; trao đổi nước và chất dinh dưỡng ở thực vật, động vật (bài 29–31)'], plan: [
    ['2026-12-17', 'Nguyên tử, nguyên tố hoá học', ['Nguyên tử, nguyên tố hóa học']], ['2026-12-18', 'Bảng tuần hoàn', ['Bảng tuần hoàn']], ['2026-12-20', 'Tốc độ, đồ thị, sóng âm', ['Tốc độ, sóng âm']],
    ['2026-12-21', 'Trao đổi nước và chất dinh dưỡng', ['Vật sống']], ['2026-12-23', 'Đúng – sai, trả lời ngắn', ['Trắc nghiệm đúng – sai']], ['2026-12-24', 'Tự luận câu 1–6', ['Trả lời ngắn và tự luận']]] },
  { id: 'tin', subj: 'Tin học', ...HK1, quiz: 'hk1-lop7/tin', content: [
    theoTkb('Thứ Ba'), 'Nhập dữ liệu, trình bày bảng tính theo mẫu', 'Lập công thức tính toán',
    'Hàm SUM, AVERAGE, MAX, MIN, COUNT cho bài toán thực tế', 'Bài tập thực hành'], plan: [
    ['2026-12-13', 'Ôn công thức và năm hàm, làm bài thử', ['Bảng tính, công thức, hàm']], ['2026-12-14', 'Thực hành bảng điểm trên máy', ['Thực hành trên máy']]] },
  { id: 'nghe-thuat', subj: 'Nghệ thuật', ...HK1, content: [theoTkb('Âm nhạc Thứ Năm, Mĩ thuật Thứ Ba')] },
  { id: 'gdtc', subj: 'GDTC', ...HK1, content: [theoTkb('Thứ Ba'), 'Mặc đồ thể thao, đi giày'] },
  { id: 'hdtn', subj: 'HĐTN – HN', ...HK1, content: [theoTkb('Thứ Hai')] },
  { id: 'gddp', subj: 'Giáo dục địa phương', ...HK1, content: [theoTkb('Thứ Năm')] },
] };
