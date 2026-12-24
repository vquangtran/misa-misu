# Màn tham khảo

Bố gửi ảnh chụp màn hình các app khác có thiết kế đặc biệt. Mỗi ảnh được xem xét rồi quyết định có lấy ý nào vào Misa Misu không. File này giữ kết quả bằng lời, để người làm tiếp không có ảnh vẫn hiểu. Ảnh gốc không đưa vào repo, không ghi thông tin riêng thấy trong ảnh.

## Bảng tổng

| Mã | Màn tham khảo | Ý lấy được | Áp dụng vào đâu | Kết luận | PR |
| --- | --- | --- | --- | --- | --- |
| `TK-APP-01` | Cài đặt iCloud+ (iOS) | Mỗi mục một dòng, trạng thái ở bên phải; thẻ gợi ý một chữ bấm | Gia đình › Chia sẻ và máy của con, Sao lưu | Làm ngay (xong); một ý hỏi bố | [PR #37](https://github.com/vquangtran/misa-misu/pull/37) |

Các ảnh sau đánh số nối tiếp, không dùng lại mã. Mã này khác nhóm `TK-xx` (Tài khoản) của `docs/tong-hop/du-lieu.json`.

Kết luận là một trong bốn: Làm ngay, Hỏi bố trước, Để dành cho app mới, Không hợp.

## Chi tiết từng màn

Mỗi mục ghi: màn gì, điểm đặc biệt, điểm yếu, áp dụng vào đâu (màn của bố mẹ, của con, của cô), kết luận kèm lý do.

### TK-APP-01: Cài đặt iCloud+ (iOS)

- **Màn gì:** trang iCloud trong Cài đặt của iPhone: dung lượng, thẻ gợi ý bật một tính năng, lưới các app đang lưu, sao lưu, các công tắc.
- **Điểm đặc biệt:** mỗi mục một dòng, trạng thái nằm bên phải (dùng bao nhiêu, sao lưu lần cuối lúc nào, bật hay tắt), không phải bấm vào mới biết. Thẻ gợi ý có lợi ích, một câu giải thích và đúng một chữ bấm dưới đường kẻ.
- **Điểm yếu:** lưới ô hai cột chiếm chỗ, nhiều chữ đậm; phần gợi ý dành cho bạn thực ra là quảng cáo.
- **Đã làm** ([PR #37](https://github.com/vquangtran/misa-misu/pull/37)): mục Chia sẻ và máy của con còn 5 dòng: Link mời người nhà (Sao chép), Máy của từng con (menu: sao chép link, dùng máy này cho con), Mã PIN bố mẹ (Đã đặt), Đổi sang gia đình khác; chưa có mã PIN thì một thẻ gợi ý. Mục Sao lưu: Nạp lịch gia đình hiện Tự nạp khi máy đã nhớ mật khẩu.
- **Hỏi bố:** hiện lần sao lưu gần nhất ở dòng Tải bản sao lưu ("3 ngày trước"). Phải ghi thêm ngày sao lưu.
- **Bỏ:** lưới ô hai cột, huy hiệu vòng tròn, nút × trên thẻ gợi ý.

## Sửa kèm, không đến từ ảnh

| Ngày | Màn | Đã sửa | PR |
| --- | --- | --- | --- |
| 25/12/2026 | Màn chúc mừng (`HN-25`) | Bỏ thông báo "còn 0 việc nữa" ở đáy màn (`VD-33`); dòng Thưởng ngày đủ việc nằm trên một hàng ở khổ 390, chữ có xuống hàng thì vẫn thẳng cột | [PR #35](https://github.com/vquangtran/misa-misu/pull/35) |
| 25/12/2026 | Gia đình › Các con ở đâu | Dòng Hôm nay viết đúng tên nhà ("nhà B4", trước là "nhà b4") | [PR #37](https://github.com/vquangtran/misa-misu/pull/37) |

Chưa thử màn chúc mừng trên iPhone thật, mới xem trong Chromium.

## Làm tiếp

- Chờ bố trả lời: hiện lần sao lưu gần nhất (`TK-APP-01`). Không có nhánh hay PR nào còn dở.
- Mốc để so là main sau PR #37: bộ kiểm tra 1011 bước mỗi khổ, 0 lỗi ở cả 390 và 1280.
- Ảnh trong `docs/tong-hop/anh/` còn là giao diện trước PR #34, không dùng để so.
