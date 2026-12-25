# Misa Misu: ghi chú cho Claude

App web tĩnh (HTML, CSS, JavaScript thuần, không có bước build) cho một gia đình: việc nhà, tiền tiêu vặt, lịch học của các con, sổ học của các cô dạy thêm. Giao diện, dữ liệu và chú thích trong mã đều bằng tiếng Việt. Xem README.md để biết chi tiết từng tính năng.

Chạy thử: `python3 -m http.server 8000`. `js/config.js` đang trỏ tới Firebase thật của gia đình: khi chạy thử để kiểm tra, cho `js/config.js` trả về `export const firebaseConfig = null;` (app lưu trên trình duyệt) để không ghi vào dữ liệu thật. Bộ kiểm tra `tools/kiem-tra/` đã tự làm việc này (xem mục Kiểm tra). Mở ở `localhost` hay trong mạng nhà thì app cũng tự lưu trên trình duyệt (`THU` trong `js/store.js`); đó là lớp chặn thứ hai, vẫn chặn `js/config.js` như trên khi tự viết script mở app.

## Sơ đồ màn

Năm tab của bố mẹ, mỗi tab trả lời một câu hỏi:

| Tab | Câu hỏi | Gồm |
| --- | --- | --- |
| Hôm nay (`#hom-nay`) | Hôm nay con cần làm gì? | Theo từng con. Thông báo cần bố mẹ chú ý ở đầu màn (Hãy thêm thời gian khi con vừa tự mua, chờ duyệt, sổ học của cô), tiến độ và số dư, khối nhắc, bài cần nộp, việc ôn thi tới ngày, các buổi trong ngày, việc làm thêm. Dải 7 ngày gập sẵn: bấm dòng ngày tháng cạnh chữ Hôm nay để mở, gập (`UI.wkOpen`); dải đang mở có dòng Chọn ngày khác. Menu ⋯: Bản tin sáng, Xem cả tuần, Chế độ cho bé, In kế hoạch tuần, … nghỉ học (thêm ngày nghỉ cho con và ngày đang xem), Sửa danh sách việc nhà (mở Quy định). Duyệt, Không, Đã thêm chỉ bấm ở đầu màn này. Máy bố mẹ: bấm vào việc hay buổi học thêm để sửa. Máy tính màn rộng chia hai cột (các buổi bên trái, thông báo và nhắc bên phải). Bản tin sáng: một cách xem của Hôm nay (`UI.todayMode 'tin'`), tóm tắt cả nhà, tự mở khi máy bố mẹ mở app lần đầu trong ngày trước 12:00; chỉ tóm tắt, mỗi dòng bấm sang đúng chỗ. |
| Học tập (`#lich-hoc`) | Các con học gì, nộp gì, ai đưa đón? | Cả nhà hoặc từng con. Ba tab chia theo nguồn: Trên lớp (thanh gạt Bài tập / Thời khoá biểu / Mốc năm học; bài tập ở đây do bố mẹ hoặc con tự ghi), Học thêm (Sổ học của cô: mỗi sổ một thẻ có buổi vừa qua và bài tập về nhà cô giao; Học phí của tất cả các cô; Lịch học thêm và đưa đón), Thi (lịch thi các môn của từng con, nội dung ôn tập, kế hoạch ôn tập; lịch thi luôn của đúng một con, không ghi chung cả nhà; chỉ hiện kỳ thi gần nhất, mỗi môn một dòng gọn bấm để mở, môn chỉ đánh giá trong giờ gom một dòng gập; các kỳ khác gập ở Kỳ thi khác; app không thêm sẵn kỳ thi, bố mẹ nhập khi có; riêng Kiểm tra học kì I lớp 4 của Su và lớp 7 của Sa đã tự thêm một lần, cờ `hk1l4`, `hk1l7`). Lịch thi có bộ câu hỏi thì có nút Làm bài thử (`js/luyen-thi.js`), cả trên máy của con; việc ôn có `q` (tên các phần bài thử) thì có nút Làm bài thử phần này, làm xong tự tick. Mỗi sổ học là một trang riêng `#lich-hoc/so/<mã sổ>` có nút quay lại. |
| Tài khoản (`#tai-khoan`) | Con có bao nhiêu tiền, vì sao? | Theo từng con. Số dư, một dòng tóm tắt việc chờ bố duyệt (bấm để sang đầu màn Hôm nay), Ghi cho con (Phạt, Thưởng thêm, Chi tiêu), mục tiêu tiết kiệm, tiền kiếm được 7 ngày qua, đã dùng vào đâu, lịch sử. |
| Quy định (`#quy-dinh`, link cũ `#bang-gia`) | Nhà mình có việc gì, thưởng phạt thế nào? | Nơi quản lý việc nhà (bốn loại) và mục giá (thành tích, phạt, phí sử dụng, phiếu thưởng). Mục giá chỉ thêm, sửa, xoá ở đây; form việc nhà chỉ có một, mở được từ đây và từ Hôm nay (bấm vào việc), Hôm nay có thêm ô thêm việc nhanh. Mỗi nhóm là một lưới ô ba hàng (tên, số tiền; kéo ngang xem thêm, máy tính thì xếp hết ra; riêng Phí sử dụng là thẻ hai cột có hình trong vòng tròn màu), bấm ô để sửa; chữ Chi tiết cạnh tên màn đổi sang danh sách đủ ngày, buổi, ai làm (`UI.ruleFull`). Menu ⋯: Thêm từ bảng mẫu (mục nhà mình chưa có, kể cả mục đã xoá), in bảng giá, phiếu thưởng, kế hoạch tuần. |
| Gia đình (`#gia-dinh`) | Cài đặt của cả nhà | Các con, các con ở đâu, Chia sẻ và máy của con (link mời người nhà, mã PIN và mã khôi phục, link riêng cho máy của từng con), Sao lưu (nhập là gộp, xem trước rồi mới nhập). |

