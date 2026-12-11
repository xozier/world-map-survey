// The top of the page: spinning globe, fun-facts cards, language explorer and sticky chapter bar.
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const thumb=id=>{const [i,j]=id.split('.');return `pipeline/thumbs/${String(i).padStart(3,'0')}_${String(j).padStart(2,'0')}`;};
function img(id,alt){const im=document.createElement('img');im.loading='lazy';im.alt=alt;im.src=thumb(id)+'.jpg';im.onerror=()=>{im.onerror=null;im.src=thumb(id)+'.png';};return im;}
const lonLabel=d=>{d=Math.round(((d+540)%360)-180);return d===0?'0°':Math.abs(d)===180?'180°':Math.abs(d)+'°'+(d>0?'E':'W');};

// ---------- globe ----------
const STOPS=[{lon:9,key:'g',col:()=>dash.colors[0],name:'Greenwich layout',text:'The middle of the map almost everywhere: about 9°E.'},
 {lon:42,key:'r',col:()=>dash.colors[2],name:'Russian-centred',text:'The middle of the map from Latvia to Mongolia: about 42°E.'},
 {lon:151,key:'p',col:()=>dash.colors[1],name:'Pacific-centred',text:'The middle of the map in Japan, Korea, China and Taiwan: about 151°E.'},
 // the rare ones: one or two pictures each
 {lon:-98,key:'a',rare:1,col:()=>dash.colors[4],name:'Americas-centred',text:'One Korean result puts the Americas in the middle, at about 98°W.'},
 {lon:180,key:'d',rare:1,col:()=>dash.colors[5],name:'Date line in the middle',text:'One Luxembourgish result is centred on about 180°, the far side of the world from Greenwich.'},
 {lon:9,gam:180,key:'s',rare:1,col:()=>dash.colors[3],name:'South-up',text:'South is at the top in one Kazakh and one Malayalam result. It is the same poster.'},
 {lon:9,gam:90,key:'v',rare:1,col:()=>dash.colors[3],name:'On its side',text:'One result from Spain is a vertical world map, with north at the side.'}];
