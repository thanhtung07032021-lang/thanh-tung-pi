# Tạo trang nghe thử "Nói để ghi khách" từ the/: sổ giả trong máy, không ghi vào Google Sheet thật, không gửi thư.
# Chạy từ gốc kho: python3 kiem-thu/tao-trang-thu-ghi-khach.py <thư mục ra>
import sys, os, re
ra = sys.argv[1]; os.makedirs(ra, exist_ok=True)
s = open('the/index.html', encoding='utf8').read()
def r(t, a, b, n=1):
    assert t.count(a) == n, (t.count(a), a[:60]); return t.replace(a, b)
GIA = '''<meta name="robots" content="noindex,nofollow">
<script>
/* TRANG NGHE THU: bo nho rieng trong RAM, mang gia, so khach gia. Khong gi toi Google Sheet hay may chu that. */
(function () {
  var kho = { tt_tv: '1', tt_nv: '2', tt_sdt: '0912345678', tt_ten: 'Quản lý (mẫu)', tt_email: 'thu@thu', tt_xacnhan: '1' }, ls = { getItem: function (k) { return k in kho ? kho[k] : null; }, setItem: function (k, v) { kho[k] = String(v); }, removeItem: function (k) { delete kho[k]; }, clear: function () { kho = {}; } };
  Object.defineProperty(window, 'localStorage', { value: ls, configurable: false });
  function Gia() { this.status = 0; this.responseText = ''; }
  Gia.prototype = { open: function (k, u) { this._u = u; }, setRequestHeader: function () {}, abort: function () {}, send: function () { var x = this; setTimeout(function () { if (x._u === 'thu-nhanlich') { x.status = 200; x.responseText = '{"ok":true}'; if (x.onload) x.onload(); } else if (x.onerror) x.onerror(); }, 300); } };
  window.XMLHttpRequest = Gia; window.fetch = function () { return Promise.reject(new Error('trang thu')); };
  if (navigator.sendBeacon) navigator.sendBeacon = function () { return false; };
  if (!location.hash) location.hash = '#/nhanvien/noi';
})();
</script>
'''
SO_GIA = '''
/* Trang thu: so khach gia trong may, gia lam them mac dinh, ten ky thuat vien mau */
GIA_LAM_THEM = { giachoi: 100, dsh: 100, dienxung: 50, gtm: 50 };
var _soGia = [{ dong: 3, ten: 'Khách mẫu 1', nv: 'Sinh', tm: 300, ck: '', ghichu: 'Bấm huyệt toàn thân' }, { dong: 4, ten: 'Khách mẫu 2', nv: 'Huy', tm: 300, ck: '', ghichu: 'Bấm huyệt toàn thân' }, { dong: 5, ten: 'Khách mẫu 3', nv: 'Huy', tm: 250, ck: '', ghichu: 'Hỗ trợ điều trị đau cổ vai gáy' }, { dong: 6, ten: 'Khách mẫu 4', nv: 'Huy', tm: '', ck: 300, ghichu: 'Bấm huyệt toàn thân' }];
/* Ngày cũ trong tháng: sổ mẫu sinh sẵn, mỗi ngày vài khách cho mỗi người */
function _soCu(iso) { var d = +iso.slice(8, 10), ds = [], nv = ['Hiển', 'Sinh', 'Đạt', 'Huy', 'Tùng']; nv.forEach(function (n, i) { for (var k = 0; k < (d * (i + 3)) % 4; k++) ds.push({ ten: 'Khách mẫu ' + d + '-' + i + '-' + k, nv: n, tm: 300, ck: '', ghichu: 'Bấm huyệt toàn thân' }); }); return ds; }
/* Sổ giả làm theo đúng quy tắc của Apps Script bản 3.8: chỉ quản lý xóa và sửa dòng cũ; nhân viên sửa dòng mình vừa ghi trong 10 phút; ngày cũ nhân viên chỉ nhận khách của mình. */
var _soNgay = {};
function _soCua(iso) { if (!_soNgay[iso]) _soNgay[iso] = iso === ngayISO() ? _soGia : _soCu(iso).map(function (x, i) { x.dong = i + 3; return x; }); return _soNgay[iso]; }
function _luc() { var v = new Date(Date.now() + 7 * 3600e3), p = function (n) { return ('0' + n).slice(-2); }; return p(v.getUTCDate()) + '/' + p(v.getUTCMonth() + 1) + '/' + v.getUTCFullYear() + ' ' + p(v.getUTCHours()) + ':' + p(v.getUTCMinutes()); }
soGoi = function (kieu, du, xong) {
  setTimeout(function () {
    var tr = String(du.ngay).slice(8, 10) + '.' + String(du.ngay).slice(5, 7), ds = _soCua(du.ngay), ql = (+localStorage.getItem('tt_nv') || 0) >= 2;
    var cu = !ql && du.ngay < ngayISO(), minh = String(du.nv || '').trim().toLowerCase();
    function tra(dong) { var d2 = ds.slice(); if (cu) d2 = d2.filter(function (r) { return minh && String(r.nv).trim().toLowerCase() === minh; }); xong(null, { ok: true, trang: tr, dong: dong, rieng: cu ? 1 : 0, ds: d2 }); }
    if (kieu === 'GET') return tra();
    if (du.lenh === 'xoa') { if (!ql) return xong('Chỉ quản lý được xóa dòng trong sổ. Bạn nhờ quản lý xóa giúp.'); for (var j = 0; j < ds.length; j++) if (ds[j].dong === du.dong) { ds.splice(j, 1); break; } return tra(); }
    if (du.dong) {
      var r0 = null; ds.forEach(function (x) { if (x.dong === du.dong) r0 = x; });
      if (!r0) return xong('Sổ vừa thay đổi, bạn tải lại sổ rồi thử lại.');
      if (!ql && !(r0._vua && Date.now() - r0._vua <= 600000)) return xong('Chỉ quản lý được sửa dòng đã ghi. Nhân viên chỉ sửa được dòng mình vừa ghi, trong 10 phút. Bạn nhờ quản lý sửa giúp.');
      for (var k in du) if (k !== 'tok') r0[k] = du[k]; return tra(du.dong);
    }
    var o = {}; for (var k2 in du) o[k2] = du[k2]; o.dong = ds.reduce(function (m, x) { return Math.max(m, x.dong || 2); }, 2) + 1; o._vua = Date.now(); o.ghiboi = 'Ghi bởi ' + (localStorage.getItem('tt_email') || '') + ' lúc ' + _luc(); ds.push(o); tra(o.dong);
  }, 150);
};
taiTenNV = function () { apTenNV(['Hiển', 'Sinh', 'Đạt', 'Huy', 'Tùng']); };
kiemNV = function (cb) { var q = +localStorage.getItem('tt_nv') || 0; if (cb) cb(q); };
taiDiem = function () { var o = document.getElementById('diem'); if (o) o.innerHTML = '<h2>Phiếu tích điểm</h2><p>Bạn có 7 điểm (số mẫu). Đủ 10 điểm đổi 1 lần giác hơi.</p>'; };
taiPhieu = function () { var o = document.getElementById('phieu'); if (o) o.innerHTML = '<h2>Phiếu liệu trình</h2><p>Chưa có phiếu liệu trình (mẫu).</p>'; };
/* Trang thu: doi quyen de xem thu */
window.thuMo = function (che, q) {
  q = q || 1; localStorage.setItem('tt_nv', String(q)); localStorage.setItem('tt_ten', q === 2 ? 'Quản lý (mẫu)' : 'Nhân viên (mẫu)');
  [].forEach.call(document.querySelectorAll('#thuquyen button[data-q]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-q') === q)); });
  var h = '#/nhanvien/' + che; if (location.hash === h) veTrang(); else location.hash = h;
  setTimeout(function () { var t = document.querySelector('#noidung h1, #noidung h2'); if (t) { t.setAttribute('tabindex', '-1'); t.focus(); } }, 400);
};
/* Mở từ đường dẫn có ?trang=lich (nếu trang chứa chuyển được) */
try { var _q = /[?&]trang=(lich|noi|so|quanly)/.exec(location.search) || /trang=(lich|noi|so|quanly)/.exec(location.hash); if (_q) setTimeout(function () { thuMo(_q[1]); }, 300); } catch (e) {}
window.thuQuyen = function (q) {
  localStorage.setItem('tt_nv', String(q)); localStorage.setItem('tt_ten', q === 2 ? 'Quản lý (mẫu)' : q === 1 ? 'Nhân viên (mẫu)' : 'Khách thành viên (mẫu)');
  [].forEach.call(document.querySelectorAll('#thuquyen button'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-q') === q)); });
  if (location.hash === (q ? '#/nhanvien/noi' : '#/taikhoan')) veTrang(); else location.hash = q ? '#/nhanvien/noi' : '#/taikhoan';
};
chuaXacNhan = function () { return false; };
/* Lịch hẹn giả trong máy: đặt lịch hộ và xác nhận chỉ đổi bộ nhớ của trang thử, không vào Google Lịch thật. */
diaChiNhanLich = function () { return 'thu-nhanlich'; };
var _lich = (function () { var n = new Date(), ds = [], mau = [[0, 2, 'Khách mẫu A', '1', 'cho'], [0, 2, 'Khách mẫu B', '2', 'xacnhan'], [1, 0, 'Khách mẫu C', '1', 'xacnhan']];
  mau.forEach(function (m, i) { var d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + m[0] + 1, 9 + m[1], 0); ds.push({ id: 'mau' + i, ten: m[2], sdt: '0900000000', dv: 'Bấm huyệt toàn thân', gio: hai(d.getHours()) + ':00', so: m[3], ghichu: '', t: d.getTime(), trangthai: m[4], nguoiXN: m[4] === 'xacnhan' ? 'Huy' : '' }); }); return ds; })();
goiFS = function (kieu, duong, du, xong) {
  setTimeout(function () {
    if (/:runQuery$/.test(duong)) return xong(null, _lich.slice().sort(function (a, b) { return a.t - b.t; }).map(function (l) { var f = {}; for (var k in l) if (k !== 'id') f[k] = veFS(l[k]); return { document: { name: 'lichhen/' + l.id, fields: f } }; }));
    var m = /lichhen[?]documentId=([A-Za-z0-9]+)/.exec(duong);
    if (kieu === 'POST' && m) { var l = { id: m[1] }; for (var k in du.fields) { var v = du.fields[k]; l[k] = 'integerValue' in v ? +v.integerValue : v.stringValue; } _lich.push(l); return xong(null, {}); }
    var m2 = /lichhen[/]([A-Za-z0-9]+)[?]/.exec(duong);
    if (kieu === 'PATCH' && m2) { _lich.forEach(function (l) { if (l.id === m2[1]) for (var k in du.fields) { var v = du.fields[k]; l[k] = 'integerValue' in v ? +v.integerValue : v.stringValue; } }); return xong(null, {}); }
    var mk = /^(ktv|nhanvien|dnnv)[/]([^?]+)/.exec(duong), bo = mk ? (mk[1] === 'ktv' ? _ktvG : mk[1] === 'dnnv' ? _dnGia : _nvG) : null;
    if (kieu === 'GET' && mk) { var g0 = bo[decodeURIComponent(mk[2])]; return g0 ? xong(null, { fields: goiTruong(g0) }) : xong('Không tìm thấy.', null, 404); }
    if (kieu === 'GET' && /^(ktv|nhanvien)[?]/.test(duong)) { var b2 = /^ktv/.test(duong) ? _ktvG : _nvG; return xong(null, { documents: Object.keys(b2).map(function (k) { return { name: 'x/' + k, fields: goiTruong(b2[k]) }; }) }); }
    if (kieu === 'PATCH' && mk) { var key = decodeURIComponent(mk[2]); if (/exists=false/.test(duong) && bo[key]) return xong('Dữ liệu vừa thay đổi.', null, 409); var o = /updateMask/.test(duong) && bo[key] ? bo[key] : {}; for (var k3 in du.fields) o[k3] = tuFS(du.fields[k3]); bo[key] = o; return xong(null, {}); }
    if (kieu === 'DELETE' && mk) { delete bo[decodeURIComponent(mk[2])]; return xong(null, {}); }
    xong(null, {});
  }, 150);
};
var _dnGia = {}, _tkGia = {}, _tkCuoi = '';
/* Tài khoản đăng nhập giả: tạo, đổi tên hiển thị, đăng nhập chỉ trong bộ nhớ trang thử, không tạo tài khoản Firebase thật. */
goiFB = function (lenh, du, xong) { setTimeout(function () {
  if (lenh === 'signUp') { if (_tkGia[du.email]) return xong('Email này đã có tài khoản. Bạn chọn Đăng nhập.'); var uid = 'u' + Math.random().toString(36).slice(2, 10); _tkGia[du.email] = { mk: du.password, uid: uid }; _tkCuoi = du.email; return xong(null, { idToken: 'gia', localId: uid, refreshToken: 'gia' }); }
  if (lenh === 'update') { if (_tkCuoi && _tkGia[_tkCuoi]) _tkGia[_tkCuoi].dn = du.displayName; return xong(null, {}); }
  if (lenh === 'signInWithPassword') { var t = _tkGia[du.email]; if (!t || t.mk !== du.password) return xong('Email hoặc mật khẩu chưa đúng.'); return xong(null, { email: du.email, displayName: t.dn || '', refreshToken: 'gia' }); }
  xong('Trang thử không đăng nhập thật.'); }, 150); };
docCongKhai = function (duong, xong) { setTimeout(function () { var m = /^dnnv[/](.+)$/.exec(duong), v = m && _dnGia[m[1]]; if (!v) return xong('khong'); xong(null, { fields: goiTruong(v) }); }, 150); };
var _ktvG = { hien: { ten: 'Hiển', sdt: '0900000011', ngayThem: '01/12/2026' }, sinh: { ten: 'Sinh', ngayThem: '01/12/2026' } }, _nvG = {};
congDiemTuSo = function (du, nv, xong) { xong('Trang thử nên không cộng điểm.'); };
veTrang();
vuaChuTab();'''
s = re.sub(r'<link rel="manifest"[^>]*>', '', s)
s = s.replace("'anh/", "'../the/anh/").replace('"anh/', '"../the/anh/')
for f in ['qrcode.js', 'giong-noi.js', 'ghi-khach-noi.js']:
    s = r(s, '<script src="' + f + '"></script>', '<script src="../the/' + f + '"></script>') if f != 'ghi-khach-noi.js' else r(s, '<script src="' + f + '"></script>', '<script src="ghi-khach-noi.js"></script>')
