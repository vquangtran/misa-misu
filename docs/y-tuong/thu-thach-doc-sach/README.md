# Thử thách đọc sách (ý tưởng cho app mới)

Bố mẹ đặt ra một thử thách có điểm kết thúc rõ ràng (đọc đủ sách cho một loại văn, đọc 20 ngày liền, đọc 1.000 trang trong học kỳ). Con đọc, ghi lại, làm một việc nhỏ sau khi đọc, và nếu bố đồng ý thì chia sẻ với bạn bè, người thân. Mục đích: con thích đọc hơn, đọc có ích cho việc học văn ở trường, và mỗi cuốn sách dẫn tới một việc làm có ý nghĩa.

App hiện tại **chưa** có tính năng này. Tài liệu này để dành cho app mới.

## Nguồn

`sach.json`: danh sách sách đọc cho các bạn lớp 4 đến lớp 9 (bản PDF 12 trang, 12/2026), chép thành dữ liệu. Có 37 mục, chia 4 nhóm:

| Nhóm | Số mục | Ví dụ |
| --- | --- | --- |
| Văn học Việt Nam | 8 | Dế Mèn phiêu lưu ký, Đất rừng phương Nam, Chuyện hay sử Việt (10 cuốn) |
| Văn học thế giới | 18 | Hoàng tử bé, Totto-chan bên cửa sổ, Cậu nhóc gặt gió, Harry Potter (7 cuốn) |
| Sách tri thức, bách khoa, lịch sử, khoa học | 7 | Giải phẫu cơ thể người, Những tù nhân của địa lý |
| Sách kỹ năng, truyền cảm hứng, tuổi dậy thì | 4 | Kỹ năng vàng cho teen, Cẩm nang tuổi dậy thì |

Điểm hay của danh sách: mỗi cuốn ghi rõ giúp viết **loại văn** nào ở trường (`loaiVan`: biểu cảm, miêu tả, tự sự, nghị luận, thuyết minh, nhật ký). Mục `deNho` là phần "Cho các bố mẹ dễ nhớ" cuối bản gốc: mỗi loại văn năm cuốn nên đọc. Thử thách dựa vào đó thì đọc sách gắn với điểm văn, bố mẹ dễ thấy lợi ích, con biết vì sao mình đọc.

Bản gốc có ảnh bìa minh hoạ nhưng không chép vào repo (file nặng 16,7MB). Dữ liệu đã sửa hai lỗi trình bày của bản gốc, ghi ở trường `nguon`.

## Dựa trên cái app đã có

- Việc **Đọc sách 30 phút** là việc được thưởng, có `readLog`: bấm xong thì con ghi đã đọc gì, bao nhiêu trang (`S.done[ngày][con][việc~r] = { what, pages }`, tên sách điền sẵn theo lần trước). Thử thách cộng từ các lần ghi này, con không phải nhập thêm.
- Chuỗi ngày, Thành tích, Chờ bố duyệt, Phiếu thưởng, mục tiêu tiết kiệm đã có. Thử thách dùng lại, không đặt tên mới.
- Bản tin sáng (`../ban-tin/`) đã có dòng "Hôm qua Su đọc 32 trang Dế Mèn phiêu lưu ký". Thử thách thêm được một dòng tiến độ ở đó.

Cần thêm: ô chọn sách trong form Đọc sách (gõ tên thì gợi ý sách trong danh sách, vẫn cho ghi sách ngoài danh sách), và nút **Đọc xong cuốn này**.

## Các kiểu thử thách

Mỗi thử thách có tên, ngày bắt đầu, ngày kết thúc, những ai tham gia và một mục tiêu đếm được. App hiện thanh tiến độ ở tab Hôm nay của con và ở tab Học tập.

