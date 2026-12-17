# Tao trang cho APK thu: chi viec gui lich la gia, phan con lai la that. Chay: python3 kiem-thu/tao-app-thu.py <thu muc assets>
import sys, shutil
ra = sys.argv[1]; shutil.copytree('the', ra, dirs_exist_ok=True, ignore=shutil.ignore_patterns('manifest*', 'icon-*'))
def r(t, a, b, n=1):
    assert t.count(a) == n, (t.count(a), a); return t.replace(a, b)
s = open(ra + '/index.html', encoding='utf8').read(); g = open(ra + '/giong-noi.js', encoding='utf8').read()
GIA = '''
<script>
/* BAN THU: lich dat trong app nay khong gui toi co so. Cac phan khac van la that. */
(function () {
  var That = window.XMLHttpRequest, K = 'tt_lichthu';
  function ds() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function Thu() { var x = new That(), mo = x.open, gui = x.send, dat = x.setRequestHeader, k, u;
    x.open = function (a, b) { k = a; u = String(b); if (!gia()) mo.apply(x, arguments); };
    x.setRequestHeader = function () { if (!gia()) dat.apply(x, arguments); };
    function ma() { var m = /\\/lichhen\\/([A-Za-z0-9]+)/.exec(u); return m && m[1]; }
    function gia() { return (k === 'POST' && /\\/lichhen\\?documentId=/.test(u)) || /\\/lichmoi\\//.test(u) || (k === 'POST' && u === diaChiNhanLich()) || (ma() && ds()[ma()]); }
    x.send = function () { if (!gia()) return gui.apply(x, arguments);
      var st = 200, tx = '{"ok":true}', d = ds(), m = /documentId=(\\w+)/.exec(u);
      if (m) { d[m[1]] = 'cho'; localStorage.setItem(K, JSON.stringify(d)); tx = '{"name":"thu/' + m[1] + '"}'; }
      else if (ma() && ds()[ma()]) { if (k === 'PATCH') { d[ma()] = 'khachhuy'; localStorage.setItem(K, JSON.stringify(d)); } tx = JSON.stringify({ fields: { trangthai: { stringValue: d[ma()] } } }); }
      setTimeout(function () { Object.defineProperty(x, 'status', { value: st }); Object.defineProperty(x, 'responseText', { value: tx }); if (x.onload) x.onload(); }, 700); };
    return x; }
  window.XMLHttpRequest = Thu;
})();
</script>
'''
i = s.index('<head>') + 6; s = s[:i] + GIA + s[i:]
s = r(s, '<div id="noidung"></div>', '<p id="baothu" style="margin:0;padding:12px 16px;background:#FFF1CC;color:#4A3500;font-weight:700">Bản thử 3.7. Lịch đặt ở đây không gửi tới cơ sở. Điểm, phiếu và sổ khách là dữ liệu thật.</p>\n<div id="noidung"></div>')
s = r(s, '\nveTrang();\nvuaChuTab();', "\nguiSMS = guiMessenger = guiZalo = function () { if (noiDung()) baoTin('Bản thử nên không mở ứng dụng nhắn tin.'); };\nveTrang();\nvuaChuTab();")
s = r(s, "'Đã gửi lịch hẹn đến cơ sở.", "'Thử thành công, lịch này không gửi thật. Ở bản thật, câu này là: Đã gửi lịch hẹn đến cơ sở.", 2)
g = r(g, "'Yêu cầu đã được gửi thành công", "'Thử thành công, lịch này không gửi thật. Ở bản thật, em sẽ nói: Yêu cầu đã được gửi thành công", 2)
open(ra + '/index.html', 'w', encoding='utf8').write(s); open(ra + '/giong-noi.js', 'w', encoding='utf8').write(g)