s = s.replace('<script src="jsQR.js"></script>', '<script src="../the/jsQR.js"></script>')
i = s.index('<head>') + 6; s = s[:i] + '\n' + GIA + s[i:]
s = r(s, '<div id="noidung"></div>', '<p id="baothu" style="margin:0;padding:12px 16px;background:#FFF1CC;color:#4A3500;font-weight:700">Trang nghe thử. Không ghi gì vào sổ khách thật, không gửi thư.</p><div id="thuquyen" role="group" aria-label="Xem thử với quyền" style="padding:8px 16px;background:#FFF8E1"><p style="margin:0 0 6px;font-weight:700">Xem thử với quyền:</p><button class="nut phu" type="button" data-q="2" aria-pressed="true" onclick="thuQuyen(2)">Quản lý</button><button class="nut phu" type="button" data-q="1" aria-pressed="false" onclick="thuQuyen(1)">Nhân viên</button><button class="nut phu" type="button" data-q="0" aria-pressed="false" onclick="thuQuyen(0)">Thành viên</button><p style="margin:10px 0 6px;font-weight:700">Mở thẳng trang của nhân viên:</p><button class="nut chinh" type="button" onclick="thuMo(\'lich\')">Lịch hẹn, đặt lịch cho khách</button><button class="nut phu" type="button" onclick="thuMo(\'noi\')">Nói để ghi khách</button><button class="nut phu" type="button" onclick="thuMo(\'so\')">Sổ khách hôm nay</button><button class="nut phu" type="button" onclick="thuMo(\'quanly\', 2)">Thêm nhân viên, quyền quản lý</button></div>\n<div id="noidung"></div>')
s = r(s, '\nveTrang();\nvuaChuTab();', SO_GIA)
g = open('the/ghi-khach-noi.js', encoding='utf8').read()
g = r(g, "'Đã ghi ' + ten + ' vào sổ ngày '", "'Thử thành công, không ghi vào sổ thật. Ở bản thật, em sẽ nói: Đã ghi ' + ten + ' vào sổ ngày '")
open(ra + '/index.html', 'w', encoding='utf8').write(s); open(ra + '/ghi-khach-noi.js', 'w', encoding='utf8').write(g)
print('ok', ra)
