import json,re,math,numpy as np,pandas as pd
from urllib.parse import urlparse
from scipy.stats import spearmanr,mannwhitneyu
img=pd.DataFrame(json.load(open('images.json')));a2={a['id']:a for a in json.load(open('auto2.json'))}
lang=pd.read_csv('langs.csv',keep_default_na=False,na_values=[''])
lang.loc[lang.continent.isna(),'continent']='NAM'
CL={'W':'World map','P':'Partial or zoomed','H':'Historical','X':'Not a map'}
def dom(u):
    try:
        h=urlparse(u).hostname or ''
        h=re.sub(r'^(www|m|en|ko|ja|zh|fr|de|es|ru|ar|fa|hi|id|pt|it|tr|uk|pl|nl|sv|vi|th)\.','',h)
        return h
    except Exception: return ''
def dclass(h):
    if 'wikipedia' in h or 'wikimedia' in h or 'wikiwand' in h: return 'Wikipedia'
    if any(k in h for k in ['amazon','ebay','aliexpress','etsy','shopee','tokopedia','coupang','rakuten','temu','ozon','wildberries','alibaba','lazada','mercadolibre','walmart','trendyol','gmarket','11st','taobao','jd.com','kaspi','kasprom']): return 'Shop'
    if any(k in h for k in ['shutterstock','istock','gettyimages','alamy','dreamstime','123rf','freepik','vecteezy','depositphotos','adobe','pngtree','pixabay','canva','pinterest','pinimg']): return 'Stock/Pinterest'
    if any(k in h for k in ['youtube','facebook','instagram','tiktok','x.com','twitter','reddit','vk.com','naver','daum','zhihu','weibo','quora','medium']): return 'Social/forum'
    if any(k in h for k in ['bbc','cnn','news','nytimes','guardian','npr','times','post','tribune','herald','gazette','aljazeera','tv','radio']): return 'News'
    if any(k in h for k in ['.edu','.ac.','school','edu.','learn','teach','study','kids','class','twinkl','britannica','nationalgeographic']): return 'Education'
    return 'Other'
m=img.merge(lang[['i','continent','oecd','status','speakers_m','gdp_pc','gdp_usd','home_lon','script']],on='i',how='left')
m['domain']=m.lpage.fillna('').map(dom);m['domain_class']=m.domain.map(dclass)
m['fit_proj']=[ (a2.get(k,{}).get('proj') if (c is not None and not (isinstance(c,float) and math.isnan(c))) else None) for k,c in zip(m.id,m.centre)]
PJ={'eq':'Rectangular (equirect./Miller)','merc':'Mercator-like','rob':'Oval (Robinson-like)'}
m['fit_proj']=m.fit_proj.map(lambda p:PJ.get(p) if p else None)
m['d_home']=[ (abs((c-h+180)%360-180) if (c==c and c is not None and h==h) else None) for c,h in zip(m.centre,m.home_lon)]
im=pd.DataFrame(dict(id=m.id,lang_id=m.i,language=m.lang,region=m.reg,rank=m.j+1,kind=m.cls.map(CL),
  centre_band=m.band.where(m.cls=='W'),centre_lon=m.centre,south_up=m.south_up.astype(int),special=m.special,kids=m.kids.astype(int),
  nonstandard=m.nonstd_strict.astype(int),nonstandard_broad=m.nonstd_broad.astype(int),eurasia_shift=m.eurasia_shift.astype(int),
  langs_sharing_image=m.dup_langs,image_group=m.dup_cluster,continent=m.continent,oecd=m.oecd.astype(int),status=m.status,script=m.script,
  home_lon=m.home_lon.round(1),centre_minus_home=m.d_home,fit_projection=m.fit_proj,source_type=m.domain_class,source_domain=m.domain,source_page=m.lpage))
