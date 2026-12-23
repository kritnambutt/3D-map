# แผ่นเทียบภาพอ้างอิงกับโมเดล: python3 tools/board.py <โฟลเดอร์ภาพอ้างอิง> <โฟลเดอร์เรนเดอร์>
import sys
from PIL import Image,ImageDraw,ImageFont
T,O=sys.argv[1],sys.argv[2]
F=lambda s,b=True:ImageFont.truetype('/usr/share/fonts/opentype/tlwg/Loma'+('-Bold' if b else '')+'.otf',s)
def crop(f,b): return Image.open(T+'/'+f).convert('RGB').crop(b)
r=lambda n:Image.open(O+'/p-'+n+'.png').convert('RGB')
rows=[
 ('มุมบน: ผังและแนวหลังคา',crop('mcp-remote-devices-blob-1797967658372-u31oqn.jpg',(0,0,620,570)),'Google Maps (ภาพ © Airbus, Maxar) ใช้อ้างอิงเท่านั้น',r('top').crop((390,170,810,580))),
 ('ฝั่งตะวันออก: ครีบคอนกรีตและซุ้มโค้ง',crop('mcp-remote-devices-blob-1797967767526-qp8873.jpg',(0,40,1211,720)),'Medelam, CC BY-SA 4.0',r('05')),
 ('ฝั่งเหนือ: หอไฟและอาคารป้ายชื่อ',crop('mcp-remote-devices-blob-1797967746819-ncbdp3.jpg',(610,500,1210,850)),'Slyronit, CC BY-SA 4.0',r('ne')),
 ('อัฒจันทร์ตะวันออก: สามชั้นและตัวอักษร',crop('mcp-remote-devices-blob-1797967770269-z17f50.jpg',(305,457,906,860)),'AsianFC, CC BY 2.0',r('e').crop((100,200,1100,750))),
 ('ฝั่งใต้: จอและปลายหลังคา',crop('mcp-remote-devices-blob-1797967773081-prt31h.jpg',(609,457,1210,860)),'thai-fussball.com, CC BY 3.0',r('s').crop((200,60,1200,620))),
 ('มองไปฝั่งตะวันตก: หลังคาทั้งผืน',crop('mcp-remote-devices-blob-1797967770269-z17f50.jpg',(0,64,1211,388)),'Pittaya Sroilong, CC BY 2.0',r('pano').crop((0,150,1200,700)))]
W,H=1920,150+len(rows)*560; im=Image.new('RGB',(W,H),'#fbfaf7'); d=ImageDraw.Draw(im)
d.text((40,28),'ราชมังคลากีฬาสถาน: ภาพจริงเทียบกับโมเดล v0.1',font=F(40),fill='#16212b'); d.text((40,90),'ซ้าย = ภาพอ้างอิง   ขวา = โมเดล 3D (มุมใกล้เคียง ไม่ใช่ตำแหน่งกล้องเดียวกันเป๊ะ)',font=F(24,False),fill='#5b6873')
def fit(i,w,h): k=min(w/i.width,h/i.height); return i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS)
for n,(t,a,c,b) in enumerate(rows):
    y=150+n*560; d.text((40,y),t,font=F(26),fill='#16212b')
    for x,i in((40,a),(980,b)): q=fit(i,900,460); im.paste(q,(x,y+42))
    d.text((40,y+508),c,font=F(18,False),fill='#5b6873')
im.save('refs/compare-board.jpg',quality=88)
