# Nói một câu đủ hết ở trang Nói để ghi khách. Chạy từ gốc kho: python3 kiem-thu/thu-noi-mot-cau.py
import os, subprocess, tempfile, sys
from playwright.sync_api import sync_playwright
goc = tempfile.mkdtemp(); os.symlink(os.path.abspath('the'), goc + '/the'); ra = goc + '/thu'; subprocess.check_call([sys.executable, 'kiem-thu/tao-trang-thu-ghi-khach.py', ra]); hong = 0
def la(t, d, x=''):
    global hong; hong += 0 if d else 1; print('ĐẠT' if d else 'SAI', t, '' if d else x)
CAU = 'Hôm nay xin được một khách bấm huyệt toàn thân chị Huyền thu tiền mặt'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 390, 'height': 844}); er = []; g.on('pageerror', lambda e: er.append(str(e)))
    f = 'index.html'
    def mo(): g.goto('about:blank'); g.goto('file://' + ra + '/' + f); g.wait_for_timeout(1500)
    def noi(t): g.evaluate('([t,k])=>GK.nhan(t,k)', [t, []]); g.wait_for_timeout(300); return g.inner_text('#gkcau')
    do = lambda: 'noiloi' in (g.get_attribute('#gkcau', 'class') or '')
    mo(); t = noi(CAU); la('Đúng câu anh Tùng nói: đọc lại đủ', all(x in t for x in ['khách chị Huyền', 'toàn thân', 'tiền mặt', 'Sinh làm']) and not do(), t); g.screenshot(path='/tmp/n1.png')
    g.click('button:has-text("Ghi vào sổ")'); g.wait_for_timeout(900); t = g.inner_text('#gkcau'); la('Ghi được vào sổ', 'Đã ghi chị Huyền' in t, t)
    t = noi('Đạt làm một khách chú Tư cổ vai gáy chuyển khoản'); la('Khách kế, đổi người làm', 'chú Tư' in t and 'Đạt làm' in t and 'chuyển khoản' in t, t)
    mo(); t = noi('khách chị Huyền bấm huyệt toàn thân thu tiền mặt'); la('Không nói người làm: đỏ, giữ lại phần đã nói', do() and 'chị Huyền' in t and 'Chỉ còn thiếu người làm' in t, t); g.screenshot(path='/tmp/n2.png')
    g.click('button[data-n="Sinh"]'); g.wait_for_timeout(300); t = g.inner_text('#gkcau'); la('Bấm tên xong tới thẳng đọc lại', 'khách chị Huyền' in t and 'Sinh làm' in t and not do(), t)
    mo(); t = noi('Long được một khách toàn thân chị Hoa tiền mặt'); la('Tên lạ: đỏ, nói rõ nghe ra gì', do() and 'long' in t and 'chị Hoa' in t, t); t = noi('Huy'); la('Nói tên xong đi tiếp', 'chị Hoa' in t and 'Huy làm' in t, t)
    t = noi('Long được một khách cổ vai gáy anh Ba tiền mặt'); la('Đang có người làm mà nghe tên lạ: hỏi lại, không ghi nhầm người', do() and 'long' in t, t)
    mo(); t = noi('Sinh'); la('Chỉ nói tên như trước', 'Chào Sinh' in t and not do(), t); t = noi('một khách bấm huyệt toàn thân tiền mặt'); la('Thiếu tên khách thì chỉ hỏi tên khách', 'tên' in t, t); t = noi('chị Huyền'); la('Đủ', 'khách chị Huyền' in t and 'Sinh làm' in t, t)
    mo(); t = noi('hôm nay trời đẹp quá'); la('Không hiểu: đỏ', do(), t)
    la('Không lỗi mã', not er, er)
print('Sai:', hong); sys.exit(1 if hong else 0)
