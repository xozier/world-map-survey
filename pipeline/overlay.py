import json,numpy as np
from PIL import Image,ImageDraw,ImageFont
from est import templates,sample
def overlay(path,a,size=(260,170)):
    im=Image.open(path).convert('RGB');r0,r1,c0,c1=a['box']
    lat,rel,valid=templates(a['proj'],a['top'],a['bot'])
    # high-res template
    import est
    TW,TH=c1-c0,r1-r0
    xs=(np.arange(TW)+.5)/TW*2-1; ys=(np.arange(TH)+.5)/TH
    X,Y=np.meshgrid(xs,ys)
    est.TW,est.TH=TW,TH
    lat,rel,valid=templates(a['proj'],a['top'],a['bot'])
    land=sample(rel+a['c'],lat)*valid
    if a['flip']: land=land[::-1,::-1]
    e=np.zeros_like(land,bool);e[1:]|=land[1:]!=land[:-1];e[:,1:]|=land[:,1:]!=land[:,:-1]
    arr=np.asarray(im).copy();sub=arr[r0:r1,c0:c1];sub[e]=[255,0,0];arr[r0:r1,c0:c1]=sub
    est.TW,est.TH=96,52
    out=Image.fromarray(arr);out.thumbnail(size);return out
def sheet(items,fn,cols=5):
    F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
    CW,CH=270,190;rows=(len(items)+cols-1)//cols
    sh=Image.new('RGB',(cols*CW,rows*CH),'white');d=ImageDraw.Draw(sh)
    for k,(path,a,lab) in enumerate(items):
        x,y=(k%cols)*CW,(k//cols)*CH
        sh.paste(overlay(path,a),(x+2,y));d.text((x+2,y+172),lab,fill='blue',font=F)
    sh.save(fn,quality=80)
