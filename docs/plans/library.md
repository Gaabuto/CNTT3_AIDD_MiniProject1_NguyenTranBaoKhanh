# Plan: chương trình mượn, trả và tìm sách của thư viện câu lạc bộ

**Spec:** `docs/specs/library.md`

Hợp đồng: `docs/contract.md`. Quy ước: `AGENTS.md`. Mọi lệnh `Run:` chạy từ thư mục gốc repo trong Git Bash (lệnh có `TODAY=...` dùng cú pháp bash). `node scripts/try.js` mặc định hôm nay là 18/12/2026 và chạy trên bản sao, nên mỗi lệnh `Run:` bắt đầu lại từ dữ liệu mẫu.

Trạng thái `npm test` lúc nhận repo: `ℹ pass 2`, `ℹ fail 16` (chỉ hai ca "in cách dùng" qua). Mỗi task ghi số ca qua sau task đó; ca đã qua ở task trước không được trượt lại. Sau Task 4 thì qua đủ 18 ca.

Bảng tiêu chí của spec → task:

| Tiêu chí | Task |
|---|---|
| 1 | Task 1 |
| 2–17 | Task 2 |
| 18–24 | Task 3 |
| 25–28 | Task 4 |
| 29–39 | Task 5 |
| 40 | Task 5 |

---

### Task 1: khung `run` chọn lệnh và lệnh `books`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: không có (task đầu tiên; dùng `readData` của `src/store.js` có sẵn).
- Produces:
  - `normalizeCode(text)`: bỏ khoảng trắng hai đầu, trả `{ raw, upper }` (`raw` là chữ đã trim để in lại trong câu "Không có ...", `upper` để so không phân biệt hoa thường).
  - `availableCopies(book, loans)`: `copies` trừ số phiếu chưa trả (`return_date === null`) của sách đó.
  - `formatBookLine(book, loans)`: trả chuỗi `<mã> | <tên> | <tác giả> | còn <còn>/<copies>`.
  - `booksCommand(args)`: trả `{ code: 0, lines, errors: [] }`.
  - `run(params)`: chọn hàm theo `params[0]` qua một bảng tên lệnh → hàm; không gõ lệnh hoặc lệnh không có trong bảng thì trả `{ code: 1, lines: [], errors: USAGE }`.

**Các bước:**

1. Trong `src/app.js` thêm `normalizeCode`, `availableCopies`, `formatBookLine` (chú thích tiếng Việt).
2. Thêm hàm `booksCommand`: `readData('books')`, `readData('loans')`, mỗi sách một dòng `formatBookLine`, theo thứ tự trong `books.json`.
3. Viết lại `run`: bảng `{ books: booksCommand }`, chọn hàm theo `params[0]`, truyền phần còn lại `params.slice(1)`; không có thì trả khối `USAGE`, mã thoát 1. Giữ nguyên khối `if (require.main === module)` và `module.exports`.
4. Kiểm tiêu chí 1.
   Run: `node scripts/try.js books`
   Expected: in đúng 8 dòng rồi `mã thoát 0`:
   `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`
   `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`
   `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`
   `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`
   `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`
   `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`
   `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`
   `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`
5. Kiểm lệnh lạ vẫn in cách dùng.
   Run: `node scripts/try.js xyz`
   Expected: dòng đầu `Cách dùng:`, tiếp theo đúng 4 dòng `books`, `borrow`, `return`, `overdue` như hiện tại, rồi `mã thoát 1`.
6. Chạy bộ test hợp đồng.
   Run: `npm test`
   Expected: `ℹ tests 18`, `ℹ pass 3`, `ℹ fail 15`; ca `✔ books: mọi sách theo thứ tự trong dữ liệu, số bản còn` và hai ca `✔ ... in cách dùng` qua.
7. Kiểm dữ liệu thật không đổi.
   Run: `git status --short data/`
   Expected: không in dòng nào.
8. Dừng, để người dùng đọc diff `git diff src/app.js`.

---

