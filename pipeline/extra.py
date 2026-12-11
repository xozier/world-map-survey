import json,numpy as np,pandas as pd
from scipy.stats import spearmanr
img=pd.DataFrame(json.load(open('images.json')));lang=pd.read_csv('langs.csv',keep_default_na=False,na_values=[''])
W=img[img.cls=='W']
loc=W.groupby('i').apply(lambda d:(d.dup_langs<=1).mean()).rename('local_share')
lang=lang.drop(columns=['local_share'],errors='ignore').merge(loc,left_on='i',right_index=True,how='left')
L5=lang[lang.n_world>=5]
out={}
for f in ['speakers_m','gdp_usd','gdp_pc']:
    r,p=spearmanr(L5[f],L5.local_share);out[f'local_vs_{f}']=(round(r,3),round(p,5))
    r,p=spearmanr(lang[f],lang.n_world);out[f'nworld_vs_{f}']=(round(r,3),round(p,6))
    r,p=spearmanr(L5[f],L5.n_eurasia/L5.n_world);out[f'eurasia_vs_{f}']=(round(r,3),round(p,4))
out['local_median']=float(L5.local_share.median())
out['local_by_status']=L5.groupby('status').local_share.median().round(3).to_dict()
out['local_by_oecd']=L5.groupby('oecd').local_share.median().round(3).to_dict()
out['top_local']=L5.sort_values('local_share',ascending=False)[['lang','local_share','n_world']].head(10).round(2).to_dict('records')
out['least_local']=L5.sort_values('local_share')[['lang','local_share','n_world']].head(10).round(2).to_dict('records')
out['nworld_by_status']=lang.groupby('status').n_world.median().to_dict()
out['zero_world_langs']=lang[lang.n_world==0].lang.tolist()
# OECD vs non-OECD among national-language searches
nat=lang[lang.status=='national']
out['oecd_nat']=nat.groupby('oecd').apply(lambda d:dict(n=len(d),langs_any=int((d.n_nonstd_strict>0).sum()),share=float(d.n_nonstd_strict.sum()/d.n_world.sum()),eur=float(d.n_eurasia.sum()/d.n_world.sum()),kids=float(d.n_kids.sum()/d.n_world.sum()))).to_dict()
# kids share by continent
Wm=W.merge(lang[['i','continent','oecd']],on='i')
out['kids_by_continent']=Wm.groupby('continent').kids.mean().round(3).to_dict()
out['kids_by_oecd']=Wm.groupby('oecd').kids.mean().round(3).to_dict()
# equal-area / comparison by continent (broad minus strict)
Wm['proj_debate']=Wm.special.isin(['projection comparison','equal-area','cartogram'])
out['projdebate_by_continent']=Wm.groupby('continent').proj_debate.agg(['sum','mean']).round(3).to_dict('index')
json.dump(out,open('extra.json','w'),indent=1,default=str)
lang.to_csv('langs.csv',index=False)
print(json.dumps(out,indent=1,default=str))