- Máy của con (nhà có mã PIN) và Chế độ cho bé dùng chung một màn với ba tab: Hôm nay, Học tập (ba tab như bố mẹ, chỉ xem, không có trang sổ, nhận xét học sinh và học phí, nhớ tab riêng; con tự thêm bài của mình, tick bài và việc ôn thi), Tài khoản (chỉ xem; mục Thưởng phạt cho con biết thành tích, lỗi bị phạt, phiếu thưởng bao nhiêu tiền; riêng mục Mua thời gian con tự mua thời gian chơi game, điện thoại, xem TV bằng tiền của mình: chọn số phút muốn mua, mỗi mục tối đa 1 giờ mỗi ngày; bố mẹ thêm thời gian trên máy rồi bấm Đã thêm thì màn của con hiện Bố đã thêm). Báo thành tích có ở cả tab Hôm nay và tab Tài khoản của con. Bản tin của con (`viewKidTin`, `UI.kmTin`): tự mở trên máy của con lần đầu trong ngày trước 12:00, mở lại bằng nút Bản tin ở thẻ đầu tab Hôm nay; bấm nút nào trong bản tin cũng đóng bản tin rồi sang đúng chỗ. Dải 7 ngày (tab Hôm nay, và mục Xem lại ngày cũ ở tab Tài khoản) để con xem lại 6 ngày trước (`UI.kmDate`); ở tab Hôm nay dải gập sẵn, con bấm dòng ngày tháng trên thẻ đầu để mở (`UI.kmWkOpen`); việc quên đóng dấu ngày cũ thì con xin, bố duyệt mới đóng dấu (`lateAsks`, yêu cầu `xin: 'tick'` trong `paid`). Cuối tab Hôm nay, mục Việc làm thêm con xin: con báo từng lần đã làm một việc tự do không có trong lịch (khoản chờ duyệt trong sổ tài khoản có `free`), hoặc xin thêm việc làm thêm vào lịch (tên, tiền mỗi lần, ngày); mục Việc con thích làm để xin việc thích làm. Bố duyệt từng mục ở thẻ Chờ bố duyệt đầu màn Hôm nay của bố mẹ (bố đổi được số tiền khi duyệt).
- Màn của cô (`?lop=<mã lớp>`): ba tab Buổi học, Bài tập, Báo cáo (menu ⋯: In báo cáo, Nhập từ file Excel); chỉ đọc và ghi được sổ của lớp đó.

