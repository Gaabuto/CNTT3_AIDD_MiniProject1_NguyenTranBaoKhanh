# AGENTS.md: thư viện câu lạc bộ Đọc sách

Chương trình dòng lệnh Node thuần (CommonJS) quản lý mượn, trả sách. Hợp đồng lệnh: `docs/contract.md`.

## Lệnh

- `npm test`: chạy bộ test hợp đồng `test/contract.test.js` (18 ca); ca đã qua không được trượt lại ở task sau, app xong thì qua đủ 18/18.
- `node scripts/try.js books`: chạy app trên bản sao của `data/`, hôm nay là 18/12/2026, in kết quả rồi dòng `mã thoát N`.
- `node scripts/try.js borrow S03 BD05 + books`: nối nhiều lệnh bằng `+`, chạy lần lượt trên cùng một bản sao.
- `TODAY=2026-12-23 node scripts/try.js overdue`: thử với ngày khác.
- `node scripts/try.js search mang`: tìm sách theo tên sách hoặc tên tác giả (bỏ dấu, không phân biệt hoa thường).
- Thử mọi lệnh có ghi dữ liệu (`borrow`, `return`) bằng `node scripts/try.js`, không chạy thẳng `node src/app.js` trên dữ liệu thật.

## Cấu trúc thư mục

- `src/app.js`: hàm `run(params)` trả `{ code, lines, errors }`, khối `USAGE`; điểm vào của app.
- `src/store.js`: `readData(name)`, `writeData(name, data)`, đọc ghi `data/` hoặc thư mục trong `APP_DATA`.
- `src/dates.js`: `today()`, `addDays`, `daysBetween`, `formatDate`, `isDate`.
- `data/`: `books.json`, `readers.json`, `loans.json`, dữ liệu thật của thư viện.
- `docs/contract.md`: hợp đồng 4 lệnh (`books`, `borrow`, `return`, `overdue`); `docs/specs/`: spec đã duyệt; `docs/plans/`: plan.
- `scripts/try.js`: chạy thử trên bản sao; `test/contract.test.js`: test hợp đồng.

## Quy ước code

- Đọc ghi dữ liệu chỉ qua `readData`, `writeData` của `src/store.js`; không dùng `fs` trực tiếp trong `src/app.js`.
- Hôm nay chỉ lấy bằng `today()`; tính ngày bằng `addDays`, `daysBetween`; in ngày bằng `formatDate` (dd/mm/yyyy).
- Câu in ra, câu lỗi, mã thoát đúng từng chữ như `docs/contract.md` và spec đã duyệt.
- Kết quả đúng: đưa vào `lines`, mã thoát 0. Lỗi người dùng gõ: đúng một câu trong `errors`, `lines` rỗng, mã thoát 1, không ghi dữ liệu.
- Kiểm hết lỗi trước rồi mới gọi `writeData`; kiểm lỗi theo đúng thứ tự trong hợp đồng.
- Mã sách, mã bạn đọc, mã phiếu: bỏ khoảng trắng hai đầu, so không phân biệt hoa thường; câu "Không có ..." in lại chữ người dùng gõ (đã trim).
- Mỗi lệnh một hàm riêng trong `src/app.js`, `run` chỉ chọn hàm theo tên lệnh; thêm lệnh mới thì thêm một dòng vào `USAGE`.
- Node thuần, chỉ dùng module có sẵn; tên biến, hàm tiếng Anh, chú thích tiếng Việt.

## Không được làm

- Không sửa tệp trong `data/` (kể cả để thử); thử bằng `node scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không sửa spec đã duyệt `docs/specs/`; plan chỉ được đánh dấu task đã xong.
- Không cài gói npm (`npm install`), không thêm thư viện ngoài.
- Không tự chạy `git add`, `git commit`; người dùng đọc diff rồi tự commit.
- Không làm ngoài task được giao, không thêm lệnh ngoài spec.
