// Drawings for the report. Each fills an element stored empty or with a dash.
const fmtN=d3.format(',');
const num=(name,field,f)=>dash.draw(name,el=>{const t=dash.data('totals');if(t.status==='loading')return;el.classList.remove('dash-skeleton');el.textContent=t.status==='ok'&&t.data[0]?f(t.data[0][field]):'—';});
[['k-searches','searches'],['k-images','images'],['k-world','world'],['k-world2','world'],['k-langs','langs_any'],['k-langs2','langs_any'],['k-eur','eurasia'],['k-measured','measured'],['k-nonstd','nonstd'],['k-pacific','pacific'],['k-southup','southup'],['k-kids','kids'],['k-size','size'],['k-zero','langs_zero'],['k-partial','partial'],['k-hist','hist'],['k-nonmap','nonmap']].forEach(([n,f])=>num(n,f,fmtN));
[['k-share','share'],['other-share','other_share'],['k-broad','broad'],['k-reused','reused'],['k-reused2','reused']].forEach(([n,f])=>num(n,f,v=>v+'%'));
dash.draw('ea-centre',el=>{const t=dash.data('ea_centre');if(t.status==='loading')return;el.classList.remove('dash-skeleton');el.textContent=t.status==='ok'&&t.data!==null?t.data:'—';});
const statCell=(name,metric)=>dash.draw(name,el=>{const s=dash.data('stats');if(s.status==='loading')return;el.classList.remove('dash-skeleton');const r=s.status==='ok'?s.data.find(x=>x.metric===metric):null;el.textContent=r?r.value:'—';});
statCell('s-popw','Population-weighted share of other-layout maps (national languages, weighted by country population)');
statCell('s-spw','Speaker-weighted share of other-layout maps');
statCell('s-unw','Unweighted average over languages');
statCell('s-local','Median share of a language\'s maps found in no other language');
statCell('s-dist','Median distance between map centre and searcher country (all measured maps)');
statCell('s-firstrank','Median position of the first other-layout map');

dash.draw('funnel',el=>{const t=dash.data('totals');if(t.status!=='ok')return WM.fail(el,t);const d=t.data[0];
 WM.hbars(el,[{label:'Images saved',value:d.images},{label:'Whole-world modern maps',value:d.world},{label:'Centre measured by outline fit',value:d.measured},{label:'Other layouts',value:d.nonstd},{label:'Partial or zoomed (excluded)',value:d.partial,color:'var(--cds-chart-muted)'},{label:'Historical (kept for later)',value:d.hist,color:'var(--cds-chart-muted)'},{label:'Not a map',value:d.nonmap,color:'var(--cds-chart-muted)'}].map(r=>({...r,text:fmtN(r.value)})),{aria:'From images to other layouts'});});

const kindKeys=['world','partial','hist','nonmap'],kindNames=['Whole-world map','Partial or zoomed','Historical','Not a map'];
const kindCols=()=>[dash.colors[0],dash.colors[1],dash.colors[2],'var(--cds-chart-muted)'];
dash.draw('region-kind',el=>{const s=dash.data('by_region_kind');if(s.status!=='ok')return WM.fail(el,s);
 WM.stack(el,s.data.map(r=>({label:r.region,parts:r,sub:r.images+' images'})),kindKeys,kindCols(),kindNames,{aria:'Result types by region'});});
dash.draw('status',el=>{const s=dash.data('by_status');if(s.status!=='ok')return WM.fail(el,s);
 WM.stack(el,s.data.map(r=>({label:r.status==='national'?'National languages':'Minority languages',parts:r,sub:r.images+' images'})),kindKeys,kindCols(),kindNames,{rh:34,aria:'Result types by language status'});});
dash.draw('zero-list',el=>{const s=dash.data('langs');el.replaceChildren();if(s.status!=='ok'){el.textContent='—';return;}
 el.textContent=s.data.filter(r=>+r.n_world===0).map(r=>r.language).join(', ');});

