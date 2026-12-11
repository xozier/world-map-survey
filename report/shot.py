from playwright.sync_api import sync_playwright
import os
import os
base=os.path.dirname(os.path.abspath(__file__))+'/'
def route(r):
    u=r.request.url
    if u.startswith('http://local/'):
        f=u.split('http://local/')[1]
        if f.startswith('_blob'): return r.fulfill(path=''+base+'../results/figures/examples/trip_east_asia.jpg')
        return r.fulfill(path=base+f)
    if '/_blob/' in u: return r.fulfill(path=''+base+'../results/figures/examples/trip_east_asia.jpg')
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for w in (1100,400):
        pg=b.new_page(viewport={'width':w,'height':900});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',route);pg.goto('http://local/mock.html');pg.wait_for_function('window.DONE===1',timeout=20000);pg.wait_for_timeout(500)
        pg.screenshot(path=f'{base}mock_{w}.png',full_page=True);print(w,errs)
        if w==1100:
            for sel in ['[data-draw=k-share]','[data-draw=k-measured]','[data-draw=s-popw]','[data-draw=k-reused2]','[data-draw=other-share]','[data-draw=ea-centre]','[data-draw=k-langs]']:
                print(sel,pg.inner_text(sel))
    b.close()
