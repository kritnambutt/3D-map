# กระดานเทียบของจริงกับโมเดล: python3 tools/compare-board.py <slug> <โฟลเดอร์ภาพจริง> <โฟลเดอร์เรนเดอร์> <ชื่อ,ชื่อ,...>
# ชื่อภาพจริงกับเรนเดอร์ต้องตรงกัน เรนเดอร์ด้วย tools/stand.cjs ที่พิกัดและทิศเดียวกับ Street View  ผลอยู่ที่ refs/<slug>/compare-board.jpg (ใช้เทียบเอง ห้ามขึ้นเว็บ)
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont, ImageOps
slug, real, mine, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
if len(names) < 4: sys.exit('ต้องเทียบอย่างน้อย 4 มุม')
fonts = [f for p in ('/usr/share/fonts/**/Loma-Bold.otf', '/usr/share/fonts/**/*Thai*.ttf', '/System/Library/Fonts/**/Thonburi.ttc') for f in glob.glob(p, recursive=True)]
F = lambda s: ImageFont.truetype(fonts[0], s)
W, H, G = 900, 560, 24; im = Image.new('RGB', (W * 2 + G * 3, 110 + len(names) * (H + 50)), '#fbfaf7'); d = ImageDraw.Draw(im)
d.text((G, 20), f'{slug}: ซ้ายของจริง (© Google / ผู้ถ่าย ใช้เทียบเท่านั้น)  ขวาโมเดล จุดยืนและทิศเดียวกัน', font=F(30), fill='#16212b')
for i, n in enumerate(names):
    y = 90 + i * (H + 50); d.text((G, y), n, font=F(22), fill='#cf3f29')
    for k, p in enumerate((f'{real}/{n}.jpg', f'{mine}/{n}.jpg')):
        if not os.path.exists(p): sys.exit('ไม่พบ ' + p)
        q = Image.open(p).convert('RGB')
        if not k: q = q.crop((0, 50 * q.height // 545, q.width, q.height))
        im.paste(ImageOps.fit(q, (W, H)), (G + k * (W + G), y + 34))
os.makedirs(f'refs/{slug}', exist_ok=True); im.save(f'refs/{slug}/compare-board.jpg', quality=84); print(f'refs/{slug}/compare-board.jpg', len(names), 'มุม')