function scatter(el,rows,o){
 el.replaceChildren();const W=el.clientWidth,H=o.h||Math.max(260,Math.min(380,W*0.62)),m={l:48,r:14,t:12,b:40};
 const svg=d3.select(el).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label',o.aria);
 const x=(o.xlog?d3.scaleLog():d3.scaleLinear()).domain(o.xd||d3.extent(rows,o.x)).nice().range([m.l,W-m.r]);
 const y=d3.scaleLinear().domain(o.yd||[0,d3.max(rows,o.y)]).nice().range([H-m.b,m.t]);
 const r=d3.scaleSqrt().domain([0,d3.max(rows,o.r)||1]).range([2.5,o.rmax||15]);
 svg.append('g').attr('transform',`translate(0,${H-m.b})`).call(o.xlog?d3.axisBottom(x).tickValues(x.ticks().filter(t=>Math.abs(Math.log10(t)-Math.round(Math.log10(t)))<1e-9).filter((t,i,a)=>W>=520||i%2===0)).tickFormat(o.xf||null):d3.axisBottom(x).ticks(W<520?3:6).tickFormat(o.xf||null)).call(g=>g.select('.domain').style('stroke','var(--cds-chart-axis)'));
 svg.append('g').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(o.yf||null)).call(g=>g.select('.domain').remove());
 svg.append('text').attr('x',W-m.r).attr('y',H-4).attr('text-anchor','end').text(o.xl);svg.append('text').attr('x',m.l).attr('y',m.t-2).text(o.yl);
 if(o.diag)svg.append('line').attr('x1',x(o.xd[0])).attr('y1',y(o.xd[0])).attr('x2',x(o.xd[1])).attr('y2',y(o.xd[1])).style('stroke','var(--cds-chart-reference)').style('stroke-dasharray','4 3');
 const tip=WM.tip(el);
 svg.append('g').selectAll('circle').data(rows.slice().sort((a,b)=>o.r(b)-o.r(a))).join('circle').attr('cx',d=>x(o.x(d))).attr('cy',d=>y(o.y(d))).attr('r',d=>r(o.r(d)))
  .style('fill',d=>dash.colors[Math.max(0,WM.CONT.indexOf(d.continent))%dash.colors.length]).style('fill-opacity',0.6).style('stroke','var(--color-bg)')
  .on('pointermove',(ev,d)=>WM.show(el,tip,ev,o.tip(d))).on('pointerleave',()=>tip.hidden=true);
 el.appendChild(tip);
}
const contLegend=el=>{el.replaceChildren(...WM.CONT.map((c,i)=>{const sp=document.createElement('span');const ii=document.createElement('i');ii.style.background=dash.colors[i%dash.colors.length];sp.append(ii,WM.CN[c]);return sp;}));};
dash.draw('cont-legend',el=>contLegend(el));dash.draw('cont-legend2',el=>contLegend(el));
dash.draw('coverage-scatter',el=>{const s=dash.data('langs');if(s.status!=='ok')return WM.fail(el,s);
 scatter(el,s.data.map(r=>({...r,sp:+r.speakers_m})),{aria:'Speakers against whole-world maps found',x:d=>Math.max(0.001,d.sp),xlog:true,y:d=>+d.n_world,r:d=>Math.sqrt(d.sp),rmax:9,yd:[0,18],xl:'Speakers, millions (log)',yl:'Whole-world maps in top 18',xf:d=>d3.format('~s')(d),
  tip:d=>[d.language,`${d.n_world} whole-world maps`,`~${d.sp}M speakers`]});});

