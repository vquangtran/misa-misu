# Đồng hồ định vị: gọi và xem vị trí của con (ý tưởng cho app mới)

Nhiều học sinh đeo đồng hồ định vị có SIM. Bố mẹ đang phải dùng app của hãng (ví dụ SeTracker2, có gói thu phí hằng tháng) trong khi chỉ cần hai việc: **gọi cho con** và **biết con đang ở đâu**. Ý tưởng: làm hai việc đó ngay trong app, cho nhiều loại đồng hồ, không cần app của hãng.

App hiện tại **chưa** có tính năng này. Tài liệu này để dành cho app mới. Một bản thử nhỏ đã làm rồi gỡ ra (xem mục Bản thử đã làm).

## Vì sao SeTracker chỉ cần quét mã QR

Đồng hồ xuất xưởng đã được cài sẵn địa chỉ máy chủ của hãng. Bật lên là nó tự kết nối về đó và xưng tên bằng một mã máy (ID, lấy từ số IMEI). Mã QR in sau đồng hồ (REG CODE) là mã đăng ký mà máy chủ của hãng đã biết sẵn, ứng với mã máy đó. Quét mã QR chỉ là báo cho máy chủ của hãng: "tài khoản này là chủ của đồng hồ kia".

Vì vậy quét mã QR không giúp gì cho app khác: đồng hồ vẫn chỉ gửi vị trí về máy chủ của hãng, và hãng không mở cổng cho app ngoài đọc. Muốn app mình thấy vị trí thì chỉ có hai đường:

1. **Hỏi đồng hồ bằng tin nhắn SMS** mỗi lần cần (không cần máy chủ).
2. **Bảo đồng hồ gửi vị trí về máy chủ của mình** thay cho máy chủ của hãng (cần máy chủ chạy suốt).

Cả hai đều bắt đầu từ **số SIM của đồng hồ**, không phải từ mã QR.

## Mỗi học sinh cần cung cấp gì

| Mức | Bố mẹ làm được gì | Học sinh (bố mẹ) cần cung cấp | Cần ở phía app |
| --- | --- | --- | --- |
| 0. Gọi | Bấm một nút để gọi vào đồng hồ | Số SIM của đồng hồ | Không gì cả (nút `tel:`) |
| 1. Hỏi vị trí bằng SMS | Bấm nút, máy mở sẵn tin nhắn lệnh; đồng hồ nhắn lại link bản đồ | Số SIM; mật khẩu lệnh của đồng hồ (thường là 123456 hoặc 523681); đồng hồ thuộc họ lệnh nào | Không cần máy chủ; app không biết vị trí, bố mẹ tự xem trong tin nhắn |
| 2. Xem vị trí trên bản đồ trong app | Mở app là thấy vị trí mới nhất, đường đi trong ngày, pin | Số SIM; mật khẩu lệnh; mã máy (ID) hoặc IMEI; địa chỉ máy chủ ban đầu của đồng hồ (để trả về hãng khi cần) | Một máy chủ chạy suốt, nhận kết nối từ đồng hồ |

Bố mẹ không phải gõ hết các thứ đó. Chỉ cần **số SIM**; những thứ còn lại app lấy từ chính đồng hồ (xem Luồng thêm đồng hồ).

Điều kiện chung, mức nào cũng cần:

- SIM của đồng hồ còn tiền, nhận và gửi được tin nhắn; mức 2 cần thêm gói data.
- Số của bố mẹ đã có trong danh bạ của đồng hồ. Nhiều đồng hồ từ chối cuộc gọi và tin nhắn từ số lạ. Danh bạ này hiện được cài qua app của hãng, nên phải cài xong **trước khi** rời app của hãng.

## Các loại đồng hồ

Không có một cách chung cho mọi đồng hồ. App cần một bảng "họ đồng hồ", mỗi họ ghi: lệnh hỏi vị trí, lệnh hỏi thông số, lệnh đổi máy chủ, kiểu dữ liệu gửi về (giao thức) và cổng.

