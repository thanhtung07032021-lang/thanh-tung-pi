/**
 * Sổ khách Thanh Tùng (bản 3.8) - nhận dữ liệu từ Màn hình nhân viên (app và web), ghi vào Google Sheet sổ khách.
 * Chỉ nhận khi người gửi là nhân viên đã xác nhận email hoặc chủ cơ sở (kiểm bằng Firebase).
 * Mọi yêu cầu đi bằng POST, mã đăng nhập nằm trong nội dung, không nằm trong địa chỉ web.
 * lenh: 'doc' đọc sổ một ngày; 'xoa' xóa một dòng; không có lenh là ghi mới hoặc sửa dòng (có dong).
 * Bản 3.8: dòng ghi mới có bao = 1 (từ trang Nói để ghi khách) thì gửi một thư báo vào Gmail của chủ (người chạy Apps Script).
 * Mỗi tháng một file: tháng mới chưa có file thì tự chép từ file tháng 12/2026 và xóa dữ liệu cũ.
 *
 * Bản chép lưu trong kho. Bản đang chạy nằm trong dự án Apps Script "So khach Thanh Tung ban 3.6" trên Drive của chủ cơ sở.
 * Sửa ở đây xong phải dán vào Apps Script và Triển khai > Quản lý bản triển khai > Sửa > Phiên bản mới, giữ nguyên địa chỉ web.
 * Không đưa mật khẩu hay khóa ký app vào tệp này. FB_KEY là khóa web Firebase, vốn đã công khai trong trang web.
 */
var SO_MAU = '1_wn4CVETc6BCfxr088YS1KRdv4g3nHXnkTz5Y9RR73Q'; // Sổ khách tháng 12-2026 (file mẫu)
var THANG_MAU = '2026-12';
var FB_KEY = 'AIzaSyA-spRRT5pavRoDfN57ZEFM7acEHoAC_g4';
var CHU_UID = 'EPIOJ1vyBZVkcJpvOWGOviNlR703';
var FS = 'https://firestore.googleapis.com/v1/projects/thanhtungapp/databases/(default)/documents/';
var COT = ['ten', 'hap', 'dichvu', 'combo', 'gtm', 'dienxung', 'giachoi', 'dsh', 'nv', 'tm', 'ck', 'sdt', 'diachi', 'namsinh', 'benhly', 'ghichu'];
var COT_SO = ['hap', 'dichvu', 'combo', 'gtm', 'dienxung', 'giachoi', 'dsh', 'tm', 'ck'];

