# QUY TAC BAT BUOC (28/12/2026): bao sai, bao loi phai la khung DO va con tro phai duoc dua toi khung do. Bao thanh cong van la khung xanh.
# Chay: python3 kiem-thu/thu-canh-bao.py . Khong cham du lieu that.
import os
from playwright.sync_api import sync_playwright
hong=0
def la(t,d,x=''):
    global hong; hong+=0 if d else 1; print('ĐẠT' if d else 'SAI',t,'' if d else x)
DO='rgb(178, 58, 46)'
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    def mo(h,nv='0',tv='1',w=390):
        c=b.new_context(viewport={'width':w,'height':844}); g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)))
        g.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        g.add_init_script("localStorage.tt_nv='%s';%slocalStorage.tt_xinquyen='1';"%(nv,"localStorage.tt_tv='1';localStorage.tt_ten='T';localStorage.tt_sdt='0900000000';localStorage.tt_email='t@x.com';" if tv=='1' else ''))
        g.goto('file://'+os.path.abspath('the/index.html')+h); g.wait_for_timeout(500); return g
    def do(g,o,t,chu,nut=False):
        g.wait_for_timeout(250)
        k=g.evaluate("o=>{var r=document.querySelector(o),e=r&&(r.classList.contains('hoploi')?r:r.querySelector('.hoploi'));if(!e)return null;var c=getComputedStyle(e),a=document.activeElement,q=e.getBoundingClientRect();return {nen:c.backgroundColor,chu:e.innerText,toi:e.contains(a)&&a.tagName==='P',thay:q.top>=0&&q.bottom<=innerHeight,nut:!!e.querySelector('button')}}",o)
        la(t+': khung đỏ, có chữ Cảnh báo, đưa tới khung', bool(k) and k['nen']==DO and 'Cảnh báo' in k['chu'] and chu in k['chu'] and k['toi'] and k['thay'] and (not nut or k['nut']),k or g.inner_text(o)[:200])
    g=mo('#/taikhoan/dangky',tv='0'); g.fill('#tvten','A'); g.fill('#tvsdt','123'); g.click('#nutdk'); do(g,'#thongbao','Đăng ký, số điện thoại sai','Số điện thoại chưa đúng',True)
    g.click('text=Về ô cần sửa'); la('Nút Về ô cần sửa đưa về đúng ô, ô có viền đỏ',g.evaluate("document.activeElement.id==='tvsdt'&&document.activeElement.classList.contains('oloi')")); g.type('#tvsdt','4'); la('Gõ lại thì ô hết đỏ',not g.evaluate("document.getElementById('tvsdt').classList.contains('oloi')"))
    g=mo('#/datlich'); g.fill('#ten','A'); g.fill('#sdt','12345'); g.click('#nutguithang'); do(g,'#thongbao','Đặt lịch, số điện thoại sai','Số điện thoại chưa đúng',True)
    g=mo('#/nhanvien',nv='1'); g.fill('#nvsdt','12345'); g.evaluate('timKhachNV()'); do(g,'#nvkhach','Tìm khách, số sai','Số điện thoại chưa đúng')
    g.evaluate("()=>{layKhach=function(k,x){x(null,null)}}"); g.fill('#nvsdt','0901234567'); g.evaluate('timKhachNV()'); do(g,'#nvkhach','Tìm khách, số chưa có thẻ','chưa có thẻ')
    g.click('#nutdkho'); do(g,'#thongbao','Đăng ký hộ, thiếu tên','họ tên khách')
    g.evaluate("()=>{var K={ten:'Khách Thử',sdt:'0901234567',ma:'TT234567',diem:2};layKhach=function(k,x){x(null,{k:JSON.parse(JSON.stringify(K)),cap:'1'})};layLichSu=function(k,x){x(null,[])};luuKhachKemLichSu=function(a,k,c,d,e,x){x(null,'2')};goiFS=function(m,u,d,x){if(/runQuery/.test(u))return x(null,[{document:{name:'a/b',fields:goiTruong({uid:'u1',ten:'Khách Thử',ma:'4827'})}},{document:{name:'a/c',fields:goiTruong({uid:'u2',ten:'Người Lạ',ma:'1111'})}}]);x(null,{})};docGoogle=function(i,s,r,x){x(/^SAI/.test(i)?null:[[/^LA/.test(i)?'Chị Hoa':'Khách Thử'],['TT-0000'],[''],['']])};timKhachNV()}"); g.wait_for_timeout(300)
    la('Hai người khai trùng số: có khung đỏ, không lộ mã',g.locator('#nvgan .hoploi').count()==1 and '4827' not in g.inner_text('#nvgan'))
    g.fill('#nvma4','12'); g.click('#nutgan'); do(g,'#tbgan','Mã thiếu số','đủ 4 số',True)
    g.fill('#nvma4','9999'); g.click('#nutgan'); do(g,'#tbgan','Mã 4 số sai','không đúng. Chưa kích hoạt thẻ',True)
    L='https://docs.google.com/spreadsheets/d/'; g.fill('#nvmaps','TT-0009'); g.fill('#nvlinkps',L+'DUNG_00000000000000000000/edit'); g.click('#nutganps'); do(g,'#tbps','Liệu trình sai mã','Liệu trình không đúng',True)
    g.fill('#nvmaps','TT-0000'); g.fill('#nvlinkps','abc'); g.click('#nutganps'); do(g,'#tbps','Link phiếu sai','Link phiếu chưa đúng',True)
    g.fill('#nvlinkps',L+'SAI_000000000000000000000/edit'); g.click('#nutganps'); do(g,'#tbps','Phiếu không mở được','Không mở được phiếu')
    g.fill('#nvlinkps',L+'LA_0000000000000000000000/edit'); g.click('#nutganps'); do(g,'#tbps','Phiếu của người khác','Tên không khớp')
    g.click('#nutdoi'); do(g,'#thongbao','Đổi thưởng chưa đủ điểm','chưa đủ')
    g.fill('#nvma4','4827'); g.click('#nutgan'); g.wait_for_timeout(400); la('Mã đúng thì gắn được, khung xanh','Đã kích hoạt thẻ' in g.inner_text('#thongbao') and g.evaluate("getComputedStyle(document.getElementById('thongbao')).backgroundColor")=='rgb(230, 242, 235)',g.inner_text('#nvkhach')[:300])
    g=mo('#/nhanvien/so',nv='1'); g.click('#nutso'); do(g,'#thongbao','Sổ khách, thiếu tên','tên khách',True)
    g=mo('#/nhanvien/bang',nv='2',w=1500); g.evaluate("()=>{soGoi=function(k,d,x){x('Không kết nối được sổ.')};SB.ds=[sbDongMoi()];sbVe()}"); g.fill('#sbd0 [data-k=sdt]','0901234567'); g.evaluate('SB.ds[0]._ban=1;sbLuu(0)'); do(g,'#sbtb','Sổ bảng, thiếu tên','Chưa có tên khách',True)
    g.fill('#sbd0 [data-k=ten]','Khách Thử'); g.evaluate('SB.ds[0]._ban=1;sbLuu(0)'); do(g,'#sbtb','Sổ bảng, lưu hỏng','chưa lưu được'); la('Dòng hỏng có ô trạng thái đỏ',g.evaluate("getComputedStyle(document.getElementById('sbt0').closest('td')).backgroundColor")==DO)
    ds=g.evaluate("""()=>[['Đã ghi A vào sổ. Khách có thẻ: đã cộng 1 điểm.',1],['Đang gửi lịch hẹn...',1],['Đã thôi sửa.',1],[chuMa('A','0901','123456'),1],['Đã có kỹ thuật viên tên A.',0],['Đã ghi A vào sổ. Chưa cộng điểm được: lỗi',0],['Đã đặt lịch cho A. Lịch đã có trong app, nhưng chưa gửi được sang Google Lịch.',0],['Tài khoản này chưa có quyền.',0],['Không kết nối được.',0],['Email hoặc mật khẩu chưa đúng.',0],['Phiếu đã đủ buổi.',0],['Dòng 1: thêm Giác hơi. Tiền mặt 200 nghìn.',1],['Dòng 1 có cả tiền mặt 100 nghìn và chuyển khoản 200 nghìn.',0],['Dòng 2, A, chưa lưu được. x',0]].filter(x=>laTinTot(x[0])!==!!x[1]).map(x=>x[0])"""); la('Phân đúng câu báo xong và câu cảnh báo',not ds,ds)
    ds=g.evaluate("""()=>[['Em chưa nhận ra tên người làm.',1],['Em nghe được 9 số: 1. Số này chưa đúng.',1],['Ngày đó đã qua. Anh chị muốn đến ngày nào?',1],['Chưa ghi được vào sổ. x',1],['Khách tên gì anh?',0],['Anh chị muốn đến ngày nào? Cơ sở nhận lịch trong 14 ngày tới.',0],['Chào Hiển. Hôm nay đã ghi 2 khách trong sổ.',0]].filter(x=>laCauLoi(x[0])!==!!x[1]).map(x=>x[0])"""); la('Trợ lý nói: câu nghe sai tô đỏ, câu hỏi thường không đỏ',not ds,ds)
    la('Trang không báo lỗi',not er,er); b.close()
print('Số mục sai:',hong)