1. **Hộ chiếu loại văn.** Bốn trang, mỗi trang một loại văn của `deNho`: Biểu cảm và Miêu tả, Tự sự, Nghị luận, Thuyết minh. Đọc xong một cuốn trong trang thì được một con dấu. Đủ 3 dấu thì xong trang. Hợp nhất với danh sách này. Bố mẹ chọn trang theo bài văn con sắp học hoặc sắp thi (tab Thi có môn Văn thì gợi ý trang hợp với nội dung ôn tập).
2. **Vòng quanh thế giới.** Đọc đủ 4 nhóm sách, mỗi nhóm ít nhất một cuốn. Bản đồ hiện nơi câu chuyện diễn ra: Nam Bộ, Huế, Indonesia, Malawi, Thuỵ Sĩ, Nhật Bản, đảo hoang. Hợp với trẻ thích khám phá.
3. **Chuỗi ngày đọc.** Đọc liền 7, 21, 30 ngày (mỗi ngày có lần ghi đọc sách). Dùng phiếu nghỉ như chuỗi việc phải làm.
4. **Thử thách trang.** Ví dụ 1.000 trang trong học kỳ. Có cột mốc giữa chừng (200, 500 trang) để con không nản.
5. **Đọc cùng nhau.** Hai con (hoặc con với bố mẹ, ông bà) cùng đọc một cuốn trong một thời hạn. Xong thì mỗi người kể một đoạn mình thích nhất trong bữa tối. Không so ai đọc nhanh hơn; cả nhóm cùng về đích mới xong.
6. **Thử thách của lớp / nhà bạn.** Bố tạo thử thách rồi gửi link mời nhà khác cùng chơi (xem phần Chia sẻ).

## Đọc xong một cuốn

Con bấm **Đọc xong cuốn này** thì trả lời ba câu ngắn (nói hay gõ đều được, mỗi câu một dòng):

- Con thích nhân vật nào, vì sao?
- Một câu, một đoạn con nhớ nhất.
- Đọc xong, con muốn làm gì? (gợi ý ở phần Hành động bên dưới)

Ba câu này gửi Chờ bố duyệt như Thành tích. Bố duyệt thì cuốn sách vào **Kệ sách của con** (bìa, ngày đọc xong, số ngày đọc, tổng số trang tính từ các lần ghi).

**Sổ dẫn chứng:** câu trả lời thứ nhất và thứ hai gom lại theo loại văn của cuốn sách. Khi con ôn bài văn nghị luận, Sổ dẫn chứng hiện ngay trong nội dung ôn tập: "Tinh thần vượt khó: Lintang trong Chiến binh cầu vồng đạp xe hàng chục cây số mỗi ngày đến trường." Đây là chỗ đọc sách giúp điểm văn rõ nhất, bố mẹ ít phải nhắc.

## Hành động có ý nghĩa sau khi đọc

Mỗi cuốn có thể gợi một việc nhỏ ngoài đời. Con chọn một (hoặc tự nghĩ), app thêm thành **Việc làm thêm** một lần, hay **Thành tích** khi bố duyệt. Không bắt buộc.

| Sách | Gợi ý việc làm sau khi đọc |
| --- | --- |
| Cậu nhóc gặt gió | Làm một đồ dùng từ đồ bỏ đi (chong chóng, chậu cây, hộp bút) |
| Bữa trưa miễn phí | Chia đồ ăn hoặc góp tiền tiết kiệm cho bạn khó khăn, bếp ăn từ thiện |
| Chiến binh cầu vồng | Gom sách cũ tặng thư viện trường vùng xa |
| Đất nước gấm hoa – Atlas Việt Nam | Tô bản đồ các tỉnh nhà mình đã đến, viết vài dòng thuyết minh về một tỉnh |
| Robinson Crusoe, Lớn lên trên đảo vắng | Một buổi cắm trại hay một ngày tự nấu một bữa |
| Dế Mèn phiêu lưu ký | Viết tiếp một chương phiêu lưu của Dế Mèn (văn tự sự tưởng tượng) |
| Người bà tài giỏi vùng Saga | Hỏi ông bà một cách tiết kiệm thời xưa, ghi lại |
| Totto-chan bên cửa sổ | Viết thư cảm ơn một thầy cô |
| Hoàng tử bé | Chăm một chậu cây của riêng mình ("bông hồng của mình") |
| Giải phẫu cơ thể người | Vẽ và thuyết minh một bộ phận cơ thể cho em, cho bố mẹ nghe |
| Nhật ký chú bé nhút nhát | Viết nhật ký một tuần (có thể vẽ thêm) |
| Khám phá quốc kỳ trên thế giới | Đố cả nhà quốc kỳ trong bữa tối |