function traVe(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* Trả về email người gửi (lấy từ mã đăng nhập, không tin dữ liệu app gửi) nếu là chủ hoặc nhân viên đã xác nhận email; không phải thì trả về ''. */
function laNhanVien(tok) {
  if (!tok) return '';
  var c = CacheService.getScriptCache(), k = 'nv3_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tok));
  var nho = c.get(k); if (nho) return nho === '0' ? '' : nho;
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FB_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: tok }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return '';
  var u = (JSON.parse(r.getContentText()).users || [])[0]; if (!u) return '';
  var ok = u.localId === CHU_UID;
  if (!ok && u.email && u.emailVerified === true) {
    var f = UrlFetchApp.fetch(FS + 'nhanvien/' + encodeURIComponent(String(u.email).toLowerCase()), { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
    ok = f.getResponseCode() === 200;
  }
  var email = ok ? String(u.email || ('chu:' + u.localId)).toLowerCase() : '';
  c.put(k, email || '0', 600);
  return email;
}

function fileThang(ym) {
  if (ym === THANG_MAU) return SpreadsheetApp.openById(SO_MAU);
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('so_' + ym);
  if (id) return SpreadsheetApp.openById(id);
  var y = +ym.slice(0, 4), m = +ym.slice(5, 7), mm = ('0' + m).slice(-2);
  var mau = DriveApp.getFileById(SO_MAU);
  var moi = mau.makeCopy('Sổ khách tháng ' + mm + '-' + y + ' - Thanh Tùng');
  var ss = SpreadsheetApp.openById(moi.getId());
  var soNgay = new Date(y, m, 0).getDate();
  ss.getSheets().forEach(function (sh) {
    var t = sh.getName(), g = /^(\d\d)\.\d\d$/.exec(t);
    if (!g) return;
    var d = +g[1];
    if (d > soNgay) { ss.deleteSheet(sh); return; }
    sh.setName(g[1] + '.' + mm);
    sh.getRange('B3:Q42').clearContent();
    sh.getRange('A1').setValue('Danh sách khách hàng ' + g[1] + '.' + mm);
  });
  var tk = ss.getSheetByName('TỔNG KẾT');
  if (tk) {
    tk.getRange('A1').setValue('TỔNG KẾT THÁNG ' + mm + '/' + y + ' - tự cộng từ các trang ngày, không cần gõ');
    var nhan = []; for (var d = 1; d <= 31; d++) nhan.push([d <= soNgay ? "'" + ('0' + d).slice(-2) + '.' + mm : '']);
    tk.getRange('A3:A33').setValues(nhan);
  }
  p.setProperty('so_' + ym, moi.getId());
  return ss;
}

function trangNgay(iso) {
  var ym = iso.slice(0, 7), ten = iso.slice(8, 10) + '.' + iso.slice(5, 7);
  var ss = fileThang(ym), sh = ss.getSheetByName(ten);
  if (!sh) throw new Error('Không có trang ' + ten);
  return { ss: ss, sh: sh, ten: ten };
}

function docNgay(sh) {
  var v = sh.getRange('B3:Q42').getValues(), gc = sh.getRange('B3:B42').getNotes(), ds = [];
  v.forEach(function (r, i) { if (String(r[0]).trim()) { var o = { dong: i + 3, ghiboi: gc[i][0] || '' }; COT.forEach(function (c, j) { o[c] = r[j]; }); ds.push(o); } });
  return ds;
}

/* Bản 3.8: thư báo khách mới cho chủ. Gửi lỗi thì bỏ qua, sổ vẫn ghi xong. Gmail thường cho gửi 100 thư mỗi ngày. */
function baoChu(t, hang, ds, nguoi, luc) {
  try {
    var o = {}; COT.forEach(function (c, i) { o[c] = hang[i]; });
    var tien = (+o.tm || 0) + (+o.ck || 0), tm = 0, ck = 0, cua = 0;
    ds.forEach(function (r) { tm += +r.tm || 0; ck += +r.ck || 0; if (String(r.nv).trim() === String(o.nv).trim()) cua++; });
    var them = [['giachoi', 'giác hơi'], ['dsh', 'điện sinh học'], ['dienxung', 'điện xung'], ['gtm', 'chạy giãn tĩnh mạch']]
      .filter(function (x) { return +o[x[0]]; }).map(function (x) { return x[1] + (+o[x[0]] > 1 ? ' ' + o[x[0]] + ' lần' : ''); });
    var ten = String(o.ten).replace(/^'/, ''), dv = String(o.ghichu || '').replace(/^'/, '');
    var tieuDe = 'Sổ khách ' + t.ten + ': ' + ten + ', ' + (o.nv || 'không ghi người làm') + ' làm, ' + tien + ' nghìn';
    var tho = [
      'Khách mới vừa ghi vào sổ ngày ' + t.ten + ', lúc ' + luc + '.', '',
      'Khách: ' + ten,
      'Dịch vụ: ' + (dv || 'không ghi') + (them.length ? ', làm thêm ' + them.join(', ') : '') + (+o.combo ? ', khách combo' : ''),
      'Người làm: ' + (o.nv || 'không ghi'),
      'Tiền: ' + tien + ' nghìn' + (+o.ck && +o.tm ? ' (tiền mặt ' + o.tm + ', chuyển khoản ' + o.ck + ')' : +o.ck ? ', chuyển khoản' : tien ? ', tiền mặt' : ''),
      'Ghi bởi tài khoản: ' + nguoi, '',
      'Cả ngày đến giờ: ' + ds.length + ' khách, tiền mặt ' + tm + ' nghìn, chuyển khoản ' + ck + ' nghìn, cộng ' + (tm + ck) + ' nghìn.',
      'Khách của ' + (o.nv || 'người này') + ' hôm nay: ' + cua + '.', '',
      'Sổ ngày ' + t.ten + ': ' + t.ss.getUrl() + '#gid=' + t.sh.getSheetId()
    ].join('\n');
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), tieuDe, tho, { name: 'Sổ khách Thanh Tùng' });
  } catch (e) {}
}