const sgam=s=>s.gam||0,adiff=(a,b)=>((a-b+540)%360)-180;
let G=null;
dash.draw('globe',el=>{const lg=dash.data('langs');if(lg.status!=='ok'||!WM.world)return;
 const size=Math.min(el.clientWidth,460);
 if(!G){G={lam:-9,phi:-14,gam:0,auto:!reduce,drag:null,visible:true,target:null};
  const cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','A rotating globe. Countries are coloured by the world-map layout their searches returned, and lines mark the middle of each layout.');
  el.replaceChildren(cv);G.cv=cv;G.by=WM.countryStats(lg.data);
  cv.style.touchAction='pan-y';cv.style.cursor='grab';
  cv.addEventListener('pointerdown',e=>{G.drag={x:e.clientX,lam:G.lam};G.target=null;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';});
  cv.addEventListener('pointermove',e=>{if(!G.drag)return;G.lam=G.drag.lam+(e.clientX-G.drag.x)*0.45*(Math.abs(adiff(G.gam,0))>90?-1:1);paint();});
  const up=()=>{G.drag=null;cv.style.cursor='grab';};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  new IntersectionObserver(es=>{G.visible=es[0].isIntersecting;}).observe(cv);
  let last=null;d3.timer(t=>{const dt=last===null?0:Math.min(60,t-last);last=t;if(!G.visible||G.drag)return;
   if(G.target!==null){const d=adiff(-G.target.lon,G.lam),g=adiff(sgam(G.target),G.gam);if(Math.abs(d)<0.4&&Math.abs(g)<0.4){G.lam=-G.target.lon;G.gam=sgam(G.target);G.target=null;G.hold=3200;}else{const k=Math.min(1,dt/260);G.lam+=d*k;G.gam+=g*k;}paint();return;}
   if(G.hold>0){G.hold-=dt;return;}
   if(G.auto){G.lam-=dt*0.011;paint();}});
  const box=document.querySelector('[data-globe-btns]');
  if(box){const mk=s=>{const b=document.createElement('button');b.dataset.spin=s.key;b.setAttribute('aria-pressed','false');const i=document.createElement('i');i.style.background=s.col();b.append(i,s.name.replace(' layout','').replace(' in the middle',''));
    b.addEventListener('click',()=>{G.target=s;G.hold=0;if(reduce){G.lam=-s.lon;G.gam=sgam(s);G.target=null;paint();}});return b;};
   const lab=t=>{const e=document.createElement('span');e.className='wm-btn-lab';e.textContent=t;return e;};
   box.prepend(lab('Common'),...STOPS.filter(s=>!s.rare).map(mk),lab('Rare'),...STOPS.filter(s=>s.rare).map(mk));}
  const pp=document.querySelector('[data-globe-toggle]');if(pp){const set=()=>{pp.textContent=G.auto?'Pause':'Spin';pp.setAttribute('aria-pressed',String(!G.auto));};set();pp.addEventListener('click',()=>{G.auto=!G.auto;set();});}
 }
 const dpr=Math.min(2,window.devicePixelRatio||1);G.size=size;G.cv.width=size*dpr;G.cv.height=size*dpr;G.cv.style.width=size+'px';G.cv.style.height=size+'px';G.dpr=dpr;
 G.pal={sea:css('--wm-sea'),base:css('--wm-gw-pale'),nodata:css('--wm-nodata'),bg:css('--color-bg'),line:css('--color-border-line'),fg:css('--color-fg')};
 G.fills=WM.world.features.map(f=>WM.countryFill(G.by,f,G.pal.base,G.pal.nodata));
 paint();
 function paint(){const {cv,size,dpr,pal}=G,ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,size);
  const proj=d3.geoOrthographic().rotate([G.lam,G.phi,G.gam]).fitExtent([[9,9],[size-9,size-9]],{type:'Sphere'}),path=d3.geoPath(proj,ctx);
  ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=pal.sea;ctx.fill();
  ctx.beginPath();path(d3.geoGraticule10());ctx.strokeStyle=pal.line;ctx.lineWidth=0.5;ctx.stroke();
  WM.world.features.forEach((f,i)=>{ctx.beginPath();path(f);ctx.fillStyle=G.fills[i];ctx.fill();ctx.strokeStyle=pal.bg;ctx.lineWidth=0.4;ctx.stroke();});
  STOPS.filter(s=>!s.gam).forEach(s=>{ctx.beginPath();path({type:'LineString',coordinates:d3.range(-84,85,4).map(la=>[s.lon,la])});ctx.strokeStyle=s.col();ctx.lineWidth=s.rare?1.5:2.5;ctx.setLineDash(s.rare?[5,4]:[]);ctx.stroke();ctx.setLineDash([]);});
  ctx.beginPath();path({type:'Sphere'});ctx.strokeStyle=pal.fg;ctx.lineWidth=1.25;ctx.stroke();
  ctx.beginPath();ctx.arc(size/2,size/2,size/2-1.5,0,2*Math.PI);ctx.strokeStyle=pal.line;ctx.lineWidth=1;ctx.stroke();
  const mid=[-G.lam,-G.phi];ctx.font='600 13px Geist,system-ui,sans-serif';ctx.textBaseline='middle';
  STOPS.filter(s=>!s.gam).forEach(s=>{if(d3.geoDistance([s.lon,-34],mid)>1.35)return;const q=proj([s.lon,-34]);const t=lonLabel(s.lon),w=ctx.measureText(t).width;ctx.fillStyle=pal.bg;ctx.fillRect(q[0]+5,q[1]-9,w+8,18);ctx.fillStyle=s.col();ctx.fillText(t,q[0]+9,q[1]);});
  const facing=((-G.lam+540)%360)-180,cap=document.querySelector('[data-globe-cap]');
  if(cap){const near=STOPS.filter(s=>Math.abs(adiff(sgam(s),G.gam))<20).map(s=>({s,d:Math.abs(adiff(s.lon,facing))})).sort((a,b)=>a.d-b.d)[0]||{d:99};const k=near.d<16?near.s.key:'';
   if(cap.dataset.k!==k){cap.dataset.k=k;cap.replaceChildren();if(k){const b=document.createElement('b');b.textContent=near.s.name+'. ';b.style.color=near.s.col();cap.append(b,near.s.text);}else cap.textContent='Drag the globe, or pick a layout below.';}
   document.querySelectorAll('[data-spin]').forEach(b=>b.setAttribute('aria-pressed',String(!!k&&b.dataset.spin===k)));}
 }
});

// ---------- coolest facts ----------
const FACTS=[
 ['0.11','#cut','Korean results are the most varied','One page of Korean results holds Pacific-centred, Greenwich-layout and Americas-centred maps. Their centres span 258° of longitude, more than any other language.'],
 ['35.14','#odd','Kazakh has a south-up map','South is at the top. It is one of only two south-up maps in the whole survey, and the other, in Malayalam, is the same poster.'],
 ['71.0','#kids','Welsh is nearly all kids’ maps','14 of its 17 world maps were made for children, the most of any language. Breton comes next with 12 of 13.'],
 ['67.12','#size','Finnish argues most about size','Four Finnish results put Mercator next to the true sizes of countries. No other language has as many.'],
 ['37.6','#soviet','Kyrgyz is more Russian-centred than Russian','7 of 11 Kyrgyz world maps use the Russian-centred layout. For Russian itself it is 6 of 13.'],
 ['1.12','#three','Japan rarely sees Europe in the middle','14 of 17 Japanese world maps are Pacific-centred, the highest share anywhere.'],
 ['148.2','#old','Papiamento went medieval','7 of its 18 results are historical maps, more than any other language. Two are the Hereford Mappa Mundi of about 1300.'],
 ['155.0','#old','Hawaiian finds a map made in Hawaii','A world map engraved at Lahainaluna in 1839, with the two hemispheres swapped so that the Pacific sits at the seam.'],
 ['2.7','#copies','One picture, 14 languages','This map came up in 14 different searches, from Chinese to Punjabi. It is the most travelled picture in the survey.'],
 ['129.12','#odd','Sesotho and Setswana see one big ocean','Both return the same ocean-centred map, where the seas are in the middle and the continents sit round the rim.'],
 ['63.8','#odd','Spanish has a map on its side','The only vertical world map in the survey, with north at the side, turned up in Spain.'],
 ['146.0','#nomap','Aymara and Tok Pisin: 18 maps, no world','All 18 results in each language are maps, and every one shows only part of the world.'],
 ['71.1','#nomap','Welsh beats Urdu','Welsh has under a million speakers and returned 17 world maps. Urdu has over 200 million and returned 8. Punjabi returned 6.'],
 ['62.0','#nomap','Only four perfect scores','Just four searches returned 18 world maps out of 18: Armenian, French, Portuguese (Portugal) and US English.'],
 ['4.1','#soviet','Mongolia looks to Russia, not China','Three Mongolian world maps are Russian-centred and none is Pacific-centred, although China is next door.'],
 ['6.0','#three','The Pacific layout stops at East Asia','Vietnamese and Thai results have no Pacific-centred map at all.'],
 ['55.0','#odd','Five languages open with another layout','The very first result is in another layout in Korean, Japanese, Chinese (Simplified), Uyghur and Turkish.'],
 ['144.0','#old','Four languages open with an old map','The very first result is a historical map in Hawaiian, Nahuatl, Mapudungun and Kabyle.'],
 ['29.0','#copies','Kannada borrows its maps','14 of Kannada’s world maps sit on pages served through Google Translate.'],
 ['53.1','#copies','Arabic and Faroese share everything','Every world map in their results also turned up in another language.'],
 ['7.11','#size','Thai and Armenian resize countries by population','Each returns a map where a country is drawn as big as the number of people in it.'],
 ['98.6','#odd','Luxembourgish has a map centred on the date line','One result puts about 180° in the middle, the far side of the world from Greenwich.'],
 ['47.1','#money','The Caucasus avoids Mercator','About 1 in 8 measured maps there has the Mercator shape. In Southeast Asia it is about 5 in 8.']];
dash.draw('facts',el=>{if(el.dataset.done)return;el.dataset.done=1;el.replaceChildren();
 FACTS.forEach(([id,href,h,t],i)=>{const a=document.createElement('a');a.className='wm-fact';a.href=href;
  const pic=document.createElement('div');pic.className='pic';pic.append(img(id,''));const n=document.createElement('span');n.className='n';n.textContent=String(i+1).padStart(2,'0');
  const b=document.createElement('b');b.textContent=h;const p=document.createElement('span');p.className='t';p.textContent=t;a.append(pic,n,b,p);if(i>=12)a.hidden=true;el.append(a);});
 const more=document.getElementById('facts-more');if(more)more.addEventListener('click',()=>{const open=more.getAttribute('aria-expanded')!=='true';more.setAttribute('aria-expanded',String(open));more.textContent=open?'Fewer fun facts':'More fun facts';el.querySelectorAll('.wm-fact').forEach((c,k)=>{if(k>=12)c.hidden=!open;});});});

// ---------- language explorer ----------
const cls=r=>r.kind==='World map'?(+r.nonstandard?'o':+r.eurasia_shift?'r':'g'):r.kind==='Historical'?'h':r.kind==='Partial or zoomed'?'p':'x';
const what=r=>r.kind==='World map'?(+r.nonstandard?(r.special==='ocean/polar'?'Ocean- or pole-centred':r.special==='vertical'?'Vertical':(r.centre_band||'Other')+'-centred')+(+r.south_up?', south-up':''):+r.eurasia_shift?'Russian-centred':'Greenwich layout')+(+r.kids?' · kids':''):r.kind==='Partial or zoomed'?'Partial map':r.kind;
WM.pickLang=id=>{WM.lang=String(id);const s=document.getElementById('lang-pick');if(s)s.value=WM.lang;dash.draw('explorer');};
dash.draw('explorer',el=>{const im=dash.data('images'),lg=dash.data('langs');if(im.status!=='ok'||lg.status!=='ok')return;
 const sel=document.getElementById('lang-pick');
 if(sel&&!sel.options.length){WM.REG.forEach(reg=>{const og=document.createElement('optgroup');og.label=reg;lg.data.filter(r=>r.region===reg).forEach(r=>{const o=document.createElement('option');o.value=r.lang_id;o.textContent=r.language;og.append(o);});if(og.children.length)sel.append(og);});
  sel.addEventListener('change',()=>WM.pickLang(sel.value));
  const rnd=document.getElementById('lang-random');if(rnd)rnd.addEventListener('click',()=>{const c=lg.data.filter(r=>r.lang_id!==WM.lang);WM.pickLang(c[Math.floor(Math.random()*c.length)].lang_id);});
  ['prev','next'].forEach((k,d)=>{const b=document.getElementById('lang-'+k);if(b)b.addEventListener('click',()=>{const n=lg.data.length;WM.pickLang(lg.data[((+WM.lang+(d?1:-1))%n+n)%n].lang_id);});});
  if(WM.lang===undefined)WM.lang=lg.data[0].lang_id;sel.value=WM.lang;}
 const L=lg.data.find(r=>r.lang_id===WM.lang);if(!L)return;const rows=im.data.filter(r=>r.lang_id===WM.lang).sort((a,b)=>+a.rank-+b.rank);
 el.replaceChildren();const p=document.createElement('p');p.className='wm-ex-sum';
 const bits=[`${L.n_world} whole-world map${+L.n_world===1?'':'s'}`];if(+L.n_nonstd_strict)bits.push(`${L.n_nonstd_strict} in another layout`);if(+L.n_eurasia)bits.push(`${L.n_eurasia} Russian-centred`);if(+L.n_kids)bits.push(`${L.n_kids} for kids`);if(+L.n_hist)bits.push(`${L.n_hist} historical`);if(+L.n_partial)bits.push(`${L.n_partial} partial`);if(+L.n_nonmap)bits.push(`${L.n_nonmap} not maps`);
 const b=document.createElement('b');b.textContent=`“${L.query}”`;p.append(b,` · Google set to ${L.country} · `+bits.join(', ')+'.');el.append(p);
 const g=document.createElement('div');g.className='wm-ex-grid';rows.forEach(r=>{const f=document.createElement('figure');f.className=cls(r);const a=document.createElement('a');a.href='gallery.html#i'+r.id;a.append(img(r.id,`${L.language} result ${r.rank}: ${what(r)}`));const c=document.createElement('figcaption');c.textContent=`${r.rank}. ${what(r)}`;f.append(a,c);g.append(f);});el.append(g);});
// clicking a language name in the tile grid opens it in the explorer
document.addEventListener('click',e=>{const t=e.target.closest('[data-lang]');if(!t)return;WM.pickLang(t.dataset.lang);const x=document.getElementById('explore');if(x)x.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});});

