import json,numpy as np,pandas as pd
from PIL import Image,ImageDraw,ImageFont
from est import water_mask
from fonts import font
OUT='../results/figures/stacks/'  # final location of the stack images
im=pd.read_csv('out/images.csv',keep_default_na=False,na_values=[''],dtype={'id':str})
a2={a['id']:a for a in json.load(open('auto2.json'))}
W0,H0=480,240
F=font(15,True);Fs=font(13)
masks={}
for r in im[im.kind=='World map'].itertuples():
    a=a2.get(r.id)
    if not a or not a.get('ok'): continue
    img=Image.open(f"thumbs/{int(r.id.split('.')[0]):03d}_{int(r.id.split('.')[1]):02d}."+('png' if __import__('os').path.exists(f"thumbs/{int(r.id.split('.')[0]):03d}_{int(r.id.split('.')[1]):02d}.png") else 'jpg'))
    w=water_mask(img);r0,r1,c0,c1=a['box']
    sub=(~w[r0:r1,c0:c1]).astype(np.uint8)*255
    if sub.size==0: continue
    masks[r.id]=np.asarray(Image.fromarray(sub).resize((W0,H0),Image.BILINEAR)).astype(np.float32)/255
print('masks',len(masks))
# colormap: light sea -> dark land
def cmap(v,c=(24,70,140)):
    bg=np.array([235,242,247]);c=np.array(c)
    return (bg*(1-v[...,None])+c*v[...,None]).astype(np.uint8)
