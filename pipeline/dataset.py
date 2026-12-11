import json,csv,collections,numpy as np
from langinfo import L
rows=json.load(open('rows.json'))
a2={a['id']:a for a in json.load(open('auto2.json'))}
bad={l.split()[0] for l in open('verdict.txt') if l.split()[1]=='bad'}|{'151.10','62.14','93.13','6.13'}
manual_fix={'55.0':None,'39.0':None}   # remove wrong manual 'g'
OECD={'AU','AT','BE','CA','CL','CO','CR','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IL','IT','JP','KR','LV','LT','LU','MX','NL','NZ','NO','PL','PT','SK','SI','ES','SE','CH','TR','GB','US'}
cc={r['ISO3166-1-Alpha-2']:r for r in csv.DictReader(open('data/country-codes.csv'))}
def latest(fn):
    d={}
    for r in csv.DictReader(open(fn)):
        y=int(r['Year'])
        if r['Value'] and (r['Country Code'] not in d or y>d[r['Country Code']][0]): d[r['Country Code']]=(y,float(r['Value']))
    return d
GDP=latest('data/gdp.csv');POP=latest('data/population.csv')
# country centroid longitudes from topojson (land-weighted, wrap-aware)
t=json.load(open('data/countries-110m.json'))
sc,tr=t['transform']['scale'],t['transform']['translate']
arcs=[]
for a in t['arcs']:
    x=y=0;pts=[]
    for dx,dy in a: x+=dx;y+=dy;pts.append((x*sc[0]+tr[0],y*sc[1]+tr[1]))
    arcs.append(pts)
cent={}
for g in t['objects']['countries']['geometries']:
    def flat(x):
        if isinstance(x,int): return [x]
        return [k for y in x for k in flat(y)]
    pts=[p for k in flat(g['arcs']) for p in (arcs[k] if k>=0 else arcs[~k])]
    lon=np.radians([p[0] for p in pts]);cent[g.get('id','x')]=float(np.degrees(np.arctan2(np.sin(lon).mean(),np.cos(lon).mean())))
EXTRA_LON={'GU':144.8,'PF':-149.4,'CK':-159.8,'CW':-69.0,'MH':171.2,'WS':-172.1,'TO':-175.2,'MT':14.4,'MV':73.2,'LU':6.1,'FO':-6.9,'BH':50.6}
def band(c):
    if c is None: return None
    if -30<=c<38: return 'Greenwich'
    if 38<=c<75: return 'Eurasia-shifted'
    if 75<=c<120: return 'Asia/Indian Ocean'
    if c>=120 or c<-150: return 'Pacific'
    return 'Americas'
MB={'g':'Greenwich','p':'Pacific','e':'Eurasia-shifted','a':'Americas'}
img=[]
for r in rows:
    k=f"{r['i']}.{r['j']}";a=a2.get(k,{})
    rec=dict(id=k,i=r['i'],j=r['j'],lang=r['lang'],reg=r['reg'],gl=r['gl'],q=r['q'],cls=r['cls'],flags=r['flags'],file=r['file'],lpage=r['lpage'],alt=r['alt'])
    man=r['band_manual'] if k not in manual_fix else None
    c=None;flip=False;src=None;fit=None
    if r['cls']=='W':
        if a.get('ok') and a['r']>=0.5 and k not in bad:
            c=a['c'];flip=a['flip'];src='auto';fit=a['r']
            if man is not None and band(c)!=MB[man] and not (man=='g' and band(c)=='Eurasia-shifted' and False):
                c=None;flip=False;src=None;fit=None
        if man: rec['band']=MB[man];src=src or 'manual'
        elif c is not None: rec['band']=band(c)
        else: rec['band']=None
        if k=='16.16': rec['band']='Pacific'
        OV={'1.11':149,'2.2':151,'15.17':158}
        if k in OV: c=OV[k];src='auto-verified';rec['band']='Pacific'
    rec.update(centre=c,south_up=bool(flip),centre_src=src,fit=fit)
    img.append(rec)
# special flags
for x in img:
    f=x['flags']
    x['kids']='k' in f
    x['special']={'o':'ocean/polar','v':'vertical','d':'two hemispheres','c':'cartogram','x':'projection comparison','q':'equal-area'}.get(f.replace('k','')[:1] if f.replace('k','') else '',None)
    persp = x['cls']=='W' and (x['band'] in ('Pacific','Americas','Asia/Indian Ocean') or x['south_up'] or x['special'] in ('ocean/polar','vertical'))
    x['nonstd_strict']=bool(persp)
    x['nonstd_broad']=bool(persp or (x['cls']=='W' and x['special'] in ('cartogram','projection comparison','equal-area')))
    x['eurasia_shift']= x['cls']=='W' and x['band']=='Eurasia-shifted'
json.dump(img,open('images.json','w'),ensure_ascii=False)
# per-language
lang=[]
for i in sorted({x['i'] for x in img}):
    xs=[x for x in img if x['i']==i];x0=xs[0];gl=x0['gl']
    c=cc.get(gl,{});iso3=c.get('ISO3166-1-Alpha-3');num=c.get('ISO3166-1-numeric','').zfill(3) if c else None
    gdp=GDP.get(iso3,(None,None))[1];pop=POP.get(iso3,(None,None))[1]
    W=[x for x in xs if x['cls']=='W']
    rec=dict(i=i,lang=x0['lang'],reg=x0['reg'],gl=gl,q=x0['q'],
      speakers_m=L[x0['lang']][0],status=L[x0['lang']][1],script=L[x0['lang']][2],
      country=c.get('CLDR display name'),continent=c.get('Continent'),subregion=c.get('Sub-region Name'),
      oecd=gl in OECD,gdp_usd=gdp,pop=pop,gdp_pc=(gdp/pop if gdp and pop else None),
      home_lon=cent.get(num,EXTRA_LON.get(gl)),
      n_results=len(xs),n_world=len(W),n_partial=sum(x['cls']=='P' for x in xs),n_hist=sum(x['cls']=='H' for x in xs),n_nonmap=sum(x['cls']=='X' for x in xs),
      n_nonstd_strict=sum(x['nonstd_strict'] for x in xs),n_nonstd_broad=sum(x['nonstd_broad'] for x in xs),n_eurasia=sum(x['eurasia_shift'] for x in xs),
      n_pacific=sum(x['band']=='Pacific' for x in W if 'band' in x),n_americas=sum(x.get('band')=='Americas' for x in W),
      n_southup=sum(x['south_up'] for x in W),n_kids=sum(x['kids'] for x in W),
      n_kids_nonstd=sum(x['kids'] and x['nonstd_strict'] for x in W),
      first_nonstd_rank=next((x['j']+1 for x in xs if x['nonstd_strict']),None),
      centres=[x['centre'] for x in W if x['centre'] is not None])
    rec['median_centre']=float(np.median(rec['centres'])) if rec['centres'] else None
    lang.append(rec)
for x in lang:
    if x['lang']=='Chinese (Traditional)': x['gdp_usd']=781e9;x['pop']=23.4e6;x['gdp_pc']=x['gdp_usd']/x['pop']
    if x['lang']=='Cook Islands Māori': x['gdp_usd']=0.33e9;x['pop']=15e3;x['gdp_pc']=x['gdp_usd']/x['pop']
json.dump(lang,open('langs.json','w'),ensure_ascii=False)
print(len(img),len(lang))
print('missing gdp',[l['lang'] for l in lang if l['gdp_usd'] is None]);print('missing lon',[l['lang'] for l in lang if l['home_lon'] is None])