## Quy tắc đặt chỗ

- Thứ con phải làm hoặc cần biết trong hôm nay: Hôm nay. Thứ không phải việc thì gọn trong một dòng nhắc.
- Lịch học, bài tập, sổ học của cô, học phí, lịch thi: Học tập. Bài bố mẹ và con tự ghi ở tab Trên lớp; thứ cô dạy thêm ghi trong sổ tự hiện ở tab Học thêm; lịch thi, kiểm tra ở tab Thi (không nằm trong Mốc năm học).
- Tiền vào, tiền ra của con: Tài khoản. Con tự mua thời gian ở tab Tài khoản của con (khoản phí có `by`, bố mẹ bấm Đã thêm thì có `added`); bố mẹ ghi hộ ở Tài khoản › Chi tiêu. Phí sử dụng là mua thời gian: gọi là "số phút muốn mua", không gọi "đã dùng bao lâu".
- Tiền tiêu vặt là tiền thật của con (bố mẹ chuyển vào tài khoản ngân hàng của con hoặc đưa tiền mặt đúng số dư). App chỉ ghi sổ: không thêm tính năng giữ, nạp, chuyển tiền hay kết nối ngân hàng (đó là dịch vụ trung gian thanh toán, cần giấy phép).
- Có những việc gì, bao nhiêu tiền, phạt gì: Quy định.
- Cài đặt ít dùng: Gia đình.
- Mỗi thứ chỉ thêm, sửa, xoá, duyệt ở một chỗ. Nơi khác chỉ hiện tóm tắt và bấm để sang chỗ đó.
- Tiền, dấu, chuỗi ngày của các ngày đã qua không bao giờ tự đổi: sửa bảng việc, lịch, mức thưởng hôm nay chỉ tính từ hôm nay.
- Chưa có dữ liệu (mạng chậm, lỗi, link sai) thì nói rõ vì sao và có Thử lại, không bao giờ vẽ thành nhà trống có nút Thêm con.
- Giữ những gì đang dùng tốt. Thông báo cần bố mẹ chú ý (chờ duyệt, sổ học của cô, bài cần nộp) nằm ở đầu màn Hôm nay cho dễ thấy, không chuyển xuống. Chỉ sửa chỗ thật sự vô lý: trùng chỗ, sai chỗ, lệch tên.

## Tên gọi

Dùng đúng các tên này trên mọi màn, form, thông báo và bản in.

