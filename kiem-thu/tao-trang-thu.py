# Tao trang nghe thu tu the/ : mang gia, bo nho rieng, khong gui lich that. Chay: python3 kiem-thu/tao-trang-thu.py <thu muc ra>
import sys, os, shutil, re
ra = sys.argv[1]; os.makedirs(ra, exist_ok=True)
s = open('the/index.html', encoding='utf8').read(); g = open('the/giong-noi.js', encoding='utf8').read()
def r(t, a, b, n=1):
    assert t.count(a) == n, (t.count(a), a); return t.replace(a, b)
GIA = '''<meta name="robots" content="noindex,nofollow">
<script>
/* TRANG NGHE THU: bo nho rieng trong RAM va mang gia. Khong lich, diem hay tai khoan nao toi may chu that. */
(function () {
  var kho = {}, ls = { getItem: function (k) { return k in kho ? kho[k] : null; }, setItem: function (k, v) { kho[k] = String(v); }, removeItem: function (k) { delete kho[k]; }, clear: function () { kho = {}; } };
  Object.defineProperty(window, 'localStorage', { value: ls, configurable: false });
  var lich = {};
  function Gia() { this.status = 0; this.responseText = ''; }
  Gia.prototype = { open: function (k, u) { this.k = k; this.u = String(u); }, setRequestHeader: function () {}, abort: function () {}, send: function () {
    var x = this, m;
    setTimeout(function () {
      if (x.k === 'POST' && (m = /\\/lichhen\\?documentId=(\\w+)/.exec(x.u))) { lich[m[1]] = 1; x.status = 200; x.responseText = '{"name":"thu/' + m[1] + '"}'; }
      else if (x.k === 'GET' && (m = /\\/lichhen\\/(\\w+)$/.exec(x.u))) { x.status = lich[m[1]] ? 200 : 404; x.responseText = lich[m[1]] ? '{"fields":{"trangthai":{"stringValue":"cho"}}}' : '{}'; }
      else if (x.k === 'POST' && /script\\.google\\.com/.test(x.u)) { x.status = 200; x.responseText = '{"ok":true}'; }
      else { if (x.onerror) x.onerror(); return; }
      if (x.onload) x.onload();
    }, 700);
  } };
  window.XMLHttpRequest = Gia; window.fetch = function () { return Promise.reject(new Error('trang thu')); };
  if (navigator.sendBeacon) navigator.sendBeacon = function () { return false; };
})();
</script>
'''
s = re.sub(r'<link rel="manifest"[^>]*>', '', s)
s = s.replace("'anh/", "'../the/anh/").replace('"anh/', '"../the/anh/')
s = r(s, '<script src="qrcode.js"></script>', '<script src="../the/qrcode.js"></script>')
i = s.index('<head>') + 6; s = s[:i] + '\n' + GIA + s[i:]
s = r(s, '<div id="noidung"></div>', '<p id="baothu" style="margin:0;padding:12px 16px;background:#FFF1CC;color:#4A3500;font-weight:700">Trang nghe thử. Không có lịch nào được gửi tới cơ sở.</p>\n<div id="noidung"></div>')
s = r(s, '\nveTrang();\nvuaChuTab();', '''
/* Trang thu: cac nut mo ung dung nhan tin chi bao, khong mo */
guiSMS = guiMessenger = guiZalo = function () { if (noiDung()) baoTin('Trang nghe thử nên không mở ứng dụng nhắn tin.'); };
veTrang();
vuaChuTab();''')
s = r(s, "'Đã gửi lịch hẹn đến cơ sở.", "'Thử thành công, không có lịch thật nào được gửi. Ở bản thật, câu này là: Đã gửi lịch hẹn đến cơ sở.", 2)
g = r(g, "'Yêu cầu đã được gửi thành công", "'Thử thành công, không có lịch thật nào được gửi. Ở bản thật, em sẽ nói: Yêu cầu đã được gửi thành công", 2)
open(ra + '/index.html', 'w', encoding='utf8').write(s); open(ra + '/giong-noi.js', 'w', encoding='utf8').write(g)
