import json,numpy as np
from fonts import font
from PIL import Image,ImageDraw,ImageFont
from est import water_mask
img={x['id']:x for x in json.load(open('images.json'))};a2={a['id']:a for a in json.load(open('auto2.json'))}
F=font(16,True)
W,H=720,360
def landmask(x):
    a=a2[x['id']];im=Image.open(x['file']);w=water_mask(im)
    r0,r1,c0,c1=a['box'];sub=(~w[r0:r1,c0:c1]).astype(np.uint8)*255
    m=np.asarray(Image.fromarray(sub).resize((W,H),Image.BILINEAR)).astype(np.float32)/255
    if a['flip']: m=m[::-1,::-1]
    return m
def panel(groups,fn,title):
    # groups: list of (label, rgb, [ids])
    canvas=np.ones((H,W,3),np.float32)*np.array([0.93,0.96,0.98])
    for lab,col,ids in groups:
        ms=[landmask(img[i]) for i in ids]
        m=np.mean(ms,0)
        col=np.array(col)/255
        alpha=(m*0.55)[...,None]
        canvas=canvas*(1-alpha)+col*alpha
    out=Image.fromarray((canvas*255).astype(np.uint8))
    full=Image.new('RGB',(W,H+30+24*len(groups)),'white');full.paste(out,(0,30));d=ImageDraw.Draw(full)
    d.text((6,6),title,fill='black',font=F)
    for k,(lab,col,ids) in enumerate(groups):
        y=H+36+24*k;d.rectangle([8,y,26,y+16],fill=tuple(col));d.text((34,y),f"{lab} (n={len(ids)})",fill='black',font=F)
    full.save(fn)
def ids_for(lang,band=None,min_fit=0.5):
    return [k for k,x in img.items() if x['lang']==lang and x['cls']=='W' and x['centre'] is not None and (band is None or x['band']==band) and k in a2 and a2[k].get('ok')]
EA=[('Korean',(220,40,60),ids_for('Korean','Pacific')),('Chinese (Simplified)',(30,90,220),ids_for('Chinese (Simplified)','Pacific')+ids_for('Chinese (Traditional)','Pacific')),('Japanese',(20,160,80),ids_for('Japanese','Pacific'))]
panel(EA,'../results/figures/examples/overlay_east_asia.png','Pacific-centred maps stacked: Korea vs China/Taiwan vs Japan')
EN=[('English (US)',(220,40,60),ids_for('English (US)')),('UK & Ireland (Welsh, Gaelic, Irish)',(30,90,220),ids_for('Welsh')+ids_for('Scottish Gaelic')+ids_for('Irish')),('English (Australia)',(20,160,80),ids_for('English (Australia)'))]
panel(EN,'../results/figures/examples/overlay_english.png','Greenwich-layout maps stacked: USA vs UK/Ireland vs Australia')
RU=[('Russian',(220,40,60),ids_for('Russian')),('German & French',(30,90,220),ids_for('German')+ids_for('French'))]
panel(RU,'../results/figures/examples/overlay_russia_west.png','All world maps stacked: Russian vs German/French results')
for g in (EA,EN,RU): print([(l,len(i)) for l,c,i in g])