def render(ids,title,fn,color=(24,70,140)):
    ids=[i for i in ids if i in masks]
    if not ids: return None
    m=np.mean([masks[i] for i in ids],0)
    # stretch contrast
    lo,hi=np.percentile(m,2),np.percentile(m,99.5);v=np.clip((m-lo)/(hi-lo+1e-6),0,1)
    out=Image.fromarray(cmap(v,color));full=Image.new('RGB',(W0,H0+44),'white');full.paste(out,(0,44));d=ImageDraw.Draw(full)
    d.text((4,4),title,fill='black',font=F);d.text((4,24),f"{len(ids)} maps stacked as printed; darker = land in more maps",fill=(90,90,90),font=Fs)
    d.line([(W0//2,44),(W0//2,H0+44)],fill=(230,60,60),width=1)
    full.save(OUT+fn,quality=86);return len(ids)
def two(groups,title,fn):
    canvas=np.ones((H0,W0,3),np.float32)*np.array([0.96,0.97,0.98]);ns=[]
    for lab,col,ids in groups:
        ids=[i for i in ids if i in masks];ns.append(len(ids))
        if not ids: continue
        m=np.mean([masks[i] for i in ids],0);lo,hi=np.percentile(m,2),np.percentile(m,99.5);v=np.clip((m-lo)/(hi-lo+1e-6),0,1)
        a=(v*0.6)[...,None];canvas=canvas*(1-a)+np.array(col)/255*a
    out=Image.fromarray((canvas*255).astype(np.uint8))
    full=Image.new('RGB',(W0,H0+44+22*len(groups)),'white');full.paste(out,(0,44));d=ImageDraw.Draw(full)
    d.text((4,4),title,fill='black',font=F);d.text((4,24),'Maps stacked as printed, one colour per group',fill=(90,90,90),font=Fs)
    for k,(lab,col,ids) in enumerate(groups):
        y=H0+50+22*k;d.rectangle([6,y,20,y+14],fill=tuple(col));d.text((28,y),f"{lab} ({ns[k]} maps)",fill='black',font=Fs)
    full.save(OUT+fn,quality=86);return ns
W=im[im.kind=='World map']
made=[]
def ids(df): return list(df.id)
made.append(('all.jpg','Every whole-world map',render(ids(W),'Every whole-world map','all.jpg')))
for reg in ['East Asia','Southeast Asia','South Asia','Central Asia','Russia (regional)','Caucasus','West Asia','Europe','North Africa','East Africa','West Africa','Southern Africa','Central Africa','North America','Latin America','Oceania']:
    fn='reg_'+reg.lower().replace(' ','_').replace('(','').replace(')','')+'.jpg'
    n=render(ids(W[W.region==reg]),reg,fn)
    if n: made.append((fn,reg,n))
for b,c in [('Greenwich',(24,70,140)),('Pacific',(170,40,60)),('Eurasia-shifted',(40,120,70))]:
    fn={'Eurasia-shifted':'band_russian-centred.jpg'}.get(b,'band_'+b.lower()+'.jpg');made.append((fn,{'Greenwich':'Centred near Greenwich','Pacific':'Pacific-centred','Eurasia-shifted':'Russian-centred (38–75°E)'}[b],render(ids(W[W.centre_band==b]),{'Greenwich':'All Greenwich-centred maps','Pacific':'All Pacific-centred maps','Eurasia-shifted':'All Russian-centred maps (38–75°E)'}[b],fn,c)))
made.append(('southup.jpg','South-up maps',render(ids(W[W.south_up==1]),'South-up maps','southup.jpg',(120,60,150))))
made.append(('kids.jpg',"Kids' maps",render(ids(W[W.kids==1]),"Kids' maps",'kids.jpg',(200,110,20))))
made.append(('size.jpg','Size-debate maps',render(ids(W[W.special.isin(['projection comparison','equal-area','cartogram'])]),'Equal-area, cartogram and size-comparison maps','size.jpg',(20,130,120))))
made.append(('oecd.jpg','OECD countries',render(ids(W[W.oecd==1]),'Searches from OECD countries','oecd.jpg')))
made.append(('nonoecd.jpg','Non-OECD countries',render(ids(W[W.oecd==0]),'Searches from non-OECD countries','nonoecd.jpg')))
L=lambda *ls:ids(W[W.language.isin(ls)])
made.append(('cmp_ea_eu.jpg','East Asia vs Europe',two([('East Asia',(200,40,60),ids(W[W.region=='East Asia'])),('Europe',(30,90,220),ids(W[W.region=='Europe']))],'East Asian results vs European results','cmp_ea_eu.jpg')))
made.append(('cmp_kcj.jpg','Korea vs China vs Japan',two([('Korean',(200,40,60),L('Korean')),('Chinese (both)',(30,90,220),L('Chinese (Simplified)','Chinese (Traditional)')),('Japanese',(20,150,80),L('Japanese'))],'Korean vs Chinese vs Japanese results (all world maps)','cmp_kcj.jpg')))
made.append(('cmp_us_uk_au.jpg','US vs UK vs Australia',two([('English (US)',(200,40,60),L('English (US)')),('UK & Ireland',(30,90,220),L('Welsh','Scottish Gaelic','Irish')),('English (Australia)',(20,150,80),L('English (Australia)'))],'US vs UK/Ireland vs Australian results','cmp_us_uk_au.jpg')))
made.append(('cmp_ru_west.jpg','Russia vs Germany/France',two([('Russian',(200,40,60),L('Russian')),('German & French',(30,90,220),L('German','French'))],'Russian vs German/French results','cmp_ru_west.jpg')))
made.append(('cmp_postsoviet_west.jpg','Former USSR vs Western Europe',two([('Former USSR languages',(200,40,60),L('Russian','Ukrainian','Belarusian','Kazakh','Uzbek','Kyrgyz','Tajik','Turkmen','Azerbaijani','Armenian','Georgian','Latvian','Lithuanian','Estonian')),('Western Europe',(30,90,220),L('German','French','Spanish','Italian','Portuguese (Portugal)','Dutch','Swedish','Norwegian','Danish','Finnish'))],'Former-USSR languages vs Western Europe','cmp_postsoviet_west.jpg')))
made.append(('cmp_arab_persian_turkish.jpg','Arabic vs Persian vs Turkish',two([('Arabic (3 searches)',(200,40,60),L('Arabic','Arabic (Egypt)','Moroccan Arabic (Darija)')),('Persian',(30,90,220),L('Persian')),('Turkish',(20,150,80),L('Turkish'))],'Arabic vs Persian vs Turkish results','cmp_arab_persian_turkish.jpg')))
made.append(('cmp_spanish.jpg','Spain vs Latin America',two([('Spain',(200,40,60),L('Spanish')),('Mexico, Argentina, Chile',(30,90,220),L('Spanish (Mexico)','Spanish (Argentina)','Spanish (Chile)')),('Brazil',(20,150,80),L('Portuguese (Brazil)'))],'Spain vs Spanish-speaking Latin America vs Brazil','cmp_spanish.jpg')))
made.append(('cmp_india_sea.jpg','South vs Southeast Asia',two([('South Asia',(200,40,60),ids(W[W.region=='South Asia'])),('Southeast Asia',(30,90,220),ids(W[W.region=='Southeast Asia']))],'South Asian vs Southeast Asian results','cmp_india_sea.jpg')))
made.append(('cmp_africa_eu.jpg','Africa vs Europe',two([('African-language searches',(200,40,60),ids(W[W.continent=='AF'])),('Europe',(30,90,220),ids(W[W.region=='Europe']))],'African-language results vs European results','cmp_africa_eu.jpg')))
json.dump(made,open(OUT+'index.json','w'),indent=1)
for x in made: print(x)
P=W[W.centre_band=='Pacific']
two([('Korean',(200,40,60),ids(P[P.language=='Korean'])),('Chinese (both)',(30,90,220),ids(P[P.language.isin(['Chinese (Simplified)','Chinese (Traditional)'])])),('Japanese',(20,150,80),ids(P[P.language=='Japanese']))],'Pacific-centred maps: Korean, Chinese, Japanese','cmp_kcj_pacific.jpg')
# contact sheets
def sheet(df,fn,title,cols=6,cw=200,ch=150):
    from PIL import Image as I
    rows=(len(df)+cols-1)//cols;S=I.new('RGB',(cols*cw,rows*(ch+40)+40),'white');d=ImageDraw.Draw(S);d.text((6,8),title,fill='black',font=F)
    for k,r in enumerate(df.itertuples()):
        i,j=r.id.split('.');p=f"thumbs/{int(i):03d}_{int(j):02d}.jpg"
        import os
        if not os.path.exists(p): p=p[:-3]+'png'
        t=I.open(p).convert('RGB');t.thumbnail((cw-8,ch-4));x=(k%cols)*cw;y=40+(k//cols)*(ch+40)
        S.paste(t,(x+4,y));lab=r.language[:22];tag=('south-up ' if r.south_up else '')+(str(r.centre_band) if isinstance(r.centre_band,str) else (r.special or '')).replace('Eurasia-shifted','Russian-centred')
        d.text((x+4,y+ch),lab,fill='black',font=Fs);d.text((x+4,y+ch+16),tag[:26],fill=(170,40,60),font=Fs)
    S.save(OUT+fn,quality=84)
sheet(W[W.nonstandard==1].sort_values(['lang_id','rank']),'sheet_other_layouts.jpg','Every whole-world map in a layout other than the Greenwich layout (as printed)')
sheet(W[W.eurasia_shift==1].sort_values(['lang_id','rank']),'sheet_russian_centred.jpg','Every Russian-centred map (38–75°E)')
sheet(W[W.special.isin(['projection comparison','equal-area','cartogram'])].sort_values(['lang_id','rank']),'sheet_size.jpg','Every size-debate map (equal-area, cartogram, Mercator comparison)')