document.querySelectorAll('#centre-group').forEach(sel=>sel.addEventListener('change',()=>{WM.group=sel.value;dash.draw('strip');}));
dash.draw('strip',el=>{
  const im=dash.data('images'),lg=dash.data('langs');
  if(im.status!=='ok'||lg.status!=='ok')return WM.fail(el,im.status!=='ok'?im:lg);
  const names=WM.groups[WM.group];const home=new Map(lg.data.map(r=>[r.language,+r.home_lon]));
  const pts=im.data.filter(r=>names.includes(r.language)&&WM.has(r.centre_lon));
  const W=el.clientWidth,rh=30;el.replaceChildren();
  const svg=d3.select(el).append('svg').attr('role','img').attr('aria-label','Centre longitude of each map, by language, with the searcher country marked');
  const m={l:WM.textW(svg,names)+12,r:14,t:8,b:30},H=names.length*rh+m.t+m.b;svg.attr('height',H).attr('viewBox',`0 0 ${W} ${H}`);el.style.minHeight=H+'px';
  const x=d3.scaleLinear().domain([-180,180]).range([m.l,W-m.r]);const ticks=W<520?[-180,-90,0,90,180]:[-180,-120,-60,0,60,120,180];
  svg.append('g').selectAll('line').data(ticks).join('line').attr('x1',x).attr('x2',x).attr('y1',m.t).attr('y2',H-m.b).style('stroke','var(--cds-chart-grid)');
  svg.append('g').attr('transform',`translate(0,${H-m.b})`).call(d3.axisBottom(x).tickValues(ticks).tickFormat(d=>d===0?'0°':Math.abs(d)+'°'+(d>0?'E':'W'))).call(g=>g.select('.domain').style('stroke','var(--cds-chart-axis)'));
  const tip=WM.tip(el);
  names.forEach((n,i)=>{const y=m.t+i*rh+rh/2;
    svg.append('text').attr('class','lab').attr('x',m.l-8).attr('y',y+4).attr('text-anchor','end').text(n);
    svg.append('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',y).attr('y2',y).style('stroke','var(--cds-chart-grid)');
    const h=home.get(n);if(h!==undefined&&!isNaN(h))svg.append('path').attr('d',`M${x(h)-5},${y-12}L${x(h)+5},${y-12}L${x(h)},${y-4}Z`).style('fill','var(--cds-chart-status-critical)');
    const ps=pts.filter(r=>r.language===n);
    svg.append('g').selectAll('circle').data(ps).join('circle').attr('cx',d=>x(+d.centre_lon)).attr('cy',(d,k)=>y+((k%3)-1)*4).attr('r',5)
      .style('fill',d=>+d.nonstandard?dash.colors[1]:dash.colors[0]).style('fill-opacity',0.8).style('stroke','var(--color-bg)')
      .on('pointermove',(ev,d)=>WM.show(el,tip,ev,[n,`Map centre ${(+d.centre_lon).toFixed(0)}°`,`${d.centre_band==='Eurasia-shifted'?'Russian-centred':d.centre_band}${+d.south_up?', south at top':''}`,`Result #${d.rank}`])).on('pointerleave',()=>tip.hidden=true);
    if(!ps.length)svg.append('text').attr('x',m.l+6).attr('y',y+4).text('no measurable maps');});
  el.appendChild(tip);});
dash.draw('centre-hist',el=>{const s=dash.data('images');if(s.status!=='ok')return WM.fail(el,s);
 const v=s.data.filter(r=>isW(r)&&WM.has(r.centre_lon)).map(r=>+r.centre_lon);
 WM.hist(el,v,{domain:[-180,180],step:10,aria:'Distribution of map centres',tf:d=>d===0?'0°':Math.abs(d)+'°'+(d>0?'E':'W'),color:b=>b.x0>=120||b.x0<-150?dash.colors[1]:b.x0>=38&&b.x0<75?dash.colors[2]:dash.colors[0],lines:[{v:0,t:'Greenwich'}]});});
dash.draw('bands',el=>{const s=dash.data('bands');if(s.status!=='ok')return WM.fail(el,s);
 const nm={Greenwich:'Greenwich layout (30°W–38°E)','Eurasia-shifted':'Russian-centred (38–75°E)',Pacific:'Pacific (120°E–150°W)',Americas:'Americas (150°W–30°W)','Not measured':'Not measured, standard by eye'};
 WM.hbars(el,s.data.map(r=>({label:nm[r.band]||r.band,value:r.share,text:`${r.maps} (${r.share}%)`})),{max:100,aria:'Maps per centre band'});});
dash.draw('home-scatter',el=>{const im=dash.data('images');if(im.status!=='ok')return WM.fail(el,im);
 const by=d3.group(im.data.filter(r=>isW(r)&&WM.has(r.centre_lon)),r=>r.language);
 const rows=[...by].map(([l,g])=>{const c=g.map(r=>{const v=+r.centre_lon;return v<-90?v+360:v;});return {language:l,continent:g[0].continent,home:+g[0].home_lon,centre:d3.median(c),n:g.length};}).filter(r=>r.n>=3);
 scatter(el,rows,{aria:'Median map centre against the longitude of the search country',x:d=>d.home,y:d=>d.centre,r:d=>d.n,rmax:9,xd:[-180,180],yd:[-60,200],diag:true,xl:'Longitude of search country',yl:'Median map centre (°)',xf:d=>d+'°',yf:d=>d+'°',tip:d=>[d.language,`Median centre ${Math.round(d.centre)}°`,`Country at ${Math.round(d.home)}°`,`${d.n} measured maps`]});});
dash.draw('dist-hist',el=>{const s=dash.data('images');if(s.status!=='ok')return WM.fail(el,s);
 WM.hist(el,s.data.filter(r=>isW(r)&&WM.has(r.centre_minus_home)).map(r=>+r.centre_minus_home),{domain:[0,180],step:10,aria:'Distance from map centre to searcher country',tf:d=>d+'°'});});

