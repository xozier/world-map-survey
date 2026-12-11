import json
from PIL import Image,ImageDraw,ImageFont
img={x['id']:x for x in json.load(open('images.json'))};a2={a['id']:a for a in json.load(open('auto2.json'))}
lang={l['lang']:l for l in json.load(open('langs.json'))}
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17);Fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def trip(items,fn,W=760):
    tiles=[]
    for iid,label,home_name in items:
        x=img[iid];a=a2[iid];im=Image.open(x['file']).convert('RGB');r0,r1,c0,c1=a['box']
        im=im.crop((c0,r0,c1,r1))
        if a['flip']: im=im.rotate(180)
        im=im.resize((W,int(W*im.height/im.width)))
        d=ImageDraw.Draw(im);c=x['centre'];h=lang[x['lang']]['home_lon']
        d.line([(W//2,0),(W//2,im.height)],fill=(255,255,255),width=5);d.line([(W//2,0),(W//2,im.height)],fill=(0,0,0),width=2)
        dx=((h-c+180)%360-180)/360*W;hx=int(W/2+dx)
        if a['flip']: hx=int(W/2-dx)
        d.polygon([(hx-11,0),(hx+11,0),(hx,20)],fill=(230,30,60),outline='white')
        tiles.append((im,f"{label}: map centre ≈ {c:+.0f}° · {home_name} at {h:+.0f}° (red ▼)"))
    H=sum(t.height+30 for t,_ in tiles)
    out=Image.new('RGB',(W,H),'white');y=0;d=ImageDraw.Draw(out)
    for t,cap in tiles:
        d.text((4,y+5),cap,fill='black',font=Fs);out.paste(t,(0,y+28));y+=t.height+30
    out.save(fn,quality=88)
trip([('0.10','Korean result','Korea'),('2.12','Chinese result','China'),('1.12','Japanese result','Japan'),('3.7','Taiwanese result','Taiwan')],'assets/trip_east_asia.jpg')
trip([('132.17','US English result','USA'),('71.7','Welsh (UK) result','UK'),('151.3','Australian English result','Australia')],'assets/trip_english.jpg')
trip([('58.1','Russian result','Russia'),('61.5','German result','Germany')],'assets/trip_russia_germany.jpg')
trip([('35.14','Kazakh result (upside-down)','Kazakhstan'),('53.15','Arabic result','Saudi Arabia'),('94.15','Catalan result','Catalonia/Spain')],'assets/trip_other_centred.jpg')
