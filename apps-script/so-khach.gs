/**
 * Sổ khách Thanh Tùng (bản 3.9.1) - nhận dữ liệu từ Màn hình nhân viên (app và web), ghi vào Google Sheet sổ khách.
 * Chỉ nhận khi người gửi là nhân viên đã xác nhận email hoặc chủ cơ sở (kiểm bằng Firebase).
 * Mọi yêu cầu đi bằng POST, mã đăng nhập nằm trong nội dung, không nằm trong địa chỉ web.
 * lenh: 'doc' đọc sổ một ngày; 'xoa' xóa một dòng; không có lenh là ghi mới hoặc sửa dòng (có dong).
 * Bản 3.8, phân quyền: chỉ chủ và tài khoản Quản trị được xóa dòng và sửa dòng cũ. Nhân viên chỉ sửa được dòng chính mình vừa ghi, trong 10 phút, để sửa chỗ gõ nhầm.
 *   Nhân viên đọc sổ hôm nay thì thấy cả ngày; đọc ngày cũ thì chỉ nhận dòng của kỹ thuật viên gửi kèm (nv), không có đường dẫn Sheet.
 * Bản 3.8: dòng ghi mới có bao = 1 (từ trang Nói để ghi khách) thì gửi một thư báo vào Gmail của chủ.
 * Bản 3.8.1: thư báo nhờ dự án "Nhận lịch app Thanh Tùng" gửi giùm (dự án đó đã có quyền gửi thư), nên dự án này không cần quyền gửi thư.
 * Bản 3.8.2: không cần khóa. Sổ khách chỉ báo cho Nhận lịch ngày và số dòng vừa ghi; Nhận lịch tự đọc dòng đó trong sổ rồi gửi thư.
 *   Để Nhận lịch tìm được tệp của các tháng sau, Sổ khách ghi tháng và mã tệp vào trang ẩn _SoThang của tệp mẫu tháng 12/2026.
 * Bản 3.9.1 (anh Tùng chọn 01/01/2027): khách mới thì báo thêm vào nhóm Telegram: tên, dịch vụ, người làm, tiền. Không gửi số điện thoại, bệnh lý, ghi chú riêng.
 *   Mã bot (TG_TOKEN) và mã nhóm (TG_CHAT) chỉ nằm trong Thuộc tính tập lệnh, không ghi vào tệp này. Chưa có mã thì bỏ qua, sổ vẫn chạy. Nối nhóm: chạy noiTelegram một lần.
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
var NHAN_LICH = 'https://script.google.com/macros/s/AKfycbzAdl70zMY0kLKM2J-Q88hZASaR_jvXuxxL5yfUKJ9AVgEBYHMuASrN4mT1VDCWXPJq/exec'; // dự án Nhận lịch, gửi thư giùm

var LA_QL = false; // laNhanVien đặt: true khi là chủ hoặc tài khoản Quản trị

/* Nhân viên chỉ được sửa dòng mà chính tài khoản mình ghi, trong 10 phút sau khi ghi (ghi chú ô tên: "Ghi bởi email lúc dd/MM/yyyy HH:mm"). */
function vuaGhi(note, nguoi) {
  var m = /^Ghi bởi (\S+) lúc (\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)/.exec(String(note || ''));
  if (!m || m[1].toLowerCase() !== String(nguoi).toLowerCase()) return false;
  var luc = Date.UTC(+m[4], +m[3] - 1, +m[2], +m[5] - 7, +m[6]); // giờ Việt Nam là UTC+7
  var cach = Date.now() - luc;
  return cach >= -60000 && cach <= 10 * 60000;
}

