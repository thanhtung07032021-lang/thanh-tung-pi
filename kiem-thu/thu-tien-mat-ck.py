# Thu o Tien mat, Chuyen khoan cua so bang khi khong con cot Tra bang, va go du so 300000. Khong cham so that.
import os
from playwright.sync_api import sync_playwright
def la(t,d,x=''): print('ĐẠT' if d else 'SAI',t,'' if d else x)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    def moi(trang='bang'):
        g=b.new_page(viewport={'width':1900,'height':900}); g.on('pageerror',lambda e:er.append(str(e)))
        g.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        g.add_init_script("localStorage.setItem('tt_nv','2');localStorage.setItem('tt_tv','1');localStorage.setItem('tt_ten','T');localStorage.setItem('tt_sdt','0900000000');")
        g.goto('file://'+os.path.abspath('the/index.html')+'#/nhanvien/'+trang); g.wait_for_timeout(300)
        g.evaluate("window.GUI=[];soGoi=function(k,d,x){if(k==='POST'){GUI.push(JSON.parse(JSON.stringify(d)));setTimeout(function(){x(null,{ok:true,dong:3,ds:[]})},30)}};congDiemTuSo=function(a,b,x){x('')};GIA_LAM_THEM.giachoi=100;GIA_LAM_THEM.dsh=100")
        if trang=='bang': g.evaluate("SB.ds=[sbDongMoi()];sbVe()"); g.fill('[data-k=ten]','Khách thử')
        return g
    T='#sbd0 '
    def go(g,k,v): o=g.locator(T+f'[data-k={k}]'); o.fill(''); o.press_sequentially(v); o.press('Tab')
    def dv(g): g.select_option(T+'[data-k=dv]','Bấm huyệt toàn thân')
    def x(g): return g.input_value(T+'[data-k=tm]'),g.input_value(T+'[data-k=ck]')
    def luu(g): g.focus('#sbngay'); g.wait_for_timeout(120); return [(d['tm'],d['ck']) for d in g.evaluate('GUI')]
    g=moi(); go(g,'tm','300000'); la('Gõ 300000 thành 300',x(g)==('300',''),x(g)); l=luu(g); la('Lưu 300',l==[(300,0)],l)
    g=moi(); go(g,'tm','3000'); la('3000 vẫn là 3 triệu',x(g)[0]=='3000',x(g))
    g=moi(); dv(g); go(g,'ck','300'); la('Chuyển khoản hết: tiền mặt tự trống',x(g)==('','300'),x(g)); g.select_option(T+'[data-k=them]','giachoi'); la('Làm thêm cộng vào chuyển khoản',x(g)==('','400'),x(g)); l=luu(g); la('Lưu chuyển khoản 400',l==[(0,400)],l)
    g=moi(); dv(g); go(g,'ck','300000'); la('Gõ 300000 ở chuyển khoản',x(g)==('','300'),x(g))
    g=moi(); dv(g); go(g,'ck','100'); la('Trả hai cách: 200 và 100',x(g)==('200','100'),x(g)); l=luu(g); la('Lưu luôn hai cách',l==[(200,100)],l)
    g=moi(); go(g,'tm','200'); go(g,'ck','100'); la('Tiền mặt gõ tay thì giữ nguyên',x(g)==('200','100'),x(g)); l=luu(g); la('Hỏi lại trước khi lưu hai cách',l==[] and g.locator('button:has-text("Đúng, khách trả cả hai")').count()==1,l)
    g=moi(); dv(g); go(g,'ck','300'); go(g,'ck',''); g.locator(T+'[data-k=ck]').press('Tab'); la('Xóa chuyển khoản thì tiền về tiền mặt',x(g)==('300',''),x(g))
    g=moi(); go(g,'ck','300'); dv(g); la('Chuyển khoản gõ trước, chọn dịch vụ sau',x(g)==('','300'),x(g))
    g=moi(); t=g.evaluate("SB.ds=[sbTuSo({dong:3,ten:'a',tm:300000}),sbTuSo({dong:4,ten:'b',tm:300})];sbVe();document.getElementById('sbtong').textContent"); la('Tổng hai dòng 300000 và 300 là 600 nghìn','Tiền mặt 600 nghìn đồng, chuyển khoản 0 đồng, cộng 600 nghìn đồng' in t,t)
    h=g.inner_text('.bangso thead'); la('Đã bỏ chữ (nghìn) và Trả bằng','nghìn' not in h and 'Trả bằng' not in h,h)
    g=moi('so'); g.locator('#sotientra').press_sequentially('300000'); la('Trang điện thoại hiểu 300000',g.evaluate('chiaTienSo().tm')==300 and '300 nghìn' in g.inner_text('#sotien'),g.inner_text('#sotien'))
    la('Trang không báo lỗi',not er,er)
