import json,numpy as np,pandas as pd
from scipy.stats import mannwhitneyu
img=pd.DataFrame(json.load(open('images.json')));lang=pd.DataFrame(json.load(open('langs.json')))
W=img[(img.cls=='W')&img.centre.notna()].merge(lang[['i','home_lon','gl']],on=['i'],suffixes=('','_l'))
def circ(c):  # map centre to (-180,180], keep Pacific continuous by shifting to [0,360) when mostly positive
    return c
groups={
 'East Asia':['Korean','Japanese','Chinese (Simplified)','Chinese (Traditional)','Mongolian'],
 'English-speaking':['English (US)','English (Canada)','English (Australia)','Welsh','Scottish Gaelic','Irish'],
 'Russia & neighbours':['Russian','Ukrainian','Belarusian','Kazakh','Uzbek','Kyrgyz','Tajik','Turkmen','Azerbaijani','Armenian','Georgian','Latvian','Lithuanian','Estonian'],
 'Western Europe':['German','French','Spanish','Italian','Portuguese (Portugal)','Dutch','Polish','Swedish','Norwegian','Danish','Finnish'],
 'Spanish & Portuguese worlds':['Spanish','Spanish (Mexico)','Spanish (Argentina)','Spanish (Chile)','Portuguese (Portugal)','Portuguese (Brazil)'],
 'Middle East':['Arabic','Arabic (Egypt)','Moroccan Arabic (Darija)','Persian','Turkish','Hebrew','Pashto','Urdu'],
 'South Asia':['Hindi','Bengali','Tamil','Telugu','Marathi','Gujarati','Kannada','Malayalam','Nepali'],
 'Southeast Asia':['Indonesian','Malay','Javanese','Sundanese','Tagalog','Thai','Vietnamese','Khmer','Lao','Burmese'],
}
res={}
for g,langs in groups.items():
    rows=[]
    for l in langs:
        x=W[W.lang==l]
        if len(x)==0: rows.append(dict(lang=l,n=0));continue
        c=x.centre.values.astype(float)
        cs=np.where(c<-90,c+360,c) # unwrap so Pacific contiguous
        rows.append(dict(lang=l,n=len(x),median=float(np.median(cs)),q1=float(np.percentile(cs,25)),q3=float(np.percentile(cs,75)),
            pac=int((x.band=='Pacific').sum()),eur=int((x.band=='Eurasia-shifted').sum()),gw=int((x.band=='Greenwich').sum()),home=float(x.home_lon.iloc[0]),
            centres=[float(v) for v in cs]))
    res[g]=rows
# tests
def cen(l,band=None):
    x=W[W.lang==l]
    if band: x=x[x.band==band]
    c=x.centre.values.astype(float);return np.where(c<-90,c+360,c)
tests={}
for a,b,band in [('Korean','Chinese (Simplified)','Pacific'),('Korean','Japanese','Pacific'),('Japanese','Chinese (Simplified)','Pacific'),('Korean','Chinese (Traditional)','Pacific'),
                 ('English (US)','Welsh',None),('English (US)','English (Australia)',None),('Russian','German',None),('Russian','French',None),('Kazakh','German',None),
                 ('Spanish','Spanish (Mexico)',None),('Spanish','Spanish (Argentina)',None),('Portuguese (Portugal)','Portuguese (Brazil)',None),('Arabic','Persian',None)]:
    x,y=cen(a,band),cen(b,band)
    if len(x)>=2 and len(y)>=2:
        u,p=mannwhitneyu(x,y);tests[f'{a} vs {b}'+(f' ({band})' if band else '')]=dict(na=len(x),nb=len(y),med_a=float(np.median(x)),med_b=float(np.median(y)),p=round(float(p),4))
    else: tests[f'{a} vs {b}']=dict(na=len(x),nb=len(y),note='too few')
json.dump(dict(groups=res,tests=tests),open('neighbors.json','w'),indent=1)
for g,rows in res.items():
    print('==',g)
    for r in rows: print({k:(round(v,1) if isinstance(v,float) else v) for k,v in r.items() if k!='centres'})
print(json.dumps(tests,indent=1))
