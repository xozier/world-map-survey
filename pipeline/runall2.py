import json,multiprocessing as mp
from est2 import estimate
rows=json.load(open('rows.json'))
todo=[r for r in rows if r['cls'] in 'WH']
def f(r):
    try: a=estimate(r['file'])
    except Exception as e: a=dict(ok=False,why=str(e))
    a['id']=f"{r['i']}.{r['j']}";return a
if __name__=='__main__':
    with mp.Pool(2) as p: res=p.map(f,todo,chunksize=10)
    json.dump(res,open('auto2.json','w'))
    print(len(res),sum(a['ok'] for a in res))
