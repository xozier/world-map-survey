import json,numpy as np
from PIL import Image
img=json.load(open('images.json'))
def dhash(p,n=12):
    im=Image.open(p).convert('L').resize((n+1,n),Image.LANCZOS);a=np.asarray(im,dtype=np.int16)
    return (a[:,1:]>a[:,:-1]).ravel()
W=[x for x in img if x['cls'] in 'WH']
H=np.array([dhash(x['file']) for x in W])
D=(H[:,None,:]!=H[None,:,:]).sum(-1)
n=len(W);parent=list(range(n))
def f(a):
    while parent[a]!=a: parent[a]=parent[parent[a]];a=parent[a]
    return a
for a in range(n):
    for b in range(a+1,n):
        if D[a,b]<=10: parent[f(a)]=f(b)
cl={}
for a in range(n): cl.setdefault(f(a),[]).append(a)
cid={W[a]['id']:k for k,v in cl.items() for a in v}
for x in img: x['dup_cluster']=cid.get(x['id'])
# languages per cluster
langs_per={k:len({W[a]['i'] for a in v}) for k,v in cl.items()}
for x in img: x['dup_langs']=langs_per.get(x.get('dup_cluster'),0)
json.dump(img,open('images.json','w'),ensure_ascii=False)
Wonly=[x for x in img if x['cls']=='W']
print('world maps',len(Wonly),'unique clusters',len({x['dup_cluster'] for x in Wonly}))
print('share appearing in >=2 languages',np.mean([x['dup_langs']>=2 for x in Wonly]).round(3))
top=sorted({x['dup_cluster'] for x in Wonly},key=lambda k:-langs_per[k])[:12]
for k in top:
    ex=[x for x in Wonly if x['dup_cluster']==k]
    print(k,langs_per[k],ex[0]['id'],ex[0]['band'],ex[0]['alt'][:50])
ns=[x for x in Wonly if x['nonstd_strict']]
print('nonstd unique',len({x['dup_cluster'] for x in ns}),'of',len(ns))
