import numpy as np,json
from PIL import Image
from land import land_raster
L=land_raster(2).astype(np.float32)  # 360x720, lon -180..180, lat 90..-90
TW,TH=96,52
RX=np.array([1,.9986,.9954,.99,.9822,.973,.96,.9427,.9216,.8962,.8679,.835,.7986,.7597,.7186,.6732,.6213,.5722,.5322])
RY=np.array([0,.062,.124,.186,.248,.31,.372,.434,.4958,.5571,.6176,.6769,.7346,.7903,.8435,.8936,.9394,.9761,1])
PH=np.arange(0,91,5)
def sample(lon,lat):
    lon=(lon+180)%360-180
    xi=np.clip(((lon+180)*2).astype(int),0,719); yi=np.clip(((90-lat)*2).astype(int),0,359)
    return L[yi,xi]
def templates(proj,top,bot):
    xs=(np.arange(TW)+.5)/TW*2-1; ys=(np.arange(TH)+.5)/TH
    X,Y=np.meshgrid(xs,ys)
    valid=np.ones_like(X,bool)
    if proj=='eq':
        lat=top-(top-bot)*Y; rel=X*180
    elif proj=='merc':
        f=lambda p:np.log(np.tan(np.pi/4+np.radians(p)/2))
        yt,yb=f(top),f(bot); yy=yt-(yt-yb)*Y
        lat=np.degrees(np.arctan(np.sinh(yy))); rel=X*180
    elif proj=='rob':
        # normalized: y in [Ytop..Ybot] using RY table (signed)
        def Yf(p): return np.sign(p)*np.interp(abs(p),PH,RY)
        yt,yb=Yf(top),Yf(bot); yy=yt-(yt-yb)*Y
        lat=np.sign(yy)*np.interp(abs(yy),RY,PH)
        xf=np.interp(abs(lat),PH,RX); rel=X/xf*180
        valid=np.abs(rel)<=180
    return lat,rel,valid
TPL=[]
for proj in ('eq','merc','rob'):
    for top,bot in ((84,-60),(84,-90),(90,-90),(80,-56)):
        if proj=='merc' and top>=88: continue
        if proj=='merc' and bot<-80: bot2=-80
        else: bot2=bot
        lat,rel,valid=templates(proj,top,bot2)
        for c in range(-180,180,3):
            land=sample(rel+c,lat)
            TPL.append(dict(proj=proj,top=top,bot=bot2,c=c,land=land,valid=valid))
def water_mask(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255
    r,g,b=a[...,0],a[...,1],a[...,2]
    mx=a.max(-1);mn=a.min(-1);s=(mx-mn)/(mx+1e-6)
    blue=(b>=r+0.08)&(b>=g-0.02)&(s>0.12)&(mx>0.25)
    return blue
def box(w):
    H,W=w.shape
    cf=w.mean(0);rf=w.mean(1)
    cols=np.where(cf>0.08)[0];rows=np.where(rf>0.08)[0]
    if len(cols)<10 or len(rows)<6: return None
    return rows[0],rows[-1]+1,cols[0],cols[-1]+1
def estimate(path):
    im=Image.open(path)
    w=water_mask(im)
    if w.mean()<0.08: return dict(ok=False,why='little water',wf=float(w.mean()))
    b=box(w)
    if b is None: return dict(ok=False,why='no box')
    r0,r1,c0,c1=b
    sub=w[r0:r1,c0:c1].astype(np.float32)
    v=np.asarray(Image.fromarray((sub*255).astype(np.uint8)).resize((TW,TH),Image.BILINEAR)).astype(np.float32)/255
    landimg=1-v
    best=[]
    for flip in (False,True):
        li=landimg[::-1,::-1] if flip else landimg
        for t in TPL:
            m=t['valid'];x=li[m];y=t['land'][m]
            xs=x-x.mean();ys=y-y.mean()
            den=np.sqrt((xs*xs).sum()*(ys*ys).sum())+1e-9
            best.append(((xs*ys).sum()/den,flip,t['proj'],t['top'],t['bot'],t['c']))
    best.sort(key=lambda z:-z[0])
    s,flip,proj,top,bot,c=best[0]
    # refine centre at 1 deg
    lat,rel,valid=templates(proj,top,bot)
    li=landimg[::-1,::-1] if flip else landimg
    bestc=(s,c)
    for cc in range(c-3,c+4):
        land=sample(rel+cc,lat);x=li[valid];y=land[valid]
        xs=x-x.mean();ys=y-y.mean();rr=(xs*ys).sum()/(np.sqrt((xs*xs).sum()*(ys*ys).sum())+1e-9)
        if rr>bestc[0]: bestc=(rr,cc)
    s,c=bestc
    # curve sharpness: best r at offsets +-15
    def rat(cc):
        land=sample(rel+cc,lat);x=li[valid];y=land[valid]
        xs=x-x.mean();ys=y-y.mean();return float((xs*ys).sum()/(np.sqrt((xs*xs).sum()*(ys*ys).sum())+1e-9))
    sharp=s-max(rat(c-15),rat(c+15))
    # second-best centre far from best
    alt=next((z for z in best if min(abs(z[5]-c),360-abs(z[5]-c))>30),None)
    return dict(ok=True,r=float(s),flip=flip,proj=proj,top=top,bot=bot,c=int((c+180)%360-180),alt_r=float(alt[0]) if alt else None,alt_c=alt[5] if alt else None,aspect=(c1-c0)/(r1-r0),wf=float(w.mean()),box=[int(r0),int(r1),int(c0),int(c1)],sharp=float(sharp))
if __name__=='__main__':
    import sys
    for p in sys.argv[1:]: print(p,estimate(p))