function traVe(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* Trả về email người gửi (lấy từ mã đăng nhập, không tin dữ liệu app gửi) nếu là chủ hoặc nhân viên đã xác nhận email; không phải thì trả về ''. */
function laNhanVien(tok) {
  LA_QL = false;
  if (!tok) return '';
  var c = CacheService.getScriptCache(), k = 'nv4_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tok));
  var nho = c.get(k); if (nho) { if (nho === '0') return ''; LA_QL = nho.charAt(0) === '2'; return nho.slice(2); }
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FB_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: tok }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return '';
  var u = (JSON.parse(r.getContentText()).users || [])[0]; if (!u) return '';
  var ok = u.localId === CHU_UID, ql = ok;
  // Bản 3.8: tài khoản nhân viên đăng nhập bằng số điện thoại và mã 6 số (không có email thật). Chỉ nhận khi hồ sơ nhanvien ghi đúng uid.
  if (!ok && u.email && /^nv\d{9,11}\.\d{1,3}@thanhtung07032021-lang\.github\.io$/.test(String(u.email).toLowerCase())) {
    var f2 = UrlFetchApp.fetch(FS + 'nhanvien/' + encodeURIComponent(String(u.email).toLowerCase()), { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
    if (f2.getResponseCode() === 200) { try { var fl2 = JSON.parse(f2.getContentText()).fields || {}; ok = !!(fl2.uid && fl2.uid.stringValue === u.localId); } catch (e) { ok = false; } }
    ql = false;
  } else if (!ok && u.email && u.emailVerified === true) {
    var f = UrlFetchApp.fetch(FS + 'nhanvien/' + encodeURIComponent(String(u.email).toLowerCase()), { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
    ok = f.getResponseCode() === 200;
    if (ok) { try { var fl = JSON.parse(f.getContentText()).fields || {}; ql = !!(fl.vaiTro && fl.vaiTro.stringValue === 'quantri'); } catch (e) { ql = false; } }
  }
  var email = ok ? String(u.email || ('chu:' + u.localId)).toLowerCase() : '';
  LA_QL = !!(email && ql);
  c.put(k, email ? (LA_QL ? '2|' : '1|') + email : '0', 600);
  return email;
}

/* Bản 3.8.3: tháng này đã có tệp sổ chưa. */
function coSoThang(ym) { return ym === THANG_MAU || !!PropertiesService.getScriptProperties().getProperty('so_' + ym); }

/* Bản 3.8.3: chủ chạy tay trong trình soạn để tạo sẵn sổ tháng sau. Đã có rồi thì không tạo thêm. */
function taoSoThangSau() {
  var h = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM').split('-'), y = +h[0], m = +h[1] + 1;
  if (m > 12) { m = 1; y++; }
  var ym = y + '-' + ('0' + m).slice(-2), lock = LockService.getScriptLock();
  lock.waitLock(60000);
  try { var co = coSoThang(ym), ss = fileThang(ym); Logger.log((co ? 'Đã có sẵn: ' : 'Vừa tạo: ') + ss.getName() + ' ' + ss.getUrl()); }
  finally { lock.releaseLock(); }
}

/* Người gọi phải đang giữ khóa nếu tháng chưa có tệp (xem doPost, taoSoThangSau). */
function fileThang(ym) {
  if (ym === THANG_MAU) return SpreadsheetApp.openById(SO_MAU);
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('so_' + ym);
  if (id) { danhMucSo(ym, id); return SpreadsheetApp.openById(id); }
  var y = +ym.slice(0, 4), m = +ym.slice(5, 7), mm = ('0' + m).slice(-2);
  var mau = DriveApp.getFileById(SO_MAU);
  var moi = mau.makeCopy('Sổ khách tháng ' + mm + '-' + y + ' - Thanh Tùng');
  var ss = SpreadsheetApp.openById(moi.getId());
  var dmCu = ss.getSheetByName(TRANG_DANH_MUC); if (dmCu) ss.deleteSheet(dmCu); // trang danh mục chỉ nằm ở tệp mẫu
  var soNgay = new Date(y, m, 0).getDate();
  ss.getSheets().forEach(function (sh) {
    var t = sh.getName(), g = /^(\d\d)\.\d\d$/.exec(t);
    if (!g) return;
    var d = +g[1];
    if (d > soNgay) { ss.deleteSheet(sh); return; }
    sh.setName(g[1] + '.' + mm);
    sh.getRange('B3:Q42').clearContent().clearNote();
    sh.getRange('A1').setValue('Danh sách khách hàng ' + g[1] + '.' + mm);
  });
  var tk = ss.getSheetByName('TỔNG KẾT');
  if (tk) {
    tk.getRange('A1').setValue('TỔNG KẾT THÁNG ' + mm + '/' + y + ' - tự cộng từ các trang ngày, không cần gõ');
    var nhan = []; for (var d = 1; d <= 31; d++) nhan.push([d <= soNgay ? "'" + ('0' + d).slice(-2) + '.' + mm : '']);
    tk.getRange('A3:A33').setValues(nhan);
  }
  p.setProperty('so_' + ym, moi.getId());
  danhMucSo(ym, moi.getId());
  return ss;
}

/* Bản 3.8.2: ghi tháng và mã tệp sổ vào trang ẩn _SoThang của tệp mẫu, để dự án Nhận lịch đọc được khi gửi thư báo. Lỗi thì bỏ qua. */
var TRANG_DANH_MUC = '_SoThang';
function danhMucSo(ym, id) {
  try {
    var c = CacheService.getScriptCache(), k = 'dm_' + ym;
    if (c.get(k) === id) return;
    var mau = SpreadsheetApp.openById(SO_MAU), dm = mau.getSheetByName(TRANG_DANH_MUC);
    if (!dm) { dm = mau.insertSheet(TRANG_DANH_MUC); dm.getRange('A1:B1').setValues([['Tháng', 'Mã tệp sổ khách (Sổ khách tự ghi, không sửa tay)']]); dm.hideSheet(); }
    var v = dm.getRange('A1:B200').getValues(), co = -1, trong = -1;
    for (var i = 1; i < v.length; i++) {
      if (String(v[i][0]).replace(/^'/, '').trim() === ym) { co = i; break; }
      if (trong < 0 && !String(v[i][0]).trim()) trong = i;
    }
    if (co >= 0) { if (String(v[co][1]).trim() !== id) dm.getRange(co + 1, 2).setValue(id); }
    else if (trong >= 0) dm.getRange(trong + 1, 1, 1, 2).setValues([["'" + ym, id]]);
    c.put(k, id, 21600);
  } catch (e) {}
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

/* Bản 3.8.2: báo cho dự án Nhận lịch ngày và số dòng vừa ghi. Nhận lịch tự đọc dòng trong sổ rồi gửi thư cho chủ. Gọi lỗi thì bỏ qua, sổ vẫn ghi. */
function baoChu(ngay, dong) {
  try {
    if (/^\d{4}-\d\d$/.test(ngay.slice(0, 7)) && ngay.slice(0, 7) !== THANG_MAU) {
      var id = PropertiesService.getScriptProperties().getProperty('so_' + ngay.slice(0, 7));
      if (id) danhMucSo(ngay.slice(0, 7), id);
    }
    UrlFetchApp.fetch(NHAN_LICH, { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ lenh: 'baothu', ngay: ngay, dong: dong }) });
  } catch (e) {}
}

/* Bản 3.9.1: báo khách mới vào nhóm Telegram. Lỗi hay chưa nối thì bỏ qua, sổ vẫn ghi. */
var TEN_THEM = { gtm: 'Giãn tĩnh mạch', dienxung: 'Điện xung', giachoi: 'Giác hơi', dsh: 'Điện sinh học' };
function tinKhachMoi(d, gio) {
  // Ghi chú có thể chứa chuyện riêng của khách, nên chỉ lấy phần đầu khi đúng là tên dịch vụ.
  var dv = [], dau = String(d.ghichu || '').split('.')[0].trim();
  if (+d.dichvu) dv.push(/^(Bấm huyệt|Hỗ trợ điều trị|Châm cứu|Vật lý trị liệu|Dịch vụ (làm )?tại nhà)[^0-9,;:]{0,50}$/.test(dau) ? dau : 'Dịch vụ chính');
  Object.keys(TEN_THEM).forEach(function (k) { if (+d[k]) dv.push(TEN_THEM[k] + (+d[k] > 1 ? ' ' + (+d[k]) + ' lần' : '')); });
  var tm = +d.tm || 0, ck = +d.ck || 0, tien = [];
  if (tm) tien.push(tm + ' nghìn tiền mặt'); if (ck) tien.push(ck + ' nghìn chuyển khoản');
  if (+d.combo) tien.unshift('Combo, đã trả trước');
  return 'Khách mới, ' + gio + '\n' + String(d.ten).slice(0, 60) + '\n' + (dv.join(', ') || 'Chưa ghi dịch vụ') + '\n' + (d.nv ? 'Người làm: ' + String(d.nv).slice(0, 40) : 'Chưa chọn người làm') + '\n' + (tien.join(', ') || 'Chưa ghi tiền');
}
function goiTelegram(ten, du) {
  var ma = PropertiesService.getScriptProperties().getProperty('TG_TOKEN'); if (!ma) return null;
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + ma.trim() + '/' + ten, { method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify(du || {}) });
  return JSON.parse(r.getContentText());
}
function baoTelegram(d) {
  try {
    var nhom = PropertiesService.getScriptProperties().getProperty('TG_CHAT'); if (!nhom) return;
    goiTelegram('sendMessage', { chat_id: nhom, text: tinKhachMoi(d, Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm')) });
  } catch (e) {}
}
/* Chạy tay một lần, sau khi đã thêm bot vào nhóm và nhắn một tin trong nhóm. Chỉ nhận khi bot thấy đúng một nhóm. */
function noiTelegram() {
  var kq; try { kq = goiTelegram('getUpdates', { allowed_updates: ['message', 'my_chat_member'] }); } catch (e) { Logger.log('Không gọi được Telegram.'); return; }
  if (!kq) { Logger.log('Chưa có TG_TOKEN.'); return; }
  if (!kq.ok) { Logger.log('Telegram không nhận mã bot.'); return; }
  var ds = {}; kq.result.forEach(function (u) { var c = (u.message || u.my_chat_member || {}).chat; if (c && /group/.test(c.type)) { ds[c.id] = c.title; if (u.message && u.message.migrate_to_chat_id) delete ds[c.id]; } });
  var ma = Object.keys(ds);
  // Chưa có nhóm thì nối khung chat riêng của người đã bấm Bắt đầu với bot. Xem tên trong nhật ký để chắc đúng người.
  if (!ma.length) { kq.result.forEach(function (u) { var c = (u.message || {}).chat; if (c && c.type === 'private') ds[c.id] = 'khung chat riêng của ' + [c.first_name, c.last_name].filter(Boolean).join(' '); }); ma = Object.keys(ds); }
  if (ma.length !== 1) { Logger.log(ma.length ? 'Bot thấy nhiều nơi, chưa nối: ' + ma.map(function (i) { return ds[i]; }).join('; ') : 'Chưa thấy nhóm hay người nào. Bấm Bắt đầu với bot rồi chạy lại.'); return; }
  PropertiesService.getScriptProperties().setProperty('TG_CHAT', ma[0]);
  var g = goiTelegram('sendMessage', { chat_id: ma[0], text: 'Đã nối sổ khách Thanh Tùng. Từ giờ có khách mới ghi vào sổ, bot sẽ báo ở đây.' });
  Logger.log(g && g.ok ? 'Đã nối: ' + ds[ma[0]] : 'Chưa gửi được tin thử.');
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
    var homNay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
    if (d.lenh === 'doc') {
      // Bản 3.8.3: tháng chưa có sổ thì đọc cũng phải tạo tệp, nên giữ khóa để hai máy mở cùng lúc không tạo hai tệp.
      if (!coSoThang(d.ngay.slice(0, 7))) lock.waitLock(60000);
      var t0 = trangNgay(d.ngay), ds0 = docNgay(t0.sh);
      if (!LA_QL && d.ngay < homNay) {
        var minh = String(d.nv || '').trim().toLowerCase();
        ds0 = minh ? ds0.filter(function (r) { return String(r.nv).trim().toLowerCase() === minh; }) : [];
        return traVe({ ok: true, trang: t0.ten, ds: ds0, rieng: 1, ql: 0 });
      }
      return traVe({ ok: true, trang: t0.ten, ds: ds0, ql: LA_QL ? 1 : 0, link: t0.ss.getUrl() + '#gid=' + t0.sh.getSheetId() });
    }
    lock.waitLock(20000);
    var t = trangNgay(d.ngay), sh = t.sh;
    var dong = +d.dong || 0;
    if (d.lenh === 'xoa') {
      if (!LA_QL) return traVe({ ok: false, loi: 'Chỉ quản lý được xóa dòng trong sổ. Bạn nhờ quản lý xóa giúp.' });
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
      if (!LA_QL && !vuaGhi(sh.getRange(dong, 2).getNote(), nguoi)) return traVe({ ok: false, loi: 'Chỉ quản lý được sửa dòng đã ghi. Nhân viên chỉ sửa được dòng mình vừa ghi, trong 10 phút. Bạn nhờ quản lý sửa giúp.' });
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
    if (!d.dong && +d.bao === 1) { baoTelegram(d); baoChu(d.ngay, dong); }
    if (!LA_QL && d.ngay < homNay) {
      var minh2 = String(d.nv || '').trim().toLowerCase();
      return traVe({ ok: true, dong: dong, trang: t.ten, rieng: 1, ds: dsMoi.filter(function (r) { return minh2 && String(r.nv).trim().toLowerCase() === minh2; }) });
    }
    return traVe({ ok: true, dong: dong, trang: t.ten, ds: dsMoi });
  } catch (err) {
    return traVe({ ok: false, loi: String(err.message || err) });
  } finally { try { lock.releaseLock(); } catch (e2) {} }
}