dash.draw('langbars',el=>{const s=dash.data('lang_any');if(s.status!=='ok')return WM.fail(el,s);
 el.replaceChildren();const rows=s.data,W=el.clientWidth,rh=22;const svg=d3.select(el).append('svg').attr('role','img').attr('aria-label','Share of whole-world maps in another layout, per language');
 const m={l:WM.textW(svg,rows.map(r=>r.language))+10,r:70,t:4,b:4},H=rows.length*rh+m.t+m.b;svg.attr('height',H).attr('viewBox',`0 0 ${W} ${H}`);el.style.minHeight=H+'px';
 const x=d3.scaleLinear().domain([0,100]).range([m.l,Math.max(m.l+40,W-m.r)]);const tip=WM.tip(el);
 const g=svg.selectAll('g.r').data(rows).join('g').attr('transform',(d,i)=>`translate(0,${m.t+i*rh})`);
 g.append('text').attr('class','lab').attr('x',m.l-8).attr('y',rh/2+4).attr('text-anchor','end').text(d=>d.language);
 const pw=d=>d.share*d.pacific/d.nonstd;
 g.append('rect').attr('x',m.l).attr('y',3).attr('height',rh-6).attr('width',d=>x(pw(d))-m.l).style('fill',dash.colors[0]);
 g.append('rect').attr('x',d=>x(pw(d))).attr('y',3).attr('height',rh-6).attr('width',d=>x(d.share)-x(pw(d))).style('fill',dash.colors[1]);
 g.append('text').attr('x',d=>x(d.share)+6).attr('y',rh/2+4).text(d=>`${d.nonstd} of ${d.world}`);
 g.append('rect').attr('width',W).attr('height',rh).style('fill','transparent').on('pointermove',(ev,d)=>WM.show(el,tip,ev,[d.language,`${d.nonstd} of ${d.world} in another layout (${d.share}%)`,`${d.pacific} Pacific-centred`])).on('pointerleave',()=>tip.hidden=true);
 el.appendChild(tip);});
dash.draw('nonstd-types',el=>{const s=dash.data('nonstd_types');if(s.status!=='ok')return WM.fail(el,s);WM.hbars(el,s.data.map(r=>({label:r.type,value:r.maps})),{aria:'Kinds of non-standard map'});});
dash.draw('rank',el=>{const s=dash.data('by_rank');if(s.status!=='ok')return WM.fail(el,s);
 WM.hbars(el,s.data.map(r=>({label:'Results '+r.ranks,value:r.share,text:`${r.share}% of ${r.maps}`})),{aria:'Share in other layouts by result position'});});
dash.draw('nonstd-table',el=>{const s=dash.data('nonstd_list');el.replaceChildren();if(s.status!=='ok'){const td=el.insertRow().insertCell();td.colSpan=8;td.textContent='—';return;}
 s.data.forEach(r=>{const tr=el.insertRow();tr.dataset.key=encodeURIComponent(r.id);[r.language,r.rank,r.type,r.centre,r.kids,r.languages,r.site].forEach((v,i)=>{const td=tr.insertCell();td.textContent=v;if(i===1||i===3||i===5)td.className='n';});});});

dash.draw('eurasia-langs',el=>{const s=dash.data('eurasia_langs');if(s.status!=='ok')return WM.fail(el,s);WM.hbars(el,s.data.map(r=>({label:r.language,value:r.share,text:`${r.count} of ${r.world}`,color:dash.colors[2]})),{max:100,aria:'Maps centred east of Europe by language'});});
dash.draw('size-langs',el=>{const s=dash.data('size_langs');if(s.status!=='ok')return WM.fail(el,s);WM.hbars(el,s.data.map(r=>({label:r.language,value:r.maps,color:dash.colors[3]})),{aria:'Size-debate maps by language'});});
dash.draw('continents',el=>{const s=dash.data('by_continent');if(s.status!=='ok')return WM.fail(el,s);
 const keys=['nonstd','eurasia','size','kids'],lab={nonstd:'Other layout',eurasia:'Russian-centred',size:'Size debate',kids:'Kids’ maps'};
 const rows=s.data,W=el.clientWidth,m={l:110,r:44,t:4,b:20},gh=keys.length*11+14,H=rows.length*gh+m.t+m.b;el.replaceChildren();el.style.minHeight=H+'px';
 const svg=d3.select(el).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label','Shares of map types by continent');
 const x=d3.scaleLinear().domain([0,Math.max(25,d3.max(rows,r=>d3.max(keys,k=>r[k])))]).range([m.l,W-m.r]);const tip=WM.tip(el);
 rows.forEach((r,i)=>{const y0=m.t+i*gh;
  svg.append('text').attr('class','lab').attr('x',m.l-8).attr('y',y0+gh/2).attr('text-anchor','end').text(WM.CN[r.continent]||r.continent);
  svg.append('text').attr('x',m.l-8).attr('y',y0+gh/2+13).attr('text-anchor','end').text(r.maps+' maps');
  keys.forEach((k,j)=>{const yy=y0+4+j*11;
   svg.append('rect').attr('x',m.l).attr('y',yy).attr('height',9).attr('width',Math.max(0,x(r[k])-m.l)).style('fill',dash.colors[j]).on('pointermove',ev=>WM.show(el,tip,ev,[WM.CN[r.continent],`${lab[k]}: ${r[k]}% of ${r.maps} maps`])).on('pointerleave',()=>tip.hidden=true);
   svg.append('text').attr('x',x(r[k])+4).attr('y',yy+8).style('font-size','10px').text(r[k]+'%');});});
 el.appendChild(tip);});
