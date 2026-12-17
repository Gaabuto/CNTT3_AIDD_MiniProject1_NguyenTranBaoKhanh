# Spec: chương trình mượn, trả và tìm sách của thư viện câu lạc bộ

Người duyệt: Nguyễn Trần Bảo Khánh · Trạng thái: đã duyệt

Bốn lệnh `books`, `borrow`, `return`, `overdue` làm đúng `docs/contract.md`. Spec này thêm lệnh `search` và chốt các tiêu chí kiểm. Mọi tiêu chí chạy với hôm nay là 18/12/2026 (mặc định của `scripts/try.js`) trên bản sao của dữ liệu mẫu, trừ khi ghi `TODAY=...`. Kết quả nhiều dòng ghi từng dòng theo thứ tự, mỗi dòng trong một cặp dấu backtick. Khi nối lệnh bằng `+`, `scripts/try.js` in thêm dòng `$ node src/app.js ...` trước mỗi lệnh và dòng `mã thoát N` sau mỗi lệnh.

## 1. User story

1. Là chị Ngọc (người quản lý thư viện), mình muốn ghi phiếu mượn bằng một lệnh, để chương trình tự tính hạn trả và tự chặn các trường hợp sai quy định (hết bản, đang giữ 3 cuốn, đang có sách quá hạn).
2. Là chị Ngọc, mình muốn ghi trả sách theo mã phiếu, để biết ngay phiếu đó có trễ hạn không và trễ mấy ngày.
3. Là chị Ngọc, mình muốn xem danh sách phiếu quá hạn bất cứ lúc nào, để không phải dò sổ cuối tuần mới biết ai đang giữ sách quá hạn.
4. Là chị Ngọc, mình muốn xem danh sách sách và số bản còn, để trả lời các bạn sách nào còn mượn được.
5. Là chị Ngọc, mình muốn gõ một chữ trong tên sách hoặc tên tác giả (có dấu hay không dấu, hoa hay thường) là ra các sách khớp kèm số bản còn, để trả lời nhanh khi các bạn nhắn hỏi "có sách về mạng không" hay "có sách của thầy Hùng không" mà không phải dò sổ từng dòng.

## 2. Tiêu chí chấp nhận

### 2.1. `books`

1. `node scripts/try.js books` → in 8 dòng:
   `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`
   `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`
   `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`
   `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`
   `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`
   `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`
   `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`
   `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`
   → mã thoát 0.

### 2.2. `borrow`

2. `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mã viết thường và có khoảng trắng hai đầu: `node scripts/try.js borrow s03 " bd05 "` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
4. Mượn xong thì số bản còn giảm: `node scripts/try.js borrow S03 BD05 + books` → in
   `$ node src/app.js borrow S03 BD05`
   `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
   `$ node src/app.js books`
   rồi 8 dòng như tiêu chí 1, trong đó dòng S03 là `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`
   → mã thoát 0.