| Họ | Nhận biết | Mức làm được |
| --- | --- | --- |
| Dùng app SeTracker / SeTracker2 (rất nhiều đồng hồ trẻ em giá rẻ) | Sau lưng có nhãn REG CODE và IMEI; hướng dẫn bảo cài SeTracker | 0, có thể 1 và 2. Lệnh dạng `pw,<mật khẩu>,<lệnh>#`. Một số đời máy mới khoá việc đổi máy chủ, khi đó chỉ còn mức 0 và 1 |
| Thiết bị định vị khác cho đổi máy chủ bằng SMS | Hướng dẫn có lệnh cài "server", "IP", "APN" | 0 và 2, mỗi hãng một bộ lệnh và một giao thức riêng. Phần mềm máy chủ mã nguồn mở Traccar đã hiểu sẵn rất nhiều giao thức |
| Hệ đóng kín (đồng hồ của nhà mạng, Apple Watch, các hãng có app riêng không cho đổi máy chủ) | Chỉ cài được bằng app của hãng, không có lệnh SMS | Chỉ mức 0 (gọi). Vị trí phải xem bằng app của hãng |

Vì thế bước đầu tiên khi thêm một đồng hồ luôn là **thử**: gửi lệnh hỏi thông số, xem đồng hồ có trả lời không và trả lời gì.

## Luồng thêm đồng hồ

Mục tiêu: gần đơn giản như quét mã QR. Bố mẹ nhập số SIM, bấm vài nút, không phải hiểu IMEI hay giao thức.

1. **Nhập số SIM của đồng hồ.** Có ngay nút Gọi đồng hồ (mức 0).
2. **Kiểm tra đồng hồ.** App mở sẵn tin nhắn lệnh hỏi thông số (họ SeTracker: `pw,123456,ts#`), bố mẹ bấm gửi. Đồng hồ nhắn lại một bảng thông số: phiên bản, mã máy (ID), IMEI, địa chỉ và cổng máy chủ đang dùng, pin.
3. **Dán tin trả lời vào app.** App tự đọc ra mã máy, IMEI, máy chủ ban đầu và nhận ra họ đồng hồ. Không trả lời thì thử mật khẩu thứ hai (523681); vẫn không thì đồng hồ thuộc hệ đóng kín, dừng ở mức 0.
4. **Thử hỏi vị trí.** App mở sẵn lệnh hỏi vị trí (`pw,<mật khẩu>,url#`). Đồng hồ nhắn lại link bản đồ thì có mức 1.
5. **(Mức 2) Chuyển đồng hồ về máy chủ của app.** App mở sẵn lệnh đổi máy chủ (`pw,<mật khẩu>,ip,<máy chủ>,<cổng>#`). Đồng hồ trả lời OK, vài phút sau máy chủ thấy mã máy đó kết nối thì ghép vào đúng học sinh. Từ lúc này app của hãng không còn thấy đồng hồ.
6. **Trả về hãng.** Một nút gửi lại lệnh đổi máy chủ với địa chỉ ban đầu đã lưu ở bước 3, để nhà nào muốn quay lại app của hãng thì quay lại được.

Thay cho bước 2 và 3, app có thể quét **mã vạch IMEI** in sau đồng hồ bằng camera. Cách này nhanh nhưng không cho biết máy chủ ban đầu và không thử được đồng hồ có nghe lệnh hay không, nên chỉ là đường tắt, không thay được bước kiểm tra.

## Dữ liệu

- Đồng hồ (mỗi học sinh nhiều nhất một cái): số SIM, họ đồng hồ, mật khẩu lệnh, mức đang dùng (0, 1, 2), mã máy, IMEI, máy chủ ban đầu (địa chỉ, cổng), ngày thêm.
- Vị trí (chỉ mức 2): mã máy, giờ, toạ độ, độ chính xác, nguồn (GPS, wifi, trạm phát sóng), pin.
- Bảng họ đồng hồ: dữ liệu chung của app, không thuộc nhà nào.

Số SIM, IMEI và mã đăng ký của đồng hồ là thông tin riêng: chỉ lưu trong dữ liệu của gia đình, không đưa vào repo, không ghi vào dữ liệu thử.

## Riêng tư và an toàn

Vị trí của trẻ em là dữ liệu nhạy cảm nhất app từng giữ. Ở mức 0 và 1 app không biết vị trí. Mức 2 thì máy chủ của app biết, nên cần quyết trước khi làm:

- Chỉ bố mẹ của đúng học sinh đó xem được. Cô giáo, nhà khác, máy của con khác không xem được.
- Bố mẹ đồng ý rõ ràng khi bật mức 2, và tắt được bất cứ lúc nào (kèm nút Trả về hãng).
- Chỉ giữ vị trí trong một số ngày ngắn (ví dụ 7 ngày) rồi tự xoá.
- Con biết mình đang được định vị: màn của con có một dòng ghi rõ.
- Ai biết số SIM và mật khẩu lệnh đều hỏi được vị trí của đồng hồ. Nên đổi mật khẩu lệnh khỏi giá trị mặc định khi thêm đồng hồ, nếu đồng hồ cho đổi.