| Thứ | Gọi là | Không dùng |
| --- | --- | --- |
| Việc mỗi ngày không cộng tiền từng lần, làm đủ thì được thưởng ngày (`kind: 'must'`, `money: 0`) | Việc phải làm | việc bắt buộc mỗi ngày |
| Việc trong lịch mỗi ngày (Việc phải làm hoặc Việc được thưởng) cần nhắc ở đầu mỗi buổi (`imp`) | Việc quan trọng | |
| Tiền thưởng của một ngày làm đủ Việc phải làm (`dayBonus`) | Thưởng ngày đủ việc | thưởng làm đủ việc, thưởng ngày |
| Việc mỗi ngày, làm lần nào cộng tiền lần đó (`kind: 'must'`, `money > 0`) | Việc được thưởng | tiền từng lần, việc có tiền |
| Việc không bắt buộc, làm lúc nào được tiền lúc đó (`kind: 'extra'`) | Việc làm thêm | |
| Việc mở khoá khi xong việc phải làm (`kind: 'fun'`) | Việc thích làm | |
| Thứ con dùng tiền để đổi (mục giá `kind: 'gift'`) | Phiếu thưởng | đổi quà |
| Mốc `kind: 'holiday'`, `off`: `school` / `lessons` / `both` | Ngày nghỉ: Nghỉ học chính, Nghỉ học thêm, Nghỉ cả hai | |
| Việc chuẩn bị cho hôm sau mà hôm sau nghỉ (hiện mờ) | Không cần làm | |
| Tiền trừ theo thời gian xem TV, chơi game, điện thoại (`kind: 'fee'`, giá là đồng mỗi 30 phút, hiện ra là "25.000đ/30 phút") | Phí sử dụng | giá mỗi giờ |
| Khoản bố mẹ cộng thêm (`ledger.kind: 'bonus'`) | Thưởng thêm (thành tích đã duyệt ghi là Thành tích, việc tự do con báo ghi là Việc làm thêm) | Thưởng |
| Mức phạt lấy hết tiền việc nhà và tiền thưởng từ Thứ Hai tới lúc phạt (mục phạt `week`) | Mất tiền cả tuần | mất hết tiền được thưởng trong tuần, mất thưởng tuần |
| Điểm tốt, được khen (mục giá `kind: 'merit'`) | Thành tích | |
| Trang việc nhà và mục giá | Quy định | Bảng giá (chỉ là tên tờ in "In bảng giá") |
| Sổ của cô dạy thêm | Sổ học của cô; mỗi sổ tên "Nhật ký học" kèm môn | |
| Buổi học ngoài trường của con (`lessons`) | Buổi học thêm | lớp học thêm |
| Bài cô giao có hạn trước ngày bắt đầu nhắc của sổ (`hwFrom`), hoặc nhập từ Excel khi đã quá hạn | Bài cũ, không nhắc con | |
| Mã 8 ký tự để đặt lại mã PIN (`caidat.pinMa`) | Mã khôi phục | |
| Ngày trong tuần | Trong câu, tiêu đề dài: Thứ Hai, 23 tháng 11 (`WD`). Ngày ngắn: Thứ 2 23/11 (`WDN`). Cột: T2 … CN (`WDS`) | |
| Người duyệt thành tích, việc ngày cũ con xin đóng dấu, việc tự do con báo đã làm, việc thích làm và việc làm thêm con xin, và thêm thời gian con mua | Bố: "Chờ bố duyệt", "Bố đã duyệt", "Chờ bố thêm thời gian", "Bố đã thêm" | bố mẹ duyệt, mẹ duyệt (máy ở chế độ bố mẹ vẫn gọi là máy bố mẹ) |
| Kỳ thi, bài kiểm tra có ngày (mốc `kind: 'exam'`, `kids` có đúng một con, có thêm `subj`, `content`, `plan`) | Lịch thi; mỗi môn là một Môn thi, có Nội dung ôn tập và Kế hoạch ôn tập (mỗi dòng là một việc ôn) | mốc kiểm tra |

Trong mã, bốn loại việc nằm ở `CHORE_KINDS` (`week`, `each`, `extra`, `fun`), `choreKindOf(c)` cho biết một việc thuộc loại nào.

## Mã

Mỗi màn một module ES trong `js/`, không có bước build (GitHub Pages phục vụ file nguyên trạng). `index.html` nạp `js/app.js`, các module khác được import từ đó. Trong mỗi file, các phần mở đầu bằng dòng `// ---------- tên phần ----------`.

