# กระดานรวมภาพสำรวจ (Canvas): python3 tools/survey-board.py <slug> <โฟลเดอร์ภาพ>
# อ่านชื่อไฟล์และคำบรรยายจาก plans/<slug>.survey.md แล้ววางภาพรวมเป็น refs/<slug>/survey-board.jpg
import sys, os, re, glob
from PIL import Image, ImageDraw, ImageFont
slug, src = sys.argv[1], sys.argv[2]
md = open(f'plans/{slug}.survey.md', encoding='utf8').read()
fonts = [f for p in ('/usr/share/fonts/**/Loma-Bold.otf', '/usr/share/fonts/**/*Thai*.ttf', '/System/Library/Fonts/**/Thonburi.ttc', '/System/Library/Fonts/**/Ayuthaya.ttf') for f in glob.glob(p, recursive=True)]
if not fonts: sys.exit('ไม่พบฟอนต์ไทยในเครื่องนี้')
F = lambda s: ImageFont.truetype(fonts[0], s)
items, missing = [], []
for sec in re.split(r'^## ', md, flags=re.M)[1:4]:
    head, rows = sec.split('\n')[0], [l for l in sec.split('\n') if l.strip().startswith('|')][2:]
    for l in rows:
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        for f in re.findall(r'[\w.-]+\.(?:jpe?g|png|webp)', c[-1], flags=re.I):
            p = os.path.join(src, f)
            if not os.path.exists(p): missing.append(f); continue
            text = {'1': f'{c[0]}: {c[2]}', '2': f'ด้าน {c[0]} · {c[1]} · {c[3]} · {c[5] if len(c) > 5 else ""}', '3': f'{c[1]} · {c[2]}'}[head[0]]
            a = re.search(r'-(\d+|up)\.\w+$', f)
            if head[0] == '2' and a: text = ('เงยหน้า' if a[1] == 'up' else f'หัน {int(a[1])}°') + ' · ' + text
            items.append((head, p, text))
if missing: sys.exit('บันทึกสำรวจอ้างถึงภาพที่ไม่มีในโฟลเดอร์: ' + ', '.join(missing))
if not items: sys.exit('ช่อง "ไฟล์" ในบันทึกสำรวจยังไม่มีชื่อภาพ')
W, C, TH, GAP = 1920, 3, 400, 24; cw = (W - GAP * (C + 1)) // C
groups = {}
for h, p, t in items: groups.setdefault(h, []).append((p, t))
H = 90 + sum(60 + -(-len(v) // C) * (TH + 80) for v in groups.values())
im = Image.new('RGB', (W, H), '#fbfaf7'); d = ImageDraw.Draw(im)
d.text((GAP, 22), md.split('\n')[0].lstrip('# '), font=F(38), fill='#16212b'); y = 90
def wrap(t, w, f):
    out, cur = [], ''
    for ch in t:
        if d.textlength(cur + ch, font=f) > w: out.append(cur); cur = ch
        else: cur += ch
    out = (out + [cur]); return out[:2] if len(out) < 3 else [out[0], out[1][:-1] + '…']
for h, v in groups.items():
    d.text((GAP, y + 8), h, font=F(26), fill='#cf3f29'); y += 60
    for i, (p, t) in enumerate(v):
        x, yy = GAP + i % C * (cw + GAP), y + i // C * (TH + 80); q = Image.open(p).convert('RGB'); q.thumbnail((cw, TH)); im.paste(q, (x, yy))
        for k, line in enumerate(wrap(t, cw, F(20))): d.text((x, yy + TH + 6 + k * 28), line, font=F(20), fill='#16212b')
    y += -(-len(v) // C) * (TH + 80)
os.makedirs(f'refs/{slug}', exist_ok=True); im.save(f'refs/{slug}/survey-board.jpg', quality=86); print(f'refs/{slug}/survey-board.jpg', len(items), 'ภาพ')