dash.draw('kids-region',el=>{const s=dash.data('kids_region');if(s.status!=='ok')return WM.fail(el,s);WM.hbars(el,[...s.data].sort((a,b)=>b.share-a.share).map(r=>({label:r.region,value:r.share,text:`${r.share}% (${r.kids} of ${r.maps})`,color:dash.colors[3]})),{max:100,aria:"Kids' maps by region"});});
dash.draw('kids-langs',el=>{const s=dash.data('kids_langs');if(s.status!=='ok')return WM.fail(el,s);WM.hbars(el,s.data.map(r=>({label:r.language,value:r.share,text:`${r.count} of ${r.world}`,color:dash.colors[3]})),{max:100,aria:"Kids' maps by language"});});
dash.draw('kids-cmp',el=>{const s=dash.data('kids_cmp');if(s.status!=='ok')return WM.fail(el,s);WM.hbars(el,s.data.map(r=>({label:r.group,value:r.share,text:`${r.share}% of ${r.maps}`})),{max:100,aria:"Share in other layouts, kids' vs other maps"});});

document.querySelectorAll('#x-var').forEach(sel=>sel.addEventListener('change',()=>{WM.xvar=sel.value;dash.draw('pred-scatter');}));
dash.draw('pred-scatter',el=>{const s=dash.data('langs');if(s.status!=='ok')return WM.fail(el,s);
 const xv=WM.xvar,lab={gdp_usd:'GDP of search country (log)',gdp_pc:'GDP per person (log)',speakers_m:'Speakers, millions (log)',home_lon:'Longitude of search country'}[xv],log=xv!=='home_lon';
 const rows=s.data.filter(r=>+r.n_world>=5&&WM.has(r[xv])&&(+r[xv]>0||!log)).map(r=>({...r,xv:+r[xv],share:WM.pct(+r.n_nonstd_strict,+r.n_world),sp:+r.speakers_m}));
 scatter(el,rows,{aria:'Share of other-layout maps against '+lab,x:d=>d.xv,xlog:log,y:d=>d.share,yd:[0,100],r:d=>d.sp,xl:lab,yl:'Share in other layouts',yf:d=>d+'%',xf:log?(d=>d3.format('~s')(d).replace('G','B')):(d=>d+'°'),tip:d=>[d.language,`${d.n_nonstd_strict} of ${d.n_world} in another layout`,`${lab.split(' (')[0]}: ${log?d3.format('.3~s')(d.xv).replace('G','B'):Math.round(d.xv)+'°'}`]});});
dash.draw('groups-cmp',el=>{const s=dash.data('groups_cmp');if(s.status!=='ok')return WM.fail(el,s);
 WM.stack(el,s.data.map(r=>({label:`${r.group} (${r.maps})`,parts:{a:r.share,b:r.eurasia,c:r.kids},sub:`${r.maps} maps`})),['a','b','c'],[dash.colors[0],dash.colors[2],dash.colors[3]],['Other layout','Russian-centred','Kids’ maps'],{aria:'Shares by country group'});});