| File | Gồm |
| --- | --- |
| `js/app.js` | Điểm vào: vẽ khung (`draw`), thanh điều hướng, điều hướng bằng `#hash`, mở gia đình (Firebase hoặc trình duyệt), màn mở đầu, khởi động, màn của cô |
| `js/chung.js` | Hàm dùng chung không cần dữ liệu: ngày giờ (`key`, `parse`, `today`…), tiền (`money`), `esc`, `norm`, `slug`, `uid`, hình SVG nhỏ, `toast` (có thể kèm nút Hoàn tác), `confetti`, `printHtml` (mỗi khối `.pg` tự thu nhỏ cho vừa một trang giấy) |
| `js/nha-minh.js` | Dữ liệu riêng của nhà mình: tên các con (`SU`, `SA`, `isSu`, `isSa`), thời khoá biểu, lịch năm học, các nơi ở, các cô (`FIXED_SCHED`, `SAMPLE_CLASSES`, `SU_TV_…`), ngày hwFrom, số dư lúc chốt bảng |
| `js/du-lieu.js` | Lõi: trạng thái (`S`, `UI`, `store`…), ghi dữ liệu (`put`, `del`, `setDone`; `change` ghi nhiều mục một lần và trả về hàm hoàn tác), máy của ai (`deviceRole`), tính tiền, thưởng, chuỗi ngày, chốt các ngày đã qua (`lockPast`, `needOf`), phần dữ liệu của lịch (thời khoá biểu, mốc, học thêm, các con ở đâu, buổi), `render` |
| `js/giao-dien.js` | Mảnh giao diện dùng chung: hình của con, `secHead`, thanh tiến độ, `kidTabs`, nút ⋯ và +, ô trống để thêm |
| `js/form.js` | `openModal`, `closeModal`, các dòng của form (`frow`, `pillSel`, `titleCard`, `kidRow`…), icon nét đầu dòng (`FORM_ICO`), tên nhóm trên thẻ, lời giải thích dưới thẻ, thẻ một ô ghi nhiều dòng (`efH`, `efF`, `areaCard`). Mọi form dùng thẻ kiểu `.ef` (`<div class="fg ef">`, có icon nhỏ thì thêm `ef-w`); thẻ chính không có icon, các nhóm phụ có tên nhóm; bảng nhiều ô (giờ các tiết, Các con ở đâu) và form Mua thời gian giữ `.fg` thường, `menuSheet` |
| `js/chon-gio.js` | Thước chọn giờ trong form (`timeRow`, `timeOpen`): đang dùng ở form buổi học thêm và Giờ của việc nhà (`opt`: được để trống, có Bỏ giờ). Giờ vẫn nằm trong ô `input type="time"` như cũ |
| `js/hom-nay.js` | Màn Hôm nay (các buổi, `dayPlan`), thêm việc nhanh, xem cả tuần, in kế hoạch tuần, đóng dấu việc (`markChore`) |
| `js/ban-tin.js` | Bản tin sáng của bố mẹ (`viewBanTin`): cần bố làm, các con 7 ngày qua, lịch hôm nay của cả nhà, bài cần nộp và lịch thi, sổ học, tiền 7 ngày, mục tiêu, lời khen; tự mở mỗi sáng (`tinDue`, `tinSeen`). Bản tin của con (`viewKidTin`, `kidTinDue`, `kidTinSeen`) cho màn của con |
| `js/hoc-tap.js` | Màn Học tập: Trên lớp (bài tập, thời khoá biểu, mốc năm học), Học thêm, Thi (lịch thi, nội dung và kế hoạch ôn tập, việc ôn tới ngày `studySoon`); form thời khoá biểu, buổi học thêm, bài tập, mốc, lịch thi |
| `js/luyen-thi.js` | Làm bài thử của một lịch thi (`quizBtn`, `quizOpen`, `quizAct`): bộ câu hỏi `data/on-tap/*.json` gắn bằng trường `quiz` của lịch thi, kết quả ghi vào `thu` |
| `js/sao-luu.js` | Tải bản sao lưu; nhập là gộp hai nhà: so file với dữ liệu đang có (`importPlan`), xem trước, tắt từng nhóm, ghi và hoàn tác; nạp lịch gia đình đã mã hoá (`seedForm`, `autoSeed`) |
| `js/so-hoc.js` | Sổ học của cô: thẻ sổ ở tab Học thêm (`classesSection`), trang sổ, học phí (`soFees`, còn thiếu hay thừa sau khi đã đóng), bài cô giao (`classTasks`), tự trừ tiền Thiếu BTVN, xoá trong sổ kèm file (`soErase`; đóng app trước khi xoá xong thì lần mở sau xoá nốt, `fileXoaNot`), màn của cô (`drawTeacher`), file đính kèm, nhập Excel |
| `js/tai-khoan.js` | Màn Tài khoản, chờ duyệt, việc thích làm, việc làm thêm con xin và việc tự do con báo (`funAsks`, `extraAsks`, `jobList`), việc ngày cũ con xin đóng dấu (`lateAsks`), mục tiêu tiết kiệm |
| `js/quy-dinh.js` | Màn Quy định, bảng mẫu (`SAMPLE_CHORES`, `SAMPLE_PRICES`…), cập nhật theo bảng mẫu, form việc nhà (`CHORE_KINDS`) và mục giá |
| `js/gia-dinh.js` | Màn Gia đình: các con (form, ảnh, hình đại diện, xoá một con), các con ở đâu, mã PIN và mã khôi phục, máy của con |
| `js/man-con.js` | Màn của con (`drawKidMode`): máy của con và Chế độ cho bé |
| `js/mot-lan.js` | Sửa dữ liệu một lần: `autoFill`, `autoAdds` (cờ trong `paid/caidat`), tự nhập và tự sửa sổ từ `data/*.json`; đầu file ghi bước nào bỏ được sau |
| `js/thao-tac.js` | Bộ xử lý nút bấm theo `data-act`, `KID_ACTS`, `TEACH_ACTS`, nút phải bấm hai lần (`armed`), xoá và ghi có Hoàn tác (`xoa`, `lamXong`), nút + (`pageAdd`), các sự kiện change, input, phím, vuốt, giữ nút |
| `js/store.js` | Mô tả dữ liệu (đầu file) và nơi lưu (trình duyệt hoặc Firestore) |
| `js/config.js`, `js/avatars.js`, `js/icons.js`, `js/xlsx.js` | Cấu hình Firebase, hình đại diện, bộ biểu tượng, đọc file Excel (xem README) |