### Task 2: lệnh `borrow`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `availableCopies`, bảng lệnh trong `run`, `formatBookLine` qua lệnh `books` để kiểm số bản còn).
- Produces:
  - `borrowCommand(args)`: trả `{ code, lines, errors }`; ghi `loans.json` qua `writeData('loans', ...)` chỉ khi không có lỗi.
  - `isOverdue(loan, todayDate)`: phiếu chưa trả và `due_date < todayDate` (phiếu hạn đúng hôm nay chưa quá hạn).
  - `nextLoanCode(loans)`: `PM` + (số lớn nhất + 1) viết đủ 3 chữ số.
  - Dòng `borrow: borrowCommand` trong bảng lệnh của `run`.

**Các bước:**

1. Thêm `isOverdue`, `nextLoanCode` vào `src/app.js`.
2. Thêm `borrowCommand(args)`, kiểm lỗi đúng thứ tự `docs/contract.md` mục 3.2, gặp lỗi đầu tiên thì trả một câu trong `errors`, `lines` rỗng, mã thoát 1, không gọi `writeData`:
   1. thiếu mã sách hoặc mã bạn đọc (sau khi trim còn rỗng) → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`;
   2. không có sách → `Không có sách <chữ gõ đã trim>`;
   3. không có bạn đọc → `Không có bạn đọc <chữ gõ đã trim>`;
   4. bạn đọc có phiếu quá hạn (dùng `today()`) → `<mã bạn đọc> có sách quá hạn, cần trả trước khi mượn`;
   5. bạn đọc đang giữ 3 phiếu chưa trả → `<mã bạn đọc> đang mượn 3 cuốn, không mượn thêm được`;
   6. `availableCopies` bằng 0 → `Sách <mã sách> đã hết bản`.
3. Hợp lệ: thêm phiếu `{ code: nextLoanCode, book, reader, borrow_date: today(), due_date: addDays(today(), 14), return_date: null }` (mã viết hoa như trong dữ liệu), `writeData('loans', loans)`, trả dòng `Đã tạo phiếu <mã phiếu>: <mã sách> cho <mã bạn đọc>, hạn trả <formatDate(due_date)>`, mã thoát 0.
4. Thêm `borrow: borrowCommand` vào bảng lệnh.
5. Kiểm tiêu chí 2.
   Run: `node scripts/try.js borrow S03 BD05`
   Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0`.
6. Kiểm tiêu chí 3.
   Run: `node scripts/try.js borrow s03 " bd05 "`
   Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0`.
7. Kiểm tiêu chí 4.
   Run: `node scripts/try.js borrow S03 BD05 + books`
   Expected: in lần lượt
   `$ node src/app.js borrow S03 BD05`
   `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
   `$ node src/app.js books`
   rồi 8 dòng như bước 4 của Task 1, trừ dòng S03 là `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, rồi `mã thoát 0`.
8. Kiểm tiêu chí 5.
   Run: `node scripts/try.js borrow S03 BD05 + borrow S05 BD05`
   Expected: in lần lượt
   `$ node src/app.js borrow S03 BD05`
   `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
   `$ node src/app.js borrow S05 BD05`
   `Đã tạo phiếu PM011: S05 cho BD05, hạn trả 01/01/2027`
   `mã thoát 0`
9. Kiểm tiêu chí 6.
   Run: `node scripts/try.js borrow S03`
   Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` rồi `mã thoát 1`.
10. Kiểm tiêu chí 7.
    Run: `node scripts/try.js borrow S99 BD05`
    Expected: `Không có sách S99` rồi `mã thoát 1`.
11. Kiểm tiêu chí 8.
    Run: `node scripts/try.js borrow s99 BD05`
    Expected: `Không có sách s99` rồi `mã thoát 1`.
12. Kiểm tiêu chí 9.
    Run: `node scripts/try.js borrow S01 BD09`
    Expected: `Không có bạn đọc BD09` rồi `mã thoát 1`.
13. Kiểm tiêu chí 10.
    Run: `node scripts/try.js borrow S01 BD04`
    Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1`.
14. Kiểm tiêu chí 11.
    Run: `node scripts/try.js borrow S01 BD03`
    Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` rồi `mã thoát 1`.
15. Kiểm tiêu chí 12.
    Run: `node scripts/try.js borrow S02 BD05`
    Expected: `Sách S02 đã hết bản` rồi `mã thoát 1`.
16. Kiểm tiêu chí 13.
    Run: `node scripts/try.js borrow S99 BD09`
    Expected: `Không có sách S99` rồi `mã thoát 1`.
17. Kiểm tiêu chí 14.
    Run: `node scripts/try.js borrow S02 BD03`
    Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` rồi `mã thoát 1`.
