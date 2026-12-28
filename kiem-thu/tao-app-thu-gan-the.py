# Tao trang cho APK thu ban 3.9 (gan the tai quay): MOI du lieu deu gia, nam trong may, khong co lenh nao toi Firebase hay so khach that.
# Chi doc bang gia, uu dai, cai dat cong khai. Chay: python3 kiem-thu/tao-app-thu-gan-the.py <thu muc assets>
import sys, shutil
ra = sys.argv[1]; shutil.copytree('the', ra, dirs_exist_ok=True, ignore=shutil.ignore_patterns('manifest*', 'icon-*'))
def r(t, a, b, n=1):
    assert t.count(a) == n, (t.count(a), a); return t.replace(a, b)
s = open(ra + '/index.html', encoding='utf8').read(); g = open(ra + '/giong-noi.js', encoding='utf8').read()
GIA = '''
<script>
/* APP APPTHU: may chu gia nam trong may. Quy tac doc ghi lam theo firebase/firestore.rules ban 3.9. */
var APPVAI = { khach: ['thu-khach', 'khach@thu.vn', 'Khách Thử', '0900000001', 0], la: ['thu-la', 'la@thu.vn', 'Người Lạ', '0900000001', 0], nv: ['thu-nv', 'nhanvien@thu.vn', 'Nhân viên thử', '0900000009', 1] };
var APPTHU = (function () {
  var K = 'thu_kho', S = {}; try { S = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
  S.d = S.d || {}; S.so = S.so || {}; S.n = S.n || 0;
  function luu() { localStorage.setItem(K, JSON.stringify(S)); }
  function vai() { return localStorage.getItem('thu_vai') || 'khach'; }
  function uid() { return APPVAI[vai()][0]; } function nv() { return vai() === 'nv'; }
  function gt(f) { if (!f) return null; return 'integerValue' in f ? +f.integerValue : 'stringValue' in f ? f.stringValue : 'booleanValue' in f ? f.booleanValue : f.timestampValue || null; }
  function gio() { S.n++; return new Date(Date.now()).toISOString().replace('Z', ('00' + S.n % 1000).slice(-3) + 'Z'); }
  function cua(d) { return !!d && gt(d.f.uid) === uid() && gt(d.f.daGan) === true; }
  function doc(p) { var q = p.split('/'), c = q[0];
    if (nv()) return true; if (c === 'khach') return cua(S.d['khach/' + q[1]]); if (c === 'xinthe') return q[1] === uid(); if (c === 'lichhen') return true; return false; }
  function ghi(p) { var q = p.split('/'), c = q[0]; if (nv()) return true; return (c === 'xinthe' && q[1] === uid()) || c === 'yeucauxoa' || c === 'lichhen' || c === 'lichmoi'; }
  function ra(p) { return { name: 'projects/thu/databases/(default)/documents/' + p, fields: S.d[p].f, updateTime: S.d[p].t }; }
  function mot(p, f, mask, dk) { var c = S.d[p];
    if (dk && ((dk.exists === true && !c) || (dk.exists === false && c) || (dk.updateTime && (!c || c.t !== dk.updateTime)))) return false;
    var m = f; if (mask && mask.length) { m = c ? JSON.parse(JSON.stringify(c.f)) : {}; mask.forEach(function (k) { if (k in f) m[k] = f[k]; else delete m[k]; }); }
    S.d[p] = { f: m, t: gio() }; return true; }
  function fs(k, u, b) {
    var i = u.indexOf('/documents'), duoi = u.slice(i + 10), q = duoi.split('?'), p = decodeURIComponent(q[0].replace(/^\\//, '')), ts = {}, mask = [];
    (q[1] || '').split('&').forEach(function (x) { var a = x.split('='), v = decodeURIComponent(a.slice(1).join('=')); if (a[0] === 'updateMask.fieldPaths') mask.push(v); else ts[a[0]] = v; });
    if (p === ':runQuery') { var sq = b.structuredQuery, c = sq.from[0].collectionId, w = sq.where || {}, l = w.compositeFilter ? w.compositeFilter.filters : w.fieldFilter ? [w] : [];
      var kq = Object.keys(S.d).filter(function (x) { var a = x.split('/'); return a[0] === c && a.length === 2 && l.every(function (y) { y = y.fieldFilter; return y.op !== 'EQUAL' || gt(S.d[x].f[y.field.fieldPath]) === gt(y.value); }); });
      if (!nv() && kq.some(function (x) { return !doc(x); })) return [403, {}]; return [200, kq.length ? kq.slice(0, sq.limit || 300).map(function (x) { return { document: ra(x) }; }) : [{ readTime: gio() }]]; }
    if (p === ':commit') { var cu = JSON.stringify(S.d); if (!nv()) return [403, {}];
      for (var j = 0; j < b.writes.length; j++) { var x = b.writes[j], up = x.update, pp = up.name.split('/documents/')[1]; (x.updateTransforms || []).forEach(function (t) { up.fields[t.fieldPath] = { timestampValue: new Date().toISOString() }; });
        if (!mot(pp, up.fields, x.updateMask && x.updateMask.fieldPaths, x.currentDocument)) { S.d = JSON.parse(cu); return [400, { error: { status: 'FAILED_PRECONDITION' } }]; } }
      luu(); return [200, { writeResults: b.writes.map(function (x) { return { updateTime: S.d[x.update.name.split('/documents/')[1]].t }; }) }]; }
    if (ts.documentId) p += '/' + ts.documentId;
    var le = p.split('/').length % 2 === 1;
    if (k === 'GET') { if (le) { if (!nv() && !(p.split('/').length === 3 && doc(p))) return [403, {}];
        var ds = Object.keys(S.d).filter(function (x) { return x.indexOf(p + '/') === 0 && x.split('/').length === p.split('/').length + 1; }).map(ra);
        if (/^thoiGian/.test(ts.orderBy || '')) ds.sort(function (a, c2) { return String(gt(c2.fields.thoiGian)).localeCompare(String(gt(a.fields.thoiGian))); }); return [200, ds.length ? { documents: ds } : {}]; }
      if (!doc(p)) return [403, {}]; return S.d[p] ? [200, ra(p)] : [404, {}]; }
    if (!ghi(p)) return [403, {}];
    if (k === 'DELETE') { delete S.d[p]; luu(); return [200, {}]; }
    var dk = ts['currentDocument.updateTime'] ? { updateTime: ts['currentDocument.updateTime'] } : ts['currentDocument.exists'] ? { exists: ts['currentDocument.exists'] === 'true' } : null;
    if (!mot(p, b.fields, mask, dk)) return [409, { error: { status: 'FAILED_PRECONDITION' } }]; luu(); return [200, ra(p)];
  }
  function so(b) { if (!b.lenh && !b.ngay) return { ok: true }; if (b.dv && b.gio) return { ok: true };
    if (!nv()) return { ok: false, loi: 'Tài khoản này chưa có quyền nhân viên.' };
    var ds = S.so[b.ngay] = S.so[b.ngay] || [], tr = b.ngay.slice(8, 10) + '.' + b.ngay.slice(5, 7);
    if (b.lenh === 'xoa') return { ok: false, loi: 'Chỉ quản lý được xóa dòng trong sổ. Bạn nhờ quản lý xóa giúp.' };
    if (b.lenh !== 'doc') { var o = {}; for (var k in b) if (k !== 'tok' && k !== 'bao') o[k] = b[k]; o.dong = +b.dong || (ds.reduce(function (m, x) { return Math.max(m, x.dong); }, 2) + 1);
      var i = ds.findIndex(function (x) { return x.dong === o.dong; }); if (i >= 0) ds[i] = o; else ds.push(o); luu(); return { ok: true, dong: o.dong, trang: tr, ds: ds }; }
    return { ok: true, trang: tr, ds: ds, ql: 0 }; }
  function tra(k, u, body) { var b = {}; try { b = JSON.parse(body); } catch (e) {}
    if (/securetoken/.test(u)) { var v = APPVAI[vai()], z = function (o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); };
      return [200, { id_token: 'e30.' + z({ user_id: v[0], email: v[1], email_verified: true }) + '.x', user_id: v[0], refresh_token: 'thu' }]; }
    if (/identitytoolkit/.test(u)) return [400, { error: { message: 'APP_THU' } }];
    if (/firestore\\.googleapis/.test(u)) return fs(k, u, b);
    if (/script\\.google/.test(u)) return [200, so(b)];
    return [0, {}]; }
  function X() {} X.prototype = { open: function (k, u) { this.k = k; this.u = String(u); }, setRequestHeader: function () {}, abort: function () {}, getResponseHeader: function () { return null; },
    send: function (b) { var x = this; setTimeout(function () { var a; try { a = tra(x.k, x.u, b); } catch (e) { a = [500, { error: { message: String(e) } }]; } x.status = a[0]; x.responseText = JSON.stringify(a[1]); x.readyState = 4; if (!a[0]) { if (x.onerror) x.onerror(); } else if (x.onload) x.onload(); }, 350); } };
  window.XMLHttpRequest = X; window.fetch = function () { return Promise.reject(new Error('app thu')); };
  function dat(v) { var a = APPVAI[v]; localStorage.setItem('thu_vai', v); ['tt_nvten', 'tt_nguoilam', 'tt_lich', 'tt_magui'].forEach(function (k) { localStorage.removeItem(k); });
    localStorage.setItem('tt_tv', '1'); localStorage.setItem('tt_ten', a[2]); localStorage.setItem('tt_sdt', a[3]); localStorage.setItem('tt_email', a[1]); localStorage.setItem('tt_rt', 'thu'); localStorage.setItem('tt_nv', String(a[4])); localStorage.setItem('tt_xinquyen', '1'); if (a[4]) { localStorage.setItem('tt_xacnhan', '1'); localStorage.setItem('tt_nvten', a[2]); } }
  if (!localStorage.getItem('thu_vai')) dat('khach');
  return { vai: vai, gieo: function () { function f(p, o) { S.d[p] = { f: goiTruong(o), t: gio() }; }
      if (!S.d['ktv/k0']) { delete S.d['ktv/tho-mot']; delete S.d['ktv/tho-hai']; ['Hiển', 'Sinh', 'Đạt', 'Huy', 'Tùng'].forEach(function (n, i) { f('ktv/k' + i, { ten: n, ngayThem: ngayNay() }); }); localStorage.removeItem('tt_gk_ktv'); localStorage.removeItem('tt_tennv'); luu(); }
      if (S.d['nhanvien/nhanvien@thu.vn']) return;
      f('nhanvien/nhanvien@thu.vn', { email: 'nhanvien@thu.vn', ten: 'Nhân viên thử', vaiTro: 'nhanvien' });
      var k = 'khach/' + khoaSDT('0900000001'); f(k, { ten: 'Khách Thử', sdt: '0900000001', ma: 'TT000001', diem: 3, daTich: 3, daDoi: 0, ngayDangKy: ngayNay(), capNhat: new Date().toISOString() });
      f(k + '/lichsu/mau', { ngay: ngayNay(), noiDung: 'Bấm huyệt toàn thân', diem: 3, nguoi: 'Sinh', thoiGian: new Date().toISOString() }); luu(); },
    doi: function (v) { dat(v); location.hash = v === 'nv' ? '#/nhanvien' : '#/taikhoan'; location.reload(); },
    moi: function () { localStorage.clear(); dat('khach'); location.hash = '#/taikhoan'; location.reload(); } };
})();
</script>
'''
i = s.index('<head>') + 6; s = s[:i] + GIA + s[i:]
THANH = '''<section id="baothu" aria-label="App thử" style="padding:10px 14px;background:#FFF1CC;color:#4A3500">
<p style="margin:0 0 8px;font-weight:700">App thử 3.9 lần 3, dữ liệu giả. Đang ở vai: <span id="thuvai"></span>.</p>
<div style="display:grid;gap:6px"><button type="button" class="nut phu" style="margin:0" onclick="APPTHU.doi('khach')">Vai khách</button><button type="button" class="nut phu" style="margin:0" onclick="APPTHU.doi('nv')">Vai nhân viên</button><button type="button" class="nut phu" style="margin:0" onclick="APPTHU.doi('la')">Vai người lạ, khai trùng số</button><button type="button" class="nut phu" style="margin:0" onclick="APPTHU.moi()">Làm lại từ đầu</button></div></section>
'''
s = r(s, '<div id="noidung"></div>', THANH + '<div id="noidung"></div>')
s = r(s, '\nveTrang();\nvuaChuTab();', "\nAPPTHU.gieo(); document.getElementById('thuvai').textContent = { khach: 'khách', nv: 'nhân viên', la: 'người lạ' }[APPTHU.vai()];\nbaoMayNV = guiTheoDoi = function () {}; soURL = function () { return 'https://script.google.com/thu'; };\nguiSMS = guiMessenger = guiZalo = function () { if (noiDung()) baoTin('Đang ở app thử nên không mở ứng dụng nhắn tin.'); };\nif (!location.hash) location.hash = APPTHU.vai() === 'nv' ? '#/nhanvien' : '#/taikhoan';\nveTrang();\nvuaChuTab();")
# Phieu Google Sheet gia: link dien san, ma dung la TT-0000
s = r(s, "function docGoogle(id, sheet, range, xong) {", "function docGoogle(id, sheet, range, xong) {\n  if (sheet === 'Phiếu') { setTimeout(function () { xong(id !== 'PHIEU_THU_MAU_000000000001' ? null : range === 'B6:B9' ? [['Khách Thử'], ['TT-0000'], ['2 / 10 buổi'], ['0 / 1 buổi đã dùng']] : Array.apply(null, Array(10)).map(function (x, i) { return ['Buổi ' + (i + 1), i < 2 ? '2' + (i + 1) + '/12/2026' : '', i < 2 ? 'Thợ Một' : '']; })); }, 400); return; }")
s = r(s, "'url', 'autocomplete=\"off\"', 'Dán link phiếu')", "'url', 'autocomplete=\"off\"', 'Dán link phiếu', 'https://docs.google.com/spreadsheets/d/PHIEU_THU_MAU_000000000001/edit')")
s = r(s, "'Đã gửi lịch hẹn đến cơ sở.", "'Thử thành công, lịch này không gửi thật. Ở bản thật, câu này là: Đã gửi lịch hẹn đến cơ sở.", 2)
g = r(g, "'Yêu cầu đã được gửi thành công", "'Thử thành công, lịch này không gửi thật. Ở bản thật, em sẽ nói: Yêu cầu đã được gửi thành công", 2)
open(ra + '/index.html', 'w', encoding='utf8').write(s); open(ra + '/giong-noi.js', 'w', encoding='utf8').write(g)
