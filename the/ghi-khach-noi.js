/* Nói để ghi khách (bản 3.8). Kỹ thuật viên làm xong, chọn tên mình rồi nói, app ghi vào Sổ khách hôm nay.
   Không gửi lời nói cho AI bên ngoài. Cần giong-noi.js (HIEU) nạp trước.
   Phần 1 (GKH) hiểu câu nói, chạy được trong Node: node kiem-thu/thu-ghi-khach.js
   Phần 2 (GK) là trang #/nhanvien/noi trong Màn hình nhân viên. */
(function (goc) {
'use strict';
var H = goc.HIEU || (typeof require !== 'undefined' ? require('./giong-noi.js') : null), GKH = {};
var XUNG = ['chú', 'cô', 'anh', 'chị', 'em', 'bác', 'ông', 'bà', 'bé', 'con', 'cháu', 'dì', 'thím', 'mợ', 'cậu', 'dượng', 'thầy'];
function sach(t) {
  return (' ' + H.locMay(t).toLowerCase() + ' ').replace(/[,;!?"“”()]/g, ' , ').replace(/\.(?=\s)/g, ' , ').replace(/\s+/g, ' ');
}
/* Làm thêm: cột riêng trong Sổ khách. */
var THEM = [
  ['dsh', /điện sinh học/], ['dienxung', /điện xung/],
  ['gtm', /chạy (?:máy )?(?:suy )?giãn(?: tĩnh mạch)?|(?:suy )?giãn tĩnh mạch (?:làm )?thêm|thêm (?:chạy )?(?:suy )?giãn(?: tĩnh mạch)?/],
  ['giachoi', /giác hơi/]
];
function demLan(s, re) {
  var m = new RegExp('(?:' + re.source + ')(?: \\S+){0,2}? (\\d) (?:lần|cái|lượt)').exec(H.doiSo(s));
  return m ? Math.max(1, Math.min(9, +m[1])) : 1;
}
/* Tiền nói ra, trả về số nghìn: "ba trăm rưỡi" 350, "400 nghìn" 400, "350000 đồng" 350. */
GKH.timTien = function (t) {
  var s = H.doiSo(sach(t)), m;
  if ((m = / (\d+) trăm (?:rưỡi|rưởi)(?= )/.exec(s))) return +m[1] * 100 + 50;
  if ((m = / (\d+) trăm(?: (?:lẻ|linh) (\d))?(?: (\d+))?(?: (?:nghìn|ngàn|k))?(?= )/.exec(s))) return +m[1] * 100 + (+(m[2] || m[3] || 0));
  if ((m = / (\d{1,4}) ?(?:nghìn|ngàn|k)(?= )/.exec(s))) return +m[1];
  if ((m = / (\d{4,7}) ?(?:đồng|đ|vnđ)(?= )/.exec(s))) return Math.round(+m[1] / 1000);
  if ((m = / (?:thu|trả|tiền|giá|lấy) (\d{2,4})(?= )/.exec(s))) return +m[1] >= 1000 ? Math.round(+m[1] / 1000) : +m[1];
  return null;
};
GKH.timTra = function (t) {
  var s = sach(t), ck = /chuyển khoản| ck | quét mã| qr | ngân hàng| momo| chuyển tiền/.test(s), tm = /tiền mặt|tiền tươi|đưa tiền|trả tay/.test(s);
  return ck && tm ? 'hai' : ck ? 'ck' : tm ? 'tm' : '';
};
GKH.laCombo = function (t) { return /combo|com bô|côm bô|cam bô|trả trước|liệu trình|phiếu/.test(sach(t)); };
/* Dịch vụ chính, theo mã của app: toanthan, covaigay, thatlung, thoatvi, tinhmach, giachoi, chamcuu, chamcuubh, vltl, dshrieng, nha. */
GKH.timDV = function (t) {
  var s = sach(t), them = {}, x = s;
  THEM.forEach(function (d) { if (d[1].test(s)) { them[d[0]] = demLan(s, d[1]); if (d[0] !== 'giachoi') x = x.replace(new RegExp(d[1].source, 'g'), ' '); } });
  var r = H.timDV(x), chinh = '';
  r.ds.forEach(function (id) { if (!chinh && id !== 'giachoi') chinh = id; });
  if (!chinh && them.giachoi && !r.chung) { chinh = 'giachoi'; delete them.giachoi; }
  if (!chinh && them.dsh && !r.chung) { chinh = 'dshrieng'; delete them.dsh; }
  if (chinh && chinh !== 'giachoi' && r.ds.indexOf('giachoi') >= 0 && !them.giachoi) them.giachoi = 1;
  var nha = / (tại|ở|đến|tới|về) (tận )?nhà | làm ở nhà | dịch vụ nhà /.test(s);
  return { chinh: chinh, chung: r.chung && !chinh, them: them, nha: nha };
};
/* Tên kỹ thuật viên trong câu ("Sinh làm", "người làm là Hiển"). ds: danh sách tên. */
GKH.timKTV = function (t, ds) {
  var s = sach(t), kq = '';
  (ds || []).forEach(function (n) {
    var k = ' ' + String(n).toLowerCase().trim() + ' ';
    if (kq || k.length < 3) return;
    var i = s.indexOf(k); if (i < 0) return;
    var sau = s.slice(i + k.length, i + k.length + 8), truoc = s.slice(Math.max(0, i - 30), i + 1);
    if (/^(làm|bấm|thực hiện)( |$)/.test(sau) || /(người làm|kỹ thuật viên|nhân viên|thợ|do|em là|anh là|chị là|tôi là)( là)? $/.test(truoc)) kq = n;
  });
  return kq;
};
/* Máy nghe hay viết lệch tên người làm ("Sinh" thành "xinh", "Hiển" thành "hiện"). Chỉ dùng ở bước hỏi tên người làm (sửa 26/12/2026).
   So ba mức: đúng chữ; gần âm mà giữ dấu; gần âm bỏ dấu. Mức nào ra đúng một người thì nhận, ra hai người thì hỏi lại. */
var DEM = /^(dạ|vâng|ừ|ờ|à|thưa|em|anh|chị|tôi|mình|con|chú|cô|bạn|tên|là|người|làm|bấm|thợ|kỹ|thuật|viên|nhân|chọn|nha|nhé|ạ|đây|nè|đó|,|\.)$/;
function gan(x, boDau) {
  return String(x).toLowerCase().split(' ').map(function (w) {
    var d = w.normalize('NFD'), thanh = (d.match(/[\u0300\u0301\u0303\u0309\u0323]/) || [''])[0].replace('\u0303', '\u0309');
    w = d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC');
    w = w.replace(/^x/, 's').replace(/^tr/, 'ch').replace(/^(gi(?=[^n]|n.)|r|v)/, 'd').replace(/y$/, 'i').replace(/(ng|nh)$/, 'n').replace(/(ch|c)$/, 't');
    return boDau ? w.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : w + thanh;
  }).join(' ');
}
GKH.timNguoi = function (t, ds) {
  ds = ds || [];
  var kq = GKH.timKTV(t, ds) || GKH.timKTV(t + ' làm', ds); if (kq) return kq;
  var con = sach(t).trim().split(' ').filter(function (w) { return w && !DEM.test(w); }).join(' ');
  if (!con) return '';
  var muc = [function (x) { return x.toLowerCase(); }, function (x) { return gan(x, false); }, function (x) { return gan(x, true); }];
  for (var i = 0; i < muc.length; i++) {
    var c = muc[i](con), ra = ds.filter(function (n) { n = String(n).trim(); return muc[i](n) === c || (n.indexOf(' ') > 0 && muc[i](n.split(/\s+/).pop()) === c); });
    if (ra.length === 1) return ra[0];
    if (ra.length > 1) return '';
  }
  return '';
};
/* Bản 3.9 (28/12/2026): nói một câu đủ hết, có cả người làm: "Hôm nay Sinh được một khách...", "..., Sinh làm". Máy hay nghe lệch tên (Sinh thành "xin") nên so gần âm ở đúng chỗ đó.
   Trả về ktv (tên trong danh sách), la (chữ nghe được mà không khớp ai), con (câu đã bỏ phần người làm, để không lẫn với tên khách). */
var DEM_NL = /^(dạ|vâng|ừ|ờ|à|thưa|em|anh|chị|bạn|thợ|kỹ|thuật|viên|nhân|hôm|nay|bữa|sáng|chiều|tối|trưa|vừa|mới|rồi|đã|báo|thì|là|,)$/;
GKH.tachNguoi = function (t, ds) {
  var s = sach(t), m = /^(.{1,40}?) (?:(?:vừa|mới|đã) )?(?:được|có|làm được|làm|nhận được|nhận|bấm được|bấm) (?:thêm )?(?:một|hai|ba|1|2|3) (?:khách|người|ca|lượt)(?= )/.exec(s), chu = '', con = s;
  if (m) { chu = m[1]; con = ' khách' + s.slice(m[0].length); }
  else if ((m = /(?: ,)?(?: (?:do|người làm là|người làm|thợ|nhân viên|kỹ thuật viên))? (\S+) làm(?: ạ| nha| nhé| đó)* $/.exec(s))) { chu = m[1]; con = s.slice(0, m.index) + ' '; }
  if (!m) return { ktv: '', la: '', con: t };
  chu = chu.trim().split(' ').filter(function (w) { return w && !DEM_NL.test(w); }).join(' ');
  if (!chu) return { ktv: '', la: '', con: con.trim() };
  var k = GKH.timNguoi(chu, ds);
  if (!k && chu.indexOf(' ') > 0) k = GKH.timNguoi(chu.split(' ').pop(), ds);
  if (!k && !/^ khách/.test(con)) return { ktv: '', la: '', con: t };
  /* "chú Tư làm một lượt toàn thân": không khớp người làm, câu cũng không còn tên khách nào khác, thì đó là tên khách. */
  if (!k && XUNG.indexOf(m[1].trim().replace(/^(?:dạ|hôm nay|bữa nay|nay) /, '').split(' ')[0]) >= 0 && !GKH.timTen(con)) return { ktv: '', la: '', con: t };
  return { ktv: k, la: k ? '' : chu, con: con.trim() };
};
/* Tên người làm ứng với tài khoản đang đăng nhập: đúng cả tên, hoặc đúng chữ cuối ("Nguyễn Văn Sinh" là Sinh). Không đoán gần âm. */
GKH.nguoiCuaTK = function (ten, ds) {
  function c(x) { return String(x || '').trim().toLowerCase().normalize('NFC').replace(/\s+/g, ' '); }
  function cuoi(x) { return c(x).split(' ').pop(); }
  ten = c(ten); if (!ten) return '';
  var ra = (ds || []).filter(function (n) { return c(n) === ten; });
  if (!ra.length) ra = (ds || []).filter(function (n) { return c(n).indexOf(' ') < 0 ? c(n) === cuoi(ten) : (ten.indexOf(' ') < 0 && cuoi(n) === ten); });
  return ra.length === 1 ? ra[0] : '';
};
function vietTen(x) {
  var w = x.split(' ').filter(function (y) { return y; });
  return w.map(function (y, i) { return (i === 0 && XUNG.indexOf(y) >= 0) ? y : y.charAt(0).toUpperCase() + y.slice(1); }).join(' ');
}
var MO_DAU = /^(?:(?:dạ|vâng|ừ|ờ|à|thưa|hôm nay|bữa nay|nay|vừa rồi|vừa|mới|xong|rồi|tôi|mình|(?:em|anh|chị|tôi|mình) (?:làm|ghi|bấm|vừa làm|mới làm|làm xong)|ghi|ghi cho|ghi giúp|ghi khách|ghi sổ|làm|làm cho|làm xong|cho|khách|khách hàng|khách tên|khách tên là|người khách|tên|tên là|là|của|được|có|một|1|ông khách|bà khách)\s+)+/;
var CAT = /( , | (?:làm|bấm|xoa|mát|massage|trị liệu|hỗ trợ|đau|mỏi|nhức|cứng|châm|trâm|chăm|giác|điện|chạy|thoát|suy|giãn|vật lý|toàn thân|cổ vai|thắt lưng|combo|com bô|trả|thu|tiền|chuyển|số điện thoại|điện thoại|sđt|số|tại nhà|ở nhà|liệu trình|phiếu|dịch vụ|gói|\d))(?= )/;
/* Tên khách: phần đứng trước dịch vụ. dangHoi: câu đang hỏi tên, lấy cả câu. */
GKH.timTen = function (t, dangHoi) {
  /* "chị Thu", "tên Thu" là tên người, khác với "thu tiền". */
  t = String(t || '').replace(/(^|\s)(chị|cô|anh|chú|bác|bà|em|bé|dì|thím|tên|tên là) thu(?=\s*(?:,|$|\s(?!tiền|bằng|trước|\d|một|hai|ba|bốn|năm|sáu|bảy|tám|chín)))/giu, '$1$2 thuuu');
  return GKH.timTen0(t, dangHoi).replace(/thuuu/gi, 'Thu');
};
GKH.timTen0 = function (t, dangHoi) {
  var s = sach(t), m = /(?:khách |người )?(?:tên khách là|tên là|tên) (.+?)(?= , | (?:làm|bấm|số|sđt|điện thoại)(?= )| $)/.exec(s), x;
  if (m) { x = m[1]; var cm = CAT.exec(' ' + x + ' '); if (cm && cm.index > 0) x = (' ' + x + ' ').slice(0, cm.index); }
  else {
    var b = s.trim().replace(MO_DAU, ''), c = CAT.exec(' ' + b + ' ');
    x = c ? (' ' + b + ' ').slice(0, c.index) : (dangHoi ? b : '');
    /* Tên nói sau dịch vụ: "một khách bấm huyệt toàn thân chị Huyền, thu tiền mặt". */
    if (c && !x.trim().replace(MO_DAU, '')) {
      var sau = (' ' + b + ' ').slice(c.index), v = new RegExp(' (?:cho |khách )?((?:' + XUNG.join('|') + ') (?!làm |bấm |ghi |vừa |mới |trả |thu |chuyển )[^,]+?)(?= , | $)').exec(sau);
      if (v) { var cv = CAT.exec(' ' + v[1] + ' '); x = cv ? (' ' + v[1] + ' ').slice(0, cv.index) : v[1]; }
    }
  }
  x = String(x || '').trim().replace(MO_DAU, '').replace(/(?: (?:người|lượt|ca|buổi|ạ|nha|nhé|nghen|đó|này))+\s*$/, '');
  /* "chú Tư một bấm huyệt": chữ số đứng ngay trước dịch vụ là số lượt, không phải tên. Bỏ đi mà chỉ còn tiếng xưng hô thì giữ lại, vì đó là tên (cô Ba, chị Hai). */
  if (!m && !dangHoi) { var y = x.replace(/ (?:một|hai|ba|1|2|3)$/, ''); if (y !== x && XUNG.indexOf(y.trim()) < 0 && y.trim().split(' ').length >= 2) x = y; }
  x = x.replace(/[^\p{L}\s'’.-]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (x.length < 2 || x.length > 40 || x.split(' ').length > 5) return '';
  if (/^(không|có|đúng|ừ|được|xác nhận|sửa|hủy|chưa|rồi|đồng ý|ok)( |$)/.test(x)) return '';
  if (XUNG.indexOf(x) >= 0) return '';
  return vietTen(x);
};
GKH.lenh = function (t) {
  var s = sach(t).replace(/ , /g, ' ').trim();
  if (/thành quả|tháng này|cả tháng|trong tháng|năng lực/.test(s)) return 'thang';
  if (/(bao nhiêu|mấy) (khách|người|ca|lượt)|bảng hôm nay|thành tích (hôm nay|đội|cả đội)|các bạn/.test(s)) return 'dem';
  if (/^(?:dạ |vâng )?(?:hết rồi|hết|xong rồi|không còn|hết khách|thôi|nghỉ|xong hết rồi|không còn ai|không còn khách nào)(?: rồi| nữa| ạ| nha)*$/.test(s)) return 'het';
  if (/^(?:dạ |vâng )?(?:còn|còn khách|có|còn nữa|ghi tiếp|tiếp|khách nữa|ghi khách khác|khách khác)(?: nữa| ạ| nha)*$/.test(s)) return 'tiep';
  if (/^(?:dạ |vâng )?(đổi người làm|đổi kỹ thuật viên|đổi tên người làm|người khác ghi)$/.test(s)) return 'doiktv';
  return H.lenh(t);
};
/* Hiểu một câu, buoc là câu đang hỏi. */
GKH.cau = function (t, buoc, dsKTV) {
  var n = buoc === 'ten' ? { ktv: '', la: '', con: t } : GKH.tachNguoi(t, dsKTV), t0 = t; t = n.con;
  var d = GKH.timDV(t), p = H.timSDT(t);
  return {
    goc: H.locMay(t0), ktvLa: n.la, ten: GKH.timTen(p.sdt ? p.con : t, buoc === 'ten'), chinh: d.chinh, chung: d.chung, them: d.them, nha: d.nha,
    combo: GKH.laCombo(t), tra: GKH.timTra(t), tien: GKH.timTien(p.sdt ? p.con : t), sdt: p.sdt, sdtLoi: p.sdt ? '' : p.loi, ktv: n.ktv || GKH.timKTV(t, dsKTV)
  };
};
goc.GKH = GKH;
if (typeof module !== 'undefined' && module.exports) module.exports = GKH;
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= Phần 2: trang Nói để ghi khách ================= */
if (typeof window !== 'undefined' && typeof document !== 'undefined') (function () {
'use strict';
var H = window.HIEU, P = window.GKH, GK = window.GK = {}, ST = null, MAY = null, DOC = true, SOHN = null;
function coApp1(t) { return !!(window.ThanhTungApp && typeof window.ThanhTungApp[t] === 'function'); }
function mayTB() { try { return coApp1('dangTalkBack') && ThanhTungApp.dangTalkBack(); } catch (e) { return false; } }
var TEN_THEM = { giachoi: 'giác hơi', dsh: 'điện sinh học', dienxung: 'điện xung', gtm: 'chạy giãn tĩnh mạch' };
var THU_THEM = ['giachoi', 'dsh', 'dienxung', 'gtm'];
function dsKTV() { try { return dsTenNV(); } catch (e) { return ['Hiển', 'Sinh', 'Đạt', 'Huy', 'Tùng']; } }
/* Bảng dịch vụ chính lấy từ app (giá đúng theo bảng giá trên Google Sheet). */
function dvSo(id) {
  var ds = [];
  try { DICH_VU.forEach(function (d) { ds.push([d.id, d.ten, parseInt(String(d.gia).replace(/\D/g, ''), 10) / 1000 || 0]); }); } catch (e) {}
  try { GIA_THEM.forEach(function (g) { ds.push([g[2], g[0], parseInt(String(g[1]).replace(/\D/g, ''), 10) / 1000 || 0]); }); } catch (e) {}
  try { GIA_RIENG.forEach(function (g) { ds.push([g[0] === 'dsh' ? 'dshrieng' : g[0], g[1], g[2]]); }); } catch (e) {}
  if (!id) return ds;
  for (var i = 0; i < ds.length; i++) if (ds[i][0] === id) return ds[i];
  return null;
}
/* Quản lý (Chủ, Quản trị) làm được tất cả. Nhân viên: không đổi số tiền khác bảng giá, không xem tiền và số khách của cả cơ sở. */
function laQL() { try { return quyenNV() >= 2; } catch (e) { return false; } }
function giaThem(k) { try { return +GIA_LAM_THEM[k] || 0; } catch (e) { return 0; } }
function moi(ktv) { return { buoc: ktv ? 'khach' : 'ktv', ktv: ktv || '', k: moiKhach(), cau: '', nghe: '', dang: false, xongHet: false }; }
function moiKhach() { return { ten: '', chinh: '', them: {}, nha: false, combo: false, tra: '', tien: null, ck: null, sdt: '', dvNha: '' }; }
function thuong(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
function chuTien(n) { return n + ' nghìn'; }
/* Tổng tiền: giá dịch vụ chính (combo thì 0) cộng làm thêm. Nói số tiền thì lấy số đó. */
function tinh(k) {
  var d = dvSo(k.chinh), goc = d ? d[2] : 0, them = 0;
  THU_THEM.forEach(function (x) { if (k.them[x]) them += k.them[x] * giaThem(x); });
  var tong = k.tien != null ? k.tien : (k.combo ? 0 : goc) + them;
  var ck = k.tra === 'ck' ? tong : k.tra === 'hai' ? Math.min(+k.ck || 0, tong) : 0;
  return { tong: tong, tm: tong - ck, ck: ck, ten: d ? d[1] : '' };
}
/* Khách combo mà không còn tiền phải thu thì bỏ cách trả đã chọn trước đó (sửa 26/12/2026). */
function comboKhongThu(k) { return !!(k.combo && k.chinh && tinh(k).tong === 0); }
function moTaDV(k) {
  var t = tinh(k), them = THU_THEM.filter(function (x) { return k.them[x]; }).map(function (x) { return TEN_THEM[x] + (k.them[x] > 1 ? ' ' + k.them[x] + ' lần' : ''); });
  return t.ten + (k.dvNha ? ' (' + k.dvNha + ')' : '') + (them.length ? ', làm thêm ' + them.join(', ') : '');
}
function tongCoSo() {
  var tm = 0, ck = 0; (SOHN || []).forEach(function (r) { tm += +r.tm || 0; ck += +r.ck || 0; });
  return 'Cả cơ sở hôm nay ' + (SOHN || []).length + ' khách, tiền mặt ' + tm + ' nghìn, chuyển khoản ' + ck + ' nghìn, cộng ' + (tm + ck) + ' nghìn.' + chuCombo();
}
function chuCombo() { var c = (SOHN || []).filter(function (r) { return +r.combo > 0; }); return c.length ? ' Có ' + c.length + ' khách combo: ' + c.map(function (r) { return String(r.ten).replace(/^'/, '') + (r.nv ? ', ' + r.nv + ' làm' : ''); }).join('; ') + '.' : ''; }
/* Thành tích đội ngũ hôm nay: mọi nhân viên xem được số khách của từng người trong ngày, để biết mình và các bạn. Ngày cũ thì chỉ xem của mình (Thành quả tháng). */
function bangHomNay() {
  var dem = {}, ds = []; (SOHN || []).forEach(function (r) { var n = String(r.nv || '').trim() || 'Chưa ghi người làm'; dem[n] = (dem[n] || 0) + 1; });
  Object.keys(dem).forEach(function (n) { ds.push([n, dem[n]]); }); ds.sort(function (a, b) { return b[1] - a[1]; });
  return ds;
}
function chuBang() { var ds = bangHomNay(); return ds.length ? 'Thành tích hôm nay, cả đội đã phục vụ ' + (SOHN || []).length + ' khách: ' + ds.map(function (x) { return x[0] + ' ' + x[1] + ' khách'; }).join(', ') + '.' : 'Hôm nay sổ chưa có khách nào.'; }
/* Câu hướng dẫn chỉ hiện 15 ngày đầu trên mỗi máy, cho các bạn quen dần, rồi tự ẩn (theo lời anh Tùng 26/12/2026). */
function conHuongDan() {
  try { var d = +localStorage.getItem('tt_gk_hd') || 0; if (!d) { d = Date.now(); localStorage.setItem('tt_gk_hd', String(d)); } return Date.now() - d < 15 * 864e5; } catch (e) { return true; }
}
function demKhach(ten) { return (SOHN || []).filter(function (r) { return String(r.nv || '').trim() === ten; }).length; }
function tomTat() {
  var k = ST.k, t = tinh(k);
  var tra = k.combo && !t.tong ? 'khách combo' : (t.tong + ' nghìn, ' + (k.tra === 'ck' ? 'chuyển khoản' : k.tra === 'hai' ? 'tiền mặt ' + t.tm + ' nghìn và chuyển khoản ' + t.ck + ' nghìn' : 'tiền mặt'));
  var trung = (SOHN || []).filter(function (r) { return String(r.ten).trim().toLowerCase() === k.ten.toLowerCase(); }).length;
  return 'Em đọc lại: khách ' + k.ten + ', ' + thuong(moTaDV(k)) + (k.combo && t.tong ? ', khách combo' : '') + ', ' + tra + (k.sdt ? ', số điện thoại ' + H.docSDT(k.sdt) : '') + ', ' + ST.ktv + ' làm.' +
    (trung ? ' Lưu ý: sổ hôm nay đã có ' + trung + ' dòng tên ' + k.ten + '.' : '') + ' Đúng thì nói "đúng" hoặc bấm Ghi vào sổ. Sai chỗ nào thì nói lại chỗ đó.';
}
/* Câu hỏi tiếp theo, theo thứ tự: tên khách, dịch vụ, cách trả. */
function buocKe() {
  var k = ST.k;
  if (!k.ten) return 'ten';
  if (!k.chinh) return 'dv';
  if (!(k.combo && tinh(k).tong === 0) && !k.tra) return 'tra';
  if (k.tra === 'hai' && k.ck == null) return 'ck';
  return 'tomtat';
}
function hoi(b) {
  if (b === 'ktv') return 'Hôm nay em giúp được gì cho anh? Trước tiên, anh bấm hoặc nói tên người làm.';
  if (b === 'khach') return 'Anh làm khách tên gì, dịch vụ gì, trả tiền mặt hay chuyển khoản? Ví dụ: chú Tư, bấm huyệt toàn thân, giác hơi, tiền mặt.';
  if (b === 'ten') return 'Khách tên gì anh?';
  if (b === 'dv') return ST.k.chungHoi ? 'Bấm huyệt toàn thân hay bấm chỗ nào anh? Anh nói tên dịch vụ, hoặc bấm chọn bên dưới.' : 'Anh làm dịch vụ gì cho ' + ST.k.ten + '?';
  if (b === 'tra') return 'Khách trả tiền mặt hay chuyển khoản?';
  if (b === 'ck') return 'Khách chuyển khoản bao nhiêu, phần còn lại là tiền mặt?';
  if (b === 'tomtat') return tomTat();
  if (b === 'tiep') return 'Anh còn khách nào nữa không? Còn thì nói luôn tên khách và dịch vụ. Hết thì nói "hết rồi".';
  return '';
}
function dat(b, dau) { ST.buoc = b; dau = String(dau || '').trim(); ST.cau = (dau ? dau + ' ' : '') + hoi(b); ve(); }
function tiep(dau) { if (comboKhongThu(ST.k)) { ST.k.tra = ''; ST.k.ck = null; } dat(buocKe(), dau); }
/* Gộp câu mới vào khách đang ghi. Chỉ đổi phần câu mới có nói tới. */
function ghep(r, b) {
  var k = ST.k;
  if (r.ten && (b === 'ten' || b === 'khach' || !k.ten || /tên/.test(r.goc.toLowerCase()))) k.ten = r.ten;
  else if (b === 'ten' && !r.ten) return false;
  /* Đã có dịch vụ chính mà nói thêm giác hơi hay điện sinh học thì đó là làm thêm, không đổi dịch vụ chính. */
  if (k.chinh && (r.chinh === 'giachoi' || r.chinh === 'dshrieng') && !/đổi dịch vụ|dịch vụ chính|chỉ làm|chỉ có/.test(r.goc.toLowerCase())) { r.them[r.chinh === 'giachoi' ? 'giachoi' : 'dsh'] = 1; r.chinh = ''; }
  if (r.chinh) { k.chinh = r.chinh; k.chungHoi = false; } else if (r.chung && !k.chinh) k.chungHoi = true;
  if (r.nha) { k.dvNha = r.chinh ? (dvSo(r.chinh) || [0, ''])[1] : k.dvNha; k.chinh = 'nha'; }
  Object.keys(r.them).forEach(function (x) { k.them[x] = r.them[x]; });
  if (/không (làm )?(giác hơi|điện sinh học|điện xung|chạy giãn)|bỏ (giác hơi|điện sinh học|điện xung|chạy giãn)/.test(r.goc.toLowerCase())) {
    THU_THEM.forEach(function (x) { if (new RegExp('(không (làm )?|bỏ )' + TEN_THEM[x]).test(r.goc.toLowerCase())) delete k.them[x]; });
  }
  if (r.combo) { k.combo = true; k.tien = null; }
  if (r.tra) k.tra = r.tra;
  if (r.sdt) k.sdt = r.sdt;
  if (b === 'ck' && r.tien != null) k.ck = r.tien;
  else if (r.tien != null && b !== 'ck') { if (laQL()) k.tien = r.tien; else ST.bao = 'Chỉ quản lý được đổi số tiền khác bảng giá. Em ghi theo bảng giá.'; }
  return true;
}
GK.nhan = function (t, khac) {
  if (!ST || ST.dang) return;
  t = H.locMay(t); if (!t) return khongNghe();
  ST.nghe = t;
  var b = ST.buoc, l = P.lenh(t);
  if (l === 'huy') { ST.k = moiKhach(); return dat('khach', 'Em đã bỏ khách đang ghi, chưa ghi gì vào sổ.'); }
  if (l === 'doclai') return dat(b);
  if (l === 'doiktv') { ST = moi(''); return dat('ktv'); }
  if (l === 'thang' && ST.ktv) return GK.thang();
  if (l === 'dem' && ST.ktv) return dat(b === 'ktv' ? 'khach' : b, chuBang() + (laQL() ? ' ' + tongCoSo() : ''));
  if (b === 'ktv') {
    var ds = dsKTV(), n = P.timNguoi(t, ds), i, r0 = P.cau(t, 'khach', ds), du = !!(r0.ten || r0.chinh || r0.chung || r0.nha || r0.tra || r0.combo || r0.sdt || r0.tien != null || Object.keys(r0.them).length);
    if (!n) n = r0.ktv;
    for (i = 0; !n && khac && i < khac.length; i++) n = P.timNguoi(khac[i], ds) || P.tachNguoi(khac[i], ds).ktv;
    /* Nói một câu đủ hết thì giữ lại mọi thứ đã nghe, chỉ hỏi phần còn thiếu. */
    if (du) {
      ghep(r0, 'khach'); var tb = ST.bao || ''; ST.bao = '';
      if (n) { datKTV(n); return tiep('Người làm: ' + n + '. ' + tb); }
      ST.cau = 'Em đã giữ lại: ' + daNghe(ST.k) + '. ' + (r0.ktvLa ? 'Người làm em nghe là “' + r0.ktvLa + '”, không khớp ai trong danh sách. ' : '') + 'Chỉ còn thiếu người làm. Anh bấm hoặc nói tên người làm.'; return ve();
    }
    if (!n) { ST.cau = 'Em chưa nhận ra tên người làm. Anh nói lại một trong các tên: ' + ds.join(', ') + '. Hoặc bấm vào tên ở bên dưới.'; return ve(); }
    return chonKTV(n);
  }
  if (b === 'khach' && l === 'het' && !ST.k.ten && !ST.k.chinh) b = 'tiep';
  if (b === 'tiep') {
    if (l === 'het') { ST.xongHet = true; ST.cau = 'Dạ, hôm nay ' + ST.ktv + ' đã ghi ' + demKhach(ST.ktv) + ' khách. Cảm ơn anh, anh nghỉ ngơi nha.'; return ve(); }
    if (l === 'tiep') return dat('khach');
    b = 'khach';
  }
  var r = P.cau(t, b, dsKTV());
  /* Chỉ nói mỗi tên khách ("chú Tư") thì nhận luôn là tên, không hỏi lại. */
  if (b === 'khach' && !r.ten && !r.chinh && !r.chung && !r.nha && !r.combo && !r.tra && r.tien == null && !r.sdt && !r.ktv && !Object.keys(r.them).length && !l && t.trim().split(/\s+/).length <= 5) r = P.cau(t, 'ten', dsKTV());
  if (b === 'tomtat') {
    if (l === 'dongy') return GK.ghi();
    if (l === 'khong' || l === 'sua') {
      if (!r.ten && !r.chinh && !r.tra && r.tien == null && !Object.keys(r.them).length && !r.sdt && !r.ktv) { ST.cau = 'Anh nói lại chỗ cần sửa, ví dụ: chuyển khoản, hoặc tên là chị Lan, hoặc thêm giác hơi.'; return ve(); }
    }
  }
  if (r.ktv && r.ktv !== ST.ktv && b !== 'ten') ST.ktv = r.ktv;
  if (!r.ktv && r.ktvLa) { ghep(r, b); ST.bao = ''; ST.ktv = ''; ST.buoc = 'ktv'; ST.cau = 'Em đã giữ lại: ' + daNghe(ST.k) + '. Người làm em nghe là “' + r.ktvLa + '”, không khớp ai trong danh sách. Chỉ còn thiếu người làm. Anh bấm hoặc nói tên người làm.'; return ve(); }
  if (b === 'tra' && !r.tra && !r.combo) { ST.cau = 'Em chưa nghe rõ. ' + hoi('tra'); return ve(); }
  if (b === 'ck' && r.tien == null) { ST.cau = 'Em chưa nghe ra số tiền. ' + hoi('ck'); return ve(); }
  if (b === 'tomtat' && r.ten && !/tên/.test(r.goc.toLowerCase())) r.ten = '';
  if (!ghep(r, b === 'khach' && ST.k.ten ? 'tomtat' : b)) { ST.cau = 'Em chưa nghe ra tên khách. ' + hoi('ten'); return ve(); }
  var bao = ST.bao || ''; ST.bao = '';
  tiep((b === 'tomtat' ? 'Em đã sửa. ' : '') + bao);
};
function datKTV(n) { ST.ktv = n; try { localStorage.setItem('tt_gk_ktv', n); } catch (e) {} }
function coKhach(k) { return !!(k.ten || k.chinh || k.chungHoi || k.tra || k.combo || k.sdt || k.tien != null || Object.keys(k.them).length); }
function daNghe(k) {
  var a = []; if (k.ten) a.push('khách ' + k.ten); if (k.chinh) a.push(thuong(moTaDV(k))); else THU_THEM.forEach(function (x) { if (k.them[x]) a.push(TEN_THEM[x]); });
  if (k.combo) a.push('combo'); if (k.tra) a.push(k.tra === 'tm' ? 'tiền mặt' : k.tra === 'ck' ? 'chuyển khoản' : 'cả tiền mặt và chuyển khoản'); if (k.sdt) a.push('số điện thoại ' + H.docSDT(k.sdt)); return a.join(', ');
}
function chonKTV(n) {
  datKTV(n);
  if (coKhach(ST.k)) { ST.nghe = ''; return tiep('Người làm: ' + n + '.'); }
  dat('khach', 'Chào ' + n + '. Hôm nay ' + n + ' đã ghi ' + demKhach(n) + ' khách trong sổ. ' + chuBang());
}
GK.chonKTV = function (n) { if (ST && !ST.dang) chonKTV(n); };
GK.chonDV = function (id) { if (!ST || ST.dang) return; ST.k.chinh = id; ST.k.chungHoi = false; tiep(); };
GK.chonTra = function (tra) { if (!ST || ST.dang) return; ST.k.tra = tra; if (tra !== 'hai') ST.k.ck = null; tiep(); };
GK.combo = function () { if (!ST || ST.dang) return; ST.k.combo = !ST.k.combo; ST.k.tien = null; tiep(ST.k.combo ? '' : 'Đã bỏ combo.'); };
GK.themMon = function (x) { if (!ST || ST.dang) return; if (ST.k.them[x]) delete ST.k.them[x]; else ST.k.them[x] = 1; tiep(); };
GK.huyKhach = function () { if (!ST || ST.dang) return; ST.k = moiKhach(); dat('khach', 'Em đã bỏ khách đang ghi, chưa ghi gì vào sổ.'); };
GK.doiKTV = function () { if (ST && ST.dang) return; ST = moi(''); dat('ktv'); };
GK.con = function (co) { if (!ST || ST.dang) return; if (co) dat('khach'); else GK.nhan('hết rồi'); };
GK.ghi = function () {
  if (!ST || ST.dang || buocKe() !== 'tomtat') return;
  var k = ST.k, t = tinh(k), du = { ngay: ngayISO(), ten: k.ten, sdt: k.sdt || '', nv: ST.ktv, tm: t.tm, ck: t.ck, ghichu: t.ten + (k.dvNha ? '. ' + k.dvNha : ''), dichvu: 1, combo: k.combo ? 1 : '', bao: 1, nguon: 'noi' };
  THU_THEM.forEach(function (x) { du[x] = k.them[x] || ''; });
  ST.dang = true; ST.cau = 'Em đang ghi vào sổ...'; ve();
  var phien = ST;
  soGoi('POST', du, function (loi, kq) {
    if (phien !== ST) return;
    if (loi) { ST.dang = false; ST.cau = 'Chưa ghi được vào sổ. ' + loi + ' Anh nói "đúng" để thử lại.'; return ve(); }
    SOHN = kq.ds || SOHN;
    function xong(them) {
      ST.dang = false; var ten = k.ten; ST.k = moiKhach();
      dat('tiep', 'Đã ghi ' + ten + ' vào sổ ngày ' + kq.trang + '. ' + (them ? them + ' ' : '') + 'Hôm nay ' + ST.ktv + ' đã làm ' + demKhach(ST.ktv) + ' khách.' + (laQL() ? ' ' + tongCoSo() : ''));
    }
    if (typeof congDiemTuSo === 'function' && du.sdt) congDiemTuSo(du, du.nv, xong); else xong('');
  });
};
/* Thành quả tháng: đọc sổ từng ngày từ ngày 1 tới hôm nay, chỉ lấy khách của người đang chọn. */
var THANG = null;
GK.thang = function () {
  if (!ST || !ST.ktv || ST.dang) return;
  var ten = ST.ktv, nay = new Date(), ngay = [], i, xong = 0, kq = {}, loi = 0;
  for (i = 1; i <= nay.getDate(); i++) ngay.push(ngayISO(new Date(nay.getFullYear(), nay.getMonth(), i)));
  ST.dang = true; ST.cau = 'Em đang đọc sổ cả tháng của ' + ten + ', anh chờ chút...'; ve();
  var phien = ST, k = 0;
  function mot() {
    if (k >= ngay.length) return;
    var d = ngay[k++];
    soGoi('GET', { ngay: d, nv: ten }, function (l, r) {
      if (l) loi++; else kq[d] = (r.ds || []).filter(function (x) { return String(x.nv || '').trim() === ten; });
      xong++; if (xong === ngay.length) het(); else mot();
    });
  }
  function het() {
    if (phien !== ST) return;
    var tong = 0, tien = 0, nhat = null, cac = [];
    ngay.forEach(function (d) { var ds = kq[d] || []; tong += ds.length; ds.forEach(function (x) { tien += (+x.tm || 0) + (+x.ck || 0); }); if (ds.length && (!nhat || ds.length > nhat[1])) nhat = [d, ds.length]; if (ds.length) cac.push([d, ds]); });
    THANG = { ten: ten, tong: tong, tien: tien, cac: cac, loi: loi };
    ST.dang = false; ST.buoc = ST.buoc === 'ktv' ? 'khach' : ST.buoc;
    ST.cau = 'Tháng ' + (nay.getMonth() + 1) + ', ' + ten + ' đã làm ' + tong + ' khách trong ' + cac.length + ' ngày' + (nhat ? ', nhiều nhất ' + nhat[1] + ' khách ngày ' + +nhat[0].slice(8) + '/' + +nhat[0].slice(5, 7) : '') +
      (tong && cac.length ? ', trung bình ' + String(Math.round(tong / cac.length * 10) / 10).replace('.', ',') + ' khách một ngày làm' : '') + '.' + (laQL() ? ' Tiền khách của ' + ten + ' tháng này ' + tien + ' nghìn.' : '') +
      (loi ? ' Có ' + loi + ' ngày em chưa đọc được sổ.' : '') + ' Danh sách từng ngày ở bên dưới.';
    ve();
  }
  for (i = 0; i < 4; i++) mot();
};
function khungThang() {
  if (!THANG || !ST || THANG.ten !== ST.ktv) return '';
  return '<section class="the"><h2>Thành quả tháng này của ' + esc(THANG.ten) + ': ' + THANG.tong + ' khách</h2>' + (THANG.cac.length ? '<ul class="buoi">' + THANG.cac.slice().reverse().map(function (x) {
    return '<li><span>Ngày ' + +x[0].slice(8) + '/' + +x[0].slice(5, 7) + ': ' + x[1].length + ' khách</span><b>' + esc(x[1].map(function (y) { return String(y.ten || '').replace(/^'/, '') + (y.ghichu ? ' (' + String(y.ghichu).split('. ')[0] + ')' : ''); }).join(', ')) + '</b></li>';
  }).join('') + '</ul>' : '<p>Tháng này chưa có khách nào ghi tên ' + esc(THANG.ten) + '.</p>') + '</section>';
}
function khungBang() {
  var ds = bangHomNay(); if (!SOHN) return '';
  var nay = ngayISO(), tong = (SOHN || []).length;
  return '<section class="the"><h2>Thành tích đội ngũ hôm nay, ' + nay.slice(8, 10) + '/' + nay.slice(5, 7) + '</h2>' +
    (ds.length ? '<p>Cả đội đã phục vụ ' + tong + ' khách. Dẫn đầu: ' + esc(ds[0][0]) + ', ' + ds[0][1] + ' khách.</p><ol class="buoi">' + ds.map(function (x) { return '<li><span>' + esc(x[0]) + ': </span><b>' + x[1] + ' khách</b></li>'; }).join('') + '</ol>' : '<p>Hôm nay chưa có khách nào trong sổ. Chúc cả đội một ngày thật nhiều khách.</p>') +
    (laQL() ? '<p>' + esc(tongCoSo()) + '</p>' : '') + (conHuongDan() ? '<p>Ai cũng xem được bảng thành tích hôm nay. Ngày cũ thì mỗi người chỉ xem khách của mình, ở nút Thành quả tháng này.</p>' : '') + '</section>';
}
function chaoSo() { ST.cau = 'Chào ' + ST.ktv + '. Hôm nay ' + ST.ktv + ' đã ghi ' + demKhach(ST.ktv) + ' khách trong sổ. ' + chuBang() + ' ' + hoi('khach'); ve(); }
function chuGo() { var o = document.getElementById('gkgo'); return !!(o && o.value); }
function taiSoHN() {
  soGoi('GET', { ngay: ngayISO() }, function (loi, kq) {
    if (loi || !kq) return;
    SOHN = kq.ds || [];
    if (!ST || ST.dang || !GK.dangMo()) return;
    if (ST.ktv && ST.buoc === 'khach' && !ST.k.ten && !ST.k.chinh && !MAY && !chuGo()) return chaoSo();
    var b = document.getElementById('gkbang'); if (b) b.innerHTML = khungBang();
  });
}
function khongNghe() { ST.nghe = ''; ST.cau = 'Em chưa nghe được lời nào. ' + hoi(ST.buoc); ve(); }

/* ----- Nghe và đọc: dùng chung cách của trang Nói để đặt lịch ----- */
var NHAN_DANG = window.SpeechRecognition || window.webkitSpeechRecognition;
GK.coMic = function () { return coApp1('nghe') || (!coApp1('version') && !!NHAN_DANG); };
function tatNghe() { if (MAY) { var m = MAY; MAY = null; try { m.abort(); } catch (e) {} } if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} if (coApp1('ngungDoc')) try { ThanhTungApp.ngungDoc(); } catch (e) {} hienNghe(false); }
function hienNghe(co) { var b = document.getElementById('gkmic'); if (b) { b.classList.toggle('dangnghe', co); b.lastChild.textContent = co ? ' Đang nghe, anh nói đi' : ' Bấm để nói'; } }
GK.noi = function () {
  if (!ST || ST.dang) return; if (MAY) { tatNghe(); return; } tatNghe();
  if (coApp1('nghe')) { try { ThanhTungApp.nghe(); } catch (e) { loiMic('Máy chưa mở được phần nghe giọng nói.'); } return; }
  if (!NHAN_DANG) return loiMic('Trình duyệt này chưa nghe được giọng nói. Trên máy tính, anh dùng Chrome.');
  var m = new NHAN_DANG(), co = false; m.lang = 'vi-VN'; m.interimResults = false; m.maxAlternatives = 5; m.continuous = false;
  m.onresult = function (e) { if (MAY !== m) return; co = true; MAY = null; hienNghe(false); var k = [], r = e.results[0], i; for (i = 1; i < r.length; i++) k.push(r[i].transcript); GK.nhan(r[0].transcript, k); };
  m.onerror = function (e) { if (MAY !== m) return; co = true; MAY = null; hienNghe(false); ngheLoi(e.error); };
  m.onend = function () { if (MAY === m) { MAY = null; hienNghe(false); if (!co) ngheLoi('no-speech'); } };
  MAY = m; hienNghe(true); try { m.start(); } catch (e) { MAY = null; hienNghe(false); loiMic('Chưa mở được micro.'); }
};
function ngheLoi(ma) {
  if (!ST || ST.dang || ma === 'aborted') return; ST.nghe = '';
  if (ma === 'not-allowed' || ma === 'service-not-allowed') return loiMic('Micro chưa được cho phép.');
  if (ma === 'network') return loiMic('Mất mạng nên em chưa nghe được.');
  if (ma === 'khongco') return loiMic('Máy này chưa có phần nghe giọng nói tiếng Việt.');
  khongNghe();
}
function loiMic(t) { ST.cau = t + ' Anh gõ câu vào ô bên dưới, hoặc bấm các nút chọn sẵn. ' + hoi(ST.buoc); ve(); }
/* App Android trả lời nghe qua GN.ngheXong và GN.ngheLoi. Đang ở trang này thì chuyển cho trang này. */
if (window.GN) {
  var x1 = GN.ngheXong, x2 = GN.ngheLoi;
  GN.ngheXong = function (t) { if (GK.dangMo()) GK.nhan(t); else if (x1) x1(t); };
  GN.ngheLoi = function (m) { if (GK.dangMo()) ngheLoi(m); else if (x2) x2(m); };
}
function doc() {
  if (!DOC || !ST.cau) return;
  if (coApp1('doc')) { try { if (!mayTB()) ThanhTungApp.doc(ST.cau); } catch (e) {} return; }
  if (!window.speechSynthesis) return;
  try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(ST.cau); u.lang = 'vi-VN'; speechSynthesis.speak(u); } catch (e) {}
}
GK.batDoc = function () { DOC = !DOC; if (!DOC) tatNghe(); ve(); };
GK.go = function () { var o = document.getElementById('gkgo'), v = o ? o.value.trim() : ''; if (!v) { if (o) o.focus(); return; } tatNghe(); GK.nhan(v); };
GK.docLai = function () { ve(); };
/* Nút "Nói để ghi khách" trên cùng: đang ở sẵn trang này thì đường dẫn không đổi, bấm sẽ không có gì xảy ra. Nên cho nút mở micro luôn (sửa 26/12/2026). */
GK.batDau = function () {
  if (!ST || ST.dang) return;
  if (ST.xongHet) { ST.xongHet = false; dat('khach'); }
  if (!GK.coMic()) { ST.cau = 'Máy này chưa nghe được giọng nói. Anh gõ câu vào ô bên dưới, hoặc bấm các nút chọn sẵn. ' + hoi(ST.buoc); return ve(); }
  if (!MAY) GK.noi();
  var b = document.getElementById('gkmic'); if (b && b.classList.contains('dangnghe')) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); }
};

/* ----- Vẽ trang ----- */
GK.dangMo = function () { return (location.hash || '').indexOf('#/nhanvien/noi') === 0; };
function nut(chu, lenh, kieu) { return '<button class="nut ' + (kieu || 'phu') + '" type="button" onclick="' + lenh + '">' + esc(chu) + '</button>'; }
/* Mỗi dòng một nút: tên và giá bên trái, một chữ ngắn bên phải (Chọn, Đã chọn, Thêm, Đã thêm). Theo lời anh Tùng 26/12/2026. */
function hang(ten, chu, lenh, co, dl) { return '<button class="nut phu gkhang' + (co ? ' gkco' : '') + '" type="button"' + (dl || '') + ' onclick="' + lenh + '"><span>' + esc(ten) + '</span> <b>' + esc(chu) + '</b></button>'; }
function chon(ten, co, lenh, dl) { return hang(ten, co ? 'Đã chọn' : 'Chọn', lenh, co, dl); }
function khung() {
  var s = '<section class="the"><div id="gkcau" tabindex="-1"' + (laCauLoi(ST.cau) ? ' class="noiloi"' : '') + '>' + (laCauLoi(ST.cau) ? '<b class="gnhoi">Cảnh báo.</b>' : '') + (ST.nghe ? '<p class="gnnghe">Em nghe được: “' + esc(ST.nghe) + '”.</p>' : '') + '<p class="gnhoi">' + esc(ST.cau) + '</p></div>';
  if (ST.dang) return s + '</section>';
  if (ST.xongHet) return s + nut('Ghi tiếp', 'GK.con(true)', 'chinh') + hang('Người làm: ' + ST.ktv, 'Đổi', 'GK.doiKTV()') + '<a class="nut phu" href="#/nhanvien/so">Sổ khách hôm nay</a></section>';
  if (GK.coMic()) s += '<button class="nut chinh gnmic" id="gkmic" type="button" onclick="GK.noi()"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span> Bấm để nói</span></button>';
  var b = ST.buoc;
  if (b === 'ktv') s += '<h2 class="gnh">Người làm</h2>' + dsKTV().map(function (n) { return chon(n, false, "GK.chonKTV(this.getAttribute('data-n'))", ' data-n="' + esc(n) + '"'); }).join('');
  if (b === 'tomtat') s += nut('Ghi vào sổ', 'GK.ghi()', 'chinh') + nut('Bỏ khách này', 'GK.huyKhach()', 'do');
  if (b === 'dv' || b === 'tomtat') s += '<h2 class="gnh">Dịch vụ</h2>' + dvSo().map(function (d) { return chon(d[1] + ', ' + chuTien(d[2]), ST.k.chinh === d[0], "GK.chonDV('" + d[0] + "')"); }).join('');
  if (b === 'tomtat') s += '<h2 class="gnh">Làm thêm</h2>' + THU_THEM.map(function (x) { var co = !!ST.k.them[x], t = TEN_THEM[x]; return hang(t.charAt(0).toUpperCase() + t.slice(1) + (giaThem(x) ? ', ' + chuTien(giaThem(x)) : ''), co ? 'Đã thêm' : 'Thêm', "GK.themMon('" + x + "')", co); }).join('');
  if (b === 'tra' || b === 'tomtat') s += '<h2 class="gnh">Cách trả</h2>' + (comboKhongThu(ST.k) ? [] : [['tm', 'Tiền mặt'], ['ck', 'Chuyển khoản'], ['hai', 'Cả hai']]).map(function (x) { return chon(x[1], ST.k.tra === x[0], "GK.chonTra('" + x[0] + "')"); }).join('') + chon('Khách combo', ST.k.combo, 'GK.combo()');
  if (b === 'tiep') s += nut('Ghi tiếp', 'GK.con(true)', 'chinh') + nut('Hết rồi', 'GK.con(false)');
  s += '<label for="gkgo">Hoặc gõ câu</label><input id="gkgo" maxlength="300" autocomplete="off" onkeydown="if(event.key===\'Enter\')GK.go()"><div style="height:10px"></div>' + nut('Gửi', 'GK.go()') + '</section>';
  if (ST.ktv) s += '<section class="the">' + hang('Thành quả tháng này', 'Xem', 'GK.thang()') + '</section>';
  s += '<div id="gkbang">' + khungBang() + '</div>' + khungThang();
  s += '<section class="the"><h2>Cần giúp</h2>' + (ST.ktv ? hang('Người làm: ' + ST.ktv, 'Đổi', 'GK.doiKTV()') : '') + nut('Nghe lại', 'GK.docLai()') +
    ((coApp1('doc') ? !mayTB() : window.speechSynthesis) ? nut(DOC ? 'Tắt giọng đọc' : 'Bật giọng đọc', 'GK.batDoc()') : '') +
    '<a class="nut phu" href="#/nhanvien/so">Sổ khách hôm nay</a>' +
    '<p>' + (laQL() ? 'Quyền quản lý: được đổi số tiền khác bảng giá, xem tổng cả cơ sở, sửa và xóa dòng trong sổ.' : 'Quyền nhân viên: ghi theo bảng giá, xem số khách hôm nay của mọi người, ngày cũ chỉ xem khách của mình. Cần đổi số tiền, sửa hay xóa dòng đã ghi thì nhờ quản lý.') + '</p><p>Lời nói do dịch vụ nhận giọng nói của máy đổi thành chữ. App không lưu âm thanh. Giá tính theo bảng giá của cơ sở.</p></section>';
  return s;
}
function ve() {
  var k = document.getElementById('gkkhung'); if (!k || !GK.dangMo()) return;
  k.innerHTML = khung(); var c = document.getElementById('gkcau'); window.scrollTo(0, 0); if (c) c.focus(); doc();
}
/* Nhân viên đăng nhập thì người làm mặc định là chính mình; muốn ghi cho người khác thì bấm Đổi. Chủ thì vẫn hỏi. */
var CHUTK = '';
function tkMay() { try { return localStorage.getItem('tt_email') || ''; } catch (e) { return ''; } }
function nguoiMay() { try { return nguoiTheoTK(); } catch (e) { return ''; } }
function batDauMoi() { var n = nguoiMay(); CHUTK = tkMay(); ST = moi(n); ST.tuDong = !n; ST.cau = n ? 'Chào ' + n + '. ' + hoi('khach') : hoi('ktv'); }
GK.apTK = function () {
  if (!GK.dangMo() || !ST || ST.dang || MAY) return;
  if (ST.tuDong && ST.buoc === 'ktv' && !ST.nghe && nguoiMay()) { batDauMoi(); ve(); if (SOHN) chaoSo(); }
};
GK.trang = function () {
  if (!ST || CHUTK !== tkMay()) batDauMoi();
  return '<div id="gkkhung">' + khung() + '</div>';
};
GK.sauVe = function () { taiSoHN(); var c = document.getElementById('gkcau'); if (c) setTimeout(function () { if (GK.dangMo()) { c.focus(); doc(); } }, 300); };
window.addEventListener('hashchange', function () { if (!GK.dangMo()) tatNghe(); });
})();
