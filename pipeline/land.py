import json,numpy as np
from PIL import Image,ImageDraw
def land_raster(res=4):
    t=json.load(open('data/countries-110m.json'))
    sc,tr=t['transform']['scale'],t['transform']['translate']
    arcs=[]
    for a in t['arcs']:
        x=y=0;pts=[]
        for dx,dy in a:
            x+=dx;y+=dy;pts.append((x*sc[0]+tr[0],y*sc[1]+tr[1]))
        arcs.append(pts)
    def ring(r):
        out=[]
        for k in r:
            p=arcs[k] if k>=0 else arcs[~k][::-1]
            out+=p if not out else p[1:]
        return out
    W,H=360*res,180*res
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    for g in t['objects']['land']['geometries']:
        polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
        for poly in polys:
            for ri,r in enumerate(poly):
                rr=ring(r);un=[];off=0;prev=None
                for lo,la in rr:
                    if prev is not None:
                        if lo-prev>180: off-=360
                        elif prev-lo>180: off+=360
                    prev=lo;un.append((lo+off,la))
                if r is poly[0] and abs(un[-1][0]-un[0][0])>180:
                    # polar ring (Antarctica): close via the pole
                    la0=-90 if sum(p[1] for p in un)/len(un)<0 else 90
                    un=un+[(un[-1][0],la0),(un[0][0],la0)]
                for sh in (-360,0,360):
                    pts=[((lo+sh+180)*res,(90-la)*res) for lo,la in un]
                    d.polygon(pts,fill=255 if ri==0 else 0)
    return np.array(im)>127
if __name__=='__main__':
    m=land_raster(); Image.fromarray((m*255).astype('uint8')).save('land_eq.png'); print(m.shape,m.mean())
