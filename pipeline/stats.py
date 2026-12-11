import json,numpy as np,collections,math
import statsmodels.api as sm, statsmodels.formula.api as smf
import pandas as pd
img=pd.DataFrame(json.load(open('images.json')));lang=pd.DataFrame(json.load(open('langs.json')))
out={}
out['n_searches']=len(lang);out['n_images']=len(img)
out['class_counts']=img.cls.value_counts().to_dict()
W=img[img.cls=='W']
out['n_world']=len(W)
out['langs_with_world']=int((lang.n_world>0).sum())
out['langs_with_world5']=int((lang.n_world>=5).sum())
out['langs_any_nonstd_strict']=int((lang.n_nonstd_strict>0).sum())
out['langs_any_nonstd_broad']=int((lang.n_nonstd_broad>0).sum())
L5=lang[lang.n_world>=5].copy()
out['L5_any_strict']=int((L5.n_nonstd_strict>0).sum());out['L5_n']=len(L5)
out['L5_any_broad']=int((L5.n_nonstd_broad>0).sum())
out['pooled_strict']=float(W.nonstd_strict.mean());out['pooled_broad']=float(W.nonstd_broad.mean())
out['band_counts']=W.band.value_counts(dropna=False).to_dict()
out['n_southup']=int(W.south_up.sum());out['special_counts']=W.special.value_counts().to_dict()
out['n_with_centre']=int(W.centre.notna().sum())
# per-language share
lang['share_strict']=lang.n_nonstd_strict/lang.n_world.replace(0,np.nan)
lang['share_broad']=lang.n_nonstd_broad/lang.n_world.replace(0,np.nan)
lang['share_pacific']=lang.n_pacific/lang.n_world.replace(0,np.nan)
# by region (searches grouped as in list)
reg=lang.groupby('reg').agg(n=('lang','size'),world=('n_world','sum'),strict=('n_nonstd_strict','sum'),broad=('n_nonstd_broad','sum'),eurasia=('n_eurasia','sum'),pacific=('n_pacific','sum'),langs_any=('n_nonstd_strict',lambda s:(s>0).sum()))
reg['strict_share']=reg.strict/reg.world;reg['broad_share']=reg.broad/reg.world;reg['eurasia_share']=reg.eurasia/reg.world
out['by_region']=reg.round(3).reset_index().to_dict('records')
# population weighting: national-language searches only, weight by country population
nat=lang[(lang.status=='national')&(lang.n_world>=5)].copy()
out['popw_strict']=float(np.average(nat.share_strict,weights=nat['pop']))
out['popw_pacific']=float(np.average(nat.share_pacific,weights=nat['pop']))
out['spw_strict']=float(np.average(L5.n_nonstd_strict/L5.n_world,weights=L5.speakers_m))
out['unw_strict_L5']=float((L5.n_nonstd_strict/L5.n_world).mean())
# rank analysis
W2=W.copy();W2['rank']=W2.j+1
rk=W2.groupby(pd.cut(W2['rank'],[0,3,6,9,12,15,18])).nonstd_strict.mean()
out['by_rank']={str(k):round(v,3) for k,v in rk.items()}
out['first_rank_median']=float(lang.first_nonstd_rank.dropna().median())
# kids
out['kids_share']={'kids_n':int(W.kids.sum()),'kids_strict':float(W[W.kids].nonstd_strict.mean()),'nonkids_strict':float(W[~W.kids].nonstd_strict.mean())}
ea=W[W.reg=='East Asia']
out['eastasia_kids']={'kids_n':int(ea.kids.sum()),'kids_pac':float((ea[ea.kids].band=='Pacific').mean()) if ea.kids.sum() else None,'nonkids_pac':float((ea[~ea.kids].band=='Pacific').mean())}
# regression: binomial GLM on language counts, n_world>=5
d=L5.copy()
d['nonstd']=d.n_nonstd_strict;d['std']=d.n_world-d.n_nonstd_strict
d['log_sp']=np.log10(d.speakers_m);d['log_gdp']=np.log10(d.gdp_usd);d['log_gdppc']=np.log10(d.gdp_pc)
d['oecd']=d.oecd.astype(int);d['national']=(d.status=='national').astype(int)
d['eastasia_pac']=d.reg.isin(['East Asia']).astype(int)
d['asia']=d.continent.isin(['AS']).astype(int);d['oceania']=d.continent.isin(['OC']).astype(int)
res={}
for f in ['log_sp','log_gdp','log_gdppc','oecd','national','asia']:
    m=smf.glm(f'nonstd + std ~ {f}',data=d,family=sm.families.Binomial()).fit(cov_type='HC1')
    res[f]=dict(coef=round(m.params[f],3),or_=round(math.exp(m.params[f]),2),p=round(m.pvalues[f],4))