Lớp dưới không import lớp trên: `chung`, `nha-minh` ← `du-lieu` ← `giao-dien` ← `form`, `chon-gio` ← `luyen-thi`, `sao-luu` ← các màn ← `thao-tac` ← `app`. Hiện không có vòng import. Lớp dưới cần gọi lên trên thì lớp trên đăng ký: `setDraw` (app.js đặt hàm vẽ cho `render`), `onCloseModal` (việc làm khi đóng form), `onSoData` (việc làm mỗi khi một sổ có dữ liệu). Nếu buộc phải có vòng import thì mã ở cấp file (ngoài hàm) không được dùng tên của module cùng vòng.

- Biến trạng thái là `export let`: module khác đọc được giá trị mới nhất nhưng không gán lại được. Đổi bằng hàm của module chủ: `setData` (S), `setStore`, `setLoaded`, `setStale`, `setFamilyCode`, `setRO`, `setTeach`, `clearMemo` (du-lieu.js); `setModalDirty` (form.js); `setPhotoEdit` (gia-dinh.js); `setSeedChecked` (sao-luu.js); `attClear` (so-hoc.js). `UI` và `CLS` là đối tượng dùng chung, sửa thuộc tính trực tiếp.
- Dùng tên của module khác thì thêm vào dòng `import` đầu file; `tools/kiem-tra/module.mjs` báo tên chưa import, import thừa, import sai tên.
- Mọi nút bấm đi qua một bộ xử lý theo `data-act` (thao-tac.js); máy của con chỉ được làm các thao tác trong `KID_ACTS`, màn của cô trong `TEACH_ACTS`. Thao tác mới mà con hay cô cũng được làm thì thêm vào đó.
- Thêm nhóm dữ liệu mới thì thêm vào `COLS` (store.js) và `firestore.rules`.
- Dữ liệu chỉ đúng với nhà mình (tên các con, các cô, lịch, ngày cụ thể) ghi ở `js/nha-minh.js`; chỗ khác dùng `SU`, `SA`, `isSu`, `isSa`, không ghi tên trực tiếp.
- Sửa dữ liệu một lần cho cả nhà: làm trong `autoAdds()` (mot-lan.js), đánh dấu bằng một cờ trong `paid/caidat` để không chạy lại; sửa một lần cho một sổ thì dùng cờ trong `info/fixes` của sổ. Ghi vào danh sách bỏ được sau ở đầu mot-lan.js. Không thêm lại mục bố mẹ đã xoá.
- Việc mới ghi `since` (ngày thêm); đổi mức thưởng ghi vào `wbLog`, `dbLog`; để tiền của các ngày đã qua không đổi.
- Danh sách việc phải làm của mỗi ngày đã qua được chốt trong `done[ngày][con]['~need']` (máy bố mẹ chốt khi mở app, và ngay trước khi `put`, `del`, `change` ghi vào bảng việc hay lịch). Tính cho ngày đã qua thì hỏi `needOf`, `reqOn`, `dueOn`, đừng đọc thẳng bảng việc. Cách tính mới (việc X lần mỗi tuần, buổi học thêm nào cần chuẩn bị) chỉ dùng từ ngày `paid/caidat.chot`; trước đó giữ cách cũ (`oldWay`), để cập nhật app không làm đổi tiền của con. Đổi cách tính tiền thì cũng làm như vậy và chạy `tien.mjs --cu`.
- Xoá gì cũng qua `armed` (bấm hai lần) rồi `xoa` hoặc `lamXong` để có Hoàn tác; ghi nhiều mục một lúc thì dùng một lệnh `change`, đừng gọi `put` nhiều lần. Xoá một con, một sổ, một mục mẫu thì xoá hết những gì đi kèm (`kidDelOps`, `soErase`, `skipSample`).
- Kiểm tra cú pháp từng file bằng `node --input-type=module --check < js/ten-file.js`; lệnh `node --check` thường không bắt được lỗi trong các file này (ví dụ khai báo trùng tên biến).
- Đặt tên lớp CSS mới thì tìm trước trong `styles.css` cho khỏi trùng: ví dụ `.today` đã là ô hôm nay của dải 7 ngày và thanh chọn thứ.
- Chữ trên giao diện: tiếng Việt có dấu, câu ngắn, gọi đúng tên ở bảng trên. Đổi tính năng thì sửa luôn README.md và, nếu đổi chỗ hay đổi tên, sửa file này.