function doGet(e) {
  return traVe({ ok: false, loi: 'Bạn cập nhật app hoặc tải lại trang web để dùng sổ bản mới.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    var nguoi = laNhanVien(d.tok);
    if (!nguoi) return traVe({ ok: false, loi: 'Tài khoản này chưa có quyền nhân viên, hoặc chưa xác nhận email.' });
    if (!/^\d{4}-\d\d-\d\d$/.test(d.ngay || '')) return traVe({ ok: false, loi: 'Thiếu ngày.' });
    if (d.lenh === 'doc') {
      var t0 = trangNgay(d.ngay);
      return traVe({ ok: true, trang: t0.ten, ds: docNgay(t0.sh), link: t0.ss.getUrl() + '#gid=' + t0.sh.getSheetId() });
    }
    lock.waitLock(20000);
    var t = trangNgay(d.ngay), sh = t.sh;
    var dong = +d.dong || 0;
    if (d.lenh === 'xoa') {
      if (dong < 3 || dong > 42) return traVe({ ok: false, loi: 'Dòng không hợp lệ.' });
      var tenCu = String(sh.getRange(dong, 2).getValue()).trim();
      if (String(d.ten || '').trim() && tenCu !== String(d.ten).trim()) return traVe({ ok: false, loi: 'Sổ vừa thay đổi, bạn tải lại sổ rồi thử lại.' });
      sh.getRange(dong, 2, 1, COT.length).clearContent();
      sh.getRange(dong, 2).clearNote();
      SpreadsheetApp.flush();
      return traVe({ ok: true, trang: t.ten, ds: docNgay(sh) });
    }
    if (!String(d.ten || '').trim()) return traVe({ ok: false, loi: 'Thiếu tên khách.' });
    // Bản 3.7: tiền và dịch vụ phải là số không âm, tránh ghi chữ lạ (NaN) vào sổ.
    for (var s = 0; s < COT_SO.length; s++) {
      var g = d[COT_SO[s]];
      if (g !== '' && g != null && !(isFinite(+g) && +g >= 0)) return traVe({ ok: false, loi: 'Tiền hoặc dịch vụ không đúng. Bạn chỉ gõ số.' });
    }
    if (dong) {
      if (dong < 3 || dong > 42) return traVe({ ok: false, loi: 'Dòng không hợp lệ.' });
    } else {
      var ten = sh.getRange('B3:B42').getValues();
      for (var i = 0; i < ten.length; i++) if (!String(ten[i][0]).trim()) { dong = i + 3; break; }
      if (!dong) return traVe({ ok: false, loi: 'Trang ' + t.ten + ' đã đủ 40 khách.' });
    }
    var hang = COT.map(function (c) {
      var v = d[c];
      if (COT_SO.indexOf(c) >= 0) return (v === '' || v == null || +v === 0) ? '' : +v;
      if (c === 'sdt') return v ? "'" + String(v).replace(/[^\d]/g, '') : '';
      var s = v == null ? '' : String(v).slice(0, 300);
      return /^[=+\-@]/.test(s) ? "'" + s : s;
    });
    sh.getRange(dong, 2, 1, COT.length).setValues([hang]);
    // Ghi chú ở ô tên: ai ghi (email từ mã đăng nhập) và lúc nào, để chủ xem việc từng người. Không đổi bố cục cột.
    var o2 = sh.getRange(dong, 2), luc = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'), cu = d.dong ? o2.getNote() : '';
    o2.setNote((cu ? cu + '\n' : '') + (d.dong ? 'Sửa bởi ' : 'Ghi bởi ') + nguoi + ' lúc ' + luc);
    SpreadsheetApp.flush();
    var dsMoi = docNgay(sh);
    if (!d.dong && +d.bao === 1) baoChu(t, hang, dsMoi, nguoi, luc);
    return traVe({ ok: true, dong: dong, trang: t.ten, ds: dsMoi });
  } catch (err) {
    return traVe({ ok: false, loi: String(err.message || err) });
  } finally { try { lock.releaseLock(); } catch (e2) {} }
}
