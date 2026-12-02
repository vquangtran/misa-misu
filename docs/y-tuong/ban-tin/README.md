# Bản tin sáng (ý tưởng cho app mới)

Mỗi sáng bố mẹ có một trang tóm tắt cả nhà, mỗi con có một trang của riêng mình. Lấy cảm hứng từ kiểu "Good Morning Card": một trang thay cho việc mở từng màn.

App hiện tại **chưa** có tính năng này. Bản chạy được (mã và bước kiểm tra) nằm trên nhánh `claude/dazzling-einstein-ekzeos`, hai commit:

- `4a5287c` Bản tin sáng cho bố mẹ
- `746b19a` Bản tin của con

Mã ở `js/ban-tin.js` của nhánh đó. Tài liệu này tả tính năng không phụ thuộc mã, để app mới viết lại theo cách của nó.

| Bố mẹ, điện thoại | Bố mẹ, máy tính | Con, điện thoại |
| --- | --- | --- |
| ![](bo-me-dien-thoai.png) | ![](bo-me-may-tinh.png) | ![](con-dien-thoai.png) |

Ảnh chụp với dữ liệu thử Su, Sa lúc 7:15 sáng.

## Nguyên tắc

- **Chỉ tóm tắt.** Bản tin không duyệt, không sửa, không đóng tiền tại chỗ. Mỗi dòng bấm sang đúng màn của nó. Giữ quy tắc mỗi thứ chỉ sửa ở một chỗ.
- **Không phải nhập thêm gì.** Mọi dòng tính từ dữ liệu app đã có: việc nhà, sổ tài khoản, sổ học của cô, lịch thi, lịch học thêm, câu trả lời Đọc sách.
- **Phần nào trống thì ẩn**, trừ phần Cần bố làm (trống thì ghi một câu "Không có gì cần bố làm").
- **Bản của con theo quy tắc máy của con:** không có nhận xét học sinh, học phí hay phần của anh chị em.

## Khi nào hiện

- Mở app lần đầu trong ngày, trước 12:00, thì bản tin tự mở. Máy nhớ ngày đã xem (bản của con nhớ theo từng con).
- Xem xong (bấm nút cuối trang hay bấm một dòng bất kỳ) thì hôm đó không tự mở nữa. Đóng app khi chưa bấm gì thì lần mở sau trong buổi sáng vẫn hiện.
- Xem lại bất cứ lúc nào: bố mẹ ở menu ⋯ của Hôm nay; con bằng nút 🌅 Bản tin ở đầu tab Hôm nay của con.
- Chế độ cho bé trên máy bố mẹ: bản của con không tự mở (máy bố mẹ đã tự mở bản của bố mẹ), con bấm nút để xem.
- Lời chào theo giờ: Chào buổi sáng (trước 12:00), buổi chiều (trước 18:00), buổi tối.

## Bản của bố mẹ

Tiêu đề: lời chào, thứ ngày tháng. Điện thoại một cột theo thứ tự dưới đây. Máy tính màn rộng hai cột: trái là phần 1, 2, 6, 7, 8; phải là phần 3, 4, 5.

1. **Cần bố làm.** Mỗi việc một dòng:
   - khoản chờ bố duyệt: thành tích con báo, việc tự do con báo đã làm, việc ngày cũ con xin đóng dấu, việc thích làm và việc làm thêm con xin (bấm sang màn Hôm nay của con đó, nơi có nút duyệt);
   - thời gian con đã mua, chờ bố thêm;
   - học phí các tháng trước chưa đóng, từng cô, kèm số buổi và số tiền (sang Học tập › Học thêm);
   - lịch thi trong 14 ngày tới chưa có kế hoạch ôn tập (sang tab Thi);
   - buổi học thêm hôm nay phải đi mà chưa có người đưa hay đón.
2. **Các con 7 ngày qua.** Mỗi con một thẻ, bấm sang màn Hôm nay của con đó:
   - dải 7 ngày: ✓ làm đủ việc phải làm, ✕ còn thiếu, vòng tiến độ cho hôm nay, 🎟️ ngày dùng phiếu nghỉ;
   - Đang có, Tuần này (tiền được thưởng từ Thứ Hai), Hôm nay mấy việc phải làm, chuỗi 🔥;
   - một dòng về hôm qua: làm đủ việc, hoặc còn thiếu những việc nào.