## Thưởng

- Đừng trả tiền theo trang hay theo cuốn quá nhiều: trẻ dễ đọc để lấy tiền, hết tiền thì thôi đọc. Tiền chỉ ở mức Việc được thưởng sẵn có (Đọc sách 30 phút).
- Xong cuốn sách, xong trang hộ chiếu: con dấu, huy hiệu trên Kệ sách, và Thành tích (giá nhỏ).
- Xong cả thử thách: một **Phiếu thưởng** gắn với sách, ví dụ "Đi nhà sách chọn một cuốn mới", "Được chọn sách cho cả nhà đọc cùng tháng sau", "Một buổi đọc khuya thêm 30 phút". Phần thưởng tự nó lại dẫn tới cuốn sách tiếp theo.

## Chia sẻ, lan toả

Cái làm người khác muốn tham gia là kết quả nhìn thấy được và lời mời trực tiếp, không phải bảng xếp hạng.

- **Thẻ đọc xong:** một ảnh vuông đẹp (bìa sách, tên sách, hình đại diện của con, một câu con nhớ nhất, "Cuốn thứ 5 trong Hộ chiếu loại văn"). Bố bấm Chia sẻ để gửi Zalo, Facebook, nhóm lớp.
- **Thẻ xong thử thách:** "Su đọc xong 1.000 trang trong học kỳ 1", kèm kệ sách nhỏ các cuốn đã đọc.
- **Mời nhà khác cùng làm:** thẻ có link "Nhà bạn cùng làm thử thách này nhé". Mở link là xem được thử thách và danh sách sách, bấm để tạo thử thách y hệt cho nhà mình. Đây là đường người mới biết đến app.
- **Đọc cùng bạn:** hai nhà cùng nhận một thử thách thì thấy tiến độ chung của nhóm (cả nhóm đã đọc bao nhiêu cuốn), không thấy chi tiết từng bạn.
- **Chuyền sách:** đọc xong thì cho bạn mượn. Sách đi qua mấy bạn thì thẻ của cuốn sách ghi lại (chỉ tên gọi do bố mẹ mỗi nhà đặt).

Giữ an toàn cho con:

- Chỉ máy bố mẹ được chia sẻ. Máy của con chỉ có nút "Xin bố chia sẻ" (Chờ bố duyệt).
- Thẻ chia sẻ dùng hình đại diện, tên gọi ở nhà; không có ảnh thật, họ tên, trường, lớp, ngày sinh, trừ khi bố tự thêm.
- Link mời chỉ chứa thử thách và danh sách sách, không chứa dữ liệu của nhà mình.
- Không có bảng xếp hạng công khai giữa các con.

## Dữ liệu (phác)

- `books`: sách trong danh sách (từ `sach.json`) và sách nhà mình tự thêm: `{ id, ten, tacGia, nhom, loaiVan, soTrang? }`.
- `reads`: mỗi cuốn mỗi con: `{ con, sach, batDau, xong?, caNhan: [thích nhân vật, câu nhớ, muốn làm], hanhDong?, duyet? }`. Số trang, số ngày cộng từ các lần ghi Đọc sách (`readLog`) có cùng tên sách.
- `challenges`: `{ id, ten, kieu: 'ho-chieu' | 'the-gioi' | 'chuoi' | 'trang' | 'doc-cung', mucTieu, tu, den, con: [...], thuong? }`.

## Câu hỏi còn mở

- Sách tuổi dậy thì: có cho vào thử thách chung, có hiện trên thẻ chia sẻ không? Có lẽ chỉ để bố mẹ gợi ý riêng.
- Lớp 4 đọc Tuổi thơ dữ dội, Không gia đình có nặng không? Có thể gắn nhãn lớp gợi ý cho từng cuốn.
- Có cần bố mẹ kiểm tra "đọc xong" (hỏi một câu về nội dung) hay tin con?
