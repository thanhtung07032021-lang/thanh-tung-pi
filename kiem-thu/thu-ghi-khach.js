// Chạy: node kiem-thu/thu-ghi-khach.js . Kiểm phần hiểu câu của trang Nói để ghi khách.
global.HIEU = require('../the/giong-noi.js');
var P = require('../the/ghi-khach-noi.js'), n = 0, hong = 0, KTV = ['Hiển', 'Sinh', 'Đạt', 'Huy', 'Tùng'];
function la(ten, a, b) { n++; a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) { hong++; console.log('HONG ' + ten + '\n   ra: ' + a + '\n   cần: ' + b); } }
function c(t, x, buoc) { var r = P.cau(t, buoc || 'khach', KTV); la(t, [r.ten, r.chinh, r.them, r.combo, r.tra, r.tien, r.sdt, r.ktv], x); }
c('hôm nay chú Tư một bấm huyệt toàn thân', ['chú Tư', 'toanthan', {}, false, '', null, '', '']);
c('chương tư một bấm huyệt toàn thân', ['Chương Tư', 'toanthan', {}, false, '', null, '', '']);
c('chú Tư, bấm huyệt toàn thân, giác hơi, tiền mặt', ['chú Tư', 'toanthan', { giachoi: 1 }, false, 'tm', null, '', '']);
c('chị Út cổ vai gáy điện sinh học chuyển khoản', ['chị Út', 'covaigay', { dsh: 1 }, false, 'ck', null, '', '']);
c('khách tên là Lê Văn Năm làm thắt lưng tiền mặt', ['Lê Văn Năm', 'thatlung', {}, false, 'tm', null, '', '']);
c('anh Bảy combo toàn thân', ['anh Bảy', 'toanthan', {}, true, '', null, '', '']);
c('cô Ba liệu trình bấm huyệt toàn thân Sinh làm', ['cô Ba', 'toanthan', {}, true, '', null, '', 'Sinh']);
c('chú Sáu giác hơi', ['chú Sáu', 'giachoi', {}, false, '', null, '', '']);
c('anh Tám điện sinh học', ['anh Tám', 'dshrieng', {}, false, '', null, '', '']);
c('chị Hai thoát vị đĩa đệm, chạy giãn tĩnh mạch, điện xung, chuyển khoản 400 nghìn', ['chị Hai', 'thoatvi', { dienxung: 1, gtm: 1 }, false, 'ck', 400, '', '']);
c('chị Hai suy giãn tĩnh mạch tiền mặt', ['chị Hai', 'tinhmach', {}, false, 'tm', null, '', '']);
c('anh Chín châm cứu kết hợp bấm huyệt ba trăm rưỡi', ['anh Chín', 'chamcuubh', {}, false, '', 350, '', '']);
c('anh Chín bấm huyệt', ['anh Chín', '', {}, false, '', null, '', '']);
c('Hai thợ hồ toàn thân số điện thoại 0912 345 678 tiền mặt', ['Hai Thợ Hồ', 'toanthan', {}, false, 'tm', null, '0912345678', '']);
c('em làm cho anh Mười toàn thân giác hơi hai lần', ['anh Mười', 'toanthan', { giachoi: 2 }, false, '', null, '', '']);
c('chị Chín vật lý trị liệu trả tiền mặt và chuyển khoản', ['chị Chín', 'vltl', {}, false, 'hai', null, '', '']);
c('Trần Văn Một', ['Trần Văn Một', '', {}, false, '', null, '', ''], 'ten');
c('dạ chị Út', ['chị Út', '', {}, false, '', null, '', ''], 'ten');
/* 28/12/2026: nói một câu đủ hết, có cả người làm, máy nghe lệch tên */
c('Hôm nay xin được một khách bấm huyệt toàn thân chị Huyền thu tiền mặt', ['chị Huyền', 'toanthan', {}, false, 'tm', null, '', 'Sinh']);
c('Hôm nay Sinh được một khách bấm huyệt toàn thân chị Huyền thu tiền mặt', ['chị Huyền', 'toanthan', {}, false, 'tm', null, '', 'Sinh']);
c('Hiện có một khách chú Tư cổ vai gáy chuyển khoản', ['chú Tư', 'covaigay', {}, false, 'ck', null, '', 'Hiển']);
c('Đạt mới làm một khách anh Nam thắt lưng giác hơi tiền mặt', ['anh Nam', 'thatlung', { giachoi: 1 }, false, 'tm', null, '', 'Đạt']);
c('chị Huyền bấm huyệt toàn thân tiền mặt xinh làm', ['chị Huyền', 'toanthan', {}, false, 'tm', null, '', 'Sinh']);
c('chú Tư bấm huyệt toàn thân tiền mặt người làm là Huy', ['chú Tư', 'toanthan', {}, false, 'tm', null, '', 'Huy']);
c('bấm huyệt toàn thân cho cô Lan chuyển khoản', ['cô Lan', 'toanthan', {}, false, 'ck', null, '', '']);
c('chị Thu bấm huyệt toàn thân thu tiền mặt', ['chị Thu', 'toanthan', {}, false, 'tm', null, '', '']);
c('khách tên Huyền thu tiền mặt toàn thân', ['Huyền', 'toanthan', {}, false, 'tm', null, '', '']);
c('một khách bấm huyệt toàn thân thu tiền mặt', ['', 'toanthan', {}, false, 'tm', null, '', '']);
c('Long được một khách toàn thân chị Hoa tiền mặt', ['chị Hoa', 'toanthan', {}, false, 'tm', null, '', '']);
c('chú Tư làm một lượt toàn thân tiền mặt', ['chú Tư', 'toanthan', {}, false, 'tm', null, '', '']);
la('người làm lạ thì nói rõ', P.cau('Long được một khách toàn thân chị Hoa tiền mặt', 'khach', KTV).ktvLa, 'long');
la('tiền ba trăm nghìn', P.timTien('ba trăm nghìn'), 300); la('tiền 250k', P.timTien('250k'), 250); la('tiền 450000 đồng', P.timTien('450000 đồng'), 450); la('tiền bốn trăm năm mươi', P.timTien('bốn trăm năm mươi nghìn'), 450); la('không tiền', P.timTien('toàn thân'), null);
la('lệnh hết', P.lenh('hết rồi'), 'het'); la('lệnh còn', P.lenh('còn'), 'tiep'); la('lệnh đếm', P.lenh('hôm nay làm được bao nhiêu khách'), 'dem'); la('lệnh đúng', P.lenh('đúng rồi'), 'dongy'); la('lệnh hủy', P.lenh('hủy'), 'huy');
la('ktv nói tên', P.timKTV('Sinh làm', KTV), 'Sinh'); la('ktv không nhầm', P.timKTV('chị Sinh bấm huyệt', KTV), 'Sinh');
[['xinh', 'Sinh'], ['Sinh', 'Sinh'], ['dạ em là Sinh', 'Sinh'], ['Sinh ạ', 'Sinh'], ['xin', 'Sinh'], ['sin', 'Sinh'], ['hiện', 'Hiển'], ['Hiền', 'Hiển'], ['hiểng', 'Hiển'], ['đạt', 'Đạt'], ['Đạc', 'Đạt'], ['huy', 'Huy'], ['Hui', 'Huy'], ['tùng', 'Tùng'], ['tung', 'Tùng'], ['anh Tùng', 'Tùng'], ['người làm là Đạt', 'Đạt'],
  ['xin chào', ''], ['chú Tư', ''], ['bấm huyệt toàn thân', ''], ['giác hơi', ''], ['Lan', ''], ['hết rồi', '']].forEach(function (x) { la('người làm: ' + x[0], P.timNguoi(x[0], KTV), x[1]); });
la('hai người gần âm thì hỏi lại', P.timNguoi('hien', ['Hiển', 'Hiền']), ''); la('đúng dấu thì nhận', P.timNguoi('hiền', ['Hiển', 'Hiền']), 'Hiền'); la('tên hai chữ', P.timNguoi('mĩ', ['Ngọc Mỹ', 'Đạt']), 'Ngọc Mỹ');
[['Sinh', 'Sinh'], ['Nguyễn Văn Sinh', 'Sinh'], ['sinh ', 'Sinh'], ['Quầy', ''], ['', ''], ['Xinh', ''], ['Hiền', '']].forEach(function (x) { la('tài khoản: ' + x[0], P.nguoiCuaTK(x[0], KTV), x[1]); });
la('tài khoản trùng hai người', P.nguoiCuaTK('Lê Văn Hùng', ['Hùng', 'hùng']), ''); la('tên hai chữ trong danh sách', P.nguoiCuaTK('Mỹ', ['Ngọc Mỹ', 'Đạt']), 'Ngọc Mỹ');
console.log((n - hong) + '/' + n + ' câu đạt'); process.exit(hong ? 1 : 0);