18. Kiểm tiêu chí 15.
    Run: `node scripts/try.js borrow S02 BD04`
    Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1`.
19. Kiểm tiêu chí 16.
    Run: `node scripts/try.js borrow S06 BD05`
    Expected: `Đã tạo phiếu PM010: S06 cho BD05, hạn trả 01/01/2027` rồi `mã thoát 0`.
20. Kiểm tiêu chí 17.
    Run: `node scripts/try.js borrow S02 BD03 + borrow S03 BD05 + books`
    Expected: in lần lượt
    `$ node src/app.js borrow S02 BD03`
    `BD03 đang mượn 3 cuốn, không mượn thêm được`
    `mã thoát 1`
    `$ node src/app.js borrow S03 BD05`
    `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
    `mã thoát 0`
    `$ node src/app.js books`
    rồi 8 dòng như bước 4 của Task 1, trong đó dòng S02 là `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và dòng S03 là `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, rồi `mã thoát 0`.
21. Chạy bộ test hợp đồng.
    Run: `npm test`
    Expected: `ℹ tests 18`, `ℹ pass 12`, `ℹ fail 6`; 9 ca `✔ borrow: ...` qua, ca `books` và hai ca cách dùng vẫn qua; 6 ca còn trượt là 4 ca `return: ...` và 2 ca `overdue: ...`.
22. Kiểm dữ liệu thật không đổi.
    Run: `git status --short data/`
    Expected: không in dòng nào.
23. Dừng, để người dùng đọc diff `git diff src/app.js`.

---

### Task 3: lệnh `return`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, bảng lệnh trong `run`), Task 2 (`borrowCommand` để kiểm "trả xong thì mượn lại được").
- Produces:
  - `returnCommand(args)`: trả `{ code, lines, errors }`; ghi `return_date` vào `loans.json` qua `writeData('loans', ...)` chỉ khi không có lỗi.
  - Dòng `return: returnCommand` trong bảng lệnh của `run`.

**Các bước:**

1. Thêm `returnCommand(args)` vào `src/app.js`, kiểm lỗi đúng thứ tự `docs/contract.md` mục 3.3, không gọi `writeData` khi lỗi:
   1. thiếu mã phiếu (sau khi trim rỗng) → `Cách dùng: node src/app.js return <mã phiếu>`;
   2. không có phiếu → `Không có phiếu <chữ gõ đã trim>`;
   3. phiếu đã có `return_date` → `Phiếu <mã phiếu> đã trả ngày <formatDate(return_date)>`.
2. Hợp lệ: đặt `return_date = today()`, `writeData('loans', loans)`. Dòng in `Đã trả phiếu <mã phiếu>: <mã sách> của <mã bạn đọc>`; nếu `daysBetween(due_date, today()) > 0` thì thêm ` (trễ <n> ngày)`. Mã thoát 0.
3. Thêm `return: returnCommand` vào bảng lệnh.
4. Kiểm tiêu chí 18.
   Run: `node scripts/try.js return PM004`
   Expected: `Đã trả phiếu PM004: S03 của BD03` rồi `mã thoát 0`.