// ---------- sticky chapter bar: progress and current chapter ----------
const bar=document.querySelector('.wm-progress i'),links=[...document.querySelectorAll('.wm-toc a')];
const onScroll=()=>{if(bar){const h=document.documentElement;bar.style.width=(100*h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))+'%';}};
addEventListener('scroll',onScroll,{passive:true});onScroll();
if('IntersectionObserver' in window){
 const seen=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;links.forEach(a=>{const on=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('on',on);if(on&&a.parentElement.scrollTo)a.parentElement.scrollTo({left:a.offsetLeft-a.parentElement.clientWidth/2+a.clientWidth/2,behavior:reduce?'auto':'smooth'});});}),{rootMargin:'-45% 0px -50% 0px'});
 document.querySelectorAll('.wm-ch').forEach(s=>seen.observe(s));
}
// the three-maps chapter: scrolling past a step re-centres the map
const steps=[...document.querySelectorAll('[data-step-centre]')];
if(steps.length){const phone=matchMedia('(max-width:860px)').matches;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;steps.forEach(x=>x.classList.toggle('on',x===e.target));
  const b=document.querySelector('[data-centre="'+e.target.dataset.stepCentre+'"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click();}),{rootMargin:phone?'-58% 0px -30% 0px':'-45% 0px -45% 0px'});
 steps.forEach(x=>io.observe(x));}
// ---------- moving pieces ----------
// a strip of maps drifting past under the intro; each opens its language in the explorer
const TICK=[['0.0','Korean'],['132.0','English (US)'],['58.0','Russian'],['1.0','Japanese'],['19.0','Hindi'],['35.14','Kazakh'],['103.0','Arabic (Egypt)'],['55.0','Turkish'],['109.0','Swahili'],['2.0','Chinese'],['139.0','Spanish (Mexico)'],['47.0','Georgian'],['39.0','Uyghur'],['151.0','English (Australia)'],['6.0','Vietnamese'],['63.8','Spanish'],['125.0','Afrikaans'],['51.0','Persian'],['115.0','Hausa'],['41.0','Tatar']];
dash.draw('ticker',el=>{if(el.firstChild)return;const tr=document.createElement('div');tr.className='track';
 [0,1].forEach(rep=>TICK.forEach(([id,name])=>{const b=document.createElement('button');b.dataset.lang=id.split('.')[0];if(rep){b.tabIndex=-1;b.setAttribute('aria-hidden','true');}else b.setAttribute('aria-label','See the results for '+name);
  const im=img(id,'');im.loading='eager';b.append(im,name);tr.append(b);}));el.append(tr);});
// scrolling gives the globe a push
let lastY=scrollY;addEventListener('scroll',()=>{const dy=scrollY-lastY;lastY=scrollY;if(reduce||!G||!G.visible||G.drag||G.target)return;G.lam-=Math.max(-40,Math.min(40,dy))*0.12;},{passive:true});
if(!reduce&&matchMedia('(hover:hover)').matches){
 // fact cards lean towards the pointer
 document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.wm-fact');document.querySelectorAll('.wm-fact').forEach(x=>{if(x!==c&&x.style.transform)x.style.transform='';});
  if(!c)return;const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${(px*7).toFixed(2)}deg) rotateX(${(-py*7).toFixed(2)}deg) translateY(-3px)`;});
 // hovering a language name in the survey grid shows its first result
 const peek=document.createElement('div');peek.className='wm-peek';document.body.append(peek);let cur=null;
 document.addEventListener('pointermove',e=>{const t=e.target.closest&&e.target.closest('.wm-tiles-row span[data-lang]');
  if(!t){if(cur){cur=null;peek.classList.remove('on');}return;}
  if(t!==cur){cur=t;const im=img(t.dataset.lang+'.0','');im.loading='eager';peek.replaceChildren(im,t.textContent+': first result. Click for all 18.');peek.classList.add('on');}
  peek.style.left=Math.min(innerWidth-250,e.clientX+16)+'px';peek.style.top=Math.min(innerHeight-200,e.clientY+16)+'px';});
}
if(!reduce){
 // the six big numbers count up when they come into view
 const io2=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const b=e.target,m=b.textContent.trim().match(/^([\d.]+)(.*)$/);if(!m||b.classList.contains('dash-skeleton'))return;io2.unobserve(b);
  const end=+m[1],dec=(m[1].split('.')[1]||'').length,suf=m[2],t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/900),v=end*(1-Math.pow(1-k,3));b.textContent=v.toFixed(dec)+suf;if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}),{threshold:.6});
 setTimeout(()=>document.querySelectorAll('.wm-take a>b').forEach(b=>io2.observe(b)),1500);
 // figures slide up as they come into view
 document.body.classList.add('wm-anim');const io3=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io3.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.wm-ch>header,.wm-card:not(.wm-sticky),.wm-stacks figure,.wm-gallery figure,.wm-note').forEach(x=>{x.classList.add('wm-rv');io3.observe(x);});
 setTimeout(()=>document.querySelectorAll('.wm-rv').forEach(x=>x.classList.add('in')),6000*10);
}
dash.draw('globe');dash.draw('facts');dash.draw('ticker');dash.draw('explorer');
})();
