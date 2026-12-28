// Chạy: node kiem-thu/thu-so-thang.js . Giả lập Google, không đụng sổ thật.
// Thử: hai máy cùng mở sổ tháng mới chỉ ra một tệp; tạo sẵn tháng sau; tệp mới không còn tên khách hay ghi chú cũ.
var fs = require('fs'), path = require('path'), ma = fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'so-khach.gs'), 'utf8');
var n = 0, hong = 0; function la(t, d) { n++; if (!d) hong++; console.log((d ? 'ĐẠT ' : 'HỎNG ') + t); }
function may(luc, khiKhoa) {
  var prop = {}, tep = {}, dem = 0, log = [], khoa = 0;
  function Trang(ten) { return { ten: ten, o: { 'B3:Q42': 'cũ', A1: '' }, note: 'Ghi bởi cũ', getName: function () { return this.ten; }, setName: function (t) { this.ten = t; }, getSheetId: function () { return 1; }, hideSheet: function () {},
    getRange: function (r) { var me = this, x = { clearContent: function () { me.o[r] = ''; return x; }, clearNote: function () { me.note = ''; return x; }, setValue: function (v) { me.o[r] = v; return x; }, setValues: function (v) { me.o[r] = v; return x; },
      getValues: function () { return r === 'A1:B200' ? Array.from({ length: 200 }, function () { return ['', '']; }) : Array.from({ length: 40 }, function () { return Array(16).fill(''); }); }, getNotes: function () { return Array.from({ length: 40 }, function () { return ['']; }); } }; return x; } }; }
  function Tep(id, ten) { var ds = []; for (var i = 1; i <= 31; i++) ds.push(Trang(('0' + i).slice(-2) + '.12')); ds.push(Trang('TỔNG KẾT'));
    return tep[id] = { id: id, ds: ds, getId: function () { return id; }, getName: function () { return ten; }, getUrl: function () { return 'u/' + id; }, getSheets: function () { return ds.slice(); }, getSheetByName: function (t) { return ds.filter(function (s) { return s.ten === t; })[0] || null; }, deleteSheet: function (s) { ds.splice(ds.indexOf(s), 1); }, insertSheet: function (t) { var s = Trang(t); ds.push(s); return s; } }; }
  var g = { Date: class extends Date { constructor() { if (arguments.length) super(...arguments); else super(luc); } static now() { return +new Date(luc); } },
    LockService: { getScriptLock: function () { return { waitLock: function () { khoa++; if (khiKhoa) { var f = khiKhoa; khiKhoa = null; f(g); } }, releaseLock: function () {} }; } },
    PropertiesService: { getScriptProperties: function () { return { getProperty: function (k) { return prop[k] || null; }, setProperty: function (k, v) { prop[k] = v; } }; } },
    CacheService: { getScriptCache: function () { return { get: function () { return null; }, put: function () {} }; } },
    DriveApp: { getFileById: function () { return { makeCopy: function (t) { var id = 'moi' + (++dem); Tep(id, t); return { getId: function () { return id; } }; } }; } },
    SpreadsheetApp: { openById: function (id) { return tep[id] || Tep(id, 'mẫu'); }, flush: function () {} },
    Utilities: { formatDate: function (d, z, f) { var v = new Date(+d + 7 * 3600000).toISOString(); return f === 'yyyy-MM' ? v.slice(0, 7) : v.slice(0, 10); } },
    ContentService: { MimeType: {}, createTextOutput: function (t) { return { setMimeType: function () { return JSON.parse(t); } }; } }, Logger: { log: function (t) { log.push(t); } }, UrlFetchApp: {} };
  var k = Object.keys(g), f = new Function(...k, ma + '\nlaNhanVien = function () { LA_QL = true; return "a@b.c"; }; return { doPost: doPost, taoSoThangSau: taoSoThangSau, fileThang: fileThang };')(...k.map(function (x) { return g[x]; }));
  return { f: f, tep: tep, prop: prop, dem: function () { return dem; }, log: log, khoa: function () { return khoa; }, doc: function (ngay) { return f.doPost({ postData: { contents: JSON.stringify({ tok: 'x', lenh: 'doc', ngay: ngay }) } }); } };
}
var sang1 = '2027-01-01T01:00:00Z', m = may(sang1), kq = m.doc('2027-01-01');
la('Mở sổ 1/1 ra trang 01.01', kq.ok && kq.trang === '01.01'); la('Tạo đúng 1 tệp', m.dem() === 1); la('Có giữ khóa khi tạo', m.khoa() === 1);
m.doc('2027-01-01'); la('Mở lại không tạo thêm, không giữ khóa', m.dem() === 1 && m.khoa() === 1);
var m2; m2 = may(sang1, function () { m2.f.fileThang('2027-01'); }); kq = m2.doc('2027-01-01');
la('Hai máy mở cùng lúc: máy sau chờ khóa, vẫn chỉ 1 tệp', kq.ok && m2.dem() === 1);
var t = m.tep.moi1; la('Tệp mới sạch tên khách và ghi chú', t.ds.filter(function (s) { return /^\d/.test(s.ten); }).every(function (s) { return s.o['B3:Q42'] === '' && s.note === ''; }));
la('Tháng 1 đủ 31 trang, đúng tên', t.ds.filter(function (s) { return /\.01$/.test(s.ten); }).length === 31);
var m3 = may('2026-12-28T02:00:00Z'); m3.f.taoSoThangSau(); la('Tạo sẵn từ tháng 12: có sổ 2027-01', !!m3.prop['so_2027-01'] && m3.dem() === 1);
m3.f.taoSoThangSau(); la('Chạy lần hai không tạo thêm', m3.dem() === 1 && /Đã có sẵn/.test(m3.log[1])); la('Tệp tháng 12 giữ nguyên khách', Object.keys(m3.tep).filter(function (k) { return !/^moi/.test(k); }).every(function (k) { return m3.tep[k].ds[0].o['B3:Q42'] === 'cũ'; }));
var m4 = may('2027-01-20T02:00:00Z'); m4.f.taoSoThangSau(); la('Tháng 2 có 28 trang', m4.tep.moi1.ds.filter(function (s) { return /\.02$/.test(s.ten); }).length === 28);
console.log((n - hong) + '/' + n + ' đạt'); process.exit(hong ? 1 : 0);
