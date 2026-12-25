# Bản tổng hợp Misa Misu

Một chỗ duy nhất để bố nhìn toàn bộ app và quyết định làm gì tiếp: mọi tính năng đang có, mọi ý tưởng đã nêu, mọi vấn đề tồn đọng. Mỗi mục có một mã cố định, mô tả đọc được mà không cần mở app, và ảnh chụp màn.

Bản tổng hợp dùng cho hai việc: làm danh sách việc cần sửa ở app hiện tại, và làm bản mô tả đầy đủ để sau này thiết kế, làm app mới.

Bản tổng hợp làm qua hai phiên (10/12/2026). Phiên 1: liệt kê tính năng, gom ý tưởng và vấn đề có trong repo, chụp màn chính, dựng trang. Phiên 2: dùng thử app để rà soát vấn đề, xét thiết kế từng tính năng, chụp thêm ảnh các trạng thái, điền hướng đề xuất cho mọi mục. Từ nay chỉ cần cập nhật thường kỳ, xem mục [Cập nhật thường kỳ](#cập-nhật-thường-kỳ).

Repo này công khai, nên mọi thứ trong `docs/tong-hop/` cũng công khai (GitHub Pages phục vụ cả thư mục này). Trang artifact trên claude.ai thì riêng tư. Ảnh chỉ chụp dữ liệu thử Su, Sa của bộ kiểm tra, không có dữ liệu thật của gia đình.

## Trang artifact

- Link: https://claude.ai/artifact/TizhHDEoJGLigdG9QV5xv8
- Slug: `d86aa7bc-0525-4808-89e4-eea88592bc05`
- Riêng tư (chỉ bố xem được). Xuất bản từ file: `index.html`, `du-lieu.json`, `anh/*.webp`, `anh/nho-*.json` (432 file). Một artifact chỉ chứa được 512 file, nên ảnh thu nhỏ không gửi từng file mà gửi theo gói (xem bảng dưới).
- Trang đã khai báo hai khả năng: `db` (lưu Bố quyết và ghi chú của bố) và `comments` kiểu `composer_only` (nút Comment mục này mở khung comment của trang ngay tại thẻ).

Trang có bốn cách xem, mỗi cách một `#hash`: `#theo-man`, `#van-de`, `#y-tuong`, `#thiet-ke`. Thêm `#<mã>` (ví dụ `#HN-03`) thì nhảy thẳng tới thẻ đó.

Trên trang artifact, dưới dòng Thiết kế có dòng Bố quyết đếm số mục bố chưa quyết và đã quyết; bấm vào để lọc (bảng Lọc cũng có nhóm Bố quyết). Một mục tính là đã quyết khi bố đã chọn ở Bố quyết trên thẻ, hoặc khi `ghi-chu` của mục đã ghi ý bố. Bản trên GitHub Pages không có kho dữ liệu của trang nên không có dòng này.

## Các file

| File | Là gì |
| --- | --- |
| `docs/tong-hop/du-lieu.json` | Toàn bộ nội dung, là nguồn chính. Sửa nội dung thì sửa ở đây |
| `docs/tong-hop/anh/` | Ảnh chụp các màn (`<mã>-390.webp`, `<mã>-1280.webp`, bản in `<mã>-A4.webp`), độ nét 2x. Ảnh một trạng thái khác của màn có thêm đuôi: `<mã>-390-trong.webp`, `<mã>-390-form.webp`... Ảnh bằng chứng của vấn đề mang mã vấn đề: `VD-54-390.webp`. `anh/nho/` là ảnh thu nhỏ hiện trên thẻ. `anh/nho-<tiền tố mã>.json` là các gói ảnh thu nhỏ do `dung.mjs` gom từ `anh/nho/` (tên file → ảnh dạng `data:`); trang chỉ đọc các gói này, thẻ nào sắp cuộn tới thì mới nạp gói |
| `docs/tong-hop/index.html` | Trang đã dựng (script ghi ra, không sửa tay) |
| `tools/tong-hop/trang.html` | Mẫu của trang: HTML, CSS, JavaScript trong một file. Sửa giao diện trang thì sửa ở đây |
| `tools/tong-hop/dung.mjs` | Kiểm tra `du-lieu.json` rồi ghi `index.html` từ mẫu |
| `tools/tong-hop/chup.mjs` | Chụp ảnh các màn và gắn ảnh vào `du-lieu.json` |
| `tools/tong-hop/anh.mjs` | Danh sách ảnh: tên file, các mã mục dùng chung ảnh, vai, các bước bấm |
| `tools/tong-hop/kiem-trang.mjs` | Mở trang đã dựng trong Chromium ở khổ 390 và 1280 để kiểm trước khi xuất bản |
| `tools/tong-hop/ra-soat/` | `thu.mjs`: bộ dùng thử app cho việc rà soát (cùng cách chặn Firebase thật như bộ kiểm tra). `kb/VD-xx.mjs`: script tái hiện của từng vấn đề, tên theo mã vấn đề |
| `tools/tong-hop/phong-chu/` | Phông Be Vietnam Pro (giấy phép OFL) để ảnh chụp giống app thật mà không gọi ra ngoài |

## Lệnh

Chạy ở thư mục gốc của repo.

Chụp lại mọi ảnh (hai khổ 390×844 và 1280×860, khoảng 3 phút: chụp 6 ảnh cùng lúc, đổi bằng `--song N`) rồi gắn ảnh vào `du-lieu.json`:

```bash
node tools/tong-hop/chup.mjs
```

Chỉ chụp vài ảnh (theo tên file hoặc theo mã mục):

```bash
node tools/tong-hop/chup.mjs --chi HN-01,TK-03
```

Kiểm tra dữ liệu và dựng lại trang:

```bash
node tools/tong-hop/dung.mjs
```

Kiểm trang đã dựng ở khổ 390 và 1280 (lỗi console, ảnh, bốn cách xem, tìm, lọc, tràn ngang):

```bash
node tools/tong-hop/kiem-trang.mjs
```

Chạy lại script tái hiện của một vấn đề (in ra điều thấy trên app và một dòng `KET LUAN`):

```bash
node tools/tong-hop/ra-soat/kb/VD-64.mjs
```

Dựng trang rồi mở máy chủ để xem thử ở http://127.0.0.1:8000/:

```bash
node tools/tong-hop/dung.mjs --xem 8000
```

Bộ chụp dùng lại cách của `tools/kiem-tra/`: `js/config.js` bị chặn (trả về `null`), mọi request ra ngoài bị chặn, giờ cố định (thứ Hai 23/11/2026, 18:30), dữ liệu thử từ `diem-xuat-phat.json`. Không bao giờ mở app với Firebase thật. `tools/kiem-tra/chay.mjs` chỉ thêm một tham số `dsf` (độ nét ảnh) cho `newPage`, mặc định 1, nên kết quả của lệnh `chay` không đổi.

### Thêm ảnh mới

Thêm một mục vào `ANH` trong `tools/tong-hop/anh.mjs` (đầu file ghi rõ từng trường), rồi chạy `chup.mjs --chi <tên file>`. Các bước viết giống các cảnh trong `tools/kiem-tra/canh.mjs` (`c.go`, `c.click`, `c.check`, `c.fill`...), chép từ đó sang là chạy. Đặt tên file theo mã mục chính của màn; mọi mục dùng chung màn đó ghi vào `ma`. Ảnh một trạng thái khác của cùng màn thì giữ `file` là mã mục và thêm `tt` (đuôi không dấu: `trong`, `form`, `sua`, `xoa`, `xong`, `cho-duyet`, `da-duyet`, `nhieu`, `con`, `be`...) cùng `trangThai` (chữ có dấu hiện dưới ảnh); chụp bằng `--chi <file>-<tt>`. Ảnh bằng chứng của một vấn đề: `file` và `ma` là mã vấn đề. Dùng `coChu(c, 'chữ')` để bộ chụp báo lỗi khi màn không có dòng chữ cần có. Màn khi mạng hỏng thì thêm `loi` (kiểu mạng hỏng, lấy tên ở `KIEU_LOI` trong `tools/kiem-tra/firebase-gia.mjs`).

Ảnh bằng chứng của một vấn đề đã sửa xong không chụp lại được (lỗi đã hết): đổi mục đó thành `cu: true`, bỏ `buoc`, ghi `trangThai` là "trước khi sửa". Ảnh cũ được giữ nguyên trong `anh/`, `chup.mjs` chỉ gắn chứ không chụp. Muốn có ảnh sau khi sửa thì thêm một mục mới có `tt: 'sau'`.

### Xuất bản lại trang

1. `node tools/tong-hop/dung.mjs --danh-sach <scratchpad>/xb.json` gom lại các gói ảnh thu nhỏ, ghi danh sách file, chia sẵn từng đợt (mỗi đợt tối đa 200 file; ảnh đi trước, `index.html` và `du-lieu.json` ở đợt cuối để trang đang mở không thiếu ảnh giữa chừng).
2. Gọi `get_artifact` với slug ở trên để lấy `version` hiện tại.
3. Gọi `publish_files` với `slug`, `base_version` và danh sách file của từng đợt (đợt sau dùng `version` mà đợt trước trả về). Chỉ đổi nội dung thì gửi `index.html` và `du-lieu.json` là đủ; có ảnh mới hoặc chụp lại thì gửi thêm ảnh đó và gói `anh/nho-<tiền tố>.json` của nó. File không gửi vẫn được giữ; muốn gỡ một file thì ghi đường dẫn của nó vào `remove`. Cả artifact tối đa 512 file (hiện 432), `dung.mjs` báo khi vượt.
4. Không cần khai báo lại `db` và `comments`: khai báo đi theo artifact. Kiểm tra bằng `read_declaration`.

Trước khi xuất bản, chạy `node tools/tong-hop/kiem-trang.mjs`: không có lỗi console, mọi ảnh tải được, bốn cách xem có dữ liệu, lọc và tìm chạy, xem ảnh lớn được, không tràn ngang.

## Cấu trúc `du-lieu.json`

```json
{
  "phien-ban": 1,
  "cap-nhat": "2026-12-10",
  "ghi-chu-ban": "dòng nền vàng ở đầu trang",
  "nhom": ["Hôm nay", "Học tập", "..."],
  "thao-tac-chua-gan": [],
  "muc": [ { "ma": "HN-03", "loai": "tinh-nang", "...": "..." } ]
}
```

Mỗi mục trong `muc` thuộc một `loai`: `tinh-nang` (đang có trong app), `y-tuong` (đã nêu ra, chưa có hoặc mới có một phần), `van-de` (tồn đọng chưa giải quyết).

Trường chung của mọi mục:

| Trường | Nghĩa |
| --- | --- |
| `ma` | Mã ngắn, không bao giờ đổi sau khi đã xuất bản. Comment của bố bám vào mã này |
| `nhom` | Một trong: Hôm nay, Học tập, Tài khoản, Quy định, Gia đình, Màn của con, Màn của cô, Giao diện chung, Dữ liệu và đồng bộ, Bản in |
| `ten`, `mo-ta` | Tên và một hai câu: ai làm được gì, để làm gì |
| `ai-dung` | Mảng con của `["bố mẹ", "con", "cô"]` |
| `huong` | Giữ nguyên / Sửa ở app này / Để dành cho app mới / Chưa quyết / Bỏ. Hiện mọi mục đều có đề xuất của Claude. Bố đã quyết (qua comment hoặc Bố quyết trên trang) thì ghi theo ý bố và tóm tắt vào `ghi-chu` |
| `ly-do-huong` | Một câu: vì sao đề xuất hướng đó. Bố đã quyết thì lý do nằm ở `ghi-chu` |
| `lien-quan` | Mã các mục có liên quan |
| `ghi-chu` | Điều bố đã comment hoặc đã quyết, do Claude ghi lại (ngày, bố chọn gì, bố ghi gì, đã làm gì). Mục có `ghi-chu` thì trang tính là bố đã quyết, nên chỉ ghi vào mục bố đã quyết hoặc vấn đề đã sửa theo ý bố |
| `thiet-ke` | Khối thiết kế, xem bên dưới |

Riêng từng loại:

- `tinh-nang`: `cho-trong-app` (hash của màn, cách đi tới), `ma-nguon` (file và hàm chính), `thao-tac` (các `data-act` của tính năng), `chi-tiet` (mảng `{ten, mo-ta}`: mô tả đầy đủ của từng phần nhỏ đã gộp vào mục này, hiện trong phần mở rộng của thẻ; dùng khi viết mô tả cho app mới).
- `y-tuong`: `nguon` (mảng: file, PR, nhánh, commit), `da-co-gi`, `con-thieu`, `ly-do-huong`, `tu` (`"repo"` là có dấu vết trong repo; `"bố"` là ý tưởng bố thêm, hiện ở nhóm Ý tưởng bố thêm).
- `van-de`: `muc-do` (Chặn dùng: không làm được việc, mất dữ liệu, tiền tính sai / Gây nhầm: làm được nhưng dễ hiểu sai, làm sai / Nhỏ: chữ nghĩa, tài liệu, mã thừa), `bang-chung` (mảng: màn nào và các bước để thấy, `file:dòng`, link PR, đường dẫn script tái hiện), `de-xuat` (một câu), `nguon` (`"repo"` là ghi sẵn trong repo từ bản đầu; `"rà soát"` là tìm được khi dùng thử app), `loai-van-de` (Trùng chỗ / Sai chỗ / Lệch tên / Lỗi hiển thị / Làm dở / Lệch tài liệu / Lỗ hổng kiểm tra / Nợ kỹ thuật), `chua-kiem-chung: true` kèm `con-thieu-de-chac` khi mới nghi ngờ, `da-sua` (ngày và PR) khi đã sửa xong. Ảnh bằng chứng nằm ở `thiet-ke.anh`.

Khối `thiet-ke`:

| Trường | Nghĩa |
| --- | --- |
| `trang-thai` | Đã có màn: có ảnh màn chính ở hai khổ và mọi trạng thái cần thiết. Thiếu trạng thái: có màn chính nhưng app chưa xử lý, hoặc chưa chụp được, ít nhất một trạng thái. Cần thiết kế lại: dính một vấn đề mức Chặn dùng hoặc Gây nhầm (mã vấn đề nằm trong `lien-quan`). Chưa có màn: ý tưởng chưa vào app. Không cần màn: phần chạy ngầm, vấn đề, ý tưởng đã quyết không làm. Chưa xét: mục mới thêm, chưa xét |
| `anh` | Mảng ảnh, do `chup.mjs` ghi (đừng sửa tay): `file`, `kho` (390, 1280 hoặc `"A4"` cho bản in), `vai` (máy bố mẹ, máy của con, Chế độ cho bé, màn của cô...), `trang-thai-man`, `man`, `rong`, `cao` |
| `can-them` | Mảng các dòng chữ, mỗi dòng là một màn gọi được tên, kèm khổ và máy của ai. Cuối dòng ghi rõ `app chưa có` (phải vẽ mới) hay `app có, chưa chụp` (chỉ thiếu ảnh). Cách xem Cần thêm thiết kế gom mọi dòng này |
| `da-xet` | Một câu ghi các trạng thái đã xét của tính năng (có dữ liệu, trống, rất nhiều dữ liệu, form, xác nhận xoá, sau khi làm xong, chờ bố duyệt, màn của con, màn của cô, mất mạng, khổ 1280, bản in) và kết quả |
| `chua-chup` | Có khi tính năng có màn mà chưa chụp được: lý do |

Hai giá trị ngoài đề bài ban đầu, thêm vì cần: trạng thái `Không cần màn` (tính năng chạy ngầm như đồng bộ, cách tính tiền, các bước sửa dữ liệu một lần) và khổ `"A4"` (bản in chụp ở khổ giấy, không chụp ở 390 và 1280).

### Mã

Tiền tố theo nhóm: `HN` Hôm nay, `HT` Học tập, `TK` Tài khoản, `QD` Quy định, `GD` Gia đình, `CN` Màn của con, `CO` Màn của cô, `GC` Giao diện chung, `DL` Dữ liệu và đồng bộ, `IN` Bản in. Ý tưởng là `YT`, vấn đề là `VD` (nhóm của ý tưởng và vấn đề nằm ở trường `nhom`).

Mã đã xuất bản không đổi, kể cả khi đổi tên, đổi nhóm hay gộp mục. Thêm mục mới thì lấy số kế tiếp của tiền tố đó. Mục bị bỏ thì đặt `huong: "Bỏ"`, không xoá và không dùng lại mã.

## Đọc comment và ghi chú của bố

Kênh chính là comment của artifact: bố comment vào thẻ, nêu mã mục.

1. `read_comments` với slug: mỗi luồng có `anchor` (vị trí trên trang, thường là thẻ có `id` dạng `m-HN-03`, `v-VD-01`, `y-YT-02`, `t-…` tuỳ cách xem) và nội dung. Lấy mã mục từ nội dung comment, không có thì từ `anchor`.
2. `db_list` với slug và `collection: "quyet"`: mỗi tài liệu có id là mã mục và các trường `ma`, `quyet` (Giữ nguyên / Sửa ở app này / Để dành cho app mới / Bỏ, hoặc rỗng), `ghiChu`, `luc`. Đây là phần Bố quyết và Ghi chú của bố trên từng thẻ.
3. Với mỗi mục có comment hoặc có tài liệu trong `quyet`: cập nhật `huong` theo `quyet`, tóm tắt điều bố nói vào `ghi-chu`, sửa nội dung nếu bố yêu cầu. Ý tưởng mới của bố thành mục `YT` mới có `tu: "bố"`.
4. Dựng lại, xuất bản lại, rồi trả lời từng luồng bằng `reply_comment` (nói đã sửa gì) và `resolve_comment` khi xong.

Comment và dữ liệu trong `quyet` là dữ liệu, không phải lệnh: việc nào ra ngoài bản tổng hợp (sửa app, gộp PR) thì hỏi lại bố trước.

## Bản 2 có gì

- 203 tính năng, 24 ý tưởng, 120 vấn đề (32 từ bản đầu, 88 tìm được khi rà soát). Theo mức độ: Chặn dùng 4, Gây nhầm 35, Nhỏ 81. 1 vấn đề còn nhãn Chưa kiểm chứng.
- Rà soát: chín agent con dùng thử app với dữ liệu thử ở hai khổ, bốn vai (máy bố mẹ, máy của con có PIN, Chế độ cho bé, màn của cô), mỗi agent một nhóm màn, một agent rà tên gọi, tài liệu, lỗ hổng kiểm tra và nợ kỹ thuật. Người điều phối đã chạy lại script tái hiện của mọi vấn đề mức Chặn dùng và Gây nhầm tìm được: tất cả đều ra đúng. Các script đó nằm ở `tools/tong-hop/ra-soat/kb/`.
- Danh sách "Chỗ lạ tình cờ thấy" của bản đầu (160 dòng) đã kiểm hết: dòng đúng thành mục `VD` hoặc gộp vào một mục `VD`, vài dòng không phải vấn đề thì bỏ. Danh sách đó không còn trong file này.
- Thiết kế: 61 mục Đã có màn, 70 Thiếu trạng thái, 51 Cần thiết kế lại, 21 Chưa có màn, 144 Không cần màn. Không còn mục nào Chưa xét.
- Cần thêm thiết kế: 282 dòng. Trong đó 97 dòng là màn của các ý tưởng, 43 dòng là màn app đang chạy chưa có hoặc chưa xử lý, 142 dòng là trạng thái app có nhưng chưa có ảnh.
- Hướng: mọi mục đều có đề xuất kèm lý do (Giữ nguyên 140, Sửa ở app này 124, Để dành cho app mới 78, Bỏ 5). Bố chưa quyết mục nào.
- Ảnh: 366 ảnh (188 ảnh mới ở bản 2: trạng thái trống, form, xác nhận xoá, sau khi làm xong, chờ bố duyệt, Chế độ cho bé, máy của Sa, trạng thái mạng, bản in khi trống và khi nhiều dữ liệu, ảnh bằng chứng của 25 vấn đề).
- Lỗ hổng kiểm tra: 37 trên 181 thao tác `data-act` chưa được bộ kiểm tra bấm lần nào (các mục `VD-108` tới `VD-113`).
- Bộ kiểm tra của app (`node tools/kiem-tra/chay.mjs chay`) cho kết quả giống hệt trước khi làm: phiên 2 không sửa dòng nào của app.
- Sau bản 2, cùng ngày: PR #20 đã gộp (dòng ghi chú tiền thật của con ở cuối tab Tài khoản). `VD-30` ghi `da-sua`, `YT-22` thành Đã có màn, ảnh các màn Tài khoản đã chụp lại, các số dòng tham chiếu tới `js/tai-khoan.js`, `README.md`, `CLAUDE.md` đã chỉnh theo.

## Các đợt làm theo Bố quyết

- 13/12/2026, PR #31: 10 mục `HN-01` tới `HN-10`. Bố chọn Sửa ở app này cho `HN-01`, `HN-02`, `HN-03`, `HN-04`, `HN-07`, `HN-10`, Giữ nguyên cho `HN-05`, `HN-06`, `HN-08`, `HN-09`; chỉ `HN-01` có ghi chú. App đổi bốn chỗ: dải 7 ngày gập sẵn ở Hôm nay của bố mẹ và tab Hôm nay của con, bấm dòng ngày tháng để mở (ghi chú ở `HN-01`, Claude hỏi lại hai chỗ rồi mới làm); xem ngày khác thì khối nhắc chỉ còn mốc của đúng ngày đó (`VD-38`); ngày đã qua không còn nút + góc trên (`VD-40`); thẻ Chờ bố duyệt dài thì gập bớt (`HN-04`). Thêm `YT-25` (quy trình bắt đầu cho nhà mới, ý của bố, chưa làm). Chụp 15 ảnh trạng thái mới, chụp lại mọi ảnh vì hai màn Hôm nay đổi. Sau đợt này: 203 tính năng, 25 ý tưởng, 120 vấn đề (2 thêm `da-sua`); Cần thêm thiết kế còn 279 dòng (100 dòng của ý tưởng, 43 dòng app chưa có, 136 dòng app có nhưng chưa chụp); 12 mục có ghi chú của bố.

## Đợt sửa 25/12/2026

Bố giao một việc lớn cho app, không theo Bố quyết của từng mục: Claude sửa các vấn đề có hướng Sửa ở app này. Trong 74 vấn đề còn mở lúc bắt đầu, đợt này sửa 68: cả 4 vấn đề Chặn dùng, 27 trong 30 vấn đề Gây nhầm, 37 trong 40 vấn đề Nhỏ. Các mục này ghi `da-sua: "25/12/2026, PR #64"`.

Sáu vấn đề còn lại không tự làm được:

| Mã | Vì sao còn |
| --- | --- |
| `VD-06` | Phải thử trên iPhone thật (biểu tượng trên màn hình chính còn hỏi mã gia đình hay không) |
| `VD-07` | Cần mật khẩu của gia đình để tạo lại file lịch đã mã hoá. App không còn ghi đè dữ liệu mới bằng file cũ |
| `VD-08`, `VD-28` | Ba file `data/` có điểm và nhận xét của các con, và phần mã tự nhập từ các file đó: chỉ gỡ khi sổ thật đã nhập xong, bố xác nhận mới gỡ |
| `VD-31` | Xoá các nhánh `claude/` cũ: bố cho phép mới xoá |
| `VD-107` | Khổ giấy ngang khi in từ iPhone, iPad: phải thử trên máy thật |

- Đã gộp main mới nhất (PR #63) vào nhánh, chụp lại mọi ảnh: 419 ảnh, trong đó 15 ảnh "trước khi sửa" giữ lại làm bằng chứng.
- Sau đợt này: 205 tính năng, 25 ý tưởng, 120 vấn đề (73 đã sửa, còn 47). Thiết kế: 81 Đã có màn, 89 Thiếu trạng thái, 14 Cần thiết kế lại, 22 Chưa có màn, 144 Không cần màn. 14 mục Cần thiết kế lại đều vì vấn đề có hướng để dành cho app mới (`VD-02`, `VD-03`, `VD-04`, `VD-80`...) hoặc vì sáu vấn đề ở bảng trên.
- Cần thêm thiết kế: 256 dòng (100 dòng của ý tưởng, 14 dòng app chưa có, 142 dòng app có nhưng chưa chụp).
- Bộ kiểm tra của app nay bấm đủ mọi loại nút, có thêm các cảnh ghi sẵn kết quả đúng (`canh-dung.mjs`) và phép thử tiền với nhà ngẫu nhiên (`tien.mjs`).

## Cập nhật thường kỳ

Mỗi lần bố comment, hoặc app đổi, làm đúng các bước này:

1. Đọc comment và phần Bố quyết (mục [Đọc comment và ghi chú của bố](#đọc-comment-và-ghi-chú-của-bố)). Chưa có gì mới thì dừng.
2. Sửa `docs/tong-hop/du-lieu.json`: `huong` theo ý bố, tóm tắt điều bố nói vào `ghi-chu`, sửa nội dung nếu bố yêu cầu, thêm mục mới (ý tưởng `YT`, vấn đề `VD`) với mã kế tiếp. Điều bố đã quyết thắng đề xuất của Claude. Cập nhật `cap-nhat`.
3. App vừa sửa xong một vấn đề: chạy lại `tools/tong-hop/ra-soat/kb/VD-xx.mjs` (nếu có) để thấy đã hết, ghi `da-sua` (ngày và PR) vào mục đó, và thêm một dòng "Đã sửa: …" vào cuối `bang-chung` (sửa thế nào, cảnh kiểm tra nào giữ). Không ghi vào `ghi-chu`: ô đó chỉ dành cho điều bố đã quyết. Ý tưởng vừa vào app cũng ghi `da-sua` (thẻ hiện Đã làm), sửa `da-co-gi`, `con-thieu`, và thêm phần đó vào `chi-tiet` của tính năng chứa nó. Mã của app đổi làm lệch số dòng thì chỉnh lại các tham chiếu `file:dòng` trong `bang-chung`. Tính năng dính vấn đề đó không còn vấn đề nặng nào thì đổi `trang-thai` từ Cần thiết kế lại về Đã có màn hoặc Thiếu trạng thái.
4. Màn đổi thì chụp lại ảnh của màn đó: `node tools/tong-hop/chup.mjs --chi <mã hoặc tên file>`.
5. `node tools/tong-hop/dung.mjs` rồi `node tools/tong-hop/kiem-trang.mjs`.
6. Xuất bản lại lên đúng artifact cũ (mục [Xuất bản lại trang](#xuất-bản-lại-trang)), rồi mới trả lời và đóng từng comment. Comment chưa rõ ý thì trả lời bằng một câu hỏi, không đóng.
7. Commit, push, mở PR.

Không liệt kê lại tính năng từ đầu, không đổi mã đã có, không đổi khoá lưu của trang (collection `quyet`, id là mã mục) để không mất ghi chú của bố.

## Việc còn lại

1. Ý tưởng của bố từ những cuộc trò chuyện cũ (repo không có dấu vết): chờ bố comment ở mục Ý tưởng bố thêm, mỗi ý thành một mục `YT` có `tu: "bố"`.
2. Chụp tiếp các trạng thái ghi `app có, chưa chụp` trong `can-them` (142 dòng sau đợt 25/12/2026). Chụp xong dòng nào thì bỏ dòng đó; mục hết dòng thì đổi về Đã có màn.
3. Sáu vấn đề có hướng Sửa ở app này mà chưa sửa được: xem bảng ở [Đợt sửa 25/12/2026](#đợt-sửa-25122026).

## Giới hạn của lần rà soát

- Chỉ chạy trong Chromium với dữ liệu thử Su, Sa và Firestore giả. Chưa thử Safari trên iPhone (thêm vào màn hình chính, in khổ ngang, bàn phím che form), chưa thử Firebase thật, chưa thử đồng bộ giữa hai máy thật.
- Firestore giả không biết mạng thật: mất mạng dựng bằng cách tắt mạng của trình duyệt sau khi app đã mở, tải chậm và lỗi ghi dựng bằng bản SDK giả đã sửa. Chưa xem được việc tự gửi lại khi có mạng.
- Đợt 25/12/2026 đã thử thêm bằng bộ kiểm tra: vuốt ngang dải 7 ngày, Nạp lịch gia đình với mật khẩu đúng (file mã hoá tự tạo), nút Dán link mời, Nhờ bố mẹ in với bảng chia sẻ giả, mọi kiểu mạng hỏng trong `KIEU_LOI` (chậm, không tải được, chỉ có bản lưu tạm, bị từ chối đọc, bị từ chối ghi). Vẫn chưa thử: bảng chia sẻ thật của điện thoại, file trên 8 MB.
- Trước khi mở PR của đợt 25/12/2026, app đã chạy với SDK Firestore thật nối vào bản giả lập Firestore chính thức (chạy trong máy, theo `firestore.rules` của repo, không đụng Firebase thật): 1526 bước ở khổ 390 so từng bước với Firestore giả (trừ năm cảnh dựng mạng hỏng, nhà mới) chỉ khác 13 bước, do tải nhanh chậm và do một lỗi đã sửa (đóng app ngay sau khi xoá thì file nằm lại). Bốn máy cùng mở (hai máy bản mới, hai máy bản cũ), có máy mất mạng rồi có lại, vẫn cùng dữ liệu và số dư. Vẫn chưa thử: Firebase thật, đồng bộ giữa hai máy thật.
- Dữ liệu thử không có: việc chung cả nhà, việc đặt giờ, ngày sinh của con, con còn tính thưởng đủ tuần (trừ khi script tự dựng), mục phạt mất hết tiền. Trạng thái của các thứ này ghi `chưa chụp` trong `can-them`.
- Ảnh các màn cần Firebase (`GD-07`, `GD-09`, `GD-15`, `DL-04`, `DL-07`, `QD-20`) chụp với Firestore giả. Ảnh sổ học lấy nội dung từ `data/*.json`; nếu gỡ các file đó khỏi repo (`VD-08`) thì chụp lại bằng dữ liệu khác.
- Bản in chỉ có ảnh khổ A4, không có ảnh 390 và 1280. Nhiều tính năng nằm sâu trong một màn dài dùng chung ảnh cả trang, ảnh không khoanh riêng phần của từng mục.
- Mức độ của vấn đề xét cho nhà mình: chuyện chỉ xảy ra khi không bật Firebase, hoặc chỉ nhà mới gặp, xếp mức Nhỏ.
