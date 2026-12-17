// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khoá>                tìm sách theo tên sách hoặc tên tác giả',
];

// Mã người dùng gõ: bỏ khoảng trắng hai đầu. raw để in lại trong câu "Không có ...", upper để so không phân biệt hoa thường.
function normalizeCode(text) {
  const raw = String(text === undefined || text === null ? '' : text).trim();
  return { raw, upper: raw.toUpperCase() };
}

// Số bản còn của một sách = copies trừ số phiếu chưa trả (return_date là null) của sách đó.
function availableCopies(book, loans) {
  const bookCode = book.code.toUpperCase();
  const openLoans = loans.filter(
    (loan) => String(loan.book).toUpperCase() === bookCode && loan.return_date === null
  ).length;
  return book.copies - openLoans;
}

// Một dòng của lệnh books: <mã> | <tên> | <tác giả> | còn <còn>/<copies>
function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

// Lệnh books: mọi sách theo thứ tự trong books.json, kèm số bản còn.
function booksCommand(args) {
  const books = readData('books');
  const loans = readData('loans');
  return { code: 0, lines: books.map((book) => formatBookLine(book, loans)), errors: [] };
}

// Phiếu quá hạn: chưa trả và hạn trả trước hôm nay (hạn đúng hôm nay chưa quá hạn).
function isOverdue(loan, todayDate) {
  return loan.return_date === null && loan.due_date < todayDate;
}

// Mã phiếu mới: PM + (số lớn nhất hiện có + 1), viết đủ 3 chữ số.
function nextLoanCode(loans) {
  const maxNumber = loans.reduce((max, loan) => {
    const number = parseInt(String(loan.code).replace(/^PM/i, ''), 10);
    return Number.isNaN(number) ? max : Math.max(max, number);
  }, 0);
  return 'PM' + String(maxNumber + 1).padStart(3, '0');
}

// Lệnh borrow: tạo phiếu mượn, hạn trả sau 14 ngày. Kiểm lỗi theo thứ tự docs/contract.md mục 3.2.
function borrowCommand(args) {
  const fail = (message) => ({ code: 1, lines: [], errors: [message] });
  const bookInput = normalizeCode(args[0]);
  const readerInput = normalizeCode(args[1]);
  if (!bookInput.raw || !readerInput.raw) {
    return fail('Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>');
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find((item) => item.code.toUpperCase() === bookInput.upper);
  if (!book) return fail(`Không có sách ${bookInput.raw}`);

  const reader = readers.find((item) => item.code.toUpperCase() === readerInput.upper);
  if (!reader) return fail(`Không có bạn đọc ${readerInput.raw}`);

  const todayDate = today();
  const readerCode = reader.code.toUpperCase();
  const readerLoans = loans.filter((loan) => String(loan.reader).toUpperCase() === readerCode);
  if (readerLoans.some((loan) => isOverdue(loan, todayDate))) {
    return fail(`${reader.code} có sách quá hạn, cần trả trước khi mượn`);
  }
  if (readerLoans.filter((loan) => loan.return_date === null).length >= 3) {
    return fail(`${reader.code} đang mượn 3 cuốn, không mượn thêm được`);
  }
  if (availableCopies(book, loans) <= 0) return fail(`Sách ${book.code} đã hết bản`);

  // Hợp lệ: đã kiểm hết lỗi, thêm phiếu mới rồi mới ghi dữ liệu.
  const loan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: todayDate,
    due_date: addDays(todayDate, 14),
    return_date: null,
  };
  loans.push(loan);
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loan.code}: ${loan.book} cho ${loan.reader}, hạn trả ${formatDate(loan.due_date)}`],
    errors: [],
  };
}

// Lệnh return: trả sách theo mã phiếu, ghi return_date là hôm nay. Kiểm lỗi theo thứ tự docs/contract.md mục 3.3.
function returnCommand(args) {
  const fail = (message) => ({ code: 1, lines: [], errors: [message] });
  const loanInput = normalizeCode(args[0]);
  if (!loanInput.raw) return fail('Cách dùng: node src/app.js return <mã phiếu>');

  const loans = readData('loans');
  const loan = loans.find((item) => String(item.code).toUpperCase() === loanInput.upper);
  if (!loan) return fail(`Không có phiếu ${loanInput.raw}`);
  if (loan.return_date !== null) {
    return fail(`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`);
  }

  // Hợp lệ: đã kiểm hết lỗi, ghi ngày trả rồi mới ghi dữ liệu.
  const todayDate = today();
  loan.return_date = todayDate;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, todayDate);
  const late = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${late}`], errors: [] };
}

// Lệnh overdue: phiếu chưa trả đã quá hạn, hạn sớm trước (cùng hạn thì theo mã phiếu). Chỉ đọc dữ liệu.
function overdueCommand(args) {
  const todayDate = today();
  const overdueLoans = readData('loans')
    .filter((loan) => isOverdue(loan, todayDate))
    .sort((a, b) => {
      if (a.due_date !== b.due_date) return a.due_date < b.due_date ? -1 : 1;
      const codeA = String(a.code).toUpperCase();
      const codeB = String(b.code).toUpperCase();
      return codeA < codeB ? -1 : codeA > codeB ? 1 : 0;
    });
  if (overdueLoans.length === 0) return { code: 0, lines: ['Không có phiếu quá hạn'], errors: [] };
  const lines = overdueLoans.map(
    (loan) =>
      `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, todayDate)} ngày`
  );
  return { code: 0, lines, errors: [] };
}

// Bỏ dấu để so khi tìm: tách dấu (NFD), xoá dấu (U+0300–U+036F), đ/Đ thành d, đổi về chữ thường.
function foldText(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

// Lệnh search: tìm sách theo tên sách hoặc tên tác giả (không phân biệt dấu, hoa thường). Chỉ đọc dữ liệu.
function searchCommand(args) {
  // Từ khoá: nối các chữ bằng dấu cách, bỏ khoảng trắng hai đầu, gộp khoảng trắng liên tiếp.
  const keyword = args.join(' ').trim().replace(/\s+/g, ' ');
  if (!keyword) return { code: 1, lines: [], errors: ['Cách dùng: node src/app.js search <từ khoá>'] };

  const books = readData('books');
  const loans = readData('loans');
  const folded = foldText(keyword);
  const lines = books
    .filter((book) => foldText(book.name).includes(folded) || foldText(book.author).includes(folded))
    .map((book) => formatBookLine(book, loans));
  if (lines.length === 0) return { code: 0, lines: [`Không có sách nào khớp "${keyword}"`], errors: [] };
  return { code: 0, lines, errors: [] };
}

// Bảng tên lệnh -> hàm xử lý.
const COMMANDS = {
  books: booksCommand,
  borrow: borrowCommand,
  return: returnCommand,
  overdue: overdueCommand,
  search: searchCommand,
};

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
// Không gõ lệnh hoặc lệnh không có trong bảng: trả cách dùng, mã thoát 1.
function run(params) {
  const name = params[0];
  const command = Object.prototype.hasOwnProperty.call(COMMANDS, name) ? COMMANDS[name] : null;
  if (!command) return { code: 1, lines: [], errors: USAGE };
  return command(params.slice(1));
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines && result.lines.length) console.log(result.lines.join('\n'));
  if (result.errors && result.errors.length) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