5. Mã phiếu tăng dần: `node scripts/try.js borrow S03 BD05 + borrow S05 BD05` → in
   `$ node src/app.js borrow S03 BD05`
   `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
   `$ node src/app.js borrow S05 BD05`
   `Đã tạo phiếu PM011: S05 cho BD05, hạn trả 01/01/2027`
   → mã thoát 0.
6. Thiếu tham số: `node scripts/try.js borrow S03` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
7. Không có sách: `node scripts/try.js borrow S99 BD05` → `Không có sách S99` → mã thoát 1.
8. Câu báo không có sách in lại đúng chữ người dùng gõ, không viết hoa lại: `node scripts/try.js borrow s99 BD05` → `Không có sách s99` → mã thoát 1.
9. Không có bạn đọc: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.
10. Bạn đọc có phiếu quá hạn: `node scripts/try.js borrow S01 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
11. Bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S01 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
12. Sách hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
13. Thứ tự kiểm (sách trước bạn đọc): `node scripts/try.js borrow S99 BD09` → `Không có sách S99` → mã thoát 1.
14. Thứ tự kiểm (3 cuốn trước hết bản): `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
15. Thứ tự kiểm (quá hạn trước hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
16. Phiếu có hạn trả đúng hôm nay chưa quá hạn (PM008 của BD05 hạn 18/12/2026): `node scripts/try.js borrow S06 BD05` → `Đã tạo phiếu PM010: S06 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
17. Báo lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD03 + borrow S03 BD05 + books` → in
   `$ node src/app.js borrow S02 BD03`
   `BD03 đang mượn 3 cuốn, không mượn thêm được`
   `mã thoát 1`
   `$ node src/app.js borrow S03 BD05`
   `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
   `$ node src/app.js books`
   rồi 8 dòng như tiêu chí 1, trong đó dòng S02 vẫn là `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và dòng S03 là `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`
   → mã thoát 0. (Lệnh lỗi không tạo phiếu nên phiếu mới vẫn là PM010.)

### 2.3. `return`

18. `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
19. Trả trễ, mã viết thường: `node scripts/try.js return pm003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
20. Thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
21. Không có phiếu: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
22. Phiếu đã trả: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
23. Trả hai lần: `node scripts/try.js return PM004 + return PM004` → in
   `$ node src/app.js return PM004`
   `Đã trả phiếu PM004: S03 của BD03`
   `mã thoát 0`
   `$ node src/app.js return PM004`
   `Phiếu PM004 đã trả ngày 18/12/2026`
   → mã thoát 1.
24. Trả xong thì được mượn lại: `node scripts/try.js return PM003 + borrow S01 BD04` → in
   `$ node src/app.js return PM003`
   `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`
   `mã thoát 0`
   `$ node src/app.js borrow S01 BD04`
   `Đã tạo phiếu PM010: S01 cho BD04, hạn trả 01/01/2027`
   → mã thoát 0.

### 2.4. `overdue`

25. `node scripts/try.js overdue` → in
   `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`
   `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`
   → mã thoát 0.
26. `return` rồi `overdue`: `node scripts/try.js return PM003 + overdue` → in
   `$ node src/app.js return PM003`
   `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`
   `mã thoát 0`
   `$ node src/app.js overdue`
   `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`
   → mã thoát 0.
27. Hôm nay khác, hạn sớm trước: `TODAY=2026-12-19 node scripts/try.js overdue` → in
   `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 9 ngày`
   `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 4 ngày`
   `PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 1 ngày`
   → mã thoát 0.
28. Không có phiếu quá hạn (PM003 hạn đúng hôm nay): `TODAY=2026-12-10 node scripts/try.js overdue` → `Không có phiếu quá hạn` → mã thoát 0.

### 2.5. `search <từ khoá>` (lệnh mới)

Quy tắc: các chữ gõ sau `search` được nối lại bằng một dấu cách, bỏ khoảng trắng hai đầu và gộp khoảng trắng thừa thành từ khoá. Một sách khớp khi tên sách hoặc tên tác giả chứa nguyên cụm từ khoá. Khi so, cả hai bên đều được bỏ dấu (`normalize('NFD')`, xoá dấu, `đ`/`Đ` thành `d`) và đổi về chữ thường. Mỗi sách khớp in một dòng giống hệt lệnh `books`, theo thứ tự trong `books.json`, sách hết bản vẫn in. Lệnh chỉ đọc dữ liệu, không ghi.

29. Tìm theo tên sách, gõ không dấu: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
30. Tìm theo tên tác giả, gõ chữ hoa: `node scripts/try.js search HUNG` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
31. Nhiều kết quả, sách hết bản vẫn in: `node scripts/try.js search du lieu` → in
   `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`
   `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`
   → mã thoát 0.
32. Gõ có dấu, khoảng trắng thừa: `node scripts/try.js search "  Dữ   Liệu  "` → in
   `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`
   `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`
   → mã thoát 0.
33. Chữ đ trong tên tác giả khớp khi gõ d: `node scripts/try.js search do hoang` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
34. Khớp cả ở tên tác giả của nhiều sách: `node scripts/try.js search hoang` → in
   `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`
   `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`
   → mã thoát 0.
35. Không có sách khớp: `node scripts/try.js search thay hung` → `Không có sách nào khớp "thay hung"` → mã thoát 0.
36. Câu không khớp in lại chữ người dùng gõ (giữ dấu, đã gộp khoảng trắng): `node scripts/try.js search " Thầy   Hùng "` → `Không có sách nào khớp "Thầy Hùng"` → mã thoát 0.
37. Thiếu từ khoá: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khoá>` → mã thoát 1.
38. Từ khoá chỉ có khoảng trắng: `node scripts/try.js search "   "` → `Cách dùng: node src/app.js search <từ khoá>` → mã thoát 1.
39. Số bản còn cập nhật theo phiếu: `node scripts/try.js borrow S03 BD05 + search mang` → in
   `$ node src/app.js borrow S03 BD05`
   `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
   `$ node src/app.js search mang`
   `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`
   → mã thoát 0.

### 2.6. Cách dùng

40. Lệnh không có: `node scripts/try.js xyz` → in khối cách dùng bằng console.error, dòng đầu `Cách dùng:`, sau bốn dòng có sẵn của `books`, `borrow`, `return`, `overdue` là dòng mới (thụt 2 dấu cách, phần mô tả bắt đầu ở cột 50 như các dòng trên) có `search <từ khoá>                tìm sách theo tên sách hoặc tên tác giả` → mã thoát 1.

## 3. Ngoài phạm vi

- Không thêm trường chủ đề hay thể loại cho sách, không sửa `data/`. `search` chỉ tìm trong tên sách và tên tác giả.
- Không tự bỏ các chữ xưng hô như "thầy", "cô" khỏi từ khoá. Dữ liệu không có chữ "thầy", nên gõ `thay hung` sẽ không ra sách nào. Muốn tìm sách của thầy Hùng thì gõ `hung`.
- Không tách từ khoá thành từng chữ để khớp rời: `may mang` không khớp "Mạng máy tính nhập môn". Không tìm gần đúng, không sửa lỗi gõ.
- `search` không tìm theo mã sách, không lọc riêng sách còn bản, không sắp xếp lại kết quả, không tìm bạn đọc hay phiếu mượn.
- Không đổi câu in ra, câu lỗi, thứ tự kiểm hay mã thoát của bốn lệnh trong `docs/contract.md`.
- Không thêm, sửa, xoá sách hay bạn đọc. Không gia hạn phiếu, không tính tiền phạt trả trễ, không nhắc hạn tự động.
