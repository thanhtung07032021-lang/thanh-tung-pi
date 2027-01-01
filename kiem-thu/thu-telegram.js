// Chạy: node kiem-thu/thu-telegram.js . Giả lập Telegram, tên khách giả, không gửi đi đâu.
var fs = require('fs'), path = require('path'), ma = fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'so-khach.gs'), 'utf8'), n = 0, hong = 0;
function la(t, d, x) { n++; if (!d) hong++; console.log((d ? 'ĐẠT ' : 'HỎNG ') + t, d ? '' : x); }
function may(prop, tra) { var goi = [], log = [], P = { getProperty: function (k) { return prop[k] || null; }, setProperty: function (k, v) { prop[k] = v; } };
  var f = new Function('PropertiesService', 'UrlFetchApp', 'Utilities', 'Logger', ma + '\nreturn { tin: tinKhachMoi, bao: baoTelegram, noi: noiTelegram };')({ getScriptProperties: function () { return P; } },
    { fetch: function (u, o) { goi.push([u, JSON.parse(o.payload)]); if (tra === 'loi') throw new Error('mạng'); return { getContentText: function () { return JSON.stringify(/getUpdates/.test(u) ? tra : { ok: true }); } }; } }, { formatDate: function () { return '10:56'; } }, { log: function (t) { log.push(t); } });
  return { f: f, goi: goi, log: log, prop: prop }; }
var d = { ten: 'Chú Mẫu', dichvu: 1, nv: 'Hiển', tm: 300, sdt: '0900000001', benhly: 'bệnh riêng', ghichu: 'Bấm huyệt toàn thân. khách dặn riêng' }, m = may({});
la('Đủ tên, dịch vụ, người làm, tiền', m.f.tin(d, '10:56') === 'Khách mới, 10:56\nChú Mẫu\nBấm huyệt toàn thân\nNgười làm: Hiển\n300 nghìn tiền mặt', m.f.tin(d, '10:56'));
la('Không lộ số điện thoại, bệnh, ghi chú riêng', !/0900|bệnh riêng|dặn/.test(m.f.tin(d, '1')));
la('Ghi chú lạ không bị gửi', /Dịch vụ chính/.test(m.f.tin({ ten: 'A', dichvu: 1, ghichu: 'đau lưng nặng, gọi 0900' }, '1')));
la('Combo', /Combo, đã trả trước/.test(m.f.tin({ ten: 'A', dichvu: 1, combo: 1, ghichu: 'Châm cứu kết hợp bấm huyệt' }, '1')) && /Châm cứu kết hợp bấm huyệt/.test(m.f.tin({ ten: 'A', dichvu: 1, ghichu: 'Châm cứu kết hợp bấm huyệt' }, '1')));
la('Làm thêm, trả hai kiểu', /Giác hơi 2 lần[\s\S]*100 nghìn tiền mặt, 50 nghìn chuyển khoản/.test(m.f.tin({ ten: 'A', giachoi: 2, tm: 100, ck: 50 }, '1')));
m.f.bao(d); la('Chưa nối: không gọi, không lỗi', m.goi.length === 0);
m = may({ TG_TOKEN: 'x', TG_CHAT: '-5' }); m.f.bao(d); la('Đã nối: gửi đúng nhóm', m.goi.length === 1 && m.goi[0][1].chat_id === '-5');
m = may({ TG_TOKEN: 'x', TG_CHAT: '-5' }, 'loi'); m.f.bao(d); la('Mất mạng: sổ không lỗi', true);
function up(ds) { return { ok: true, result: ds.map(function (c) { return { message: { chat: c } }; }) }; }
m = may({ TG_TOKEN: 'x' }, up([{ id: 1, type: 'private' }, { id: -7, type: 'group', title: 'Sổ khách' }])); m.f.noi(); la('Nối đúng nhóm duy nhất', m.prop.TG_CHAT === '-7' && /Đã nối/.test(m.log[0]), m.log);
m = may({ TG_TOKEN: 'x' }, up([{ id: -7, type: 'group', title: 'A' }, { id: -8, type: 'group', title: 'B' }])); m.f.noi(); la('Nhiều nhóm thì dừng', !m.prop.TG_CHAT);
m = may({ TG_TOKEN: 'x' }, up([{ id: 1, type: 'private', first_name: 'Chủ' }])); m.f.noi(); la('Không có nhóm: nối khung chat riêng duy nhất', m.prop.TG_CHAT === '1' && /riêng của Chủ/.test(m.log[0]), m.log);
m = may({ TG_TOKEN: 'x' }, up([{ id: 1, type: 'private', first_name: 'Chủ' }, { id: 2, type: 'private', first_name: 'Lạ' }])); m.f.noi(); la('Hai người nhắn bot thì dừng', !m.prop.TG_CHAT);
m = may({ TG_TOKEN: 'x' }, up([])); m.f.noi(); la('Chưa ai nhắn bot thì dừng', !m.prop.TG_CHAT);
console.log((n - hong) + '/' + n + ' đạt'); process.exit(hong ? 1 : 0);
