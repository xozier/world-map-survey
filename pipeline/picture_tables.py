"""Picture tables: every map in a layout other than the Greenwich layout, by language.

Two separate tables, because historical maps are never mixed with modern ones:
  ../results/figures/other_layout_maps_by_language.png             modern whole-world maps (strict other layouts)
  ../results/figures/historical_other_layout_maps_by_language.png  historical maps, from ../results/historical_layouts.csv

Each table is laid out as HTML (so every script renders) and photographed with headless Chrome.
Set CHROME to the browser binary if it is not in the usual place. Run from inside pipeline/.
"""
import html,json,os,subprocess,sys,tempfile
import pandas as pd
from PIL import Image

FIG='../results/figures/'
CHROME=os.environ.get('CHROME') or next((p for p in [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'] if os.path.exists(p)),None)
REGIONS=['East Asia','Southeast Asia','South Asia','Central Asia','Russia (regional)','Caucasus','West Asia','Europe','North Africa','East Africa','West Africa','Central Africa','Southern Africa','North America','Latin America','Oceania']
BG=(246,243,236)

im=pd.read_csv('../results/images.csv',dtype={'id':str},keep_default_na=False)
la=pd.read_csv('../results/langs.csv',keep_default_na=False).set_index('lang_id')
files={f"{m['i']}.{m['j']}":m['file'] for m in json.load(open('meta.json'))}

def modern_layout(r):
    if r.special=='ocean/polar': t='Ocean- or pole-centred'
    elif r.special=='vertical': t='Vertical (north at the side)'
    else:
        t={'Pacific':'Pacific-centred','Americas':'Americas-centred'}.get(r.centre_band,r.centre_band)
        if r.centre_lon!='':
            c=float(r.centre_lon);t+=f" ({abs(c):.0f}°{'E' if 0<c<180 else 'W' if -180<c<0 else ''})"
    if int(r.south_up): t+=' · south at the top'
    if int(r.kids): t+=' · kids’ map'
    return t

def page(title,sub,foot,cards):
    """cards: list of (region, file, language, query, line1, line2)"""
    e=html.escape;out=[]
    for reg in REGIONS:
        cs=[c for c in cards if c[0]==reg]
        if not cs: continue
        out.append(f'<h2>{e(reg)}</h2><div class="g">')
        for _,f,lang,q,l1,l2 in cs:
            out.append(f'<figure><div class="im"><img src="{os.path.abspath(f)}"></div><figcaption><b>{e(lang)}</b><span class="q">“{e(q)}”</span>'
                       +(f'<span class="w">{e(l1)}</span>' if l1 else '')+f'<span class="l">{e(l2)}</span></figcaption></figure>')
        out.append('</div>')
    return f'''<!DOCTYPE html><meta charset="utf-8"><style>
body{{margin:0;padding:22px 24px 26px;background:rgb{BG};font-family:"Helvetica Neue",Helvetica,Arial,"Noto Sans",sans-serif;color:#1d1c1a;width:1122px}}
h1{{font-size:27px;margin:0 0 6px}}p{{margin:0;font-size:13.5px;line-height:1.45;color:#44413b;max-width:1000px}}
h2{{font-size:14px;margin:18px 0 8px;padding:5px 9px;background:#17233f;color:#fff;border-radius:3px}}
.g{{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}}
figure{{margin:0;background:#fff;border-radius:4px;padding:6px;display:flex;flex-direction:column}}
.im{{height:136px;display:flex;align-items:center;justify-content:center}}.im img{{max-width:100%;max-height:136px}}
figcaption{{font-size:12px;line-height:1.35;margin-top:6px;display:flex;flex-direction:column}}
figcaption b{{font-size:13px}}.q{{color:#44413b}}.w{{color:#1d1c1a}}.l{{color:#b3352b;font-style:italic}}
.f{{margin-top:16px;font-size:11.5px;color:#6b6862}}</style>
<h1>{e(title)}</h1><p>{e(sub)}</p>{''.join(out)}<p class="f">{e(foot)}</p>'''

def shoot(doc,png):
    if not CHROME: sys.exit('No Chrome found; set CHROME=/path/to/chrome')
    with tempfile.TemporaryDirectory() as d:
        h=os.path.join(d,'t.html');open(h,'w',encoding='utf-8').write(doc);raw=os.path.join(d,'t.png')
        subprocess.run([CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=2','--window-size=1170,7600',
                        '--allow-file-access-from-files',f'--screenshot={raw}','file://'+h],check=True,capture_output=True)
        img=Image.open(raw).convert('RGB');px=img.load();y=img.height-1
        while y>0 and all(px[x,y]==BG for x in range(0,img.width,7)): y-=1   # trim the empty tail
        img.crop((0,0,img.width,min(img.height,y+1+44))).save(png,optimize=True);print(png,img.width,y+45)

# ---- modern ----
W=im[(im.kind=='World map')&(im.nonstandard.astype(int)==1)].sort_values(['lang_id','rank'])
cards=[(r.region,files[r.id],r.language,la.loc[r.lang_id,'query'],'',modern_layout(r)) for r in W.itertuples()]
shoot(page('World maps in other layouts, by language',
  f'163 Google Images searches for “world map”, each in its own language with Google set to a country where it is spoken. Shown: every modern whole-world map in the top 18 results that is not in the Greenwich layout (centred near 0°, north at the top): {len(W)} maps in {W.language.nunique()} languages. Caption: language · search query · layout (measured centre in brackets).',
  'Thumbnails from Google Images, searched 10–11 Dec 2026; each belongs to its original publisher. Russian-centred maps (38–75°E) and size-debate maps are counted separately and are not shown. Historical maps have their own table.',cards),
  FIG+'other_layout_maps_by_language.png')

# ---- historical (never mixed with the modern table) ----
H=pd.read_csv('../results/historical_layouts.csv',dtype={'id':str},keep_default_na=False)
O=H[H.layout_group=='other layout'].sort_values(['lang_id','rank'])
cards=[(r.region,files[r.id],r.language,la.loc[r.lang_id,'query'],r.what,r.layout) for r in O.itertuples()]
n=H.layout_group.value_counts()
shoot(page('Historical maps in other layouts, by language',
  f'The same 163 searches also returned {len(H)} historical maps, which are kept apart from the modern ones. Shown: the {len(O)} of them, in {O.language.nunique()} languages, that are not laid out with north at the top and Europe and the Atlantic in the middle. Caption: language · search query · which map it is · how it is laid out.',
  f'Not shown: {n["Greenwich-like"]} historical maps with north at the top and Europe, the Atlantic or the Old World in the middle, and {n["not a whole-world map"]} that are fragments, details, regional maps or sky charts (the Piri Reis fragment among them). Identifications were made by eye from thumbnails. Full list: results/historical_layouts.csv.',cards),
  FIG+'historical_other_layout_maps_by_language.png')
