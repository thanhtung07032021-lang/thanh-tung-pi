// Chạy: NODE_PATH=<nơi có playwright> node kiem-thu/thu-trang.js . Mọi mạng đều giả, không gửi lịch thật.
var { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
var GOC = path.join(__dirname, '..', 'the'), ANH = process.env.ANH || '', n = 0, hong = 0;
function la(ten, dung, them) { n++; if (!dung) hong++; console.log((dung ? 'DAT   ' : 'HONG  ') + ten + (dung ? '' : '  >> ' + JSON.stringify(them))); }
(async function () {
  var sv = http.createServer(function (q, r) { var f = path.join(GOC, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, function (e, d) { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': /\.js$/.test(f) ? 'text/javascript' : /html$/.test(f) ? 'text/html; charset=utf-8' : 'image/jpeg' }); r.end(d); }); }).listen(0, '127.0.0.1');
  await new Promise(function (x) { sv.on('listening', x); });
  var goc = 'http://127.0.0.1:' + sv.address().port + '/', b = await chromium.launch(), loiJS = [];
  async function moi(kb) { // kb: kịch bản máy chủ giả
    var c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' }), p = await c.newPage(); p.gui = []; p.sheet = []; p.kho = {};
    await p.clock.setFixedTime(new Date('2026-12-17T13:00:00+07:00'));
    p.on('pageerror', function (e) { loiJS.push(e.message); });
    await p.addInitScript(function () {
      window.__noi = []; function R() {} R.prototype.start = function () { var me = this; setTimeout(function () { var t = window.__noi.shift(); if (t === undefined) { me.onerror({ error: 'no-speech' }); } else if (t === '!cam') me.onerror({ error: 'not-allowed' }); else me.onresult({ results: [[{ transcript: t }]] }); if (me.onend) me.onend(); }, 20); };
      R.prototype.abort = function () {}; window.SpeechRecognition = window.webkitSpeechRecognition = R; });
    await c.route(function (u) { return u.hostname !== '127.0.0.1'; }, async function (rt) {
      var q = rt.request(), u = new URL(q.url());
      if (u.pathname.endsWith('/lichhen') && q.method() === 'POST') { var id = u.searchParams.get('documentId'); p.gui.push({ id: id, f: JSON.parse(q.postData()).fields });
        if (kb.fs === 'loi') return rt.abort(); if (kb.fs === 'matTraLoi') { p.kho[id] = 1; return rt.abort(); } if (p.kho[id]) return rt.fulfill({ status: 409, body: '{}' }); p.kho[id] = 1; return rt.fulfill({ status: 200, json: { name: 'x/lichhen/' + id } }); }
      if (/\/lichhen\//.test(u.pathname) && q.method() === 'GET') { var i2 = u.pathname.split('/').pop(); if (kb.fs === 'loi') return rt.abort(); return p.kho[i2] ? rt.fulfill({ status: 200, json: { name: i2, fields: { trangthai: { stringValue: 'cho' } } } }) : rt.fulfill({ status: 404, body: '{}' }); }
      if (u.hostname === 'script.google.com') { p.sheet.push(JSON.parse(q.postData())); return kb.sheet === 'loi' ? rt.abort() : rt.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, json: { ok: true } }); }
      return rt.abort(); });
    p.kb = kb; await p.goto(goc); return p; }
  var cau = function (p) { return p.locator('#gncau').innerText(); };
  async function noi(p, t) { await p.evaluate(function (x) { window.__noi.push(x); }, t); await p.click('#gnmic'); await p.waitForFunction(function () { return !window.__noi.length; }); await p.waitForTimeout(80); return cau(p); }
  async function vao(p) { await p.click('a[href="#/noidatlich"]'); await p.waitForSelector('#gncau'); }

  // 1. Hội thoại trong báo cáo
  var p = await moi({}), t; la('Trang chủ có nút Nói để đặt lịch', await p.locator('main a[href="#/noidatlich"]').count() === 1);
  if (ANH) await p.screenshot({ path: ANH + '/1-trang-chu.png' });
  await vao(p); la('Nói rõ là trợ lý tự động', /trợ lý tự động.*không phải nhân viên/.test(await cau(p)));
  t = await noi(p, 'Tôi muốn đặt lịch bấm huyệt chiều mai'); la('"Bấm huyệt" chung chung thì hỏi lại dịch vụ', /nhiều dịch vụ.*dịch vụ nào/s.test(t), t);
  if (ANH) await p.screenshot({ path: ANH + '/2-hoi-dich-vu.png', fullPage: true });
  la('Đưa con trỏ TalkBack về câu hỏi mới', await p.evaluate(function () { return document.activeElement.id; }) === 'gncau');
  t = await noi(p, 'bấm huyệt toàn thân'); la('Nhớ ngày mai, hỏi tiếp giờ', /Mấy giờ ngày mai, thứ Sáu 18\/12/.test(t), t);
  t = await noi(p, 'ba giờ'); la('Nhớ buổi chiều, hỏi tiếp số người', /mấy người/.test(t), t);
  t = await noi(p, 'một người'); la('Hỏi họ tên', /họ tên/.test(t), t);
  t = await noi(p, 'Nguyễn Văn A'); la('Hỏi số điện thoại', /số điện thoại/.test(t), t);
  t = await noi(p, '0931 414 13'); la('Thiếu số thì báo, không nhận', /Em nghe được 9 số/.test(t), t);
  t = await noi(p, 'không chín ba một bốn một bốn một ba chín'); la('Đọc lại đủ thông tin', /toàn thân.*300\.000 đồng.*3 giờ chiều, ngày mai, thứ Sáu 18\/12.*Số người: 1.*Nguyễn Văn A.*0 9 3 1, 4 1 4, 1 3 9.*yêu cầu gửi tới cơ sở/s.test(t), t);
  if (ANH) await p.screenshot({ path: ANH + '/3-doc-lai.png', fullPage: true });
  t = await noi(p, 'không xác nhận'); la('"Không xác nhận" thì không gửi', p.gui.length + p.sheet.length === 0 && /sửa mục nào/.test(t), t);
  t = await noi(p, 'sửa giờ thành bốn giờ chiều'); la('Sửa giờ bằng lời rồi đọc lại', /Em đã sửa.*4 giờ chiều/s.test(t), t);
  la('Chưa xác nhận thì chưa gửi gì', p.gui.length + p.sheet.length === 0);
  t = await noi(p, 'xác nhận'); await p.waitForTimeout(150); t = await cau(p); la('Gửi xong ghi đang chờ cơ sở xác nhận', /gửi thành công và đang chờ cơ sở xác nhận/.test(t), t);
  la('Gửi đúng một lần, đúng dữ liệu', p.gui.length === 1 && p.sheet.length === 1 && p.sheet[0].dv === 'Bấm huyệt toàn thân' && p.sheet[0].ngay === '2026-12-18' && p.sheet[0].gio === '16:00' && p.sheet[0].so === '1' && p.sheet[0].sdt === '0931414139', [p.gui.length, p.sheet]);
  la('Máy chủ nhận đúng các trường cho phép', Object.keys(p.gui[0].f).every(function (k) { return ['ten','sdt','dv','ngay','gio','so','ghichu','t','trangthai','taoLuc','khoa','uid'].indexOf(k) >= 0; }));
  await p.goto(goc + '#/thongbao'); la('Lịch hiện ở Thông báo', /Bấm huyệt toàn thân/.test(await p.locator('#noidung').innerText()) && /Đang chờ cơ sở xác nhận/.test(await p.locator('#noidung').innerText()));
  await p.goto(goc + '#/noidatlich'); await p.waitForSelector('#gncau'); t = await noi(p, 'bấm huyệt toàn thân ngày mai bốn giờ chiều một người tôi tên là Nguyễn Văn A số điện thoại 0931414139'); la('Nói cả câu thì tới thẳng đọc lại', /Em xin đọc lại/.test(t), t);
  t = await noi(p, 'xác nhận'); la('Trùng giờ thì chặn', /đã có lịch đúng giờ/.test(t) && p.gui.length === 1, t);

  // 2. Lỗi mạng
  var CAU = 'giác hơi ngày mai 9 giờ sáng 2 người tôi tên là Lê Thị Năm số điện thoại 0905060708';
  p = await moi({ fs: 'loi', sheet: 'loi' }); await vao(p); await noi(p, CAU); await noi(p, 'đồng ý'); await p.waitForTimeout(200); t = await cau(p); la('Lỗi mạng thì không nói đã gửi', /chưa nhận được báo gửi thành công/.test(t) && !/đã được gửi/.test(t), t);
  p.kb.fs = ''; p.kb.sheet = ''; await p.click('button:has-text("Xác nhận và gửi")'); await p.waitForTimeout(200); t = await cau(p); la('Gửi lại dùng đúng mã cũ, không tạo lịch thứ hai', p.gui.length === 2 && p.gui[0].id === p.gui[1].id && Object.keys(p.kho).length === 1 && /thành công/.test(t), [p.gui.map(function (x) { return x.id; }), t]);
  p = await moi({ fs: 'matTraLoi', sheet: 'loi' }); await vao(p); await noi(p, CAU); await p.evaluate(function () { GN.gui(); GN.gui(); }); await p.waitForTimeout(250); t = await cau(p); la('Mất trả lời nhưng máy chủ đã có lịch thì báo đúng; bấm hai lần chỉ gửi một', /thành công/.test(t) && p.gui.length === 1, [t, p.gui.length]);
  p = await moi({}); await vao(p); await noi(p, CAU); t = await noi(p, 'hủy'); la('Hủy thì không gửi gì', /Chưa có yêu cầu nào/.test(t) && p.gui.length + p.sheet.length === 0, t);

  // 3. Micro bị chặn, gõ chữ, nhập tay, tại nhà
  p = await moi({}); await vao(p); t = await noi(p, '!cam'); la('Micro bị chặn thì chỉ cách khác', /Micro chưa được cho phép.*gõ câu trả lời/.test(t), t);
  await p.fill('#gngo', 'đau cổ vai gáy tại nhà chủ nhật 17 giờ 2 người'); await p.click('text=Trả lời bằng chữ'); t = await cau(p); la('Chủ nhật 17 giờ đã đóng cửa thì báo', /5 giờ chiều cơ sở chưa nhận lịch.*8 giờ sáng đến 5 giờ chiều/s.test(t), t);
  t = await noi(p, '3 giờ 15 chiều'); la('Lẻ phút thì gợi ý nấc gần nhất', /3 giờ chiều hoặc 3 giờ 30 chiều/.test(t), t); await p.click('button:has-text("3 giờ 30 chiều")');
  await noi(p, 'Trần Văn Tư'); t = await noi(p, '0905060708'); la('Tại nhà thì hỏi địa chỉ', /địa chỉ nhà/.test(t), t); t = await noi(p, '12 Nguyễn Oanh phường An Nhơn'); la('Đọc lại có tại nhà, giá 450.000 và địa chỉ', /Hỗ trợ điều trị đau cổ vai gáy, làm tại nhà. Giá 450\.000 đồng.*12 Nguyễn Oanh/s.test(t), t);
  await p.click('text=Chuyển sang nhập tay'); await p.waitForSelector('#nutguithang'); la('Nhập tay nhận đủ thông tin đã nói', await p.evaluate(function () { function v(i) { return document.getElementById(i).value; } return [v('ten'), v('sdt'), v('dichvu'), v('noilam'), v('diachikh'), v('ngay'), v('gio'), v('songuoi')].join('|'); }) === 'Trần Văn Tư|0905060708|Hỗ trợ điều trị đau cổ vai gáy|nha|12 Nguyễn Oanh phường An Nhơn|3|3 giờ 30 chiều|2', await p.evaluate(function () { return document.getElementById('gio').value + document.getElementById('ngay').value; }));
  if (ANH) await p.screenshot({ path: ANH + '/4-nhap-tay.png', fullPage: true });
  await p.fill('#ghichu', 'đau vai phải'); await p.click('#nutguithang'); await p.waitForTimeout(200); la('Biểu mẫu cũ gửi được lịch tại nhà', p.sheet.length === 1 && p.sheet[0].dv === 'Hỗ trợ điều trị đau cổ vai gáy (tại nhà)' && p.sheet[0].ghichu === 'Làm tại nhà: 12 Nguyễn Oanh phường An Nhơn. đau vai phải' && /Đã gửi lịch hẹn/.test(await p.locator('#thongbao').innerText()), p.sheet);
  await p.goto(goc); await p.evaluate(function () { var d = docJSON('tt_lich'); d[0].t = Date.now() + 86400000; ghiJSON('tt_lich', d); veTrang(); }); la('Nhắc lịch tại nhà không bảo khách đến cơ sở', /Kỹ thuật viên đến nhà bạn/.test(await p.locator('.nhac').innerText()));

  // 4. Biểu mẫu cũ và các trang khác
  p = await moi({}); await p.click('[data-tab=datlich]'); await p.fill('#ten', 'Khách Thử'); await p.fill('#sdt', '12345'); await p.click('#nutguithang'); la('Số điện thoại sai thì biểu mẫu báo', /chưa đúng/.test(await p.locator('#thongbao').innerText()) && p.gui.length === 0);
  await p.fill('#sdt', '0905 060 708'); await p.click('#nutguithang'); await p.waitForTimeout(200); la('Biểu mẫu cũ gửi bình thường', p.gui.length === 1 && p.sheet.length === 1 && /Đã gửi lịch hẹn/.test(await p.locator('#thongbao').innerText()) && p.sheet[0].ghichu === '', p.sheet);
  for (var h of ['', 'dv/toanthan', 'dv/covaigay', 'dv/thatlung', 'dv/thoatvi', 'dv/tinhmach', 'dv/giachoi', 'khuyenmai', 'thanhtoan', 'taikhoan', 'taikhoan/dangky', 'taikhoan/quen', 'thongbao', 'huongdan', 'nhanvien', 'moidangky', 'lienhe', 'thongtin', 'noidatlich']) { await p.goto(goc + '#/' + h); await p.waitForTimeout(40); if ((await p.locator('#noidung').innerText()).length < 60) la('Trang ' + h + ' có nội dung', false); }
  la('Mở đủ 19 trang, không lỗi mã', loiJS.length === 0, loiJS);
  await p.goto(goc + '#/lienhe'); t = await p.locator('#noidung').innerText(); la('Bảng giá có dịch vụ mới', /Vật lý trị liệu\s*300\.000 đồng/.test(t) && /Dịch vụ làm tại nhà\s*450\.000 đồng/.test(t), t.slice(0, 900));
  la('Sổ khách nhận ra tên dịch vụ cũ', await p.evaluate(function () { var a = sbTachGhiChu('Hỗ trợ đau cổ vai gáy. ghi thêm'), b = sbTachGhiChu('Hỗ trợ điều trị đau cổ vai gáy. ghi thêm'); return a.dv === b.dv && a.ghichu === 'ghi thêm' && giaDVChinh(a.dv) === 250; }));
  la('Giá từ Google Sheet vẫn đổi được, cả dịch vụ mới', await p.evaluate(function () { apBangGia([['chamcuu', '', '310000'], ['vltl', '', '320000'], ['rieng_nha', '', '460000'], ['toanthan', '', '305000']]); return GIA_THEM[0][1] + GIA_THEM[2][1] + giaNha() + timDV('toanthan').gia; }) === '310.000 đồng320.000 đồng460.000 đồng305.000 đồng');
  await b.close(); sv.close(); console.log((n - hong) + '/' + n + ' mục đạt'); process.exit(hong ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(2); });
