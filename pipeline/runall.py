import json,multiprocessing as mp
from est import estimate
meta=json.load(open('meta.json'))
def f(m):
    try: r=estimate(m['file'])
    except Exception as e: r=dict(ok=False,why=str(e))
    r['id']=f"{m['i']}.{m['j']}"; return r
if __name__=='__main__':
    with mp.Pool(2) as p: res=p.map(f,meta,chunksize=20)
    json.dump(res,open('auto.json','w'),default=float)
    print(len(res),sum(r['ok'] for r in res))
