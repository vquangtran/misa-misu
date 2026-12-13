# Tìm gia sư: gia sư đăng ký tài khoản, đăng hồ sơ và gói dạy, phụ huynh chọn thuê trong app (ý tưởng)

Gia sư tự đăng ký tài khoản, làm hồ sơ, đăng các gói dạy có học phí rõ ràng. Phụ huynh mở *Học tập → Học thêm → Tìm gia sư*, xem từng gia sư, chọn một gói và gửi yêu cầu. Gia sư nhận thì sổ học, lịch học thêm và học phí của lớp đó tự có trong app, dùng tiếp đúng phần Sổ học của cô đang chạy.

App hiện tại **chưa** có phần này. Thư mục này giữ kết quả nghiên cứu (13/12/2026), mô tả và ảnh các màn đã vẽ.

- Bản vẽ: canvas [Misa Misu: Tìm gia sư](https://claude.ai/artifact/Dtnkqdcy2HWdAdGTfofgHp) (riêng tư, chỉ bố mở được). 13 màn khổ 390, bấm nút chính trong chế độ Play để đi hết luồng.
- Ảnh các màn: thư mục [`man/`](man/). Tên người, số tiền, nhận xét trong ảnh đều là dữ liệu thử.
- Bộ dựng bản vẽ: `tools/tim-gia-su/` (`man.mjs` là nội dung từng màn, `lib.mjs` là mảnh giao diện theo màu và phông của app, `dung.mjs` ghi file cho canvas và chụp ảnh). Slug của canvas: `6868cb52-5d22-4d9c-9a4e-2de92733badb`. Bố có thể sửa tay trên canvas, nên trước khi dựng lại và ghi đè phải đọc file đang có trên canvas.

## Vì sao làm ở Misa Misu

Các sàn gia sư đang có dừng ở việc ghép lớp: phụ huynh tìm được người rồi thì mọi thứ còn lại (lịch, bài tập, nhận xét, học phí) quay về Zalo và file Excel. Misa Misu đã có đúng phần còn lại đó: Sổ học của cô (ghi buổi, giao và chấm bài, báo cáo tháng), lịch học thêm kèm đưa đón, học phí tính theo buổi Đã học, nút *Đã chuyển*. Phần Tìm gia sư chỉ thêm đoạn đầu: tìm, xem, chọn, nhận lớp.

Hai thứ sàn khác không có được:

1. **Thuê xong là có sổ.** Không phải tạo sổ, gõ lịch, gửi link cho cô.
2. **Nhận xét có gốc.** Chỉ nhà đã học ít nhất 4 buổi có ghi trong sổ mới viết được nhận xét, nên không có nhận xét ảo. Số *buổi đã ghi sổ*, *học sinh đang học* trên hồ sơ đếm từ sổ thật.

Phần này cũng giải quyết luôn hai vấn đề đã ghi trong bản tổng hợp: link của cô là chìa khoá của sổ, muốn thu lại phải xoá sổ (`VD-04`), và cô dạy nhiều học sinh phải giữ nhiều link.

## Ba vai

| Vai | Làm gì | Vào bằng |
| --- | --- | --- |
| Phụ huynh | Tìm, xem hồ sơ, gửi yêu cầu, quyết định học tiếp, chuyển học phí, viết nhận xét | Máy bố mẹ như hiện nay |
| Gia sư | Đăng ký, làm hồ sơ, xác minh, đăng gói dạy, đặt lịch rảnh, nhận hoặc không nhận yêu cầu, ghi sổ | Tài khoản riêng (số điện thoại hoặc Google) |
| Người duyệt | Xem giấy tờ, duyệt hồ sơ, xử lý báo cáo | Tài khoản được cấp quyền duyệt |

Con không dùng phần này. Màn của con không đổi: bài cô giao vẫn hiện như bây giờ.

## Luồng của phụ huynh

| # | Màn | Có gì |
| --- | --- | --- |
| 1 | [Tìm gia sư](man/PH1-TimGiaSu.webp) | Ô tìm, thanh lọc (con nào, môn, tại nhà hay online, khu vực, học phí, ngày rảnh). Mỗi gia sư một thẻ: tên, môn và lớp, điểm nhận xét, Đã xác minh, Có buổi học thử, nơi dạy, buổi còn chỗ, học phí từ. Cuối màn: Đăng nhu cầu tìm gia sư |
| 2 | [Hồ sơ gia sư](man/PH2-HoSoGiaSu.webp) | Giới thiệu, các gói dạy (chọn một), lịch còn trống trong tuần, mục Đã xác minh, nhận xét, nút Gửi yêu cầu học |
| 3 | [Gửi yêu cầu học](man/PH3-GuiYeuCau.webp) | Gói đã chọn, cho con nào, bắt đầu bằng buổi học thử hay vào gói luôn, học ở đâu, lịch mong muốn (chọn trong buổi gia sư còn trống, có nhắc lịch con đã bận), lời nhắn, mục Gia sư sẽ thấy |
| 4 | [Yêu cầu của nhà mình](man/PH4-YeuCauCuaNha.webp) | Mỗi yêu cầu một thẻ có bốn mốc: Đã gửi, Gia sư nhận, Học thử, Nhà mình quyết định. Sau buổi học thử: Học tiếp với cô hoặc Không học tiếp |
| 5 | [Đã thuê](man/PH5-DaThue.webp) | Trang sổ học quen thuộc, thêm thẻ Gói đang học, thẻ Học phí có số tài khoản cô tự ghi, nút Sao chép số tài khoản và Đã chuyển, mục Viết nhận xét về cô (mở sau 4 buổi), Báo cáo hoặc ngừng học |

## Luồng của gia sư

| # | Màn | Có gì |
| --- | --- | --- |
| 1 | [Đăng ký tài khoản](man/GS1-DangKy.webp) | Dạy trên Misa Misu: bốn lợi ích, tạo tài khoản bằng số điện thoại hoặc Google, năm bước để hồ sơ được hiện. Gia sư đang dạy bằng link sổ thì mở lại link một lần để gắn sổ vào tài khoản |
| 2 | [Hồ sơ](man/GS2-HoSo.webp) | Ảnh, xưng hô, tên, môn, lớp, hình thức, khu vực, giới thiệu, năm bắt đầu dạy, bằng cấp |
| 3 | [Xác minh](man/GS3-XacMinh.webp) | Danh tính; đăng ký kinh doanh (có hộ kinh doanh, dạy cho trung tâm đã đăng ký, hoặc chưa đăng ký); có dạy ở trường phổ thông không; bằng cấp; lời cam kết |
| 4 | [Gói dạy](man/GS4-GoiDay.webp) | Danh sách gói và form một gói: tên, môn, lớp, hình thức, kèm 1 hay nhóm, số buổi, thời lượng, học phí theo buổi, theo tháng hoặc trọn gói, gồm những gì, cho học thử, nghỉ và học bù |
| 5 | [Lịch rảnh và gửi duyệt](man/GS5-LichRanh.webp) | Bảng tuần ba buổi mỗi ngày, giờ cụ thể, Tạm ngừng nhận học sinh mới, danh sách kiểm trước khi gửi, Gửi duyệt |
| 6 | [Trang của gia sư](man/GS6-TrangGiaSu.webp) | Bốn tab: Yêu cầu, Học sinh, Lịch, Hồ sơ. Yêu cầu mới, Học sinh của tôi (mỗi dòng mở đúng màn của cô hiện nay), số buổi và học phí trong tháng |
| 7 | [Nhận yêu cầu](man/GS7-NhanYeuCau.webp) | Chi tiết một yêu cầu, Nhận lớp, Đề xuất giờ khác, Không nhận được kèm lý do |

## Vận hành

[Duyệt hồ sơ gia sư](man/VH1-DuyetHoSo.webp): hàng chờ duyệt, danh sách kiểm của một hồ sơ (danh tính khớp, đăng ký kinh doanh tra được, bằng cấp, gói dạy hợp quy định, giới thiệu không có số điện thoại hay link ngoài), ghi chú gửi gia sư, Duyệt, Yêu cầu bổ sung, Từ chối; báo cáo từ phụ huynh và nút Tạm ẩn hồ sơ.

Người duyệt chỉ xem giấy tờ xác minh và hồ sơ công khai. Không xem được sổ học của nhà nào, trừ khi nhà đó gửi báo cáo kèm sổ.

## Trạng thái của một yêu cầu

```
Đã gửi ──gia sư nhận──▶ Đã nhận ──học thử xong──▶ Chờ nhà quyết định ──Học tiếp──▶ Đang học ──▶ Đã ngừng
   │                       ▲                            │
   │              đề xuất giờ khác,                     └─Không học tiếp──▶ Đã đóng
   │              phụ huynh đồng ý
   ├─gia sư không nhận (kèm lý do)──▶ Đã đóng
   ├─phụ huynh huỷ──▶ Đã đóng
   └─quá 3 ngày không trả lời──▶ Đã đóng (tính vào tỉ lệ trả lời của gia sư)
```

Chọn *Vào gói luôn* thì bỏ hai mốc học thử: gia sư nhận là sang Đang học.

## Ai thấy gì, lúc nào

Dữ liệu của con chỉ đi ra khi cần, từng nấc một.

| Lúc | Gia sư thấy về nhà mình | Phụ huynh thấy về gia sư |
| --- | --- | --- |
| Đang tìm | Không gì cả | Hồ sơ công khai: tên, ảnh, môn, gói, lịch rảnh, kết quả xác minh, nhận xét |
| Đã gửi yêu cầu | Lớp của con, môn, gói, lịch mong muốn, khu vực (phường), lời nhắn | Như trên |
| Gia sư đã nhận | Thêm: tên con, địa chỉ dạy, số điện thoại phụ huynh | Thêm: số điện thoại gia sư |
| Đang học | Sổ của đúng lớp đó (như màn của cô hiện nay). Không thấy việc nhà, tiền, lịch, sổ của cô khác | Thêm: tài khoản nhận học phí |
| Đã ngừng | Sổ chỉ còn đọc trong 30 ngày, rồi mất quyền | Sổ giữ nguyên ở nhà mình |

Không bao giờ đưa ra ngoài nhà: ngày sinh, ảnh của con, số dư, việc nhà, nhận xét của cô khác. Giấy tờ xác minh của gia sư chỉ người duyệt xem, hồ sơ chỉ hiện kết quả.

## Tên gọi

| Thứ | Gọi là | Không dùng |
| --- | --- | --- |
| Nơi phụ huynh tìm và chọn gia sư | Tìm gia sư | chợ gia sư, marketplace, sàn |
| Người dạy trên phần này, khi chưa thuê | Gia sư; xưng hô theo hồ sơ (Cô, Thầy) | giáo viên, tutor |
| Sau khi thuê | Như hiện nay: cô, thầy; Sổ học của cô; sổ tên "Nhật ký học" kèm môn | |
| Trang giới thiệu của một gia sư | Hồ sơ gia sư | profile, trang cá nhân |
| Một lời mời dạy có môn, lớp, số buổi, học phí | Gói dạy | khoá học, dịch vụ, sản phẩm |
| Gói 1 buổi để thử | Buổi học thử | học trải nghiệm, trial |
| Phụ huynh xin học một gói | Yêu cầu học; nút "Gửi yêu cầu học" | đặt lịch, đặt hàng, booking |
| Gia sư đồng ý | Nhận lớp; trạng thái "Đã nhận" | chấp nhận, duyệt (duyệt là việc của bố và của người duyệt) |
| Phụ huynh quyết định sau học thử | Học tiếp với cô, Không học tiếp | thuê, mua gói |
| Kết quả kiểm giấy tờ | Đã xác minh danh tính, Có đăng ký kinh doanh | uy tín, chính chủ |
| Việc người duyệt làm | Duyệt hồ sơ; "Đang chờ duyệt", "Cần bổ sung" | kiểm duyệt |
| Buổi gia sư còn nhận học sinh | Lịch rảnh (phía gia sư), Lịch còn trống (phía phụ huynh) | |
| Phụ huynh đánh giá gia sư | Nhận xét | review, đánh giá sao |

"Thuê" chỉ dùng trong câu báo kết quả ("Đã thuê cô Minh Anh"), không dùng làm tên nút.

## Đặt ở đâu trong app

Theo quy tắc đặt chỗ đang dùng:

- **Tìm gia sư, Yêu cầu của nhà mình:** Học tập › Học thêm, cùng chỗ với Sổ học của cô và Lịch học thêm. Một nút *Tìm gia sư* cạnh tiêu đề Sổ học của cô; ô trống khi chưa có sổ nào cũng dẫn tới đây.
- **Yêu cầu cần bố trả lời** (gia sư đề xuất giờ khác, học thử xong chờ quyết định): thẻ *Chờ bố duyệt* đầu màn Hôm nay và mục *Cần bố làm* của Bản tin sáng, mỗi yêu cầu một dòng bấm sang Học thêm.
- **Sổ, lịch, học phí sau khi thuê:** đúng chỗ hiện nay, không thêm chỗ mới.
- **Trang của gia sư:** là màn của cô hiện nay được nâng lên: thêm tab Yêu cầu, Lịch, Hồ sơ; tab Học sinh liệt kê các sổ, mở một sổ là thấy ba tab Buổi học, Bài tập, Báo cáo như cũ.
- **Duyệt hồ sơ:** một trang riêng cho người duyệt, không nằm trong năm tab của gia đình (trên bản vẽ tạm để nút quay lại là Gia đình).

## Tiền

Giữ đúng quy tắc đang ghi trong `CLAUDE.md`: app chỉ ghi sổ, không giữ, nạp, chuyển tiền, không kết nối ngân hàng.

- Phụ huynh tự chuyển khoản cho gia sư bằng app ngân hàng của mình, theo tài khoản nhận học phí gia sư đã ghi (app đã có phần này, kèm nút sao chép số), rồi bấm *Đã chuyển*. Không có mã QR hay nút chuyển khoản trong app (xem mục Luật).
- Học phí vẫn tính theo các buổi cô ghi Đã học, chốt cuối tháng. Gói dạy cho biết mức mỗi buổi và số buổi dự kiến; gói ghi "2.400.000đ mỗi tháng, 8 buổi" là 300.000đ mỗi buổi. Buổi học thử là một buổi có mức riêng.
- Vì app không đứng giữa dòng tiền nên không có hoàn tiền, không có tiền treo. Tranh chấp về tiền là việc giữa hai bên; app chỉ đưa ra sổ (buổi nào Đã học, ai ghi, lúc nào) làm căn cứ.

Sàn lấy tiền ở đâu là việc bố quyết (xem Việc bố cần quyết). Cách nào thu trên từng lần chuyển học phí cũng buộc app đứng giữa dòng tiền, nên loại ngay từ đầu.

## Dữ liệu và quyền

App hiện tại không có tài khoản: mã gia đình và mã lớp trong link là chìa khoá. Phần này cần tài khoản thật cho gia sư (Firebase Authentication: số điện thoại hoặc Google) và các nhóm dữ liệu dùng chung, nằm ngoài nhánh `families/`.

| Nhóm | Gồm | Ai đọc | Ai ghi |
| --- | --- | --- | --- |
| `giasu/<uid>` | Hồ sơ công khai: xưng hô, tên, ảnh, môn, lớp, hình thức, khu vực, giới thiệu, năm bắt đầu dạy, bằng cấp (chữ), trạng thái (nháp, chờ duyệt, đang hiện, tạm ẩn), kết quả xác minh, số đếm từ sổ | Ai cũng đọc được khi đang hiện | Chủ hồ sơ; trạng thái và kết quả xác minh chỉ người duyệt ghi |
| `giasu/<uid>/goi/<mã>` | Gói dạy: tên, môn, lớp, hình thức, kèm 1 hay nhóm, số buổi, phút mỗi buổi, cách tính và mức học phí, mô tả, cho học thử, nghỉ và học bù | Như hồ sơ | Chủ hồ sơ |
| `giasu/<uid>/lich` | Lịch rảnh theo thứ và buổi, giờ cụ thể, tạm ngừng nhận | Như hồ sơ | Chủ hồ sơ |
| `xacminh/<uid>` | Giấy tờ: ảnh căn cước, mã số thuế, giấy đăng ký, bằng cấp, trường đang dạy, lời cam kết, ghi chú của người duyệt | Chủ hồ sơ, người duyệt | Chủ hồ sơ (nộp), người duyệt (kết quả) |
| `yeucau/<mã>` | Gia sư, gói, mã gia đình, lớp của con, hình thức, khu vực, lịch mong muốn, lời nhắn, trạng thái, các mốc thời gian, lý do không nhận. Sau khi nhận: tên con, địa chỉ, số điện thoại hai bên, mã lớp của sổ | Hai bên của yêu cầu | Phụ huynh tạo và huỷ; gia sư nhận, đề xuất giờ, không nhận |
| `nhanxet/<mã>` | Gia sư, số sao, lời, lớp của con, số tháng đã học, mã lớp làm bằng chứng (không hiện) | Ai cũng đọc được | Nhà có sổ với gia sư đó đủ 4 buổi Đã học, mỗi sổ một nhận xét |
| `baocao/<mã>` | Ai báo, về gia sư nào, nội dung, sổ kèm theo (nếu nhà đồng ý) | Người báo, người duyệt | Phụ huynh tạo; người duyệt xử lý |
| Sổ học | Giữ nguyên nhánh `families/lop-<mã lớp>/...` | Thêm: tài khoản gia sư được gắn vào sổ | Như hiện nay |

Việc phải làm ở phía kỹ thuật:

- **Tài khoản và Rules theo người.** `firestore.rules` hiện chỉ cần "đã đăng nhập ẩn danh". Các nhóm mới phải kiểm `request.auth.uid` và quyền người duyệt (custom claim). Đây là thay đổi lớn nhất.
- **Gắn sổ vào tài khoản.** Gia sư đăng nhập rồi mở link sổ cũ một lần: sổ ghi `uid` của gia sư. Từ đó thu lại quyền bằng cách gỡ `uid`, không phải xoá sổ (hết `VD-04`).
- **Tìm và lọc.** Firestore không tìm chữ tự do. Vài chục gia sư thì tải cả danh sách đang hiện về rồi lọc trên máy; nhiều hơn mới cần dịch vụ tìm kiếm.
- **Việc chạy ngầm.** Tự huỷ yêu cầu quá 3 ngày, đếm số buổi và học sinh từ sổ, báo cho gia sư khi có yêu cầu mới: cần Cloud Functions (gói trả tiền của Firebase). App hiện tại là web tĩnh, mọi việc tự động chỉ chạy khi máy bố mẹ mở app (`VD-18`).
- **Báo tin.** Gia sư cần biết ngay khi có yêu cầu: tin nhắn Zalo (ZNS), email hoặc thông báo đẩy. Cả ba đều cần máy chủ.
- **Ảnh và giấy tờ.** Cần Firebase Storage có Rules riêng; không lưu giấy tờ trong Firestore như file đính kèm hiện nay.

Vì các điểm trên, phần này không làm được bằng cách thêm một màn vào app tĩnh hiện tại. Xem Làm theo từng bước.

## Luật: những gì ràng buộc thiết kế

Tôi không phải luật sư. Bảng này ghi điều đã tra được và nó đổi thiết kế thế nào; trước khi mở cho người ngoài nhà dùng cần hỏi người làm luật.

| Văn bản | Nói gì | Đổi thiết kế thế nào |
| --- | --- | --- |
| Luật Thương mại điện tử 122/2025/QH15, hiệu lực 1/7/2026 (khoản 4 Điều 3, khoản 2 Điều 14) | Nền tảng cho người khác đăng ký tài khoản để giới thiệu hoặc cung ứng dịch vụ là *nền tảng thương mại điện tử trung gian*, kể cả khi không có đặt hàng và thanh toán. Chủ quản phải là pháp nhân và phải đăng ký với Bộ Công Thương trước khi vận hành; cá nhân không được vận hành | Trang Tìm gia sư mở cho người ngoài (bước 3) cần một pháp nhân đứng tên và hồ sơ đăng ký trước. Một cá nhân hay một gia đình không tự mở được |
| Nghị định 248/2026/NĐ-CP, hiệu lực 1/7/2026 (Điều 25 đến 27, 30) | Chỉ được vận hành sau khi Bộ Công Thương xác nhận đăng ký. Hồ sơ gồm tờ khai, Đề án hoạt động thương mại điện tử, mẫu hợp đồng với người bán; cần nhân sự chuyên trách | Phải viết Điều khoản dành cho gia sư và mô tả vận hành trước khi đăng ký |
| Luật 122/2025 Điều 17 khoản 1; Nghị định 248 Điều 18, Điều 52 | Nền tảng trung gian phải xác thực điện tử danh tính người bán trước khi cho bán (cá nhân: họ tên, ngày sinh, số định danh cá nhân; nghĩa vụ áp dụng từ 1/1/2027), kiểm duyệt nội dung trước khi hiển thị, công khai thông tin người bán, lưu dữ liệu 1 năm | Bước Xác minh và màn Duyệt hồ sơ là bắt buộc, không phải tuỳ chọn. Hồ sơ không được hiện trước khi duyệt. Luật không ghi tên VNeID; nút *Xác thực điện tử bằng VNeID* trên bản vẽ là cách dự kiến, chờ hướng dẫn |
| Luật 122/2025 khoản 8 Điều 3, khoản 2 Điều 17, Điều 12 | Nền tảng *có chức năng đặt hàng trực tuyến* (giao kết hợp đồng ngay trên nền tảng) thêm nghĩa vụ: lưu hợp đồng 3 năm, cho đánh giá, liên đới bồi thường | Phụ huynh bấm Gửi yêu cầu, gia sư bấm Nhận lớp ngay trong app dễ bị coi là đặt hàng trực tuyến (đây là cách đọc của người tra cứu, luật không nói thẳng). Cần hỏi người làm luật: giữ luồng này và nhận thêm nghĩa vụ, hay để app chỉ giới thiệu rồi hai bên tự thoả thuận |
| Thông tư 29/2024/TT-BGDĐT, sửa bởi Thông tư 19/2026 (hiệu lực 15/5/2026), Điều 4 | Không dạy thêm cho học sinh tiểu học, trừ nghệ thuật, thể dục thể thao, kỹ năng sống. Giáo viên đang dạy ở trường không được dạy thêm ngoài trường có thu tiền với học sinh mình đang dạy trên lớp | Gói cho lớp 1 đến 5 chỉ nhận các nội dung được phép; form gói và màn duyệt đều kiểm. Bước Xác minh hỏi gia sư có dạy ở trường phổ thông không, ở lớp nào, để không hiện hồ sơ cho học sinh của chính các lớp đó |
| Thông tư 29/2024 Điều 6 (Thông tư 19/2026 thay toàn bộ) | Dạy thêm ngoài trường có thu tiền phải đăng ký kinh doanh và công khai, cập nhật thường xuyên: môn, thời lượng theo khối lớp, địa điểm, hình thức, thời gian, danh sách người dạy, mức thu. Giáo viên đang dạy ở trường phải báo cáo Hiệu trưởng | Hồ sơ gia sư và gói dạy chính là bản công khai đó: gói bắt buộc có môn, lớp, số buổi, thời lượng, hình thức, học phí. Bước Xác minh hỏi đăng ký kinh doanh; chưa có thì hồ sơ không hiện |
| Thông tư 19/2026 Điều 1 (sửa khoản 1 Điều 2 Thông tư 29) | Không tính là dạy thêm: văn hoá, nghệ thuật, thể thao, tăng cường ngoại ngữ, STEM, năng lực số, hướng nghiệp, kỹ năng sống, khi không thuộc nội dung chương trình các môn học. Loại trừ theo nội dung, không theo hình thức: không có ngoại lệ cho kèm 1 học sinh tại nhà hay dạy online | Kèm Toán, Ngữ văn 1 kèm 1 vẫn là dạy thêm, vẫn phải đăng ký kinh doanh. Gói vẽ, cờ vua, bóng rổ, ngoại ngữ tăng cường thì thoáng hơn, kể cả cho lớp 1 đến 5 |
| Nghị định 117/2025/NĐ-CP; Nghị định 68/2026 Điều 11 | Chỉ nền tảng có cả chức năng đặt hàng trực tuyến và chức năng thanh toán mới phải khấu trừ, nộp thuế thay người bán. Không có chức năng thanh toán thì gia sư tự khai, tự nộp | Giữ nguyên tắc app không đụng vào tiền. Nghị định 117 tính cả "hệ thống chuyển khoản tích hợp" là chức năng thanh toán, nên bản vẽ không dùng mã QR hay nút chuyển khoản: chỉ hiện số tài khoản cô tự ghi và nút Sao chép số tài khoản, như app đang làm |
| Nghị định 141/2026/NĐ-CP; Nghị quyết 198/2025/QH15 | Hộ kinh doanh doanh thu từ 1 tỷ đồng mỗi năm trở xuống không chịu thuế giá trị gia tăng, không nộp thuế thu nhập cá nhân (áp dụng từ 1/1/2026). Thuế khoán và lệ phí môn bài đã bỏ từ 1/1/2026 | Đăng ký hộ kinh doanh không làm gia sư tốn thêm thuế ở mức thu nhập thường gặp. Nên ghi điều này trong phần hướng dẫn "Tôi chưa đăng ký" |
| Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, hiệu lực 1/1/2026, Điều 24 | Dữ liệu của trẻ em do người đại diện theo pháp luật đồng ý thay. Công bố thông tin đời sống riêng tư của trẻ từ đủ 7 tuổi cần cả trẻ và người đại diện đồng ý | Bố mẹ là người gửi yêu cầu nên đã có sự đồng ý của người đại diện. Giữ bảng Ai thấy gì, lúc nào: không đưa tên, ảnh, ngày sinh của con ra trước khi gia sư nhận; nhận xét công khai không ghi tên con |

Hai điều rút ra:

- **Hồ sơ, gói dạy, xác minh, duyệt không phải phần trang trí.** Chúng là đúng những thứ luật bắt nền tảng và người dạy phải có.
- **Đường ranh là "mở cho người lạ".** Các cô đang dạy nhà mình dùng tài khoản để ghi sổ (bước 1) không phải là nền tảng trung gian. Cho người lạ đăng ký để giới thiệu dịch vụ (bước 3) thì là.

Chưa đọc: Nghị định 356/2025/NĐ-CP (hướng dẫn Luật Bảo vệ dữ liệu cá nhân: cách xác minh tuổi, hình thức đồng ý), Nghị định 91/2022 về nghĩa vụ cung cấp thông tin cho cơ quan thuế. Nghị định 248/2026 mới đọc bản dịch tiếng Anh.

## Các sàn khác làm thế nào

| Sàn | Thu tiền của ai | Điểm đáng học | Điểm nên tránh |
| --- | --- | --- | --- |
| Preply (quốc tế, online) | Gia sư: toàn bộ học phí buổi học thử, sau đó 33% giảm dần còn 18% theo số giờ đã dạy. Học viên trả qua sàn | Buổi học thử là bước mặc định; hồ sơ có video, lịch trống; đổi gia sư dễ | Sàn giữ tiền và cắt phần lớn: đúng thứ nhà mình không làm được và gia sư phàn nàn nhiều nhất |
| Superprof (quốc tế, có ở nhiều nước) | Học viên: mua gói tháng để được liên lạc gia sư; học phí trả thẳng cho gia sư | Sàn không đụng vào học phí, giống hướng của nhà mình | Phụ huynh phàn nàn nhiều về khoản phí tháng không rõ ràng. Nếu thu phí thì phải ghi thật rõ trước khi bấm |
| Trung tâm gia sư ở Việt Nam | Gia sư: phí nhận lớp, thường tính theo phần trăm tháng học phí đầu | Có người thật gọi điện xác nhận hai bên | Phí nhận lớp trả trước, lớp ảo, lớp huỷ sớm không hoàn phí là chuyện gia sư kể nhiều nhất; phụ huynh không biết gia sư thật sự là ai |

Mức phần trăm của các trung tâm trong nước tôi chưa tìm được nguồn đáng tin nên không ghi số.

Rút ra cho thiết kế: buổi học thử là mặc định; lịch trống hiện ngay trên hồ sơ; không thu gì của gia sư trước khi có lớp; mọi khoản phí (nếu có) ghi rõ trước khi bấm; nhận xét phải có gốc.

## Làm theo từng bước

Không nên làm một lần cả sàn. Mỗi bước dưới đây dùng được ngay và là nền cho bước sau.

| Bước | Làm gì | Ai dùng | Cần thêm |
| --- | --- | --- | --- |
| 1. Tài khoản gia sư | Gia sư đăng nhập, gắn các sổ đang dạy vào tài khoản, có Trang của gia sư (Học sinh, Lịch) | Các cô của nhà mình | Firebase Authentication, Rules theo người cho nhánh sổ |
| 2. Hồ sơ và gói dạy có link riêng | Gia sư làm hồ sơ, gói dạy, lịch rảnh; có một link hồ sơ để tự gửi cho phụ huynh. Phụ huynh mở link, gửi yêu cầu; nhận lớp là có sổ. Chưa có trang Tìm gia sư | Các cô của nhà mình giới thiệu cho nhà khác | Nhóm `giasu`, `yeucau`; nhà khác phải dùng Misa Misu |
| 3. Tìm gia sư | Trang tìm và lọc, xác minh, duyệt hồ sơ | Người ngoài | Pháp nhân, Bộ Công Thương xác nhận đăng ký, người duyệt, Cloud Functions, kênh báo tin |
| 4. Nhận xét, báo cáo, đăng nhu cầu | Nhận xét từ sổ, báo cáo, phụ huynh đăng nhu cầu để gia sư gửi lời nhận dạy | Người ngoài | Quy trình xử lý báo cáo |

Bước 1 làm được ngay. Bước 3 là lúc app thành nền tảng cho người lạ gặp nhau: phải xong phần luật trước. Bước 2 nằm giữa, làm khi đã hỏi xong phần luật. App hiện tại ghi cứng dữ liệu của nhà mình trong mã (`js/nha-minh.js`, các bước một lần) và chưa có nhà thứ hai dùng thật; đó là việc phải gỡ trước bước 2.

## Việc bố cần quyết

1. **Làm ở app này hay app mới.** Đề xuất: bước 1 làm ở app này (ít rủi ro, có lợi ngay cho các cô đang dạy, không vướng luật); từ bước 2 làm ở app mới, vì cần nhiều nhà dùng và tài khoản thật.
2. **Ai đứng tên vận hành.** Từ bước 3 cần một pháp nhân (công ty) đăng ký nền tảng với Bộ Công Thương và được xác nhận trước khi mở. Chưa có thì dừng ở bước 1. Bước 2 (link hồ sơ gia sư tự gửi) có phải là nền tảng trung gian không thì chưa rõ, cần hỏi cùng lúc.
3. **Sàn thu tiền thế nào.** Ba cách không đụng vào học phí: (a) miễn phí hoàn toàn trong giai đoạn đầu; (b) gia sư trả phí tháng để hồ sơ được hiện, trả ngoài app; (c) phụ huynh trả phí tháng cho app (cả phần việc nhà, tiền tiêu vặt), Tìm gia sư là một tính năng trong đó. Đề xuất (a) cho tới khi có ít nhất vài chục gia sư, rồi (c). Trên bản vẽ đang ghi "không thu phí nhận lớp".
4. **Gia sư chưa đăng ký kinh doanh.** Cho lưu hồ sơ nhưng không hiện (như bản vẽ), hay cho hiện kèm nhãn "Chưa đăng ký kinh doanh". Đề xuất: không hiện.
5. **Học sinh tiểu học.** Thông tư 29 không cho dạy thêm học sinh tiểu học các môn trong chương trình. Bản vẽ chỉ cho gói lớp 1 đến 5 thuộc nghệ thuật, thể dục thể thao, kỹ năng sống và nội dung ngoài chương trình. Nghĩa là phần Tìm gia sư sẽ không có gói Toán, Tiếng Việt cho lớp của Su. Đề xuất: giữ đúng như vậy.
6. **Ai duyệt hồ sơ.** Lúc đầu là bố. Cần ghi rõ thời hạn trả lời để hiện cho gia sư.
7. **Nhắn tin trong app.** Bản vẽ không có: nhận lớp rồi thì hai bên thấy số điện thoại và nói chuyện qua Zalo. Làm nhắn tin trong app là thêm một hệ thống lớn và thêm trách nhiệm kiểm nội dung.
8. **Học nhóm.** Gói "nhóm 2 đến 4" có trong form nhưng sổ hiện tại là một sổ một con. Làm nhóm thật cần sổ nhiều học sinh; đề xuất để sau.
9. **Gửi yêu cầu và Nhận lớp ngay trong app.** Luồng này có thể bị coi là chức năng đặt hàng trực tuyến, kéo theo nghĩa vụ lưu hợp đồng 3 năm và liên đới bồi thường. Cần hỏi người làm luật trước bước 3. Phương án lùi: app chỉ giới thiệu, phụ huynh bấm *Liên hệ gia sư*, hai bên tự thoả thuận, gia sư tạo sổ rồi mời nhà vào.

## Chưa vẽ

- Khổ 1280 của mọi màn (app chia hai cột trên máy tính).
- Tìm gia sư: không có kết quả, đang tải, mất mạng; bảng lọc khi mở (khu vực, học phí, ngày rảnh).
- Hồ sơ gia sư: đã kín lịch, đang tạm ẩn, chưa có nhận xét nào.
- Gia sư đề xuất giờ khác (form phía gia sư, thẻ trả lời phía phụ huynh).
- Viết nhận xét; Báo cáo; Ngừng học (xác nhận).
- Đăng nhu cầu tìm gia sư và lời nhận dạy của gia sư.
- Gia sư: nhập mã xác nhận, hồ sơ bị yêu cầu bổ sung, bị từ chối, tab Lịch, tab Hồ sơ sau khi đã hiện, sửa gói đang có học sinh học.
- Người duyệt: xem giấy tờ, trang một báo cáo.
- Dòng yêu cầu trong thẻ Chờ bố duyệt ở Hôm nay và trong Bản tin sáng.
- Điều khoản dành cho gia sư, Chính sách dữ liệu cá nhân (chữ, không phải màn).

## Nguồn

Văn bản:

- [Luật Thương mại điện tử 122/2025/QH15](https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/27/122signed-17694826033991158478619.pdf) (Công báo).
- [Nghị định 248/2026/NĐ-CP](https://static3.luatvietnam.vn/uploaded/vietlawfile/2026/07/10/248_2026_nd_cp_142107.pdf) (bản dịch tiếng Anh); [Bộ Công Thương phổ biến Luật và Nghị định 248](https://moit.gov.vn/tin-tuc/bo-cong-thuong-pho-bien-luat-thuong-mai-dien-tu-va-nghi-dinh-so-248-2026-nd-cp.html).
- [Thông tư 19/2026/TT-BGDĐT](https://thpt-ngogiatu-daklak.edu.vn/wp-content/uploads/2026/05/2026_245_19_2026_TT-BGDDT.pdf) (Công báo); [bảng so sánh của Bộ Giáo dục và Đào tạo](https://datafiles.chinhphu.vn/cpp/files/duthaovbpl/2026/Thang1/bang-so-sanh.pdf), có nguyên văn Điều 4, Điều 6 của Thông tư 29; [văn bản hợp nhất 04/VBHN-BGDĐT](https://luatvietnam.vn/giao-duc/van-ban-hop-nhat-04-vbhn-bgddt-2026-quy-dinh-ve-day-them-hoc-them-433095-d5.html).
- [Nghị định 117/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/117-ndcp.signed.pdf); [Nghị định 68/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/68-ndcp.signed.pdf); [Nghị định 141/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/141-ndcp.signed.pdf).
- [Nghị quyết 198/2025/QH15](https://xaydungchinhsach.chinhphu.vn/nghi-quyet-198-2025-qh15-ve-mot-so-co-che-chinh-sach-dac-biet-phat-trien-kinh-te-tu-nhan-119250517191622422.htm).
- [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/6/45578/57730-1-2025971-97291-2025-qh15.pdf) (Công báo).

Bài giải thích:

- [Mở lớp dạy thêm tại nhà cần điều kiện gì](https://baochinhphu.vn/mo-lop-day-them-tai-nha-can-dieu-kien-gi-102251111153946751.htm) (Báo Chính phủ, Bộ Giáo dục và Đào tạo trả lời).
- [Dạy kèm một vài học sinh có phải đăng ký kinh doanh](https://lsvn.vn/day-kem-mot-vai-hoc-sinh-co-phai-dang-ky-kinh-doanh-a154164.html) (Luật sư Việt Nam).
- [Nền tảng thương mại điện tử trung gian xác thực danh tính người bán thế nào](https://luatvietnam.vn/linh-vuc-khac/nen-tang-thuong-mai-dien-tu-trung-gian-xac-thuc-danh-tinh-nguoi-ban-the-nao-883-114515-article.html).
- [Nâng ngưỡng chịu thuế với hộ kinh doanh lên 1 tỷ đồng mỗi năm](https://baochinhphu.vn/chinh-thuc-nang-nguong-chiu-thue-voi-ho-kinh-doanh-len-01-ty-dong-nam-ap-dung-tu-1-1-2026-102260429185517215.htm).

Các sàn khác:

- [Preply: commission model](https://help.preply.com/en/articles/4171383-preply-commission-model): 100% buổi học thử, sau đó 33% giảm dần còn 18%.
- [Superprof: charges and payments](https://www.superprof.co.uk/blog/charges-payments-superprof/): học viên trả phí tháng, học phí trả thẳng cho gia sư.
- [Tuổi Trẻ, chủ đề gia sư](https://tuoitre.vn/gia-su.html): gia sư dạy online bị quỵt tiền.
