import numpy as np
from PIL import Image
from est import templates,sample,water_mask,box
import est
TW,TH=est.TW,est.TH
GROUPS=[]
for proj in ('eq','merc','rob'):
    for top,bot in ((84,-60),(84,-90),(90,-90),(80,-56),(75,-60)):
        if proj=='merc' and top>=88: continue
        b2=max(bot,-80) if proj=='merc' else bot
        lat,rel,valid=templates(proj,top,b2)
        m=valid.ravel()
        cs=np.arange(-180,180,2)
        A=np.stack([sample(rel+c,lat).ravel()[m] for c in cs]).astype(np.float32)
        A=(A-A.mean(1,keepdims=True));A/=np.linalg.norm(A,axis=1,keepdims=True)+1e-9
        GROUPS.append(dict(proj=proj,top=top,bot=b2,m=m,A=A,cs=cs,lat=lat,rel=rel,valid=valid))
def estimate(path):
    im=Image.open(path);w=water_mask(im)
    if w.mean()<0.08: return dict(ok=False,why='little water')
    b=box(w)
    if b is None: return dict(ok=False,why='no box')
    r0,r1,c0,c1=b;sub=w[r0:r1,c0:c1].astype(np.float32);H,Wd=sub.shape
    vecs=[];params=[]
    for a in np.arange(0,0.151,0.025):
        for ww in np.arange(0.80,1.001,0.025):
            if a+ww>1.0001: continue
            for t in (0,0.05):
                for hh in (1.0,0.9):
                    if t+hh>1.0001: continue
                    x0=int(round(a*Wd));x1=int(round((a+ww)*Wd));y0=int(round(t*H));y1=int(round((t+hh)*H))
                    if x1-x0<20 or y1-y0<10: continue
                    v=np.asarray(Image.fromarray((sub[y0:y1,x0:x1]*255).astype(np.uint8)).resize((TW,TH),Image.BILINEAR)).astype(np.float32)/255
                    land=1-v
                    for flip in (False,True):
                        vecs.append((land[::-1,::-1] if flip else land).ravel());params.append((a,ww,t,hh,flip))
    V=np.stack(vecs)
    best=(-1,None)
    for gi,g in enumerate(GROUPS):
        B=V[:,g['m']];B=B-B.mean(1,keepdims=True);B/=np.linalg.norm(B,axis=1,keepdims=True)+1e-9
        C=B@g['A'].T
        k=np.unravel_index(np.argmax(C),C.shape)
        if C[k]>best[0]: best=(float(C[k]),(gi,k[0],k[1]),C)
    r,(gi,pi,ci),C=best;g=GROUPS[gi];c=int(g['cs'][ci])
    # second best centre (>30deg away) within same group/params row
    row=C[pi];d=np.abs(((g['cs']-c)+180)%360-180)
    alt=float(row[d>30].max())
    # refine 1deg
    v=V[pi][g['m']];v=v-v.mean();v/=np.linalg.norm(v)+1e-9
    bc=(r,c)
    for cc in range(c-2,c+3):
        y=sample(g['rel']+cc,g['lat']).ravel()[g['m']].astype(np.float32);y=y-y.mean();y/=np.linalg.norm(y)+1e-9
        rr=float(v@y)
        if rr>bc[0]: bc=(rr,cc)
    a,ww,t,hh,flip=params[pi]
    return dict(ok=True,r=bc[0],c=int((bc[1]+180)%360-180),flip=flip,proj=g['proj'],top=g['top'],bot=g['bot'],alt_r=alt,
        box=[int(r0+t*H),int(r0+(t+hh)*H),int(c0+a*Wd),int(c0+(a+ww)*Wd)])
if __name__=='__main__':
    import sys,time
    for p in sys.argv[1:]:
        t=time.time();print(p,estimate(p),round(time.time()-t,2))