dash.draw('models',el=>{const s=dash.data('models');el.replaceChildren();if(s.status!=='ok'){const td=el.insertRow().insertCell();td.colSpan=6;td.textContent='—';return;}
 const nm={log10_speakers:'Speakers (×10)',log10_gdp:'GDP (×10)',log10_gdp_pc:'GDP per person (×10)',oecd_member:'OECD member',national_language:'National language',asia:'In Asia'};
 s.data.forEach(r=>{const tr=el.insertRow();tr.dataset.key=encodeURIComponent(r.model)+','+encodeURIComponent(r.term);
  [r.model,nm[r.term]||r.term,r.odds_ratio,r.ci_low,r.ci_high,+r.p_value<0.001?'<0.001':r.p_value].forEach((v,i)=>{const td=tr.insertCell();td.textContent=v;if(i>1)td.className='n';});if(+r.p_value<0.05)tr.style.fontWeight='600';});});
const statTable=(name,group)=>dash.draw(name,el=>{const s=dash.data('stats');el.replaceChildren();if(s.status!=='ok'){const td=el.insertRow().insertCell();td.colSpan=4;td.textContent='—';return;}
 s.data.filter(r=>r.group===group).forEach(r=>{const tr=el.insertRow();tr.dataset.key=encodeURIComponent(r.metric);[r.metric,r.value,r.n,r.note||''].forEach((v,i)=>{const td=tr.insertCell();td.textContent=v===null?'':v;if(i===1||i===2)td.className='n';});});});
statTable('corr-table','Rank correlations');statTable('weights-table','Weighted shares');statTable('nb-table','Neighbour comparisons (Mann–Whitney on map centres)');statTable('self-table','Self-centring');statTable('reuse-table','Reuse');

dash.draw('reuse-top',el=>{const s=dash.data('reuse_top');el.replaceChildren();if(s.status!=='ok'){const td=el.insertRow().insertCell();td.colSpan=4;td.textContent='—';return;}
 s.data.forEach(r=>{const tr=el.insertRow();tr.dataset.key=encodeURIComponent(r.group);[r.languages,r.band==='Eurasia-shifted'?'Russian-centred':r.band,r.site,r.langs].forEach((v,i)=>{const td=tr.insertCell();td.textContent=v;if(i===0)td.className='n';if(i===3)td.style.whiteSpace='normal';});});});
dash.draw('local-langs',el=>{const s=dash.data('local_langs');if(s.status!=='ok')return WM.fail(el,s);
 const d=s.data;const rows=[...d.slice(0,10),...d.slice(-10)];WM.hbars(el,rows.map(r=>({label:r.language,value:r.share,text:r.share+'%',color:r.share<50?dash.colors[1]:dash.colors[0]})),{max:100,aria:'Share of maps unique to each language'});});
const srcT=['Wikipedia','Shop','Stock/Pinterest','Education','News','Social/forum','Other'];
dash.draw('source-cont',el=>{const s=dash.data('source_cont');if(s.status!=='ok')return WM.fail(el,s);
 WM.stack(el,s.data.map(r=>({label:WM.CN[r.continent],parts:r,sub:r.maps+' maps'})),srcT,[dash.colors[0],dash.colors[1],dash.colors[2],dash.colors[3],dash.colors[4%dash.colors.length],dash.colors[5%dash.colors.length],'var(--cds-chart-muted)'],srcT,{aria:'Website types by continent'});});
const projT=['Mercator-like','Oval (Robinson-like)','Rectangular (equirect./Miller)'];
dash.draw('proj-region',el=>{const s=dash.data('proj_region');if(s.status!=='ok')return WM.fail(el,s);
 WM.stack(el,s.data.map(r=>({label:r.region,parts:r,sub:r.maps+' maps'})),projT,[dash.colors[0],dash.colors[1],dash.colors[2]],projT,{aria:'Projection family by region'});});
dash.draw('table',el=>{const s=dash.data('langs');el.replaceChildren();if(s.status!=='ok'){const td=el.insertRow().insertCell();td.colSpan=13;td.textContent='—';return;}
 [...s.data].sort((a,b)=>(+b.n_nonstd_strict)-(+a.n_nonstd_strict)||(+b.n_world)-(+a.n_world)).forEach(r=>{const tr=el.insertRow();
  [r.language,r.region,r.query,r.n_world,r.n_partial,r.n_hist,r.n_nonstd_strict,r.n_pacific,r.n_eurasia,r.n_kids,WM.has(r.median_centre)?Math.round(+r.median_centre):'',r.speakers_m,+r.oecd?'Yes':'No']
   .forEach((v,i)=>{const td=tr.insertCell();td.textContent=v===null?'':v;if(i>=3&&i<=11)td.className='n';});});});
