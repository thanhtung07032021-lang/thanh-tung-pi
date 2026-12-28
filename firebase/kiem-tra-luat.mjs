import { initializeTestEnvironment, assertSucceeds as ok, assertFails as no } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import fs from 'fs';
const env = await initializeTestEnvironment({ projectId: 'thanhtungapp', firestore: { rules: fs.readFileSync(new URL('./firestore-khoa-3.9.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8085 } });
const K = 'a'.repeat(64);
await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  await setDoc(doc(d, 'nhanvien/nv@x.com'), { email: 'nv@x.com', ten: 'Mỹ', vaiTro: 'nhanvien' });
  await setDoc(doc(d, 'nhanvien/nv2@x.com'), { email: 'nv2@x.com', ten: 'Hiển' });
  await setDoc(doc(d, 'nhanvien/qt@x.com'), { email: 'qt@x.com', ten: 'Sinh', vaiTro: 'quantri' });
  await setDoc(doc(d, 'nhanvien/chua@x.com'), { email: 'chua@x.com', ten: 'Đạt' });
  await setDoc(doc(d, 'khach/' + K), { ten: 'Lan', sdt: '0901234567', diem: 2, uid: 'khach1' });
  await setDoc(doc(d, 'khach/' + K + '/lichsu/cu'), { noiDung: 'cũ', diem: 1, email: 'nv@x.com' });
  await setDoc(doc(d, 'viec/vcu'), { email: 'nv2@x.com', ngay: '2026-12-14', loai: 'cong', khoa: K });
});
const ctx = (uid, email, v = true) => env.authenticatedContext(uid, { email, email_verified: v }).firestore();
const chu = ctx('EPIOJ1vyBZVkcJpvOWGOviNlR703', 'thanhtung07032021@gmail.com'), nv = ctx('u_nv', 'nv@x.com'), qt = ctx('u_qt', 'qt@x.com'),
  chua = ctx('u_chua', 'chua@x.com', false), khach = ctx('khach1', 'k@x.com'), la = ctx('la', 'la@x.com');
let n = 0, hong = 0;
async function t(ten, p) { n++; try { await p; console.log('DAT  ' + ten); } catch (e) { hong++; console.log('HONG ' + ten + ' :: ' + e.message.slice(0, 150)); } }
function sua(d, email, uid, id, diem = 3) { const b = writeBatch(d);
  b.update(doc(d, 'khach/' + K), { diem, viecId: 'v' + id, suaBoi: email });
  b.set(doc(d, 'khach/' + K + '/lichsu/' + id), { noiDung: 'x', diem: 1, email, uid, luc: serverTimestamp() });
  b.set(doc(d, 'viec/v' + id), { email, uid, ten: 'Mỹ', ngay: '2026-12-14', luc: serverTimestamp(), loai: 'cong', noiDung: 'x', diem: 1, khoa: K, lsId: id });
  return b.commit(); }
// nhân viên tự nâng quyền
await t('NV tu nang len quan tri: bi chan', no(updateDoc(doc(nv, 'nhanvien/nv@x.com'), { vaiTro: 'quantri' })));
await t('NV tu ghi lanVao, uid: duoc', ok(updateDoc(doc(nv, 'nhanvien/nv@x.com'), { lanVao: 'x', uid: 'u_nv', daXacNhan: true })));
await t('NV them nguoi moi: bi chan', no(setDoc(doc(nv, 'nhanvien/moi@x.com'), { email: 'moi@x.com', ten: 'A', vaiTro: 'nhanvien' })));
await t('Nguoi la tu tao ho so NV: bi chan', no(setDoc(doc(la, 'nhanvien/la@x.com'), { email: 'la@x.com', ten: 'A' })));
await t('QT them Nhan vien: duoc', ok(setDoc(doc(qt, 'nhanvien/moi@x.com'), { email: 'moi@x.com', ten: 'A', vaiTro: 'nhanvien' })));
await t('QT them Quan tri: bi chan', no(setDoc(doc(qt, 'nhanvien/moi2@x.com'), { email: 'moi2@x.com', ten: 'B', vaiTro: 'quantri' })));
await t('QT nang NV len QT: bi chan', no(updateDoc(doc(qt, 'nhanvien/nv2@x.com'), { vaiTro: 'quantri' })));
await t('QT xoa NV: duoc', ok(deleteDoc(doc(qt, 'nhanvien/moi@x.com'))));
await t('QT xoa chinh minh/QT: bi chan', no(deleteDoc(doc(qt, 'nhanvien/qt@x.com'))));
await t('Chu them Quan tri: duoc', ok(setDoc(doc(chu, 'nhanvien/moi2@x.com'), { email: 'moi2@x.com', ten: 'B', vaiTro: 'quantri' })));
await t('Chu xoa Quan tri: duoc', ok(deleteDoc(doc(chu, 'nhanvien/moi2@x.com'))));
await t('NV chua xac minh doc ho so minh: duoc', ok(getDoc(doc(chua, 'nhanvien/chua@x.com'))));
await t('NV chua xac minh sua the: bi chan', no(sua(chua, 'chua@x.com', 'u_chua', 'c1')));
await t('Khach doc danh sach NV: bi chan', no(getDocs(collection(khach, 'nhanvien'))));
// sửa thẻ
await t('NV cong diem kem nhat ky: duoc', ok(sua(nv, 'nv@x.com', 'u_nv', 'l1')));
await t('NV cong diem mao danh email nguoi khac: bi chan', no(sua(nv, 'nv2@x.com', 'u_nv', 'l2')));
await t('NV sua the khong kem nhat ky: bi chan', no(updateDoc(doc(nv, 'khach/' + K), { diem: 99 })));
await t('NV sua the dung lai viecId cu: bi chan', no(updateDoc(doc(nv, 'khach/' + K), { diem: 99, viecId: 'vl1', suaBoi: 'nv@x.com' })));
await t('NV sua nhat ky viec: bi chan', no(updateDoc(doc(nv, 'viec/vl1'), { diem: 9 })));
await t('Chu xoa nhat ky viec: bi chan', no(deleteDoc(doc(chu, 'viec/vl1'))));
await t('NV sua noi dung lich su: bi chan', no(updateDoc(doc(nv, 'khach/' + K + '/lichsu/l1'), { diem: 9 })));
const gx = (d, email, id, vid) => { const b = writeBatch(d); b.update(doc(d, 'khach/' + K), { diem: 2, viecId: vid, suaBoi: email });
  b.update(doc(d, 'khach/' + K + '/lichsu/' + id), { huy: true, huyLuc: 'x', huyBoi: 'Mỹ', huyEmail: email });
  b.set(doc(d, 'viec/' + vid), { email, uid: email === 'nv@x.com' ? 'u_nv' : 'u_qt', ngay: '2026-12-14', luc: serverTimestamp(), loai: 'xoa', khoa: K }); return b.commit(); };
await t('NV go viec vua ghi: duoc', ok(gx(nv, 'nv@x.com', 'l1', 'vx1')));
await t('NV go viec cu khong co gio: bi chan', no(gx(nv, 'nv@x.com', 'cu', 'vx2')));
await t('QT go viec cu: duoc', ok(gx(qt, 'qt@x.com', 'cu', 'vx3')));
await t('NV xoa the khach: bi chan', no(deleteDoc(doc(nv, 'khach/' + K + '/lichsu/l1'))));
// xem việc
await t('QT xem viec moi nguoi: duoc', ok(getDocs(query(collection(qt, 'viec'), where('ngay', '==', '2026-12-14')))));
await t('NV xem viec moi nguoi: bi chan', no(getDocs(query(collection(nv, 'viec'), where('ngay', '==', '2026-12-14')))));
await t('NV xem viec cua minh: duoc', ok(getDocs(query(collection(nv, 'viec'), where('ngay', '==', '2026-12-14'), where('email', '==', 'nv@x.com')))));
await t('NV doc viec cua nguoi khac: bi chan', no(getDoc(doc(nv, 'viec/vcu'))));
await t('NV doc yeu cau xoa: bi chan', no(getDocs(collection(nv, 'yeucauxoa'))));
await t('QT doc yeu cau xoa: duoc', ok(getDocs(collection(qt, 'yeucauxoa'))));
await t('Khach gui yeu cau xoa: duoc', ok(setDoc(doc(khach, 'yeucauxoa/' + K), { khoa: K, uid: 'khach1', luc: 1 })));
// khách
// bản 3.9: khách chỉ xem thẻ đã gắn tại quầy
const G = 'c'.repeat(64);
await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  await setDoc(doc(d, 'khach/' + G), { ten: 'Khách Thử', sdt: '0908000000', diem: 5, uid: 'khach1', daGan: true });
  await setDoc(doc(d, 'khach/' + G + '/lichsu/a'), { noiDung: 'x', diem: 1 }); });
const xin = (uid, them = {}) => ({ uid, ten: 'Na', sdt: '0909999999', khoa: K, ma: '4827', luc: 1, ...them });
await t('Khach doc the da gan cua minh: duoc', ok(getDoc(doc(khach, 'khach/' + G))));
await t('Khach tim the theo uid cua minh: duoc', ok(getDocs(query(collection(khach, 'khach'), where('uid', '==', 'khach1'), where('daGan', '==', true)))));
await t('Khach doc lich su the cua minh: duoc', ok(getDocs(collection(khach, 'khach/' + G + '/lichsu'))));
await t('Khach co uid nhung chua gan tai quay: bi chan', no(getDoc(doc(khach, 'khach/' + K))));
await t('Nguoi khac doc the: bi chan', no(getDoc(doc(la, 'khach/' + G))));
await t('Nguoi khac doc lich su: bi chan', no(getDocs(collection(la, 'khach/' + G + '/lichsu'))));
await t('Nguoi khac tim theo uid cua khach: bi chan', no(getDocs(query(collection(la, 'khach'), where('uid', '==', 'khach1'), where('daGan', '==', true)))));
await t('Khach lay ca danh sach the: bi chan', no(getDocs(collection(khach, 'khach'))));
await t('Chua dang nhap doc the: bi chan', no(getDoc(doc(env.unauthenticatedContext().firestore(), 'khach/' + G))));
await t('Khach tu tao the: bi chan', no(setDoc(doc(la, 'khach/' + 'b'.repeat(64)), { ten: 'Na', sdt: '0909999999', ma: 'TT999999', diem: 0, daTich: 0, daDoi: 0, ngayDangKy: 'x', capNhat: 'x', uid: 'la' })));
await t('Khach tu gan the: bi chan', no(updateDoc(doc(la, 'khach/' + K), { uid: 'la', daGan: true })));
await t('Khach tu cong diem: bi chan', no(updateDoc(doc(khach, 'khach/' + G), { diem: 50 })));
await t('Khach tu xoa the: bi chan', no(deleteDoc(doc(khach, 'khach/' + G))));
await t('Khach xin gan the: duoc', ok(setDoc(doc(la, 'xinthe/la'), xin('la'))));
await t('Khach xin thay nguoi khac: bi chan', no(setDoc(doc(la, 'xinthe/khach1'), xin('khach1'))));
await t('Xin voi ten co the HTML: bi chan', no(setDoc(doc(la, 'xinthe/la'), xin('la', { ten: '<img>' }))));
await t('Xin voi ma sai dang: bi chan', no(setDoc(doc(la, 'xinthe/la'), xin('la', { ma: '12a4' }))));
await t('Khach doc yeu cau cua nguoi khac: bi chan', no(getDoc(doc(khach, 'xinthe/la'))));
await t('NV tim yeu cau theo khoa: duoc', ok(getDocs(query(collection(nv, 'xinthe'), where('khoa', '==', K)))));
{ const b = writeBatch(nv); b.update(doc(nv, 'khach/' + K), { uid: 'la', daGan: true, viecId: 'vg1', suaBoi: 'nv@x.com' });
  b.set(doc(nv, 'viec/vg1'), { email: 'nv@x.com', uid: 'u_nv', ngay: '2026-12-28', luc: serverTimestamp(), loai: 'khac', khoa: K });
  await t('NV gan the kem nhat ky: duoc', ok(b.commit())); }
await t('Gan xong khach doc duoc the: duoc', ok(getDoc(doc(la, 'khach/' + K))));
await t('NV xoa yeu cau da xong: duoc', ok(deleteDoc(doc(nv, 'xinthe/la'))));
await t('NV tao the ho khach: duoc', ok(setDoc(doc(nv, 'khach/' + 'd'.repeat(64)), { ten: 'Mai', sdt: '0909999998', diem: 0 })));
await t('Khach doc nhat ky viec: bi chan', no(getDoc(doc(khach, 'viec/vl1'))));
console.log(`\n${n - hong}/${n} phep thu dat`); await env.cleanup(); process.exit(hong ? 1 : 0);
