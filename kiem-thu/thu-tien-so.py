# Thu cach tinh tien so khach, trang bang va trang dien thoai. Khong cham so that. Chay: python3 kiem-thu/thu-tien-so.py
import os
from playwright.sync_api import sync_playwright
F='file://'+os.path.abspath('the/index.html')
TT='Bấm huyệt toàn thân'
CA=[ # ten, buoc, tien mong doi
 ('dịch vụ rồi làm thêm',['dv:TT','giachoi','dsh'],500),('làm thêm rồi dịch vụ',['giachoi','dsh','dv:TT'],500),
 ('xen kẽ',['giachoi','dv:TT','dsh'],500),('chỉ dịch vụ',['dv:TT'],300),('chỉ làm thêm',['giachoi'],100),
 ('gõ tay giữ nguyên',['tien:270','dv:TT'],270),('gõ tay trùng tiền làm thêm',['giachoi','tien:100','dv:TT'],100),
 ('đổi dịch vụ',['giachoi','dv:TT','dv:VAI'],350),('bỏ dịch vụ',['giachoi','dv:TT','dv:'],100),
 ('combo rồi dịch vụ',['combo','dv:TT'],0),('dịch vụ rồi combo',['dv:TT','combo'],0),('combo, làm thêm, dịch vụ',['combo','giachoi','dv:TT'],100),
 ('làm thêm, dịch vụ, combo',['giachoi','dv:TT','combo'],100),
 ('sửa giá sau rồi đổi dịch vụ',['dv:TT','tien:250','dv:VAI'],250)]
loi=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for trang in ('bang','so'):
        for ten,buoc,mong in CA:
            g=b.new_page(viewport={'width':1900,'height':900}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
            g.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
            g.add_init_script("localStorage.setItem('tt_nv','2');localStorage.setItem('tt_tv','1');localStorage.setItem('tt_ten','T');localStorage.setItem('tt_sdt','0900000000');")
            g.goto(F+'#/nhanvien/'+trang); g.wait_for_timeout(250)
            g.evaluate("GIA_LAM_THEM.giachoi=100;GIA_LAM_THEM.dsh=100"+(";SB.ds=[sbDongMoi()];sbVe()" if trang=='bang' else ""))
            vai=g.evaluate("sbDichVu().map(d=>d[0]).filter(x=>/vai/.test(x))[0]")
            o=(lambda k:f'[data-k={k}]') if trang=='bang' else None
            tien=o('tm') if o else '#sotientra'
            for x in buoc:
                k,_,v=x.partition(':')
                if k=='dv': g.select_option(o('dv') if o else '#sodvchinh',{'TT':TT,'VAI':vai,'':''}[v])
                elif k=='tien': g.locator(tien).fill(''); g.locator(tien).press_sequentially(v)
                elif o and k!='combo': g.select_option(o('them'),k)
                elif o: g.locator(o(k)).press_sequentially('1')
                else: g.evaluate(f"demDV('{k}',1)")
            ra=int(g.input_value(tien) or 0); dat=ra==mong and not er; loi+=not dat
            print('ĐẠT' if dat else 'SAI',trang,ten,ra,'' if dat else mong,er or ''); g.close()
    # chuyen khoan truoc
    b.close()
print('Số ca sai:',loi)
