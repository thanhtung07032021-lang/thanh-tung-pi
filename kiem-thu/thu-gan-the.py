# Thu tron luong gan the tai quay, giao dien that noi voi may chu Firestore GIA LAP (127.0.0.1:8085) va luat firebase/firestore-khoa-3.9.rules. Khong cham du lieu that.
# Chay bo gia lap Firestore cong 8085 truoc, roi: python3 kiem-thu/thu-gan-the.py
import os,json,base64,time,urllib.request
from playwright.sync_api import sync_playwright
G='http://127.0.0.1:8085'; hong=0; op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def la(t,d,x=''):
    global hong; hong+=0 if d else 1; print('ĐẠT' if d else 'SAI',t,'' if d else x)
def goi(m,u,b=None,h={}):
    r=urllib.request.Request(G+u,data=b,method=m,headers={'Content-Type':'application/json',**h})
    try:
        with op.open(r) as x: return x.status,x.read()
    except urllib.error.HTTPError as e: return e.code,e.read()
D='/v1/projects/thanhtungapp/databases/(default)/documents/'; CHU={'Authorization':'Bearer owner'}
print(goi('PUT','/emulator/v1/projects/thanhtungapp:securityRules',json.dumps({'rules':{'files':[{'name':'r','content':open('firebase/firestore-khoa-3.9.rules',encoding='utf-8').read()}]}}).encode())[0])
goi('DELETE','/emulator/v1/projects/thanhtungapp/databases/(default)/documents')
S=lambda o:{'fields':{k:({'integerValue':str(v)} if isinstance(v,int) else {'stringValue':v}) for k,v in o.items()}}
goi('PATCH',D+'nhanvien/nv@x.com',json.dumps(S({'email':'nv@x.com','ten':'Hiển','vaiTro':'nhanvien'})).encode(),CHU)
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
def tok(uid,em): n=int(time.time()); return b64({'alg':'none','typ':'JWT'})+'.'+b64({'sub':uid,'user_id':uid,'email':em,'email_verified':True,'iat':n,'exp':n+3600,'aud':'thanhtungapp','iss':'https://securetoken.google.com/thanhtungapp','firebase':{'sign_in_provider':'password','identities':{}}})+'.'
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    def may(uid,em,ten,sdt,nv='0'):
        c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)))
        def di(r):
            q=r.request; u=q.url
            if u.startswith('file:'): return r.continue_()
            if 'firestore.googleapis.com' in u:
                if q.method=='OPTIONS': return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'})
                a=q.headers.get('authorization'); st,bd=goi(q.method,u.split('googleapis.com')[1],q.post_data_buffer,{'Authorization':a} if a else {})
                return r.fulfill(status=st,body=bd,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'})
            if 'securetoken' in u: return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},json={'id_token':tok(uid,em),'user_id':uid,'refresh_token':'r'})
            r.abort()
        g.route('**/*',di)
        g.add_init_script("if(!localStorage.tt_tv){localStorage.tt_tv='1';localStorage.tt_ten=%s;localStorage.tt_sdt='%s';localStorage.tt_email='%s';localStorage.tt_rt='r';localStorage.tt_nv='%s';}"%(json.dumps(ten),sdt,em,nv)); return g
    def mo(g,h): g.goto('file://'+os.path.abspath('the/index.html')+h); g.wait_for_timeout(1800)
    k=may('ukhach','k@x.com','Khách Thử','0908 000 001'); mo(k,'#/taikhoan'); t=k.inner_text('#diem')
    la('Khách mới thấy mã kích hoạt','Kích hoạt thẻ' in t,t); ma=k.inner_text('#diem .so [aria-hidden]'); la('Mã đủ 4 số',len(ma)==4 and ma.isdigit(),ma)
    k.reload(); k.wait_for_timeout(1500); la('Mở lại vẫn đúng mã cũ',k.inner_text('#diem .so [aria-hidden]')==ma)
    x=may('uxau','xau@x.com','Người lạ','0908000001'); mo(x,'#/taikhoan'); maX=x.inner_text('#diem .so [aria-hidden]'); la('Người khai trùng số chỉ thấy mã, không thấy điểm','Kích hoạt' in x.inner_text('#diem'))
    n=may('unv','nv@x.com','Hiển','0900000009','1'); mo(n,'#/nhanvien'); n.fill('#nvsdt','0908000001'); n.evaluate('timKhachNV()'); n.wait_for_timeout(1200)
    n.fill('#nvtenkhach','Khách Thử'); n.click('#nutdkho'); n.wait_for_timeout(1500); t=n.inner_text('#nvgan')
    la('Có hai người khai trùng số thì cảnh báo, không lộ mã','Có 2 tài khoản cùng khai số này' in t and ma not in t and ' '.join(ma) not in t,t)
    n.click('#nutle'); n.wait_for_timeout(1500); la('Cộng 1 điểm được','1 điểm' in n.inner_text('#nvkhach'),n.inner_text('#nvkhach')[:200])
    n.fill('#nvma4','%04d'%((int(ma)+1)%10000) if '%04d'%((int(ma)+1)%10000)!=maX else '%04d'%((int(ma)+2)%10000)); n.click('#nutgan'); n.wait_for_timeout(400); la('Mã sai thì khung đỏ, chưa gắn','không đúng. Chưa kích hoạt thẻ' in n.inner_text('#tbgan') and 'hoploi' in n.get_attribute('#tbgan','class'))
    n.fill('#nvma4',ma); n.click('#nutgan'); n.wait_for_timeout(1800); la('Gắn thẻ được, ghi lịch sử','đã xem được thẻ' in n.inner_text('#nvgan') and 'Kích hoạt thẻ' in n.inner_text('#nvls'),n.inner_text('#nvkhach')[-500:])
    n.evaluate("()=>{docGoogle=function(id,s,r,x){x([['Khách Thử'],['TT-0000'],['1 / 10'],['0 / 1']])}}"); n.fill('#nvmaps','TT-0000'); n.fill('#nvlinkps','https://docs.google.com/spreadsheets/d/MA_PHIEU_GIA_DE_THU_0000/edit'); n.click('#nutganps'); n.wait_for_timeout(1500); la('Gắn phiếu Google Sheet được','Đang gắn phiếu Google Sheet TT-0000' in n.inner_text('#nvkhach'))
    k.evaluate("()=>{docGoogle=function(id,s,r,x){window.IDP=id;x(r==='B6:B9'?[['a'],['b'],['c'],['0 / 1 buổi đã dùng']]:[['Buổi 1','27/11/2026','Sinh'],['Buổi 2','','']])}}"); k.evaluate('taiDiem()'); k.wait_for_timeout(1800)
    la('Khách thấy 1 điểm','Bạn đang có 1' in k.inner_text('#diem').replace('\n',' '),k.inner_text('#diem')); la('Khách thấy phiếu TT-0000','TT-0000' in k.inner_text('#phieu'),k.inner_text('#phieu')); la('Khách thấy lịch sử','Làm dịch vụ' in k.inner_text('#lichsu'),k.inner_text('#lichsu'))
    x.evaluate('taiDiem()'); x.wait_for_timeout(1500); la('Người lạ vẫn không thấy gì','Kích hoạt' in x.inner_text('#diem') and not x.inner_text('#lichsu').strip())
    st=x.evaluate("()=>new Promise(z=>layKhach(khoaSDT('0908000001'),(l,r)=>z([l,!!r])))"); la('Người lạ gọi thẳng máy chủ cũng bị chặn',st[1]==False and 'quyền' in str(st[0]),st)
    q=k.evaluate("()=>new Promise(z=>xoaDuLieuFS(z))"); la('Xóa tài khoản: gửi yêu cầu cho cơ sở',q=='yeucau',q)
    n.click('#nutgo'); n.wait_for_timeout(1500); k.evaluate('taiDiem()'); k.wait_for_timeout(1500); la('Gỡ thẻ thì khách không xem được nữa','Kích hoạt' in k.inner_text('#diem'))
    # Nút riêng Kích hoạt thẻ cho khách: vào thẳng bằng mã 4 số
    T=lambda i:n.inner_text(i)
    k2=may('uhai','hai@x.com','Chị Mẫu','0908000002'); mo(k2,'#/taikhoan'); m2=k2.inner_text('#diem .so [aria-hidden]')
    mo(n,'#/nhanvien'); n.click('text=Kích hoạt thẻ cho khách'); n.wait_for_timeout(600)
    n.fill('#kichma','12'); n.click('#nutkichtim'); n.wait_for_timeout(300); la('Thiếu số: đỏ','đủ 4 số' in T('#tbkich') and 'hoploi' in n.get_attribute('#tbkich','class'))
    sai=[c for c in ('%04d'%i for i in range(9)) if c not in (m2,ma,maX)][0]; n.fill('#kichma',sai); n.click('#nutkichtim'); n.wait_for_timeout(1000); la('Mã sai: đỏ','không đúng' in T('#tbkich') and 'hoploi' in n.get_attribute('#tbkich','class'),T('#tbkich'))
    n.fill('#kichma',' '.join(m2)); n.click('#nutkichtim'); n.wait_for_timeout(1500); la('Mã đúng: hiện tên, số, khách mới, không báo đỏ','Chị Mẫu' in T('#kichket') and '0908000002' in T('#kichket') and 'Khách mới' in T('#kichket') and 'Cảnh báo' not in T('#kichket'),T('#kichket'))
    n.click('#nutkich'); n.wait_for_timeout(2200); la('Kích hoạt khách mới xong','Đã kích hoạt thẻ cho Chị Mẫu' in T('#kichket') and 'hoploi' not in n.get_attribute('#thongbao','class'),T('#kichket'))
    k2.evaluate('taiDiem()'); k2.wait_for_timeout(1500); la('Khách thấy điểm','Bạn đang có 0' in k2.inner_text('#diem').replace('\n',' '),k2.inner_text('#diem'))
    n.fill('#kichma',m2); n.click('#nutkichtim'); n.wait_for_timeout(1200); la('Dùng lại mã cũ: đỏ','đã kích hoạt rồi' in T('#tbkich'),T('#tbkich'))
    m1=k.inner_text('#diem .so [aria-hidden]'); n.fill('#kichma',m1); n.click('#nutkichtim'); n.wait_for_timeout(1500); la('Hai người khai trùng số: cảnh báo đỏ','cùng khai số' in T('#kichket') and '1 điểm' in T('#kichket'),T('#kichket'))
    n.click('#nutkich'); n.wait_for_timeout(2200); la('Khách có thẻ sẵn: kích hoạt, giữ điểm','Đã kích hoạt' in T('#kichket'),T('#kichket')); n.click('text=Mở thẻ khách này'); n.wait_for_timeout(1800); la('Mở thẻ khách: còn 1 điểm','1 điểm' in T('#nvkhach') and 'đã xem được thẻ' in T('#nvgan'),T('body')[:600])
    n.evaluate("location.hash='#/nhanvien/kichhoat'"); n.wait_for_timeout(800); n.fill('#kichma',maX); n.click('#nutkichtim'); n.wait_for_timeout(1500); la('Người lạ khai trùng số thẻ đã kích hoạt: chặn, đỏ','tài khoản khác' in T('#kichket') and not n.query_selector('#nutkich'),T('#kichket'))
    la('Trang không báo lỗi',not er,er); b.close()
print('Số mục sai:',hong)