5. Kiểm tiêu chí 19.
   Run: `node scripts/try.js return pm003`
   Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` rồi `mã thoát 0`.
6. Kiểm tiêu chí 20.
   Run: `node scripts/try.js return`
   Expected: `Cách dùng: node src/app.js return <mã phiếu>` rồi `mã thoát 1`.
7. Kiểm tiêu chí 21.
   Run: `node scripts/try.js return PM999`
   Expected: `Không có phiếu PM999` rồi `mã thoát 1`.
8. Kiểm tiêu chí 22.
   Run: `node scripts/try.js return PM001`
   Expected: `Phiếu PM001 đã trả ngày 02/12/2026` rồi `mã thoát 1`.
9. Kiểm tiêu chí 23.
   Run: `node scripts/try.js return PM004 + return PM004`
   Expected: in lần lượt
   `$ node src/app.js return PM004`
   `Đã trả phiếu PM004: S03 của BD03`
   `mã thoát 0`
   `$ node src/app.js return PM004`
   `Phiếu PM004 đã trả ngày 18/12/2026`
   `mã thoát 1`
10. Kiểm tiêu chí 24.
    Run: `node scripts/try.js return PM003 + borrow S01 BD04`
    Expected: in lần lượt
    `$ node src/app.js return PM003`
    `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`
    `mã thoát 0`
    `$ node src/app.js borrow S01 BD04`
    `Đã tạo phiếu PM010: S01 cho BD04, hạn trả 01/01/2027`
    `mã thoát 0`
11. Chạy bộ test hợp đồng.
    Run: `npm test`
    Expected: `ℹ tests 18`, `ℹ pass 16`, `ℹ fail 2`; 4 ca `✔ return: ...` qua; 2 ca còn trượt là `overdue: phiếu quá hạn, hạn sớm trước` và `overdue: trả hết thì không còn phiếu quá hạn`.
12. Kiểm dữ liệu thật không đổi.
    Run: `git status --short data/`
    Expected: không in dòng nào.
13. Dừng, để người dùng đọc diff `git diff src/app.js`.

---

### Task 4: lệnh `overdue`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 2 (`isOverdue`), Task 3 (`returnCommand` để kiểm "trả rồi xem quá hạn"), Task 1 (bảng lệnh trong `run`).
- Produces:
  - `overdueCommand(args)`: trả `{ code: 0, lines, errors: [] }`, chỉ đọc dữ liệu.
  - Dòng `overdue: overdueCommand` trong bảng lệnh của `run`.

**Các bước:**

1. Thêm `overdueCommand(args)` vào `src/app.js`: lọc phiếu `isOverdue(loan, today())`, sắp theo `due_date` tăng dần, cùng hạn thì theo mã phiếu; mỗi phiếu một dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <formatDate(due_date)> | trễ <daysBetween(due_date, today())> ngày`. Không có phiếu nào thì một dòng `Không có phiếu quá hạn`. Mã thoát 0.
2. Thêm `overdue: overdueCommand` vào bảng lệnh.
3. Kiểm tiêu chí 25.
   Run: `node scripts/try.js overdue`
   Expected: in lần lượt
   `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`
   `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`
   `mã thoát 0`
4. Kiểm tiêu chí 26.
   Run: `node scripts/try.js return PM003 + overdue`
   Expected: in lần lượt
   `$ node src/app.js return PM003`
   `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`
   `mã thoát 0`
   `$ node src/app.js overdue`
   `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`
   `mã thoát 0`
5. Kiểm tiêu chí 27.
   Run: `TODAY=2026-12-19 node scripts/try.js overdue`
   Expected: in lần lượt
   `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 9 ngày`
   `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 4 ngày`
   `PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 1 ngày`
   `mã thoát 0`
6. Kiểm tiêu chí 28.
   Run: `TODAY=2026-12-10 node scripts/try.js overdue`
   Expected: `Không có phiếu quá hạn` rồi `mã thoát 0`.
