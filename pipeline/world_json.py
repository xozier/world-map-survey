"""Country outlines for the report's maps: data/countries-110m.json (TopoJSON) -> ../assets/world.json (GeoJSON).
Each feature carries the country's name and its two-letter code (`iso2`), which matches `google_country` in langs.csv."""
import json,csv
t=json.load(open('data/countries-110m.json'));sx,sy=t['transform']['scale'];tx,ty=t['transform']['translate']
arcs=[]
for a in t['arcs']:
    x=y=0;pts=[]
    for dx,dy in a:
        x+=dx;y+=dy;pts.append([round(x*sx+tx,2),round(y*sy+ty,2)])
    arcs.append(pts)
def ring(ix):
    out=[]
    for i in ix:
        p=arcs[i] if i>=0 else arcs[~i][::-1]
        out+=p[1:] if out else p
    return out
num2iso={r['ISO3166-1-numeric'].zfill(3):r['ISO3166-1-Alpha-2'] for r in csv.DictReader(open('data/country-codes.csv')) if r['ISO3166-1-numeric']}
num2iso['158']='TW'
feats=[]
for g in t['objects']['countries']['geometries']:
    polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
    feats.append({'type':'Feature','properties':{'name':g['properties']['name'],'iso2':num2iso.get(str(g.get('id','')).zfill(3),'')},
                  'geometry':{'type':'MultiPolygon','coordinates':[[ring(r) for r in p] for p in polys]}})
json.dump({'type':'FeatureCollection','features':feats},open('../assets/world.json','w'),separators=(',',':'))
print(len(feats),'countries;',sum(1 for f in feats if not f['properties']['iso2']),'without a code:',[f['properties']['name'] for f in feats if not f['properties']['iso2']])
