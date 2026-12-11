// Figures added for the narrative report: the re-centrable world map, the centre chart drawn over a map,
// the whole-survey tile grid, layout shares by region, and the live picture grids.
// Colours used everywhere: Greenwich layout = colors[0], other layouts (mostly Pacific) = colors[1], Russian-centred = colors[2].
(function(){
const C={g:dash.colors[0],p:dash.colors[1],r:dash.colors[2],h:dash.colors[3]};
const EXTRA={world:undefined,hist:undefined};
d3.json('assets/world.json').then(d=>{EXTRA.world=d;WM.world=d;},()=>{EXTRA.world=null;}).then(()=>{dash.draw('worldmap');dash.draw('centres');dash.draw('globe');});
d3.csv('results/historical_layouts.csv').then(d=>{EXTRA.hist=d;},()=>{EXTRA.hist=null;}).then(()=>{dash.draw('pics-hist');dash.draw('hist-counts');});
const isW=r=>r.kind==='World map';
const lonLabel=d=>{d=Math.round(d);return d===0?'0°':Math.abs(d)===180?'180°':Math.abs(d)+'°'+(d>0?'E':'W');};
const thumb=id=>{const [i,j]=id.split('.');return `pipeline/thumbs/${String(i).padStart(3,'0')}_${String(j).padStart(2,'0')}`;};
function img(id,alt){const im=document.createElement('img');im.loading='lazy';im.alt=alt;im.src=thumb(id)+'.jpg';im.onerror=()=>{im.onerror=null;im.src=thumb(id)+'.png';};return im;}
function card(id,lines,alt){const f=document.createElement('figure');const a=document.createElement('a');a.href='gallery.html#i'+id;a.append(img(id,alt));
 const c=document.createElement('figcaption');lines.forEach(([cls,t])=>{if(!t)return;const s=document.createElement('span');s.className=cls;s.textContent=t;c.append(s);});f.append(a,c);return f;}
const modernLayout=r=>{let t=r.special==='ocean/polar'?'Ocean- or pole-centred':r.special==='vertical'?'Vertical (north at the side)':({Pacific:'Pacific-centred',Americas:'Americas-centred'})[r.centre_band]||r.centre_band||'';
 if(WM.has(r.centre_lon)&&!r.special)t+=` (${lonLabel(+r.centre_lon)})`;if(+r.south_up)t+=' · south at the top';if(+r.kids)t+=' · kids’ map';return t;};

// ---------- headline numbers computed from the data ----------
dash.calc('story',{inputs:['images','langs'],title:'Story numbers',description:'Numbers quoted in the text.',fn:(images,langs)=>{
 const W=images.filter(isW),G=W.filter(r=>r.centre_band==='Greenwich'),Gm=G.filter(r=>WM.has(r.centre_lon)).map(r=>+r.centre_lon);
 const med=b=>Math.round(d3.median(W.filter(r=>r.centre_band===b&&WM.has(r.centre_lon)),r=>+r.centre_lon));
 const first=images.filter(r=>+r.rank===1);
 return [{gw_share:Math.round(100*G.length/W.length),gw_n:G.length,gw_med:Math.round(d3.median(Gm)),gw_meas:Gm.length,gw_east:Math.round(100*Gm.filter(v=>v>0).length/Gm.length),
  pac_med:med('Pacific'),ru_med:med('Eurasia-shifted'),ru_n:W.filter(r=>+r.eurasia_shift===1).length,ru_langs:langs.filter(r=>+r.n_eurasia>0).length,
  three:Math.round(100*W.filter(r=>['Greenwich','Pacific','Eurasia-shifted'].includes(r.centre_band)).length/W.length),
  americas:W.filter(r=>r.centre_band==='Americas').length,first_world:Math.round(100*first.filter(isW).length/first.length),
  none_at_all:langs.filter(r=>+r.n_nonmap===+r.n_results).length,hist_langs:langs.filter(r=>+r.n_hist>0).length}];}});
dash.draw('story-nums',()=>{const s=dash.data('story');if(s.status!=='ok')return;document.querySelectorAll('[data-story]').forEach(el=>{const v=s.data[0][el.dataset.story];el.classList.remove('dash-skeleton');el.textContent=(v===undefined?'—':d3.format(',')(v))+(el.dataset.suffix||'');});});
dash.draw('hist-counts',()=>{if(!EXTRA.hist)return;const n=g=>EXTRA.hist.filter(r=>r.layout_group===g);
 document.querySelectorAll('[data-hist]').forEach(el=>{const k=el.dataset.hist;const v=k==='other'?n('other layout').length:k==='other_langs'?new Set(n('other layout').map(r=>r.language)).size:k==='gw'?n('Greenwich-like').length:k==='notworld'?n('not a whole-world map').length:EXTRA.hist.length;el.classList.remove('dash-skeleton');el.textContent=v;});});

// shared by the flat map and the globe: per-country counts, and the fill colour for a country
WM.countryStats=langs=>{const by=new Map();langs.forEach(r=>{const k=r.google_country;if(!by.has(k))by.set(k,{country:r.country,world:0,pac:0,ru:0,oth:0,langs:[]});const c=by.get(k);c.world+=+r.n_world;c.pac+=+r.n_pacific;c.ru+=+r.n_eurasia;c.oth+=+r.n_nonstd_strict;c.langs.push(r.language);});return by;};
WM.countryFill=(by,f,base,nodata)=>{const c=by.get(f.properties.iso2);if(!c||c.world<5)return nodata||'var(--wm-nodata)';const p=c.oth/c.world,r=c.ru/c.world;
 if(p===0&&r===0)return base;const k=v=>0.12+0.88*Math.pow(v,0.7);return p>=r?d3.interpolateRgb(base,C.p)(k(p)):d3.interpolateRgb(base,C.r)(k(r));};
// ---------- the world, re-centrable, coloured by what each country's searches returned ----------
WM.mapCentre=10;
document.querySelectorAll('[data-centre]').forEach(b=>b.addEventListener('click',()=>{WM.mapCentre=+b.dataset.centre;document.querySelectorAll('[data-centre]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));dash.draw('worldmap');}));
dash.draw('worldmap',el=>{const lg=dash.data('langs');if(lg.status!=='ok'||!EXTRA.world){if(EXTRA.world===null||lg.status==='error')WM.fail(el,{status:'error'});return;}
 const by=WM.countryStats(lg.data);
 el.replaceChildren();const W=el.clientWidth,H=Math.round(W*0.49);el.style.minHeight=H+'px';
 const svg=d3.select(el).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label','World map coloured by the layout of the world maps each country’s searches returned');
 const proj=d3.geoEqualEarth().rotate([-WM.mapCentre,0]).fitExtent([[2,2],[W-2,H-2]],{type:'Sphere'}),path=d3.geoPath(proj);
 svg.append('path').attr('d',path({type:'Sphere'})).style('fill','var(--wm-sea)').style('stroke','var(--color-border-line)');
 const base=getComputedStyle(el).getPropertyValue('--wm-gw-pale').trim()||'#cfdcf3';const fill=f=>WM.countryFill(by,f,base);
 const tip=WM.tip(el);
 svg.append('g').selectAll('path').data(EXTRA.world.features).join('path').attr('d',path).style('fill',fill).style('stroke','var(--color-bg)').style('stroke-width',0.5)
  .on('pointermove',(ev,f)=>{const c=by.get(f.properties.iso2);WM.show(el,tip,ev,c?[c.country||f.properties.name,c.world?`${c.world} whole-world maps (${c.langs.length} search${c.langs.length>1?'es':''})`:'No whole-world map returned',c.world?`${c.oth} in another layout · ${c.ru} Russian-centred`:'',c.langs.slice(0,6).join(', ')+(c.langs.length>6?'…':'')]:[f.properties.name,'Not searched']);}).on('pointerleave',()=>tip.hidden=true);
 const x=proj([WM.mapCentre,0])[0];svg.append('line').attr('x1',x).attr('x2',x).attr('y1',2).attr('y2',H-2).style('stroke','var(--color-fg)').style('stroke-dasharray','2 4').style('opacity',0.55);
 svg.append('text').attr('x',x+5).attr('y',14).text('middle of the map: '+lonLabel(WM.mapCentre));
 el.appendChild(tip);});

// ---------- every measured centre, drawn over the world ----------
dash.draw('centres',el=>{const s=dash.data('images'),st=dash.data('story');if(s.status!=='ok'||st.status!=='ok'||!EXTRA.world){if(EXTRA.world===null||s.status==='error')WM.fail(el,{status:'error'});return;}
 const pts=s.data.filter(r=>isW(r)&&WM.has(r.centre_lon)),N=st.data[0];
 el.replaceChildren();const W=el.clientWidth,m={l:6,r:6,t:36},pw=W-m.l-m.r,hh=Math.max(120,Math.min(190,W*0.2)),mh=pw/2*0.86,H=m.t+hh+mh+26;el.style.minHeight=H+'px';
 const svg=d3.select(el).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label','Histogram of the centre longitude of every measured map, drawn above a world map');
 const x=d3.scaleLinear().domain([-180,180]).range([m.l,m.l+pw]);
 const bins=d3.bin().domain([-180,180]).thresholds(d3.range(-180,180.01,4))(pts.map(r=>+r.centre_lon));
 const y=d3.scaleSqrt().domain([0,d3.max(bins,b=>b.length)]).range([m.t+hh,m.t+6]);
 const col=b=>b.x0>=120||b.x0<-150?C.p:b.x0>=38&&b.x0<75?C.r:b.x0>=-30&&b.x0<38?C.g:'var(--cds-chart-muted)';const tip=WM.tip(el);
 // map underneath: equirectangular, 86% of full height (poles trimmed)
 const my=m.t+hh+4,proj=d3.geoEquirectangular().scale(pw/(2*Math.PI)).translate([m.l+pw/2,my+mh/2+pw*0.02]),path=d3.geoPath(proj);
 svg.append('clipPath').attr('id','wm-clip').append('rect').attr('x',m.l).attr('y',my).attr('width',pw).attr('height',mh);
 svg.append('rect').attr('x',m.l).attr('y',my).attr('width',pw).attr('height',mh).style('fill','var(--wm-sea)');
 svg.append('g').attr('clip-path','url(#wm-clip)').selectAll('path').data(EXTRA.world.features).join('path').attr('d',path).style('fill','var(--wm-land)').style('stroke','var(--wm-sea)').style('stroke-width',0.4);
 svg.selectAll('rect.b').data(bins).join('rect').attr('x',b=>x(b.x0)+0.5).attr('width',b=>Math.max(0,x(b.x1)-x(b.x0)-1)).attr('y',b=>b.length?y(b.length):y(0)).attr('height',b=>b.length?y(0)-y(b.length):0).style('fill',col)
  .on('pointermove',(ev,b)=>WM.show(el,tip,ev,[`${lonLabel(b.x0)} to ${lonLabel(b.x1)}`,`${b.length} maps centred here`])).on('pointerleave',()=>tip.hidden=true);
 const small=W<620;
 const line=(lon,c,lab,dash_,row)=>{svg.append('line').attr('x1',x(lon)).attr('x2',x(lon)).attr('y1',dash_?my:4+14*(row||0)).attr('y2',my+mh).style('stroke',c).style('stroke-width',1.5).style('stroke-dasharray',dash_?'5 4':null);
  if(lab&&!(small&&dash_)){const right=x(lon)>W-190;svg.append('text').attr('class','lab').attr('x',x(lon)+(right?-5:5)).attr('y',dash_?my+mh-8-14*(row||0):12+14*(row||0)).attr('text-anchor',right?'end':'start').text(lab);}};
 line(N.gw_med,C.g,small?lonLabel(N.gw_med):`Greenwich layout: median ${lonLabel(N.gw_med)}`,false,0);
 line(N.ru_med,C.r,small?lonLabel(N.ru_med):`Russian-centred: ${lonLabel(N.ru_med)}`,false,1);
 line(N.pac_med,C.p,small?lonLabel(N.pac_med):`Pacific-centred: ${lonLabel(N.pac_med)}`,false,0);
 const edge=c=>((c+360)%360)-180;
 line(edge(N.gw_med),C.g,`edge of a map centred ${lonLabel(N.gw_med)}`,true,0);line(edge(N.pac_med),C.p,`edge of a map centred ${lonLabel(N.pac_med)}`,true,1);
 svg.append('g').attr('transform',`translate(0,${my+mh})`).call(d3.axisBottom(x).tickValues(small?[-180,-90,0,90,180]:d3.range(-180,181,30)).tickFormat(lonLabel)).call(g=>g.select('.domain').remove());
 el.appendChild(tip);});

// ---------- the whole survey at a glance: one square per result ----------
dash.draw('tiles',el=>{const im=dash.data('images'),lg=dash.data('langs');if(im.status!=='ok'||lg.status!=='ok')return;
 if(el.dataset.done)return;el.dataset.done=1;el.replaceChildren();
 const by=d3.group(im.data,r=>r.lang_id);
 const cls=r=>r.kind==='World map'?(+r.nonstandard?'o':+r.eurasia_shift?'r':'g'):r.kind==='Historical'?'h':r.kind==='Partial or zoomed'?'p':'x';
 const what=r=>r.kind==='World map'?(+r.nonstandard?'World map, other layout':+r.eurasia_shift?'World map, Russian-centred':'World map, Greenwich layout'):r.kind;
 WM.REG.forEach(reg=>{const ls=lg.data.filter(r=>r.region===reg);if(!ls.length)return;
  const box=document.createElement('div');box.className='wm-tiles-reg';const h=document.createElement('h4');h.textContent=reg;box.append(h);
  ls.forEach(l=>{const row=document.createElement('div');row.className='wm-tiles-row';const nm=document.createElement('span');nm.textContent=l.language;nm.title=`${l.language}: “${l.query}”`;nm.dataset.lang=l.lang_id;row.append(nm);
   const t=document.createElement('span');t.className='t';(by.get(l.lang_id)||[]).slice().sort((a,b)=>+a.rank-+b.rank).forEach(r=>{const a=document.createElement('a');a.className=cls(r);a.href='gallery.html#i'+r.id;a.title=`${l.language} #${r.rank}: ${what(r)}`;t.append(a);});
   row.append(t);box.append(row);});
  el.append(box);});});

// ---------- which layout, by region ----------
dash.calc('layout_region',{inputs:['images'],title:'Layouts by region',description:'Share of each region’s whole-world maps in each layout.',fn:images=>
 WM.REG.map(reg=>{const g=images.filter(r=>isW(r)&&r.region===reg);if(g.length<10)return null;const p=f=>WM.pct(g.filter(f).length,g.length);
  const o={region:reg,maps:g.length,gw:p(r=>r.centre_band==='Greenwich'&&!+r.nonstandard),ru:p(r=>+r.eurasia_shift===1),oth:p(r=>+r.nonstandard===1)};o.unk=Math.max(0,Math.round(10*(100-o.gw-o.ru-o.oth))/10);return o;}).filter(Boolean)});
dash.draw('layout-region',el=>{const s=dash.data('layout_region');if(s.status!=='ok')return WM.fail(el,s);
 WM.stack(el,s.data.map(r=>({label:r.region,parts:r,sub:r.maps+' whole-world maps'})),['gw','ru','oth','unk'],[C.g,C.r,C.p,'var(--cds-chart-muted)'],['Greenwich layout','Russian-centred','Other layout','Centre not determined'],{aria:'Layouts by region'});});

// ---------- picture grids ----------
dash.draw('pics-other',el=>{const im=dash.data('images'),lg=dash.data('langs');if(im.status!=='ok'||lg.status!=='ok')return;
 const q=new Map(lg.data.map(r=>[r.lang_id,r.query]));el.replaceChildren();
 im.data.filter(r=>isW(r)&&+r.nonstandard===1&&r.region!=='East Asia').forEach(r=>el.append(card(r.id,[['b',r.language],['q',`“${q.get(r.lang_id)}” · result ${r.rank}`],['l',modernLayout(r)],['s',r.source_domain]],`${r.language} result ${r.rank}: ${modernLayout(r)}`)));});
dash.draw('pics-hist',el=>{const lg=dash.data('langs');if(lg.status!=='ok'||!EXTRA.hist)return;
 const q=new Map(lg.data.map(r=>[r.lang_id,r.query]));el.replaceChildren();
 EXTRA.hist.filter(r=>r.layout_group==='other layout').forEach(r=>el.append(card(r.id,[['b',r.language],['q',`“${q.get(r.lang_id)}”`],['w',r.what],['l',r.layout]],`${r.language}: ${r.what}`)));});
dash.draw('pics-shared',el=>{const im=dash.data('images');if(im.status!=='ok')return;el.replaceChildren();
 const g=d3.groups(im.data.filter(r=>isW(r)&&WM.has(r.image_group)),r=>r.image_group).map(([k,v])=>({v,langs:[...new Set(v.map(r=>r.language))]})).filter(d=>d.langs.length>=7).sort((a,b)=>b.langs.length-a.langs.length).slice(0,10);
 g.forEach(d=>{const r=d.v[0],band=r.centre_band==='Eurasia-shifted'?'Russian-centred':r.centre_band==='Greenwich'?'Greenwich layout':r.centre_band;
  el.append(card(r.id,[['b',`${d.langs.length} languages`],['l',band||''],['q',d.langs.slice(0,7).join(', ')+(d.langs.length>7?` and ${d.langs.length-7} more`:'')]],`A world map returned in ${d.langs.length} languages`));});});
dash.draw('story-nums');
})();