3. **Hôm nay của cả nhà.** Các con đang ở đâu; dòng thời gian giờ vào học, tan học (các con cùng giờ thì gộp một dòng), buổi học thêm kèm ai đưa ai đón, mốc trong ngày (họp phụ huynh, ngày thi), ngày nghỉ.
4. **Bài cần nộp và lịch thi.** Bài quá hạn, hạn hôm nay, ngày mai (của trường và cô dạy thêm giao); lịch thi trong 14 ngày: còn mấy ngày, đã ôn bao nhiêu phần, hôm nay ôn gì.
5. **Sổ học của cô.** Mỗi sổ một dòng, chia theo con: buổi gần nhất, số buổi và học phí tháng này, bài đang làm, nhận xét mới nhất, số buổi cô chưa ghi, tháng chưa đóng học phí.
6. **Tiền kiếm được 7 ngày qua.** Biểu đồ cột, mỗi ngày một cột, mỗi con một màu; tổng 7 ngày của từng con. Tính tiền việc nhà, thưởng ngày đủ việc và thưởng thêm.
7. **Mục tiêu tiết kiệm.** Mục tiêu số 1 của mỗi con: đã có / giá, thanh tiến độ, còn bao lâu nữa (theo tiền trung bình mỗi tuần, hoặc số lần làm việc làm thêm), hay đã đủ tiền mua.
8. **Một lời khen sáng nay.** Lấy từ hôm qua: con đọc sách gì, bao nhiêu trang; làm đủ việc phải làm (kèm chuỗi ngày); làm thêm việc gì; được thành tích gì. Ví dụ: "Hôm qua Su đọc 32 trang Dế Mèn phiêu lưu ký, làm thêm hút bụi." Cuối: "Khen con một câu trước khi đi học nhé."

Cuối trang: nút **Xem hôm nay**.

## Bản của con

Chữ và nút to như màn của con. Bấm dòng nào cũng đóng bản tin rồi sang đúng chỗ.

1. **Lời chào:** hình của con, "Chào buổi sáng, Su!" (sinh nhật thì chúc mừng sinh nhật), hôm nay có đi học không, giờ nào.
2. **Chuỗi ngày 🔥:** bao nhiêu ngày liền làm đủ việc; làm đủ hôm nay thì thêm một ngày và được thưởng bao nhiêu. Chuỗi đang là 0 thì ghi "Bắt đầu chuỗi ngày mới nào!".
3. **Hôm qua:** làm đủ việc và được cộng bao nhiêu; hoặc còn thiếu việc gì, bấm để xem lại ngày hôm qua và xin bố duyệt việc quên đóng dấu.
4. **Hôm nay con cần:** việc phải làm từng buổi (việc quan trọng nêu tên trước), buổi học thêm, bài cần nộp, việc ôn thi.
5. **Lịch thi sắp tới:** "Còn 8 ngày thi Toán", đã ôn bao nhiêu.
6. **Tiền của con:** đang có, tuần này, mục tiêu tiết kiệm số 1 và còn bao lâu nữa.
7. **Tin vui** (hôm qua và hôm nay): bố đã duyệt gì, bố thưởng thêm gì, bố đã thêm thời gian, cô đã nhận bài kèm điểm và nhận xét bài làm. Chỉ tin vui; khoản bị trừ đã có ở tab Hôm nay của con.

Cuối trang: nút **Bắt đầu ngày mới**.

## Để dành cho app mới

- **Tự gửi mỗi sáng** (thông báo đẩy lúc 6 giờ, hay gửi ảnh qua Zalo) cần máy chủ chạy theo giờ, ví dụ Firebase Cloud Functions có lịch chạy. App hiện là web tĩnh nên chỉ hiện khi mở app.
- **Chia sẻ ảnh:** nút biến bản tin thành ảnh để gửi mẹ, ông bà.
- **Thời tiết** là thứ duy nhất cần nguồn ngoài; bản hiện tại bỏ qua.
- Bản mẫu thiết kế ban đầu (số liệu ví dụ): https://claude.ai/artifact/V36FSJffgGSSohij1Rsymz (riêng tư, chỉ chủ tài khoản mở được).

## Kiểm tra (bản trên nhánh)

Ba cảnh trong `tools/kiem-tra/canh.mjs` của nhánh: `ban-tin` (máy bố mẹ buổi sáng), `ban-tin-con` (máy của con buổi sáng), `ban-tin-be` (Chế độ cho bé). Đều chạy lúc 7:15 sáng Thứ Ba 24/11/2026; các cảnh khác chạy 18:30 nên bản tin không tự mở.