7. Chạy bộ test hợp đồng.
   Run: `npm test`
   Expected: `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.
8. Kiểm dữ liệu thật không đổi.
   Run: `git status --short data/`
   Expected: không in dòng nào.
9. Dừng, để người dùng đọc diff `git diff src/app.js`.

---

### Task 5: lệnh mới `search` và dòng cách dùng

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`formatBookLine`, bảng lệnh trong `run`, khối `USAGE`), Task 2 (`borrowCommand` để kiểm số bản còn cập nhật).
- Produces:
  - `foldText(text)`: `normalize('NFD')`, xoá dấu (ký tự kết hợp U+0300–U+036F), `đ`/`Đ` thành `d`, đổi về chữ thường.
  - `searchCommand(args)`: trả `{ code, lines, errors }`, chỉ đọc dữ liệu, không gọi `writeData`.
  - Dòng `search: searchCommand` trong bảng lệnh của `run`.
  - Dòng mới cuối khối `USAGE`: `  node src/app.js search <từ khoá>                tìm sách theo tên sách hoặc tên tác giả` (phần mô tả bắt đầu cùng cột với bốn dòng trên).

**Các bước:**

1. Thêm `foldText` vào `src/app.js`.
2. Thêm `searchCommand(args)`: từ khoá = `args.join(' ')`, bỏ khoảng trắng hai đầu, gộp khoảng trắng liên tiếp thành một dấu cách. Từ khoá rỗng → một câu `Cách dùng: node src/app.js search <từ khoá>`, `lines` rỗng, mã thoát 1. Ngược lại: giữ các sách mà `foldText(name)` hoặc `foldText(author)` chứa `foldText(từ khoá)`, theo thứ tự trong `books.json`, mỗi sách một dòng `formatBookLine` (sách hết bản vẫn in). Không có sách nào thì một dòng `Không có sách nào khớp "<từ khoá đã gộp khoảng trắng, giữ dấu>"`. Mã thoát 0.
3. Thêm `search: searchCommand` vào bảng lệnh và thêm dòng `search` vào cuối `USAGE` như mục Produces.
4. Kiểm tiêu chí 29.
   Run: `node scripts/try.js search mang`
   Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` rồi `mã thoát 0`.
5. Kiểm tiêu chí 30.
   Run: `node scripts/try.js search HUNG`
   Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` rồi `mã thoát 0`.
6. Kiểm tiêu chí 31.
   Run: `node scripts/try.js search du lieu`
   Expected: in lần lượt
   `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`
   `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`
   `mã thoát 0`
7. Kiểm tiêu chí 32.
   Run: `node scripts/try.js search "  Dữ   Liệu  "`
   Expected: in lần lượt
   `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`
   `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`
   `mã thoát 0`
8. Kiểm tiêu chí 33.
   Run: `node scripts/try.js search do hoang`
   Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` rồi `mã thoát 0`.
9. Kiểm tiêu chí 34.
   Run: `node scripts/try.js search hoang`
   Expected: in lần lượt
   `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`
   `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`
   `mã thoát 0`
10. Kiểm tiêu chí 35.
    Run: `node scripts/try.js search thay hung`
    Expected: `Không có sách nào khớp "thay hung"` rồi `mã thoát 0`.
11. Kiểm tiêu chí 36.
    Run: `node scripts/try.js search " Thầy   Hùng "`
    Expected: `Không có sách nào khớp "Thầy Hùng"` rồi `mã thoát 0`.
12. Kiểm tiêu chí 37.
    Run: `node scripts/try.js search`
    Expected: `Cách dùng: node src/app.js search <từ khoá>` rồi `mã thoát 1`.
13. Kiểm tiêu chí 38.
    Run: `node scripts/try.js search "   "`
    Expected: `Cách dùng: node src/app.js search <từ khoá>` rồi `mã thoát 1`.
14. Kiểm tiêu chí 39.
    Run: `node scripts/try.js borrow S03 BD05 + search mang`
    Expected: in lần lượt
    `$ node src/app.js borrow S03 BD05`
    `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`
    `mã thoát 0`
    `$ node src/app.js search mang`
    `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`
    `mã thoát 0`
15. Kiểm tiêu chí 40.
    Run: `node scripts/try.js xyz`
    Expected: in lần lượt
    `Cách dùng:`
    `  node src/app.js books                           danh sách sách và số bản còn`
    `  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày`
    `  node src/app.js return <mã phiếu>               trả sách`
    `  node src/app.js overdue                         phiếu quá hạn chưa trả`
    `  node src/app.js search <từ khoá>                tìm sách theo tên sách hoặc tên tác giả`
    `mã thoát 1`
16. Kiểm cột mô tả của dòng mới thẳng với bốn dòng trên.
    Run: `node -e "require('./src/app.js').USAGE.slice(1).forEach(l => console.log(l.length - l.replace(/^.*?\S {2,}/, '').length))"`
    Expected: in 5 dòng, dòng nào cũng là `50`.
17. Chạy bộ test hợp đồng.
    Run: `npm test`
    Expected: `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.
18. Kiểm dữ liệu thật không đổi.
    Run: `git status --short data/`
    Expected: không in dòng nào.
19. Dừng, để người dùng đọc diff `git diff src/app.js`.
