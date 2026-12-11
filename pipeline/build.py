import json,collections
meta=json.load(open('meta.json'));auto={a['id']:a for a in json.load(open('auto.json'))}
codes={}
for l in open('codes.txt'):
    k,v=l.split(':',1)
    for j,c in enumerate(v.split()): codes[(int(k),j)]=c
rows=[]
for m in meta:
    c=codes[(m['i'],m['j'])];a=auto[f"{m['i']}.{m['j']}"]
    cls=c[0]; flags=c.split(':')[0][1:]; band=c.split(':')[1] if ':' in c else None
    r=dict(m);r.update(cls=cls,flags=flags,band_manual=band,
        auto_ok=a.get('ok',False),auto_c=a.get('c'),auto_r=a.get('r'),auto_flip=a.get('flip'),auto_proj=a.get('proj'))
    rows.append(r)
json.dump(rows,open('rows.json','w'),ensure_ascii=False)
def bandof(c):
    if c is None: return None
    c=(c+180)%360-180
    if -45<=c<45: return 'g'
    if 45<=c<105: return 'e'   # Eurasia/Indian-Ocean
    if c>=105 or c<-150: return 'p'
    return 'a'
cnt=collections.Counter(r['cls'] for r in rows);print(cnt)
W=[r for r in rows if r['cls']=='W']
conf=[]
for r in W:
    if r['auto_ok'] and r['auto_r']>=0.45:
        ab=bandof(r['auto_c'])
        if r['band_manual'] and r['band_manual']!=ab and not (r['band_manual']=='g' and r['auto_c'] in range(25,46)):
            conf.append((r['i'],r['j'],r['lang'],r['band_manual'],r['auto_c'],round(r['auto_r'],2),r['auto_flip']))
print(len(W),'conflicts',len(conf))
for x in conf: print(x)
