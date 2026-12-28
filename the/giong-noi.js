/* Trợ lý đặt lịch bằng giọng nói (bản 3.7). Mô-đun riêng, không gửi lời nói cho AI bên ngoài.
   Phần 1: hiểu câu nói tiếng Việt, không đoán khi thiếu hoặc mơ hồ. Phần 2: trang "Nói để đặt lịch".
   Phần 1 chạy được cả trong Node để kiểm thử: kiem-thu/thu-cau-noi.js */
(function (goc) {
'use strict';
var HIEU = {};
var SO1 = { 'một':1, 'hai':2, 'ba':3, 'bốn':4, 'năm':5, 'sáu':6, 'bảy':7, 'bẩy':7, 'tám':8, 'chín':9 };
var SO_DUOI = { 'mốt':1, 'tư':4, 'lăm':5, 'nhăm':5 };
var THU_TEN = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
function hai(n) { return (n < 10 ? '0' : '') + n; }
function iso(d) { return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()); }
function tuISO(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function themNgay(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function cachNgay(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000); }

/* Micro hay thu luôn tiếng TalkBack. Bỏ các câu của máy, chỉ giữ lời khách. */
HIEU.locMay = function (t) {
  return String(t || '').normalize('NFC')
    .replace(/(dừng đọc chính tả|bắt đầu đọc chính tả|bấm để nói|nhấn đúp để kích hoạt|chạm hai lần để kích hoạt|nhấn đúp và giữ để nhấn và giữ|đang nghe|hãy nói ngay bây giờ|nói ngay bây giờ)/gi, ' ')
    .replace(/\s+/g, ' ').trim();
};
function sach(t) {
  return (' ' + HIEU.locMay(t).toLowerCase() + ' ').replace(/lí trị/g, 'lý trị').replace(/huỷ/g, 'hủy')
    .replace(/[,;!?"“”()]/g, ' ').replace(/\.(?=\s)/g, ' ').replace(/\s+/g, ' ');
}
/* Đổi chữ số đọc thành số: "mười lăm giờ ba mươi" thành "15 giờ 30". */
HIEU.doiSo = function (t) {
  var w = t.trim().split(/\s+/), ra = [], i = 0;
  while (i < w.length) {
    var x = w[i], k = w[i + 1], v;
    if (x === 'thứ' && k === 'tư') { ra.push('thứ', '4'); i += 2; continue; }
    if (x === 'mười') {
      v = 10; i++;
      if ((w[i] in SO1 || w[i] === 'lăm' || w[i] === 'nhăm') && w[i + 1] !== 'mươi') { v += SO1[w[i]] || SO_DUOI[w[i]]; i++; }
      ra.push(String(v)); continue;
    }
    if (x in SO1) {
      if (x === 'năm' && /^(nay|sau|ngoái|tới|\d{4})$/.test(k || '')) { ra.push(x); i++; continue; }
      if (x === 'ba' && /^(tôi|mẹ|má|em|anh|chị|mình|con)$/.test(k || '')) { ra.push(x); i++; continue; }
      if (x === 'một' && /^(mình|chút|lát|ít)$/.test(k || '')) { ra.push(x); i++; continue; }
      v = SO1[x]; i++;
      if (w[i] === 'mươi') { v *= 10; i++;
        if ((w[i] in SO1 || w[i] in SO_DUOI) && w[i + 1] !== 'mươi') { v += SO1[w[i]] || SO_DUOI[w[i]]; i++; } }
      else if (w[i] in SO_DUOI && w[i] !== 'tư') { v = v * 10 + SO_DUOI[w[i]]; i++; }
      ra.push(String(v)); continue;
    }
    ra.push(x); i++;
  }
  return ' ' + ra.join(' ') + ' ';
};

/* ----- Số điện thoại ----- */
HIEU.sdtHopLe = function (s) { s = String(s || '').replace(/[\s.\-()]/g, ''); return /^0[35789]\d{8}$/.test(s) || /^02\d{9}$/.test(s) || /^\+?84[235789]\d{8,9}$/.test(s) || /^\+(?!84)\d{9,14}$/.test(s); };
HIEU.timSDT = function (t) {
  var w = sach(t).trim().replace(/(\d)[.\-](?=\d)/g, '$1 ').split(/\s+/), tot = { so: '', tu: 0, den: 0 }, dang = null, i, d;
  function xong(den) { if (dang && dang.so.replace('+', '').length > tot.so.replace('+', '').length) tot = { so: dang.so, tu: dang.tu, den: den }; dang = null; }
  for (i = 0; i < w.length; i++) {
    var x = w[i], k = w[i + 1]; d = null;
    if (/^\+?\d+$/.test(x)) d = x;
    else if (x === 'không' || x === 'linh' || x === 'lẻ') d = '0';
    else if (x === 'mười') { if (k in SO1 || k === 'lăm') { d = '1' + (SO1[k] || 5); } else d = '10'; }
    else if (x in SO1 || x === 'tư') {
      d = String(SO1[x] || 4);
      if (k === 'mươi') { var u = w[i + 2]; if ((u in SO1 || u in SO_DUOI) && w[i + 3] !== 'mươi') d += SO1[u] || SO_DUOI[u]; else d += '0'; }
      else if (k in SO_DUOI && k !== 'tư') d += SO_DUOI[k];
    }
    if (d === null) { xong(i); continue; }
    if (!dang) dang = { so: '', tu: i };
    dang.so += d;
    if (x === 'mười' && d !== '10') i++;
    else if (k === 'mươi') i += d.slice(-1) === '0' ? 1 : 2;
    else if (k in SO_DUOI && k !== 'tư' && d.length === 2 && !/^\d/.test(x)) i++;
  }
  xong(w.length);
  if (tot.so.replace('+', '').length < 6) return { sdt: '', loi: '', con: w.join(' ') };
  var so = tot.so, con = w.slice(0, tot.tu).concat(w.slice(tot.den)).join(' ');
  if (/^\+?84\d{9,10}$/.test(so)) so = '0' + so.replace(/^\+?84/, '');
  return HIEU.sdtHopLe(so) ? { sdt: so, loi: '', con: con } : { sdt: '', loi: so, con: con };
};
HIEU.docSDT = function (s) { s = String(s).replace(/\D/g, ''); return (s.slice(0, 4) + ',' + s.slice(4, 7) + ',' + s.slice(7)).split('').join(' ').replace(/ ,/g, ','); };

/* ----- Dịch vụ ----- */
var TU_DV = [
  ['chamcuu', /(ch[âăấ]m|trâm) cứu/], ['toanthan', /toàn th[âầ]n|cả người/],
  ['covaigay', /cổ vai|vai gáy|(đau|mỏi|nhức|cứng) (cổ|vai|gáy)/], ['thatlung', /thắt lưng|(đau|mỏi|nhức) lưng/],
  ['thoatvi', /thoát vị|đĩa đệm/], ['tinhmach', /tĩnh mạch/], ['giachoi', /giác hơi/], ['vltl', /vật lý trị liệu/]
];
HIEU.timDV = function (t) {
  var s = sach(t), ds = []; TU_DV.forEach(function (d) { if (d[1].test(s)) ds.push(d[0]); });
  var chung = /bấm huyệt|xoa bóp|mát xa|mát-xa|massage/.test(s);
  if (ds.indexOf('chamcuu') >= 0 && chung && /kết hợp|với|và|kèm|cùng/.test(s)) { ds = ds.filter(function (x) { return x !== 'chamcuu' && x !== 'toanthan'; }); ds.unshift('chamcuubh'); }
  return { ds: ds, chung: chung && !ds.length };
};

/* ----- Ngày ----- */
HIEU.timNgay = function (t, now) {
  var s = HIEU.doiSo(sach(t)).replace(/ (\d+|mấy|vài|nhiều) (ngày|hôm|bữa) nay /g, ' '), g = HIEU.locMay(t), hn = themNgay(now, 0), kq = [], loi = '', m, d;
  function them(x) { var i = iso(x); if (kq.indexOf(i) < 0) kq.push(i); }
  if (/ (mùng|mồng|rằm) | âm lịch /.test(s)) return { ngay: '', loi: 'amlich' };
  if (/ cuối tuần /.test(s)) loi = 'cuoituan';
  if (/ (hôm|bữa|sáng|trưa|chiều|tối|ngày) nay /.test(s)) them(hn);
  if (/ (ngày|sáng|trưa|chiều|tối|hôm|bữa) mai /.test(s) || /(^|\s)mai(?=[\s,.]|$)/.test(g) || /^Mai(?=[\s,.]|$)/.test(g)) them(themNgay(hn, 1));
  if (/ (ngày|hôm|bữa|sáng|trưa|chiều|tối) mốt | ngày kia /.test(s)) them(themNgay(hn, 2));
  if ((m = / (\d{1,2}) (?:ngày|hôm|bữa) nữa /.exec(s))) them(themNgay(hn, +m[1]));
  m = /(?:^| )(\d{1,2})(?:\/| tháng )(\d{1,2})(?:(?:\/| năm )(\d{4}|\d{2}))?(?= )/.exec(s) || / ngày (\d{1,2})-(\d{1,2})(?:-(\d{4}))?(?= )/.exec(s);
  if (m) {
    var nam = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : hn.getFullYear();
    d = new Date(nam, +m[2] - 1, +m[1]);
    if (!m[3] && d < hn) d = new Date(nam + 1, +m[2] - 1, +m[1]);
    if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1) loi = 'sai'; else them(d);
  } else if ((m = / ngày (\d{1,2})(?= )(?! (?:ngày|giờ|người|nữa))/.exec(s))) {
    d = new Date(hn.getFullYear(), hn.getMonth(), +m[1]);
    if (d < hn) d = new Date(hn.getFullYear(), hn.getMonth() + 1, +m[1]);
    if (+m[1] < 1 || d.getDate() !== +m[1]) loi = 'sai'; else them(d);
  }
  if ((m = / (?:thứ ([2-7])|(?:chủ|chúa) nhật)(?: (tuần này|tuần sau|tuần tới|này|tới|sau))?(?= )/.exec(s))) {
    var thu = m[1] ? +m[1] - 1 : 0, th2 = (hn.getDay() + 6) % 7, viTri = (thu + 6) % 7;
    if (/^tuần/.test(m[2] || '')) { d = themNgay(hn, viTri - th2 + (m[2] === 'tuần này' ? 0 : 7)); if (d < hn) loi = 'qua'; else them(d); }
    else {
      var cach = (thu - hn.getDay() + 7) % 7;
      if (kq.length) { if (tuISO(kq[0]).getDay() !== thu) loi = 'xungdot'; }
      else if (cach === 0 && !m[2]) loi = 'cungthu';
      else them(themNgay(hn, cach || 7));
    }
  }
  if (kq.length > 1) return { ngay: '', loi: 'xungdot' };
  if (loi) return { ngay: '', loi: loi };
  if (!kq.length) return { ngay: '', loi: '' };
  var c = cachNgay(hn, tuISO(kq[0]));
  return c < 0 ? { ngay: '', loi: 'qua' } : c > 13 ? { ngay: '', loi: 'xa' } : { ngay: kq[0], loi: '' };
};

/* ----- Giờ ----- */
HIEU.timBuoi = function (t) { var m = / (sáng|trưa|chiều|tối|đêm)(?= )/.exec(sach(t)); return m ? (m[1] === 'đêm' ? 'tối' : m[1]) : ''; };
HIEU.doiBuoi = function (h, b) {
  if (h > 12) return h;
  if (b === 'sáng') return h === 12 ? 0 : h;
  if (b === 'trưa') return h >= 1 && h <= 3 ? h + 12 : h;
  if (b === 'chiều') return h < 12 ? h + 12 : h;
  if (b === 'tối') return h === 12 ? 0 : h + 12;
  return h;
};
/* dangHoiGio: đang ở câu hỏi giờ thì nhận cả "3 chiều" hoặc "15". */
HIEU.timGio = function (t, dangHoiGio) {
  var s = HIEU.doiSo(sach(t)).replace(/(\d{1,2}) ?[:h] ?(\d{2})(?= )/g, '$1 giờ $2').replace(/(\d{1,2}) ?h(?= )/g, '$1 giờ');
  if (/ \d+ (giờ|tiếng|phút)( \d+ phút)? nữa /.test(s)) return { loi: 'nua' };
  var chung = HIEU.timBuoi(t), ds = [], m, re = / (\d{1,2}) (?:giờ|rưỡi)(?= )/g;
  function ghi(h, p, b) { if (h > 24 || p > 59) return; var x = { h: h === 24 ? 0 : h, m: p, buoi: b || chung }; if (!ds.some(function (y) { return y.h === x.h && y.m === x.m; })) ds.push(x); }
  if (/ từ \d{1,2}( giờ)?( \d+)? (đến|tới) \d{1,2} giờ/.test(s)) return { loi: 'nhieu' };
  while ((m = re.exec(s))) {
    var h = +m[1], p = 0, sau = s.slice(m.index + m[0].length), k;
    if (/rưỡi$/.test(m[0])) p = 30;
    else if ((k = /^ kém (\d{1,2})(?= )/.exec(sau))) { p = 60 - +k[1]; h = h === 1 ? 12 : h - 1; sau = sau.slice(k[0].length); }
    else if ((k = /^ rưỡi(?= )/.exec(sau))) { p = 30; sau = sau.slice(k[0].length); }
    else if ((k = /^ (\d{1,2})(?= )(?! (?:người|khách|tháng|giờ|suất|ngày|hôm))/.exec(sau))) { p = +k[1]; sau = sau.slice(k[0].length).replace(/^ phút/, ''); }
    k = /^ (?:buổi )?(sáng|trưa|chiều|tối|đêm)(?= )/.exec(sau);
    ghi(h, p, k ? (k[1] === 'đêm' ? 'tối' : k[1]) : '');
  }
  if (!ds.length && dangHoiGio) { m = /^ (?:(?:lúc|khoảng|tầm|dạ|là) )*(\d{1,2})(?: (\d{2}))?(?: (?:buổi )?(sáng|trưa|chiều|tối))?(?: ạ| nha| nhé)* $/.exec(s); if (m) ghi(+m[1], +(m[2] || 0), m[3]); }
  if (ds.length > 1) return { loi: 'nhieu' };
  return ds[0] || { loi: '' };
};
/* Đối chiếu giờ mở cửa. cai: gio_mo, gio_dong, gio_dong_cn. Trả về '' nếu đặt được. */
HIEU.kiemGio = function (ngay, h, m, now, cai) {
  var d = tuISO(ngay), dong = d.getDay() === 0 ? cai.gio_dong_cn : cai.gio_dong, x = h + m / 60;
  if (x < cai.gio_mo || x >= dong) return 'dongcua';
  if (cachNgay(now, d) === 0 && x <= now.getHours() + now.getMinutes() / 60 + 0.5) return 'quagio';
  if (m % 30) return 'lenac';
  return '';
};
/* Không nói buổi: chỉ nhận khi đúng một cách hiểu rơi vào giờ mở cửa. */
HIEU.chotGio = function (g, buoiCu, ngay, cai) {
  var cn = ngay && tuISO(ngay).getDay() === 0, dong = cn ? cai.gio_dong_cn : cai.gio_dong;
  function mo(h) { var x = h + g.m / 60; return x >= cai.gio_mo && x < dong; }
  if (g.buoi) return { h: HIEU.doiBuoi(g.h, g.buoi), m: g.m };
  if (g.h > 12) return { h: g.h, m: g.m };
  if (buoiCu && mo(HIEU.doiBuoi(g.h, buoiCu))) return { h: HIEU.doiBuoi(g.h, buoiCu), m: g.m };
  var s = mo(g.h), c = g.h < 12 && mo(g.h + 12);
  if (s && c) return null;
  return { h: c ? g.h + 12 : g.h, m: g.m };
};

/* ----- Số người, tên, nơi làm ----- */
HIEU.timSoNguoi = function (t, dangHoi) {
  var s = HIEU.doiSo(sach(t)), m;
  if (/ (một mình|1 mình|mình tôi|mình em|mình anh|mình chị|mỗi tôi|chỉ tôi) /.test(s)) return '1';
  if (/ (trên|hơn) 10 /.test(s)) return 'Trên 10 người';
  if (/ (2 )?vợ chồng /.test(s) && !/ \d+ người /.test(s)) return '2';
  m = / (\d{1,3}) (?:người|khách|suất)(?= )/.exec(s) || (dangHoi && /^ (?:(?:dạ|đi|cho|có|là) )*(\d{1,3})(?: (?:ạ|nha|nhé|thôi|anh em|chị em))* $/.exec(s));
  if (!m || +m[1] < 1) return '';
  return +m[1] > 10 ? 'Trên 10 người' : String(+m[1]);
};
function vietHoa(t) { return t.split(' ').map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(' '); }
var RE_TEN = /(?:^|\s)(?:họ và tên|họ tên|tên tôi|tên em|tên anh|tên chị|tôi tên|em tên|anh tên|chị tên|mình tên|tên mình|tên)(?:\s+là|\s+thành)?\s+(.+?)(?=\s*(?:[,.;]|$)|\s+(?:số|điện thoại|sđt|muốn|đặt|cần|đi|lúc|vào|ngày|ạ|nha|nhé)(?:\s|$))/i;
HIEU.timTen = function (t, dangHoi) {
  var g = HIEU.locMay(t), m = RE_TEN.exec(g), x = m ? m[1] : '';
  if (!x && dangHoi) x = HIEU.timSDT(g).sdt || HIEU.timSDT(g).loi ? g.split(/[,.]|\s(?=(?:số|điện thoại|sđt|\+?\d|không (?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín))(?:\s|\d|$))/i)[0] : g;
  x = x.replace(/[^\p{L}\s'’.-]/gu, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^(?:(?:dạ|thưa|vâng|ờ|à|thì|là|tôi là|em là|anh là|chị là|mình là|tôi|em)\s+)+/i, '').replace(/(?:\s+(?:ạ|nha|nhé|nghen))+$/i, '').trim();
  if (x.length < 2 || x.length > 70 || x.split(' ').length > 7) return '';
  if (/^(không|có|đúng|ừ|được|xác nhận|sửa|hủy|là|gì|chưa|rồi|đồng ý)( |$)/i.test(x)) return '';
  if (dangHoi && !m && /(đặt lịch|bấm huyệt|ngày mai|người|giờ)/i.test(x)) return '';
  return vietHoa(x);
};
HIEU.boTen = function (t) { return HIEU.locMay(t).replace(RE_TEN, ' '); };
HIEU.timNoi = function (t) { var s = sach(t); if (/ (không|đừng) (làm )?tại nhà | (tại|ở|đến|tới|qua) cơ sở | (tại|ở) (tiệm|chỗ em|chỗ mình) /.test(s)) return 'coso'; return / (tại|ở|đến|tới|về) (tận )?nhà | làm ở nhà | dịch vụ nhà /.test(s) ? 'nha' : ''; };

/* ----- Câu lệnh ----- */
HIEU.lenh = function (t) {
  var s = sach(t).trim().replace(/^(dạ|vâng|ừ|ờ)\s+(?=\S)/, '').replace(/\s+(ạ|nha|nhé|đi|nghen|em|luôn)$/g, '').replace(/\s+(ạ|nha|nhé|đi|nghen|em)$/g, '');
  if (/^(hủy|hủy bỏ|hủy lịch|thôi|thôi hủy|không đặt nữa|thôi không đặt nữa|dừng lại)$/.test(s)) return 'huy';
  if (/^(nói lại|đọc lại|nhắc lại|nghe lại|nghe không rõ|lặp lại|hả|gì)$/.test(s)) return 'doclai';
  if (/^(nhập tay|gõ tay|điền tay|chuyển sang nhập tay|tự nhập|tự điền)$/.test(s)) return 'nhaptay';
  if (/(gặp|gọi|nói chuyện với|chuyển) (cho )?(nhân viên|người thật|cơ sở|kỹ thuật viên)/.test(s)) return 'goi';
  if (/^(quay lại|câu trước|lùi lại)$/.test(s)) return 'lui';
  if (/(^| )(sửa|đổi|thay)( |$)/.test(s)) return 'sua';
  if (/(^| )(không|chưa|đừng|khoan|sai|nhầm)( |$)/.test(s)) return 'khong';
  if (/^(xác nhận|xác nhận gửi|xác nhận đúng|tôi xác nhận|đúng|đúng rồi|đồng ý|gửi|gửi yêu cầu|ok|oke|okay|được|được rồi|chính xác|chuẩn rồi)$/.test(s)) return 'dongy';
  return '';
};
HIEU.mucSua = function (t) {
  var s = sach(t);
  if (/ (số điện thoại|điện thoại|số phone|sđt) /.test(s)) return 'sdt';
  if (/ (số người|mấy người) /.test(s)) return 'so';
  if (/ (họ tên|tên) /.test(s)) return 'ten';
  if (/ (địa chỉ) /.test(s)) return 'diachi';
  if (/ (dịch vụ) /.test(s)) return 'dv';
  if (/ (giờ) /.test(s)) return 'gio';
  if (/ (ngày) /.test(s)) return 'ngay';
  return '';
};
/* Hiểu cả câu. buoc: câu đang hỏi ('' là câu mở đầu). */
HIEU.cau = function (t, now, buoc) {
  var r = { goc: HIEU.locMay(t), dv: [], chung: false, noi: '', ngay: '', ngayLoi: '', gio: null, gioLoi: '', buoi: '', so: '', sdt: '', sdtLoi: '', ten: '' }, p, x;
  if (buoc === 'diachi') return r;
  p = HIEU.timSDT(r.goc);
  var coNgayGio = /giờ|\d[:h]\d|\d\/\d|tháng/i.test(r.goc);
  if (p.sdt) r.sdt = p.sdt; else if (buoc === 'sdt' || (p.loi && !coNgayGio)) r.sdtLoi = p.loi;
  r.ten = HIEU.timTen(r.goc, buoc === 'ten');
  if (buoc === 'ten' || buoc === 'sdt') return r;
  x = HIEU.boTen(p.sdt ? p.con : r.goc);
  if (p.sdt) x = HIEU.boTen(r.goc).replace(/\+?\d[\d .\-]{7,}\d/, ' '), x = HIEU.timSDT(x).sdt ? HIEU.timSDT(x).con : x;
  var d = HIEU.timDV(x); r.dv = d.ds; r.chung = d.chung; r.noi = HIEU.timNoi(x);
  var n = HIEU.timNgay(x, now); r.ngay = n.ngay; r.ngayLoi = n.loi;
  var g = HIEU.timGio(x, buoc === 'gio'); if (g.h !== undefined) r.gio = g; else r.gioLoi = g.loi; r.buoi = HIEU.timBuoi(x);
  r.so = HIEU.timSoNguoi(x, buoc === 'so');
  return r;
};
HIEU.iso = iso; HIEU.tuISO = tuISO; HIEU.cachNgay = cachNgay; HIEU.themNgay = themNgay; HIEU.THU = THU_TEN;
goc.HIEU = HIEU;
if (typeof module !== 'undefined' && module.exports) module.exports = HIEU;
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= Phần 2: trang "Nói để đặt lịch" ================= */
if (typeof window !== 'undefined' && typeof document !== 'undefined') (function () {
'use strict';
var H = window.HIEU, GN = window.GN = {}, ST = null, MAY = null, DOC = coApp0('doc');
function coApp0(t) { return !!(window.ThanhTungApp && typeof window.ThanhTungApp[t] === 'function'); }
function mayTB() { try { return coApp0('dangTalkBack') && ThanhTungApp.dangTalkBack(); } catch (e) { return false; } }
var THU_TU = ['dv', 'ngay', 'gio', 'so', 'ten', 'sdt', 'diachi'];
var TEN_MUC = { dv: 'Dịch vụ', noi: 'Nơi làm', ngay: 'Ngày', gio: 'Giờ', so: 'Số người', ten: 'Họ tên', sdt: 'Số điện thoại', diachi: 'Địa chỉ của khách' };
function moi() { return { dv: '', noi: 'coso', ngay: '', gio: null, buoi: '', so: '', ten: '', sdt: '', diachi: '', buoc: 'dv', hut: 0, nghe: '', cau: '', chon: null, dang: false, xong: false, sua: '' }; }
function dsDV() { return DICH_VU.map(function (d) { return { id: d.id, ten: d.ten, gia: d.gia, kc: d.khuyencao || '' }; }).concat(GIA_THEM.map(function (g) { return { id: g[2], ten: g[0], gia: g[1], kc: '' }; })); }
function dvTheoId(id) { return dsDV().filter(function (d) { return d.id === id; })[0] || null; }
function docNgayDu(iso) { var d = H.tuISO(iso), c = H.cachNgay(new Date(), d); return (c === 0 ? 'hôm nay, ' : c === 1 ? 'ngày mai, ' : '') + H.THU[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
function docG(g) { return docGio(g.h, g.m); }
function buocKe() { for (var i = 0; i < THU_TU.length; i++) { var k = THU_TU[i]; if (k === 'diachi' && ST.noi !== 'nha') continue; if (!ST[k]) return k; } return 'tomtat'; }
function gioMoCua(iso) { var cn = iso && H.tuISO(iso).getDay() === 0; return docGio(CAI.gio_mo, 0) + ' đến ' + docGio(cn ? CAI.gio_dong_cn : CAI.gio_dong, 0); }

/* Câu hỏi của từng bước */
function hoi(k) {
  if (k === 'dv') return 'Anh chị muốn làm dịch vụ nào?';
  if (k === 'ngay') return 'Anh chị muốn đến ngày nào? Cơ sở nhận lịch trong 14 ngày tới.';
  if (k === 'gio') return 'Mấy giờ ' + docNgayDu(ST.ngay) + '? Giờ nhận lịch từ ' + gioMoCua(ST.ngay) + '.';
  if (k === 'so') return 'Đặt cho mấy người?';
  if (k === 'ten') return 'Anh chị cho biết họ tên.';
  if (k === 'sdt') return 'Anh chị đọc số điện thoại liên hệ.';
  if (k === 'diachi') return 'Anh chị cho biết địa chỉ nhà để kỹ thuật viên đến.';
  if (k === 'sua') return 'Anh chị muốn sửa mục nào?';
  return tomTat();
}
function tomTat() {
  var d = dvTheoId(ST.dv), nha = ST.noi === 'nha';
  return 'Em xin đọc lại. Dịch vụ: ' + d.ten + (nha ? ', làm tại nhà' : '') + '. Giá ' + (nha ? giaNha() : d.gia) + '. Thời gian: ' + docG(ST.gio) + ', ' + docNgayDu(ST.ngay) + '. Số người: ' + ST.so +
    '. Họ tên: ' + ST.ten + '. Số điện thoại: ' + H.docSDT(ST.sdt) + '.' + (nha ? ' Địa chỉ: ' + ST.diachi + '.' : '') +
    (d.kc ? ' Lưu ý: ' + d.kc : '') + ' Đây mới là yêu cầu gửi tới cơ sở. Anh chị xác nhận, sửa hay hủy?';
}
var CAU_LOI = {
  amlich: 'Em chưa đổi được ngày âm lịch. Anh chị cho em ngày dương lịch.', cuoituan: 'Anh chị muốn thứ Bảy hay Chủ nhật?', cungthu: 'Hôm nay đúng thứ đó. Anh chị muốn hôm nay hay tuần sau?',
  xungdot: 'Em nghe được hai ngày khác nhau. Anh chị nói lại một ngày.', qua: 'Ngày đó đã qua.', xa: 'Cơ sở chỉ nhận lịch trong 14 ngày tới.', sai: 'Ngày đó không có trong lịch.',
  nua: 'Anh chị nói giờ cụ thể, ví dụ ba giờ chiều.', nhieu: 'Em nghe được nhiều giờ. Anh chị chọn một giờ.'
};
function nac(g, ngay) { // hai nấc 30 phút gần nhất còn đặt được
  var p = g.h * 60 + g.m, ds = [Math.floor(p / 30) * 30, Math.ceil(p / 30) * 30].map(function (x) { return { h: Math.floor(x / 60), m: x % 60 }; });
  return ds.filter(function (x) { return !H.kiemGio(ngay, x.h, x.m, new Date(), CAI); });
}
/* Kiểm giờ đã nói với ngày và giờ mở cửa. Trả về câu báo, hoặc '' nếu ổn. */
function xetGio() {
  if (!ST.gio || !ST.ngay) return '';
  var g = ST.gio, l = H.kiemGio(ST.ngay, g.h, g.m, new Date(), CAI); if (!l) return '';
  ST.gio = null;
  if (l === 'dongcua') return 'Lúc ' + docG(g) + ' cơ sở chưa nhận lịch.';
  if (l === 'quagio') return 'Giờ ' + docG(g) + ' hôm nay đã qua hoặc quá sát.';
  var n = nac(g, ST.ngay); ST.chon = n.map(function (x) { return [docG(x), docG(x)]; });
  return 'Cơ sở nhận lịch mỗi 30 phút.' + (n.length ? ' Giờ gần nhất là ' + n.map(docG).join(' hoặc ') + '.' : '');
}
/* Ghi các điều hiểu được vào lịch. Trả về { coGi, bao } */
function ghep(r, buoc) {
  var bao = [], co = false;
  if (r.noi) { if (ST.noi !== r.noi) co = true; ST.noi = r.noi; if (r.noi === 'coso') ST.diachi = ''; }
  if (r.dv.length === 1) { ST.dv = r.dv[0]; co = true; }
  else if (r.dv.length > 1) { ST.dv = ''; ST.chon = r.dv.map(function (i) { var d = dvTheoId(i); return [d.ten + ', ' + d.gia, d.ten]; }); bao.push('Mỗi lịch ghi một dịch vụ chính. Dịch vụ làm thêm, anh chị báo khi đến.'); co = true; }
  else if (r.chung && !ST.dv) { bao.push('Cơ sở có nhiều dịch vụ bấm huyệt, giá khác nhau.'); co = true; }
  if (r.ngay) { ST.ngay = r.ngay; co = true; } else if (r.ngayLoi) { ST.ngay = buoc === 'ngay' || r.ngayLoi !== 'cuoituan' ? '' : ST.ngay; bao.push(CAU_LOI[r.ngayLoi]); co = true;
    if (r.ngayLoi === 'cungthu') ST.chon = [['Hôm nay', 'hôm nay'], ['Tuần sau', H.THU[new Date().getDay()].toLowerCase() + ' tuần sau']];
    if (r.ngayLoi === 'cuoituan') ST.chon = [['Thứ Bảy', 'thứ bảy tới'], ['Chủ nhật', 'chủ nhật tới']]; }
  if (r.buoi) { if (!r.gio) ST.buoi = r.buoi; co = co || !!r.buoi; }
  if (r.gio) {
    var g = H.chotGio(r.gio, ST.buoi, ST.ngay, CAI); co = true;
    if (g) ST.gio = g; else { ST.gio = null; bao.push('Anh chị muốn sáng hay chiều?'); ST.chon = [[r.gio.h + ' giờ sáng', r.gio.h + ' giờ sáng'], [r.gio.h + ' giờ chiều', r.gio.h + ' giờ chiều']]; }
  } else if (r.gioLoi) { bao.push(CAU_LOI[r.gioLoi]); co = true; }
  if (r.so) { ST.so = r.so; co = true; }
  if (r.ten) { ST.ten = r.ten; co = true; }
  if (r.sdt) { ST.sdt = r.sdt; co = true; }
  else if (r.sdtLoi) { if (buoc === 'sdt') ST.sdt = ''; co = true; bao.push('Em nghe được ' + r.sdtLoi.replace('+', '').length + ' số: ' + r.sdtLoi.split('').join(' ') + '. Số này chưa đúng. Số di động có 10 số, bắt đầu bằng số 0.'); }
  var x = xetGio(); if (x) bao.push(x);
  return { co: co, bao: bao.filter(function (b) { return b; }).join(' ') };
}
function dat(buoc, dau) { if (buoc !== ST.buoc) ST.hut = 0; ST.buoc = buoc; ST.cau = (dau ? dau + ' ' : '') + hoi(buoc); ve(); }

/* Nhận một câu của khách, từ micro, nút bấm hoặc ô gõ */
GN.nhan = function (t) {
  if (!ST || ST.dang || ST.xong) return;
  t = H.locMay(t).slice(0, 300); ST.nghe = t; ST.chon = null;
  if (!t) return khongNghe('Em chưa nghe được lời nào.');
  var buoc = ST.buoc, l = H.lenh(t), r;
  if (l === 'huy') return GN.huy();
  if (l === 'doclai') { ve(); return; }
  if (l === 'nhaptay') return GN.nhapTay();
  if (l === 'goi') { ST.cau = 'Anh chị bấm nút Gọi cơ sở bên dưới để nói chuyện với nhân viên. ' + hoi(buoc); ve(); return; }
  if (l === 'lui') return GN.lui();
  if (buoc === 'tomtat' || buoc === 'sua') {
    if (l === 'dongy' && buoc === 'tomtat') return GN.gui();
    var m = H.mucSua(t), sau = /(?:thành|là|sang)\s+(.+)$/i.exec(t);
    if (sau && m === 'diachi') { ST.diachi = sau[1].slice(0, 110); return dat(buocKe(), 'Em đã sửa địa chỉ.'); }
    if (sau && m === 'ten') { var tn = H.timTen(sau[1], true); if (tn) { ST.ten = tn; return dat(buocKe(), 'Em đã sửa họ tên.'); } }
    if (sau && m === 'so') { var sn = H.timSoNguoi(sau[1], true); if (sn) { ST.so = sn; return dat(buocKe(), 'Em đã sửa số người.'); } }
    if (m === 'ten') return muc('ten');
    var cu = JSON.stringify([ST.dv, ST.noi, ST.ngay, ST.gio, ST.so, ST.ten, ST.sdt]);
    r = H.cau(sau ? sau[1] : t, new Date(), m === 'gio' ? 'gio' : ''); if (!/tên/i.test(t)) r.ten = '';
    var k = ghep(r, m);
    if (k.co) return dat(buocKe(), k.bao || (JSON.stringify([ST.dv, ST.noi, ST.ngay, ST.gio, ST.so, ST.ten, ST.sdt]) !== cu ? 'Em đã sửa.' : ''));
    if (m) return muc(m);
    if (l === 'sua' || l === 'khong') return dat('sua');
    return khongNghe('Em chưa chắc ý anh chị.');
  }
  if (buoc === 'diachi') { var dc = t.replace(/^(dạ|địa chỉ( nhà)?( là)?|nhà tôi( ở| số)?|ở)\s+/i, '').trim(); if (dc.length < 6) return khongNghe('Địa chỉ còn ngắn quá.'); ST.diachi = dc.slice(0, 110); return dat(buocKe()); }
  r = H.cau(t, new Date(), buoc);
  var kq = ghep(r, buoc), ke = buocKe();
  if (!kq.co || (ke === buoc && !kq.bao)) return khongNghe('Em chưa hiểu câu đó.');
  dat(ke, kq.bao || (ke === 'tomtat' ? '' : 'Dạ.'));
};
function khongNghe(dau) {
  ST.hut++;
  ST.cau = dau + ' ' + hoi(ST.buoc) + (ST.hut >= 2 ? ' Anh chị có thể bấm nút chọn sẵn, gõ câu trả lời, hoặc bấm Chuyển sang nhập tay.' : ''); ve();
}
function muc(m) { if (m === 'diachi' && ST.noi !== 'nha') ST.noi = 'nha'; ST[m] = m === 'gio' ? null : ''; if (m === 'gio') ST.buoi = ''; dat(m); }
GN.sua = function (m) {
  if (m === 'noi') { if (ST.noi === 'nha') { ST.noi = 'coso'; ST.diachi = ''; dat(buocKe(), 'Em đổi sang làm tại cơ sở.'); } else { ST.noi = 'nha'; dat(buocKe(), 'Em đổi sang làm tại nhà, giá ' + giaNha() + '.'); } return; }
  ST.chon = null; ST.nghe = ''; muc(m);
};
GN.hoiSua = function () { ST.nghe = ''; ST.chon = null; dat('sua'); };
GN.lui = function () { var i = THU_TU.indexOf(ST.buoc), j = ST.buoc === 'tomtat' || ST.buoc === 'sua' ? THU_TU.length : i; ST.nghe = ''; ST.chon = null; while (--j >= 0) if (!(THU_TU[j] === 'diachi' && ST.noi !== 'nha')) break; if (j < 0) return dat('dv', 'Đây là câu đầu tiên.'); muc(THU_TU[j]); };
GN.huy = function () { tatNghe(); ST = moi(); ST.xong = true; ST.cau = 'Em đã hủy. Chưa có yêu cầu nào được gửi tới cơ sở.'; ve(); };
GN.lamLai = function () { ST = null; GN.mo(); };
GN.nhapTay = function () { tatNghe(); GN.chuyen = ST; ST = null; diToi('#/datlich'); };
/* Biểu mẫu nhập tay nhận lại những gì khách đã nói */
GN.dienForm = function () {
  var s = GN.chuyen; GN.chuyen = null; if (!s) return;
  function o(id) { return document.getElementById(id); }
  if (s.ten) o('ten').value = s.ten; if (s.sdt) o('sdt').value = s.sdt;
  var d = dvTheoId(s.dv); if (d) o('dichvu').value = d.ten; if (s.so) o('songuoi').value = s.so;
  if (s.noi === 'nha') { o('noilam').value = 'nha'; doiNoiLam(); o('diachikh').value = s.diachi; }
  if (s.ngay) { o('ngay').value = String(H.cachNgay(new Date(), H.tuISO(s.ngay))); taoGio(); }
  if (s.gio) o('gio').value = docG(s.gio);
  baoTin('Em đã điền những gì anh chị vừa nói. Anh chị kiểm lại rồi bấm gửi.' + (d ? '' : ' Dịch vụ chưa chọn, anh chị chọn giúp.'));
};
GN.gui = function () {
  if (ST.dang || ST.xong || buocKe() !== 'tomtat') return;
  var x = xetGio(); if (x) return dat('gio', x);
  var d = dvTheoId(ST.dv), g = ST.gio, n = H.tuISO(ST.ngay);
  var du = { ten: ST.ten, sdt: ST.sdt, dv: d.ten + (ST.noi === 'nha' ? ' (tại nhà)' : ''), ngay: ST.ngay, gio: hai(g.h) + ':' + hai(g.m), so: ST.so, ghichu: ghiChuNha(ST.noi === 'nha' ? ST.diachi : '', 'Đặt bằng giọng nói') };
  du.t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), g.h, g.m).getTime();
  if (trungLich(du.t)) return dat('gio', 'Anh chị đã có lịch đúng giờ này. Muốn thêm người, anh chị gọi cơ sở.');
  tatNghe(); ST.dang = true; ST.nghe = ''; ST.cau = 'Đang gửi yêu cầu tới cơ sở. Anh chị chờ một chút.'; ve();
  var phien = ST;
  guiLich(du, function (kq) {
    phien.dang = false;
    if (kq.ok) { phien.xong = true; phien.guiXong = true; try { localStorage.setItem('tt_ten', du.ten); localStorage.setItem('tt_sdt', du.sdt); } catch (e) {}
      phien.cau = kq.ma ? 'Yêu cầu đã được gửi thành công và đang chờ cơ sở xác nhận. Anh chị theo dõi tại mục Thông báo.' : 'Yêu cầu đã được gửi thành công và đang chờ cơ sở xác nhận. Cơ sở sẽ gọi hoặc nhắn Zalo cho anh chị.'; }
    else phien.cau = 'Em chưa nhận được báo gửi thành công. ' + (kq.loi ? kq.loi + ' ' : '') + 'Anh chị bấm Xác nhận và gửi để gửi lại, lịch không bị ghi trùng. Hoặc bấm Gọi cơ sở.';
    if (phien === ST && dangMo()) ve(); 
  });
};

/* ----- Nghe: app Android dùng hộp nghe của máy, web dùng trình duyệt ----- */
var NHAN_DANG = window.SpeechRecognition || window.webkitSpeechRecognition;
GN.coMic = function () { return coApp('nghe') || (!coApp('version') && !!NHAN_DANG); };
function tatNghe() { if (MAY) { var m = MAY; MAY = null; try { m.abort(); } catch (e) {} } if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} if (coApp('ngungDoc')) try { ThanhTungApp.ngungDoc(); } catch (e) {} hienNghe(false); }
function hienNghe(co) { var b = document.getElementById('gnmic'); if (b) b.classList.toggle('dangnghe', co); }
GN.noi = function () {
  if (!ST || ST.dang) return; if (MAY) { tatNghe(); return; } tatNghe();
  if (coApp('nghe')) { try { ThanhTungApp.nghe(); } catch (e) { loiMic('Máy chưa mở được phần nghe giọng nói.'); } return; }
  if (!NHAN_DANG) return loiMic('Trình duyệt này chưa nghe được giọng nói.');
  var m = new NHAN_DANG(), co = false; m.lang = 'vi-VN'; m.interimResults = false; m.maxAlternatives = 1; m.continuous = false;
  m.onresult = function (e) { if (MAY !== m) return; co = true; MAY = null; hienNghe(false); GN.nhan(e.results[0][0].transcript); };
  m.onerror = function (e) { if (MAY !== m) return; co = true; MAY = null; hienNghe(false); GN.ngheLoi(e.error); };
  m.onend = function () { if (MAY === m) { MAY = null; hienNghe(false); if (!co) GN.ngheLoi('no-speech'); } };
  MAY = m; hienNghe(true); try { m.start(); } catch (e) { MAY = null; hienNghe(false); loiMic('Chưa mở được micro.'); }
};
GN.ngheXong = function (t) { if (dangMo()) GN.nhan(t); };
GN.ngheLoi = function (ma) {
  if (!dangMo() || !ST || ST.dang || ST.xong || ma === 'aborted') return; ST.nghe = '';
  if (ma === 'not-allowed' || ma === 'service-not-allowed') return loiMic('Micro chưa được cho phép.');
  if (ma === 'network') return loiMic('Mất mạng nên em chưa nghe được.');
  if (ma === 'khongco') return loiMic('Máy này chưa có phần nghe giọng nói tiếng Việt.');
  khongNghe('Em chưa nghe được lời nào.');
};
function loiMic(t) { ST.cau = t + ' Anh chị gõ câu trả lời, bấm nút chọn sẵn, hoặc chuyển sang nhập tay. ' + hoi(ST.buoc); ve(); }
/* ----- Đọc: máy bật TalkBack thì để TalkBack đọc, app không đọc chồng ----- */
function doc() {
  if (coApp('doc')) { try { if (DOC && !mayTB()) ThanhTungApp.doc(ST.cau); } catch (e) {} return; }
  if (!DOC || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(ST.cau); u.lang = 'vi-VN'; speechSynthesis.speak(u); } catch (e) {}
}
GN.batDoc = function () { DOC = !DOC; if (!DOC) tatNghe(); ve(); };
GN.docLai = function () { ve(); };
GN.go = function () { var o = document.getElementById('gngo'), v = o ? o.value.trim() : ''; if (!v) { if (o) o.focus(); return; } tatNghe(); GN.nhan(v); };

/* ----- Vẽ trang ----- */
function nutGoiY() {
  if (ST.chon && ST.chon.length) return ST.chon;
  var k = ST.buoc, ds = [], d, i;
  if (k === 'dv') return dsDV().map(function (x) { return [x.ten + ', ' + x.gia, x.ten]; });
  if (k === 'ngay') { for (i = 0; i < 4; i++) { d = H.themNgay(new Date(), i); if (i === 0 && !hoatDong(new Date()).mo && new Date().getHours() >= CAI.gio_mo) continue; ds.push([docNgayDu(H.iso(d)).replace(/^./, function (c) { return c.toUpperCase(); }), d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear()]); } return ds; }
  if (k === 'so') return [['1 người', '1 người'], ['2 người', '2 người'], ['3 người', '3 người']];
  return [];
}
function dangMo() { return (location.hash || '').indexOf('#/noidatlich') === 0; }
GN.mo = function () { if (!ST || ST.xong) { ST = moi(); var tv = null; try { tv = docTV(); } catch (e) {} if (tv) { ST.ten = tv.ten; ST.sdt = H.sdtHopLe(tv.sdt) ? tv.sdt : ''; } ST.cau = 'Xin chào, em là trợ lý tự động của cơ sở Thanh Tùng, không phải nhân viên. ' + hoi('dv') + ' Anh chị có thể nói cả câu, ví dụ: bấm huyệt toàn thân, ba giờ chiều mai.'; }
  else if (!/^Mình làm tiếp/.test(ST.cau) && !ST.dang) { ST.nghe = ''; ST.cau = 'Mình làm tiếp lịch đang dở. ' + hoi(ST.buoc); }
  if (dangMo() && document.getElementById('gnkhung')) ve(); };
GN.trang = function () { GN.mo(); return thanhTren('Nói để đặt lịch') + '<div id="gnkhung">' + khung() + '</div>'; };
function khung() {
  var s = '<section class="the"><div id="gncau" tabindex="-1"' + (laCauLoi(ST.cau) ? ' class="noiloi"' : '') + '>' + (laCauLoi(ST.cau) ? '<b class="gnhoi">Cảnh báo.</b>' : '') + (ST.nghe ? '<p class="gnnghe">Em nghe được: “' + esc(ST.nghe) + '”.</p>' : '') + '<p class="gnhoi">' + esc(ST.cau) + '</p></div>';
  if (ST.dang) return s + '</section>';
  if (ST.xong) return s + (ST.guiXong ? '<a class="nut chinh" href="#/thongbao">Xem trạng thái trong Thông báo</a>' : '') + '<button class="nut phu" type="button" onclick="GN.lamLai()">Đặt lịch khác</button><a class="nut phu" href="tel:' + SDT + '">Gọi cơ sở: ' + SDT_DOC + '</a></section>';
  if (GN.coMic()) s += '<button class="nut chinh gnmic" id="gnmic" type="button" onclick="GN.noi()"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Bấm để nói</button>';
  if (ST.buoc === 'tomtat') s += '<button class="nut chinh" type="button" onclick="GN.gui()">Xác nhận và gửi</button><button class="nut phu" type="button" onclick="GN.hoiSua()">Sửa lại</button><button class="nut do" type="button" onclick="GN.huy()">Hủy, không gửi</button>';
  if (ST.buoc === 'sua') s += ['dv', 'noi', 'ngay', 'gio', 'so', 'ten', 'sdt'].concat(ST.noi === 'nha' ? ['diachi'] : []).map(function (k) { return '<button class="nut phu" type="button" onclick="GN.sua(\'' + k + '\')">' + (k === 'noi' ? (ST.noi === 'nha' ? 'Đổi sang làm tại cơ sở' : 'Đổi sang làm tại nhà, ' + giaNha()) : 'Sửa ' + TEN_MUC[k].toLowerCase()) + '</button>'; }).join('');
  var gy = nutGoiY(); if (gy.length) s += '<h2 class="gnh">Hoặc chọn sẵn</h2>' + gy.map(function (g) { return '<button class="nut phu" type="button" data-noi="' + esc(g[1]) + '" onclick="GN.nhan(this.getAttribute(\'data-noi\'))">' + esc(g[0]) + '</button>'; }).join('');
  s += '<label for="gngo">Hoặc gõ câu trả lời</label><input id="gngo" maxlength="300" autocomplete="off" onkeydown="if(event.key===\'Enter\')GN.go()"><div style="height:10px"></div><button class="nut phu" type="button" onclick="GN.go()">Trả lời bằng chữ</button></section>';
  s += '<section class="the"><h2>Cần giúp</h2><button class="nut phu" type="button" onclick="GN.docLai()">Nghe lại câu hỏi</button>' + (ST.buoc !== 'dv' ? '<button class="nut phu" type="button" onclick="GN.lui()">Quay lại câu trước</button>' : '') +
    '<button class="nut phu" type="button" onclick="GN.nhapTay()">Chuyển sang nhập tay</button><a class="nut phu" href="tel:' + SDT + '">Gọi cơ sở: ' + SDT_DOC + '</a>' +
    ((coApp('doc') ? !mayTB() : window.speechSynthesis) ? '<button class="nut phu" type="button" onclick="GN.batDoc()">' + (DOC ? 'Tắt giọng đọc' : 'Bật giọng đọc, khi không dùng TalkBack') + '</button>' : '') +
    (ST.buoc !== 'tomtat' ? '<button class="nut do" type="button" onclick="GN.huy()">Hủy, không đặt nữa</button>' : '') +
    '<p>' + (GN.coMic() ? 'Lời nói do dịch vụ nhận giọng nói của máy đổi thành chữ. App không lưu âm thanh. ' : '') + 'Trợ lý chỉ giúp đặt lịch, không chẩn đoán và không tư vấn bệnh.</p></section>';
  return s;
}
function ve() {
  var k = document.getElementById('gnkhung'); if (!k || !dangMo()) return;
  k.innerHTML = khung(); var c = document.getElementById('gncau'); window.scrollTo(0, 0); if (c) c.focus(); doc();
}
window.addEventListener('hashchange', function () { if (!dangMo()) tatNghe(); });
})();
