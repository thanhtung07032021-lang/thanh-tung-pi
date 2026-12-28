# Thu phan "Con thieu" (so dien thoai, tien, nguoi lam) o So dang bang va So khach hom nay. Khong cham so that. Chay: python3 kiem-thu/thu-con-thieu.py
import os,json
from playwright.sync_api import sync_playwright
def la(t,d,x=''): print('ĐẠT' if d else 'SAI',t,'' if d else x)
DS=[{'dong':3,'ten':'Cô A','sdt':'0901234567','nv':'Sinh','tm':300,'ck':'','combo':'','ghichu':'Bấm huyệt toàn thân'},{'dong':4,'ten':'Chú B','sdt':'','nv':'','tm':250,'ck':'','combo':'','ghichu':''},
    {'dong':5,'ten':'Chị <b>C','sdt':'','nv':'Đạt','tm':'','ck':'','combo':'','ghichu':''},{'dong':6,'ten':'Anh D','sdt':'0901234568','nv':'Đạt','tm':'','ck':'','combo':1,'ghichu':''}]
with sync_playwright() as p:
    b=p.chromium.launch()
    for q in ('2','1'):
        g=b.new_page(viewport={'width':1500,'height':900}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        g.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        g.add_init_script("localStorage.setItem('tt_nv','%s');localStorage.setItem('tt_tv','1');localStorage.setItem('tt_ten','T');localStorage.setItem('tt_sdt','0900000000');"%q)
        g.goto('file://'+os.path.abspath('the/index.html')+'#/nhanvien/bang'); g.wait_for_timeout(400)
        g.evaluate("ds=>{SB.ds=ds.map(function(r){var x=sbDongMoi();for(var k in r)x[k]=r[k];return x});SB.ds.push(sbDongMoi());SB.rieng='';sbTong()}",DS)
        t=g.evaluate("(document.querySelector('#sbtong .thieu')||{}).innerText||''")
        la('Bảng, quyền '+q+': 2 khách thiếu số, đúng tên','Số điện thoại: Chú B, Chị <b>C' in t and '2 khách' in t,t)
        la('Bảng, quyền '+q+': thiếu tiền không tính combo','Tiền: Chị <b>C' in t and 'Anh D' not in t,t); la('Bảng, quyền '+q+': thiếu người làm','Người làm: Chú B' in t,t)
        g.evaluate("SB.ds=[SB.ds[0]];sbTong()"); la('Đủ dữ liệu thì không hiện',g.query_selector('#sbtong .thieu') is None)
        t=g.evaluate("ds=>{var d=document.createElement('div');d.id='dsso';document.body.appendChild(d);veSo({trang:'27.12',ds:ds});return (d.querySelector('.thieu')||{}).innerText||''}",DS)
        la('Sổ khách hôm nay, quyền '+q,'Số điện thoại: Chú B, Chị <b>C' in t and 'Tiền: Chị <b>C' in t,t); la('Không báo lỗi',not er,er); g.close()
    b.close()