## Ý tưởng chưa làm

`docs/y-tuong/`: tính năng đã nghĩ kỹ nhưng chưa đưa vào app (để dành cho app mới), mỗi tính năng một thư mục có mô tả và ảnh chụp. App hiện tại không dùng mã nào trong đó. Hiện có: Bản tin sáng (`docs/y-tuong/ban-tin/`): bản tin đã có trong app (`js/ban-tin.js`), thư mục này giữ mô tả, ảnh chụp và phần để dành cho app mới (tự gửi mỗi sáng, chia sẻ ảnh, thời tiết); Thử thách đọc sách (`docs/y-tuong/thu-thach-doc-sach/`, có danh sách sách lớp 4–9 ở `sach.json`); Đồng hồ định vị (`docs/y-tuong/dong-ho-dinh-vi/`): gọi và xem vị trí của con qua đồng hồ có SIM, mỗi học sinh cần cung cấp gì, các loại đồng hồ; bản thử hai nút Gọi đồng hồ, Hỏi vị trí đã làm rồi gỡ (commit `b88b4bf`).

`docs/y-tuong/man-tham-khao/README.md`: kết quả xem các màn của app khác bố gửi làm tham khảo (mã `TK-APP-xx`), ý nào đã làm, ý nào để dành; làm tiếp thì đánh số nối tiếp.

## Bản tổng hợp

`docs/tong-hop/`: một trang liệt kê mọi tính năng đang có, ý tưởng và vấn đề tồn đọng của app, mỗi mục một mã cố định (`HN-03`, `YT-02`, `VD-07`...) kèm ảnh chụp màn, trạng thái thiết kế, các màn còn phải vẽ và hướng đề xuất, để bố quyết định sửa gì ở app này và làm gì ở app mới. Đọc `docs/tong-hop/README.md` trước khi đụng tới: cấu trúc dữ liệu, lệnh, link và slug của trang artifact, cách đọc comment của bố, cách cập nhật thường kỳ.

- `docs/tong-hop/du-lieu.json` là nguồn chính. Mã đã xuất bản không bao giờ đổi; thêm mục thì lấy số kế tiếp.
- `node tools/tong-hop/chup.mjs` chụp ảnh các màn (danh sách ở `tools/tong-hop/anh.mjs`, dùng dữ liệu thử của bộ kiểm tra); `node tools/tong-hop/dung.mjs` kiểm tra dữ liệu và dựng lại `docs/tong-hop/index.html` từ `tools/tong-hop/trang.html`.
- `node tools/tong-hop/kiem-trang.mjs` mở trang đã dựng ở khổ 390 và 1280 để kiểm trước khi xuất bản. `tools/tong-hop/ra-soat/kb/VD-xx.mjs` là script tái hiện của từng vấn đề tìm được khi rà soát (dùng `ra-soat/thu.mjs`, cùng cách chặn Firebase thật như bộ kiểm tra); sửa xong một vấn đề thì chạy lại script của nó để thấy đã hết.
- Thêm, bỏ hay đổi tên một tính năng của app thì sửa mục tương ứng trong `du-lieu.json` (và chụp lại ảnh nếu màn đổi). Sửa xong một vấn đề `VD-xx` thì ghi `da-sua` (ngày và PR) vào mục đó; không xoá mục, không dùng lại mã. App không dùng gì trong hai thư mục này.