im.to_csv('out/images.csv',index=False)
# langs output: ensure continent NAM, add script local_share already
lg=pd.read_csv('out/langs.csv',keep_default_na=False,na_values=[''])
lg['script']=lg.language.map(dict(zip(lang.lang,lang.script)))
lg.to_csv('out/langs.csv',index=False)
# ---- analysis outputs (json with code) ----
W=im[im.kind=='World map'];L=lg;L5=L[L.n_world>=5]
rows=[]
def add(group,metric,value,n=None,note=None): rows.append(dict(group=group,metric=metric,value=value,n=n,note=note))
# weighted
nat=L5[L5.status=='national']
add('Weighted shares','Population-weighted share of non-standard maps (national languages, weighted by country population)',round(100*float(np.average(nat.n_nonstd_strict/nat.n_world,weights=nat['pop'])),1),len(nat),'%')
add('Weighted shares','Speaker-weighted share of non-standard maps',round(100*float(np.average(L5.n_nonstd_strict/L5.n_world,weights=L5.speakers_m)),1),len(L5),'%')
add('Weighted shares','Unweighted average over languages',round(100*float((L5.n_nonstd_strict/L5.n_world).mean()),1),len(L5),'%')
add('Weighted shares','Population-weighted share of Pacific-centred maps',round(100*float(np.average(nat.n_pacific/nat.n_world,weights=nat['pop'])),1),len(nat),'%')
# spearman
for f,lab in [('speakers_m','Speakers'),('gdp_usd','GDP'),('gdp_pc','GDP per person'),('home_lon','Longitude of search country')]:
    for y,ylab in [('n_nonstd_strict','Share non-standard'),('n_eurasia','Share centred east of Europe'),('n_kids','Share kids\' maps')]:
        r,p=spearmanr(L5[f],L5[y]/L5.n_world);add('Rank correlations',f'{lab} vs {ylab}',round(float(r),3),len(L5),f'p={p:.4f}')
    r,p=spearmanr(L[f],L.n_world);add('Rank correlations',f'{lab} vs number of whole-world maps found',round(float(r),3),len(L),f'p={p:.4f}')
    r,p=spearmanr(L5[f],L5.local_share);add('Rank correlations',f'{lab} vs share of maps unique to that language',round(float(r),3),len(L5),f'p={p:.4f}')
# neighbour tests
nb=json.load(open('neighbors.json'))['tests']
for k,v in nb.items():
    if 'p' in v: add('Neighbour comparisons (Mann–Whitney on map centres)',k,v['p'],f"{v['na']} vs {v['nb']}",f"median {v['med_a']:.0f}° vs {v['med_b']:.0f}°")
# self-centring
C=W[W.centre_minus_home.notna()]
add('Self-centring','Median distance between map centre and searcher country (all measured maps)',round(float(C.centre_minus_home.median()),1),len(C),'degrees')
for b in ['Pacific','Greenwich','Eurasia-shifted']:
    x=C[C.centre_band==b]
    if len(x): add('Self-centring',f'Median distance, {b} maps',round(float(x.centre_minus_home.median()),1),len(x),'degrees')
add('Self-centring','Measured maps centred within 30° of the searcher country',int((C.centre_minus_home<=30).sum()),len(C),'maps')
# duplicates
add('Reuse','Whole-world maps that also appeared in another language\'s results',round(100*float((W.langs_sharing_image>=2).mean()),1),len(W),'%')
add('Reuse','Distinct whole-world images',int(W.image_group.nunique()),len(W),'images')
add('Reuse','Median share of a language\'s maps found in no other language',round(100*float(L5.local_share.median()),1),len(L5),'%')
# rank
fr=L.first_nonstd_rank.dropna()
add('Position','Median position of the first non-standard map',float(fr.median()),len(fr),'rank')
add('Position','Languages whose first result was non-standard',int((fr==1).sum()),len(fr),'languages')
json.dump(dict(rows=rows,meta=[dict(label='report_data.py',value=open(__file__).read(),type='code',lang='python'),dict(label='Input',value='images.json, langs.csv (languages with ≥5 whole-world maps unless noted)')]),open('out/stats.json','w'),indent=1,ensure_ascii=False)
pd.DataFrame(rows).to_csv('/tmp/stats_preview.csv',index=False)
print(pd.DataFrame(rows).to_string())
print(W.source_type.value_counts(), W.fit_projection.value_counts())