m=smf.glm('nonstd + std ~ log_gdp + oecd + national + asia',data=d,family=sm.families.Binomial()).fit(cov_type='HC1')
res['multi']={k:dict(coef=round(v,3),or_=round(math.exp(v),2),p=round(m.pvalues[k],4)) for k,v in m.params.items()}
# same excluding East Asia + Oceania (is anything left?)
d2=d[~d.continent.isin(['AS','OC'])|d.reg.isin(['South Asia','West Asia','Central Asia','Caucasus','Russia (regional)'])]
m2=smf.glm('nonstd + std ~ log_gdp + oecd',data=d[~d.reg.isin(['East Asia'])],family=sm.families.Binomial()).fit(cov_type='HC1')
res['multi_excl_EA']={k:dict(coef=round(v,3),or_=round(math.exp(v),2),p=round(m2.pvalues[k],4)) for k,v in m2.params.items()}
# spearman
from scipy.stats import spearmanr,mannwhitneyu,fisher_exact
sp={}
for f in ['speakers_m','gdp_usd','gdp_pc','home_lon']:
    r,p=spearmanr(d[f],d.n_nonstd_strict/d.n_world);sp[f]=(round(r,3),round(p,4))
res['spearman']=sp
# OECD vs non: fisher on pooled images
Wm=W.merge(lang[['i','oecd','status','continent','gdp_pc','home_lon','speakers_m']],on='i')
tab=pd.crosstab(Wm.oecd,Wm.nonstd_strict);res['oecd_table']=tab.to_dict();res['oecd_fisher']=fisher_exact(tab.values)
res['oecd_rates']=Wm.groupby('oecd').nonstd_strict.mean().round(3).to_dict()
res['status_rates']=Wm.groupby('status').nonstd_strict.mean().round(3).to_dict()
res['continent_rates']=Wm.groupby('continent').agg(n=('nonstd_strict','size'),rate=('nonstd_strict','mean')).round(3).to_dict('index')
# eurasia shift
res['eurasia_by_lang']=lang[lang.n_eurasia>0][['lang','n_world','n_eurasia']].sort_values('n_eurasia',ascending=False).head(25).to_dict('records')
out['models']=res
# self-centring: for maps with centre, distance to home lon
def ang(a,b): return abs((a-b+180)%360-180)
C=Wm[Wm.centre.notna()].copy()
C['d_home']=[ang(a,b) for a,b in zip(C.centre,C.home_lon)]
C['d_greenwich']=[ang(a,10) for a in C.centre]
out['selfcentre']={'n':len(C),'median_d_home':float(C.d_home.median()),'median_d_gw':float(C.d_greenwich.median())}
ns=C[C.nonstd_strict]
out['nonstd_with_centre']=len(ns)
out['nonstd_home_within30']=int((ns.d_home<=30).sum());out['nonstd_home_30_60']=int(((ns.d_home>30)&(ns.d_home<=60)).sum());out['nonstd_home_gt60']=int((ns.d_home>60).sum())
out['other_centred']=ns[ns.d_home>60][['id','lang','centre','home_lon','band']].round(1).to_dict('records')
json.dump(out,open('stats.json','w'),indent=1,default=str)
lang.to_csv('langs.csv',index=False)
print(json.dumps({k:v for k,v in out.items() if k not in('by_region','other_centred')},indent=1,default=str)[:6000])
