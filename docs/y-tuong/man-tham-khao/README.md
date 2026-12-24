# Màn tham khảo

Bố gửi ảnh chụp màn hình các app khác có thiết kế đặc biệt. Mỗi ảnh được xem xét rồi quyết định có lấy ý nào vào Misa Misu không. File này giữ kết quả bằng lời, để người làm tiếp không có ảnh vẫn hiểu. Ảnh gốc không đưa vào repo, không ghi thông tin riêng thấy trong ảnh.

## Bảng tổng

| Mã | Màn tham khảo | Ý lấy được | Áp dụng vào đâu | Kết luận | PR |
| --- | --- | --- | --- | --- | --- |
| `TK-APP-01` | Cài đặt iCloud+ (iOS) | Mỗi mục một dòng, trạng thái ở bên phải; thẻ gợi ý một chữ bấm; lưới ô hai cột trong một thẻ | Gia đình › Chia sẻ và máy của con, Sao lưu; Tài khoản › Ghi cho con | Làm ngay (xong) | [PR #37](https://github.com/vquangtran/misa-misu/pull/37), [PR #38](https://github.com/vquangtran/misa-misu/pull/38), [PR #39](https://github.com/vquangtran/misa-misu/pull/39), [PR #40](https://github.com/vquangtran/misa-misu/pull/40), [PR #41](https://github.com/vquangtran/misa-misu/pull/41) |

Các ảnh sau đánh số nối tiếp, không dùng lại mã. Mã này khác nhóm `TK-xx` (Tài khoản) của `docs/tong-hop/du-lieu.json`.

Kết luận là một trong bốn: Làm ngay, Hỏi bố trước, Để dành cho app mới, Không hợp.

## Chi tiết từng màn

Mỗi mục ghi: màn gì, điểm đặc biệt, điểm yếu, áp dụng vào đâu (màn của bố mẹ, của con, của cô), kết luận kèm lý do.

### TK-APP-01: Cài đặt iCloud+ (iOS)

- **Màn gì:** trang iCloud trong Cài đặt của iPhone: dung lượng, thẻ gợi ý bật một tính năng, lưới các app đang lưu, sao lưu, các công tắc.
- **Điểm đặc biệt:** mỗi mục một dòng, trạng thái nằm bên phải (dùng bao nhiêu, sao lưu lần cuối lúc nào, bật hay tắt), không phải bấm vào mới biết. Thẻ gợi ý có lợi ích, một câu giải thích và đúng một chữ bấm dưới đường kẻ.
- **Điểm yếu:** nhiều chữ đậm; phần gợi ý dành cho bạn thực ra là quảng cáo.
- **Đã làm** ([PR #37](https://github.com/vquangtran/misa-misu/pull/37)): mục Chia sẻ và máy của con còn 5 dòng: Link mời người nhà (Sao chép), Máy của từng con (menu: sao chép link, dùng máy này cho con), Mã PIN bố mẹ (Đã đặt), Đổi sang gia đình khác; chưa có mã PIN thì một thẻ gợi ý. Mục Sao lưu: Nạp lịch gia đình hiện Tự nạp khi máy đã nhớ mật khẩu.
- **Bố duyệt, đã làm** ([PR #38](https://github.com/vquangtran/misa-misu/pull/38)): dòng Tải bản sao lưu ghi lần tải gần nhất ("3 ngày trước"). Ngày chỉ nhớ trên máy đã tải (`be-cham-ngoan-sao-luu` trong localStorage), không ghi vào dữ liệu chung.
- **Bố gửi thêm ảnh phóng to phần lưới ô, đã làm** ([PR #39](https://github.com/vquangtran/misa-misu/pull/39)): Tài khoản › Ghi cho con (Phạt, Thưởng thêm, Chi tiêu). Mỗi nhóm một thẻ trắng có tên nhóm, ô xám đều nhau, hình bên trái, tên và số tiền bên cạnh, ô lẻ cuối kéo hết hàng. Lưới ô hợp với nút bấm nhanh chỉ cần tên và một con số; danh sách cài đặt và việc nhà có mô tả dài thì giữ dạng dòng.
- **Bố nhắc phải đúng từng chi tiết, đã làm lại theo số đo trên ảnh** ([PR #40](https://github.com/vquangtran/misa-misu/pull/40)), màn rộng 430: thẻ đệm 20, bo góc 26; ô cách ô 16, cao 72, viền mảnh, bo góc 16; hình 28 có nền trắng bo góc, cách mép trái ô 8, thẳng hàng với tên; tên 15 bán đậm đen, dòng dưới 15 xám, hai dòng cách nhau 24. Thẻ gợi ý: hình 40, tên 17 bán đậm, giải thích 15 cách dòng 22, đường kẻ chạy tới mép thẻ. Khác ảnh gốc một chỗ: chữ xám đậm hơn (#6A6A6F, gốc #8A8A8E) để đạt tương phản 4,5:1. Lần sau có ảnh tham khảo thì đo trên ảnh trước khi sửa.
- **Bố duyệt, đã làm** ([PR #41](https://github.com/vquangtran/misa-misu/pull/41)): mọi thẻ trong app bo góc 26 (`--r`, trước là 16; màn của con trước là 20 và 24).
- **Bỏ:** huy hiệu vòng tròn, nút × trên thẻ gợi ý.

## Sửa kèm, không đến từ ảnh

| Ngày | Màn | Đã sửa | PR |
| --- | --- | --- | --- |
| 25/12/2026 | Màn chúc mừng (`HN-25`) | Bỏ thông báo "còn 0 việc nữa" ở đáy màn (`VD-33`); dòng Thưởng ngày đủ việc nằm trên một hàng ở khổ 390, chữ có xuống hàng thì vẫn thẳng cột | [PR #35](https://github.com/vquangtran/misa-misu/pull/35) |
| 25/12/2026 | Gia đình › Các con ở đâu | Dòng Hôm nay viết đúng tên nhà ("nhà B4", trước là "nhà b4") | [PR #37](https://github.com/vquangtran/misa-misu/pull/37) |

Chưa thử màn chúc mừng trên iPhone thật, mới xem trong Chromium.

## Làm tiếp

- Chưa có ý nào chờ bố trả lời. Không có nhánh hay PR nào còn dở.
- Mốc để so là main sau PR #41: bộ kiểm tra 1012 bước mỗi khổ, 0 lỗi ở cả 390 và 1280.
- Ảnh trong `docs/tong-hop/anh/` còn là giao diện trước PR #34, không dùng để so.