## Đặt ở đâu trong app

Theo quy tắc đặt chỗ đang dùng:

- Thêm, sửa, gỡ đồng hồ: Gia đình › Các con (cài đặt ít dùng).
- Nút Gọi đồng hồ, Hỏi vị trí (mức 1) hoặc dòng "Đang ở đâu" kèm bản đồ nhỏ (mức 2): màn Hôm nay của bố mẹ, ngay dưới dòng tiến độ và số dư.
- Bản tin sáng: thêm một dòng nếu đồng hồ sắp hết pin hoặc đã lâu không gửi vị trí.

## Bản thử đã làm

Mức 0 và 1 đã làm thử trong app hiện tại rồi gỡ ra vì chưa hoàn thiện: commit `b88b4bf` và `0d2b695` (gỡ ở `1df74a2`). Bản thử gồm:

- Form của con có ô *Số đồng hồ định vị* và *Mật khẩu lệnh SMS* (`watch`, `watchPw` trong nhóm `kids`).
- Màn Hôm nay có hai nút *Gọi đồng hồ* (`tel:<số>`) và *Hỏi vị trí* (`sms:<số>?&body=pw,<mật khẩu>,url#`, dạng link này mở được trên cả iPhone và Android).
- Bước kiểm tra trong cảnh `gia-dinh` của `tools/kiem-tra/canh.mjs`.

Bộ kiểm tra chạy qua, các màn khác không đổi. Chưa thử với đồng hồ thật.

![Màn Hôm nay có hai nút](ban-thu-hom-nay.png)

![Form của con có số đồng hồ](ban-thu-form.png)

## Chưa biết, cần thử trên đồng hồ thật

Các lệnh ở trên lấy từ tài liệu và diễn đàn của người dùng, chưa thử trên đồng hồ của nhà mình. Việc đầu tiên khi làm tiếp là gửi ba lệnh cho một đồng hồ đang bật và ghi lại kết quả:

- `pw,123456,ts#`: có trả lời không, gồm những dòng nào, mã máy (ID) có đúng là IMEI bỏ 4 số đầu và số cuối không.
- `pw,123456,url#`: có nhắn lại link bản đồ không. Lệnh này chưa tìm được nguồn xác nhận.
- `pw,123456,ip,<máy chủ>,<cổng>#`: đồng hồ có cho đổi máy chủ không. Chỉ thử khi đã ghi lại máy chủ ban đầu để trả về.

Còn phải trả lời:

- Khoản phí hằng tháng đang trả là gói của app hay gói cước SIM. SIM thì cách nào cũng phải giữ.
- Máy chủ cho mức 2 đặt ở đâu, ai trông, tốn bao nhiêu khi có nhiều học sinh. Firebase không nhận được kết nối trực tiếp từ đồng hồ, cần một máy chủ riêng đứng giữa.
- Sau khi rời app của hãng, sửa danh bạ và số SOS của đồng hồ bằng cách nào (bằng lệnh từ máy chủ của app, hay tạm trả về hãng để sửa).
- Vị trí trong nhà thường lệch nhiều (không có GPS, chỉ theo wifi hoặc trạm phát sóng): hiện thế nào để bố mẹ không hiểu lầm.

## Nguồn

- [SeTracker2 trên App Store](https://apps.apple.com/gb/app/setracker2/id1136532910): các gói thu phí của app.
- [Diễn đàn Traccar: How is my device supposed to find my Traccar server?](https://www.traccar.org/forums/topic/how-is-my-device-supposed-to-find-my-traccar-server/): lệnh `ts` và lệnh `ip`, cổng 5093.
- [Diễn đàn Traccar: Searching für Kids GPS Watch](https://www.traccar.org/forums/topic/searching-fur-kids-gps-watch-working-with-traccar/): đời máy khoá việc đổi máy chủ, mã máy lấy từ IMEI.
- [findmykids: setting of GPS watch for kids using SMS commands](https://findmykids.org/blog/en/setting-of-gps-watch-for-kids-using-sms-commands): danh sách lệnh SMS.