## Kiểm tra

`tools/kiem-tra/` mở app trong Chromium (Playwright có sẵn) với dữ liệu thử Su, Sa, đi qua mọi màn ở khổ 390×844 và 1280×860, ghi innerHTML của `#app`, `#km`, `#modal` và localStorage sau từng bước, rồi so hai lần chạy. Nó tự chặn `js/config.js` (trả về `null`) và mọi request ra ngoài, cố định giờ, múi giờ và số ngẫu nhiên. Các cảnh `firebase-…` chạy đường Firebase của app với Firestore giả trong trang (`firebase-gia.mjs`), không gửi gì ra ngoài; `giaLoi` giả các kiểu mạng hỏng (chậm, không tải được, bị từ chối đọc hay ghi). Dữ liệu mà Firestore thật không nhận hay lưu khác đi (`undefined`, mảng lồng mảng, đối tượng lạ như `Date`, `NaN`, tên trường rỗng) là lỗi ở mọi cảnh, kể cả cảnh lưu trên trình duyệt (`__soat` trong `chay.mjs`). Trước khi sửa, chạy để làm mốc; sửa xong chạy lại và so:

```bash
node tools/kiem-tra/chay.mjs chay --ra /tmp/truoc.json
```

```bash
node tools/kiem-tra/chay.mjs chay --ra /tmp/sau.json --so /tmp/truoc.json
```

- Dọn mã (không đổi giao diện, dữ liệu) thì phải giống hệt và không có lỗi. Đổi giao diện có chủ ý thì các chỗ khác phải đúng chỗ đã đổi.
- `canh.mjs`: các cảnh đi qua mọi màn để so hai lần chạy. `canh-dung.mjs`: các cảnh ghi sẵn điều phải đúng (`c.dung`: số dư, dữ liệu, lời báo, hoàn tác xong mọi thứ y như trước), sai là lỗi ngay. Thêm tính năng thì thêm bước vào `canh.mjs` (thêm ở cuối cảnh hoặc thành cảnh mới, để số bước cũ không đổi); sửa một lỗi, hay làm gì đụng tới tiền, xoá, sao lưu thì thêm cảnh vào `canh-dung.mjs`. `node tools/kiem-tra/chay.mjs liet-ke '#màn'` liệt kê các nút của một màn; chạy đủ cả bộ thì dòng cuối ghi các loại nút chưa cảnh nào bấm tới (hiện không còn loại nào).
- Chạy một phần cho nhanh: `--canh tien-ngay-cu,xoa-con`, `--kho 390`. Đừng sửa file của app trong lúc bộ kiểm tra đang chạy trên chính thư mục đó; cần làm song song thì chép ra thư mục khác rồi chạy với `--goc`.
- `node tools/kiem-tra/tien.mjs` thử phần tính tiền với nhiều nhà ngẫu nhiên, chạy vài giây. Đụng tới `du-lieu.js`, `tai-khoan.js`, `sao-luu.js` thì chạy, và so với bản đang dùng: `mkdir -p /tmp/ban-cu && git archive origin/main js | tar -x -C /tmp/ban-cu` rồi `node tools/kiem-tra/tien.mjs --cu /tmp/ban-cu/js`.
- Mọi lần chạy bắt đầu từ `diem-xuat-phat.json` (localStorage sau lần mở đầu với `du-lieu-thu.mjs`). Đổi dữ liệu thử hay đổi các bước trong mot-lan.js thì tạo lại bằng `node tools/kiem-tra/chay.mjs tao-diem-xuat-phat` (chạy trên bản cũ trước nếu muốn so).
- Dữ liệu thử không ghi ngày sinh hay thông tin riêng nào chưa có trong repo.
