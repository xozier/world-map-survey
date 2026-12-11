// Shared helpers and derived numbers for the report.
const wmRoot=document.querySelector('.wm');
if(wmRoot){[0,1,2,3,4,5].forEach(i=>wmRoot.style.setProperty('--wm-c'+i,dash.colors[i%dash.colors.length]));}
window.WM={
 CN:{AS:'Asia',EU:'Europe',AF:'Africa',NAM:'North America',SA:'South America',OC:'Oceania'},
 CONT:['AS','EU','AF','NAM','SA','OC'],
 REG:['East Asia','Southeast Asia','South Asia','Central Asia','Russia (regional)','Caucasus','West Asia','Europe','North Africa','East Africa','West Africa','Central Africa','Southern Africa','North America','Latin America','Oceania'],
 groups:{ea:['Korean','Japanese','Chinese (Simplified)','Chinese (Traditional)','Mongolian'],
  en:['English (US)','English (Canada)','English (Australia)','Welsh','Scottish Gaelic','Irish'],
  ru:['Russian','Ukrainian','Belarusian','Kazakh','Uzbek','Kyrgyz','Tajik','Turkmen','Azerbaijani','Armenian','Georgian','Latvian','Lithuanian','Estonian'],
  we:['German','French','Spanish','Italian','Portuguese (Portugal)','Dutch','Polish','Swedish','Norwegian','Danish','Finnish'],
  me:['Arabic','Arabic (Egypt)','Moroccan Arabic (Darija)','Persian','Turkish','Hebrew','Pashto','Urdu'],
  sa:['Hindi','Bengali','Tamil','Telugu','Marathi','Gujarati','Kannada','Malayalam','Nepali'],
  se:['Indonesian','Malay','Javanese','Sundanese','Tagalog','Thai','Vietnamese','Khmer','Lao','Burmese'],
  ib:['Spanish','Spanish (Mexico)','Spanish (Argentina)','Spanish (Chile)','Portuguese (Portugal)','Portuguese (Brazil)'],
  af:['Amharic','Somali','Swahili','Hausa','Yoruba','Igbo','Wolof','Lingala','Shona','Zulu','Xhosa','Afrikaans'],
  oc:['English (Australia)','Māori','Fijian','Samoan','Tongan','Tok Pisin','Bislama','Tahitian','Hawaiian'],
  am:['English (US)','English (Canada)','Spanish (Mexico)','Portuguese (Brazil)','Spanish (Argentina)','Quechua','Guarani','Navajo','Cherokee','Haitian Creole'],
  ca:['Kazakh','Uzbek','Kyrgyz','Tajik','Turkmen','Mongolian','Uyghur','Tibetan','Tatar','Sakha (Yakut)']},
 KQ:['English (US)','Arabic (Egypt)','Spanish (Mexico)','English (Canada)'],
 group:'ea',xvar:'gdp_usd',
 pct:(a,b)=>b?Math.round(1000*a/b)/10:0,
 has:v=>v!==null&&v!==undefined&&v!=='',
 tip(el){let t=el.querySelector('.wm-tip');if(!t){t=document.createElement('div');t.className='wm-tip';t.hidden=true;}return t;},
 show(el,t,ev,lines){t.replaceChildren(...lines.map((s,i)=>{const d=document.createElement('div');d.textContent=s;if(i===0)d.style.fontWeight='600';return d;}));t.hidden=false;const r=el.getBoundingClientRect();let x=ev.clientX-r.left+12,y=ev.clientY-r.top+12;if(x>r.width-230)x=Math.max(0,x-240);t.style.left=x+'px';t.style.top=y+'px';},
 fail(el,s){el.replaceChildren();el.textContent=s.status==='error'?'This chart could not load.':'—';},
 textW(svg,labels){const t=svg.append('text').attr('class','lab');let w=0;labels.forEach(l=>{t.text(l);w=Math.max(w,t.node().getComputedTextLength());});t.remove();return w;},
 // horizontal bars: rows [{label, value, sub?, color?}], value in %, or absolute with opts.max
 hbars(el,rows,o={}){
  el.replaceChildren();const W=el.clientWidth,rh=o.rh||22;
  const svg=d3.select(el).append('svg').attr('role','img').attr('aria-label',o.aria||'Bar chart');
  const lw=Math.min(W*0.45,WM.textW(svg,rows.map(r=>r.label)));const m={l:lw+10,r:o.r||76,t:4,b:4};
  const H=rows.length*rh+m.t+m.b;svg.attr('height',H).attr('viewBox',`0 0 ${W} ${H}`);el.style.minHeight=H+'px';
  const max=o.max||Math.max(1,d3.max(rows,r=>r.value));const x=d3.scaleLinear().domain([0,max]).range([m.l,Math.max(m.l+30,W-m.r)]);
  const tip=WM.tip(el);
  const g=svg.selectAll('g.r').data(rows).join('g').attr('transform',(d,i)=>`translate(0,${m.t+i*rh})`);
  g.append('text').attr('class','lab').attr('x',m.l-8).attr('y',rh/2+4).attr('text-anchor','end').text(d=>d.label.length>40?d.label.slice(0,38)+'…':d.label);
  g.append('rect').attr('x',m.l).attr('y',3).attr('height',rh-6).attr('width',d=>Math.max(0,x(d.value)-m.l)).style('fill',d=>d.color||dash.colors[0]);
  g.append('text').attr('x',d=>x(d.value)+5).attr('y',rh/2+4).text(d=>d.text!==undefined?d.text:(o.fmt?o.fmt(d.value):d.value));
  g.append('rect').attr('width',W).attr('height',rh).style('fill','transparent').on('pointermove',(ev,d)=>WM.show(el,tip,ev,d.tip||[d.label,String(d.text??d.value)])).on('pointerleave',()=>tip.hidden=true);
  el.appendChild(tip);
 },
 // stacked 100% bars: rows [{label, parts:{k:v}, sub}], keys, colors, names
 stack(el,rows,keys,colors,names,o={}){
  el.replaceChildren();const W=el.clientWidth,rh=o.rh||26;
  const svg=d3.select(el).append('svg').attr('role','img').attr('aria-label',o.aria||'Stacked bars');
  const lw=Math.min(W*0.4,WM.textW(svg,rows.map(r=>r.label)));const m={l:lw+10,r:8,t:4,b:4};
  const H=rows.length*rh+m.t+m.b;svg.attr('height',H).attr('viewBox',`0 0 ${W} ${H}`);el.style.minHeight=H+'px';
  const x=d3.scaleLinear().domain([0,100]).range([m.l,W-m.r]);const tip=WM.tip(el);
  rows.forEach((r,i)=>{const y=m.t+i*rh;let acc=0;
   svg.append('text').attr('class','lab').attr('x',m.l-8).attr('y',y+rh/2+3).attr('text-anchor','end').text(r.label);
   keys.forEach((k,j)=>{const v=r.parts[k]||0,w=x(acc+v)-x(acc);
    svg.append('rect').attr('x',x(acc)).attr('y',y+3).attr('height',rh-6).attr('width',Math.max(0,w)).style('fill',colors[j])
     .on('pointermove',ev=>WM.show(el,tip,ev,[r.label,`${names[j]}: ${v}%`,r.sub||''])).on('pointerleave',()=>tip.hidden=true);
    if(w>30)svg.append('text').attr('x',x(acc)+3).attr('y',y+rh/2+3).style('fill','#fff').style('font-size','10px').text(Math.round(v)+'%');acc+=v;});});
  el.appendChild(tip);
 },
 hist(el,vals,o={}){
  el.replaceChildren();const W=el.clientWidth,H=o.h||220,m={l:36,r:8,t:10,b:28};
  const svg=d3.select(el).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label',o.aria||'Histogram');
  const x=d3.scaleLinear().domain(o.domain).range([m.l,W-m.r]);const bins=d3.bin().domain(o.domain).thresholds(d3.range(o.domain[0],o.domain[1]+0.001,o.step))(vals);
  const y=d3.scaleLinear().domain([0,d3.max(bins,b=>b.length)||1]).nice().range([H-m.b,m.t]);
  svg.append('g').attr('transform',`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(W<520?4:8).tickFormat(o.tf||(d=>d))).call(g=>g.select('.domain').style('stroke','var(--cds-chart-axis)'));
  svg.append('g').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4)).call(g=>g.select('.domain').remove());
  const tip=WM.tip(el);
  svg.selectAll('rect.b').data(bins).join('rect').attr('x',b=>x(b.x0)+0.5).attr('width',b=>Math.max(0,x(b.x1)-x(b.x0)-1)).attr('y',b=>y(b.length)).attr('height',b=>y(0)-y(b.length))
   .style('fill',b=>o.color?o.color(b):dash.colors[0]).on('pointermove',(ev,b)=>WM.show(el,tip,ev,[`${o.tf?o.tf(b.x0):b.x0} to ${o.tf?o.tf(b.x1):b.x1}`,`${b.length} maps`])).on('pointerleave',()=>tip.hidden=true);
  if(o.lines)o.lines.forEach(L=>{svg.append('line').attr('x1',x(L.v)).attr('x2',x(L.v)).attr('y1',m.t).attr('y2',H-m.b).style('stroke','var(--cds-chart-reference)').style('stroke-dasharray','3 3');svg.append('text').attr('x',x(L.v)+3).attr('y',m.t+10).text(L.t);});
  el.appendChild(tip);
 }
};

// ---------- derived numbers ----------
const isW=r=>r.kind==='World map';
const notKQ=r=>!WM.KQ.includes(r.language);
const SIZE=['projection comparison','equal-area','cartogram'];
dash.calc('totals',{inputs:['images','langs'],title:'Headline counts',description:'Counts and shares over all coded images and searches.',fn:(images,langs)=>{
  const W=images.filter(isW),nonEA=W.filter(r=>r.region!=='East Asia');
  return [{searches:langs.length,images:images.length,world:W.length,partial:images.filter(r=>r.kind==='Partial or zoomed').length,hist:images.filter(r=>r.kind==='Historical').length,nonmap:images.filter(r=>r.kind==='Not a map').length,
    measured:W.filter(r=>r.centre_lon!==null&&r.centre_lon!=='').length,nonstd:W.filter(r=>+r.nonstandard===1).length,
    langs_any:langs.filter(r=>+r.n_nonstd_strict>0).length,langs_world:langs.filter(r=>+r.n_world>0).length,langs_zero:langs.filter(r=>+r.n_world===0).length,
    share:WM.pct(W.filter(r=>+r.nonstandard===1).length,W.length),broad:WM.pct(W.filter(r=>+r.nonstandard_broad===1).length,W.length),
    eurasia:W.filter(r=>+r.eurasia_shift===1).length,pacific:W.filter(r=>r.centre_band==='Pacific').length,southup:W.filter(r=>+r.south_up===1).length,
    kids:W.filter(r=>+r.kids===1).length,size:W.filter(r=>SIZE.includes(r.special)).length,
    reused:WM.pct(W.filter(r=>+r.langs_sharing_image>=2).length,W.length),
    other_share:WM.pct(nonEA.filter(r=>+r.nonstandard===1).length,nonEA.length)}];}});
dash.calc('ea_centre',{inputs:['images'],title:'Median centre of East Asian Pacific maps',description:'Median measured centre longitude of Pacific-centred maps in Korean, Japanese and Chinese results.',fn:(images)=>{
  const v=images.filter(r=>['Korean','Japanese','Chinese (Simplified)','Chinese (Traditional)'].includes(r.language)&&r.centre_band==='Pacific'&&r.centre_lon!==null&&r.centre_lon!=='').map(r=>{const c=+r.centre_lon;return c<0?c+360:c;});
  return v.length?Math.round(d3.median(v)):null;}});
dash.calc('lang_any',{inputs:['langs'],title:'Languages with another layout',description:'Searches with at least 5 whole-world maps whose top 18 held a map in another layout.',fn:(langs)=>
  langs.filter(r=>+r.n_nonstd_strict>0&&+r.n_world>=5).map(r=>({language:r.language,world:+r.n_world,nonstd:+r.n_nonstd_strict,pacific:+r.n_pacific,share:WM.pct(+r.n_nonstd_strict,+r.n_world)})).sort((a,b)=>b.share-a.share||b.nonstd-a.nonstd)});
dash.calc('by_continent',{inputs:['images'],title:'Shares by continent',description:'Share of whole-world maps in each category, by continent of the search country.',fn:(images)=>{
  const by=d3.group(images.filter(r=>isW(r)&&notKQ(r)),r=>r.continent);
  return WM.CONT.filter(c=>by.has(c)).map(c=>{const g=by.get(c),n=g.length,p=f=>WM.pct(g.filter(f).length,n);
    return {continent:c,maps:n,nonstd:p(r=>+r.nonstandard===1),eurasia:p(r=>+r.eurasia_shift===1),size:p(r=>SIZE.includes(r.special)),kids:p(r=>+r.kids===1)};});}});
dash.calc('by_region_kind',{inputs:['images'],title:'Result types by region',description:'What the top 18 results were, by region of the search.',fn:(images)=>{
  const by=d3.group(images,r=>r.region);
  return WM.REG.filter(g=>by.has(g)).map(g=>{const x=by.get(g),n=x.length,p=k=>WM.pct(x.filter(r=>r.kind===k).length,n);
    return {region:g,images:n,world:p('World map'),partial:p('Partial or zoomed'),hist:p('Historical'),nonmap:p('Not a map')};});}});
dash.calc('by_status',{inputs:['images'],title:'Result types by language status',description:'What the top 18 results were, for national vs regional or minority languages.',fn:(images)=>{
  const by=d3.group(images,r=>r.status);
  return ['national','minority'].filter(s=>by.has(s)).map(s=>{const g=by.get(s),n=g.length,p=k=>WM.pct(g.filter(r=>r.kind===k).length,n);
    return {status:s,images:n,world:p('World map'),partial:p('Partial or zoomed'),hist:p('Historical'),nonmap:p('Not a map')};});}});
dash.calc('by_rank',{inputs:['images'],title:'Share in other layouts by result position',description:'Share of whole-world maps in another layout, in groups of three positions.',fn:(images)=>{
  const W=images.filter(isW);
  return [1,4,7,10,13,16].map(a=>{const g=W.filter(r=>+r.rank>=a&&+r.rank<=a+2);return {ranks:a+'–'+(a+2),maps:g.length,share:WM.pct(g.filter(r=>+r.nonstandard===1).length,g.length),world_share:WM.pct(g.length,images.filter(r=>+r.rank>=a&&+r.rank<=a+2).length)};});}});
dash.calc('bands',{inputs:['images'],title:'Where whole-world maps are centred',description:'Number of whole-world maps in each centre band (measured or coded by eye).',fn:(images)=>{
  const W=images.filter(isW),c=d3.rollup(W,v=>v.length,r=>r.centre_band||'Not measured');
  return ['Greenwich','Eurasia-shifted','Pacific','Americas','Not measured'].map(b=>({band:b,maps:c.get(b)||0,share:WM.pct(c.get(b)||0,W.length)}));}});
dash.calc('nonstd_types',{inputs:['images'],title:'Kinds of other layout',description:'Whole-world maps in other layouts, by kind.',fn:(images)=>{
  const N=images.filter(r=>isW(r)&&+r.nonstandard===1);
  const k=r=>+r.south_up?'South-up':r.special==='ocean/polar'?'Polar or ocean-centred':r.special==='vertical'?'Vertical':r.centre_band==='Pacific'?'Pacific-centred':r.centre_band==='Americas'?'Americas-centred':'Other';
  const c=d3.rollup(N,v=>v.length,k);return [...c].map(([type,maps])=>({type,maps})).sort((a,b)=>b.maps-a.maps);}});
const langShare=(field,min)=>(langs)=>langs.filter(r=>+r[field]>0&&+r.n_world>=(min||1)).map(r=>({language:r.language,world:+r.n_world,count:+r[field],share:WM.pct(+r[field],+r.n_world)})).sort((a,b)=>b.count-a.count||b.share-a.share);
dash.calc('eurasia_langs',{inputs:['langs'],title:'Russian-centred maps, by language',description:'Languages whose results held maps centred 38–75°E.',fn:(langs)=>langShare('n_eurasia')(langs)});
dash.calc('kids_langs',{inputs:['langs'],title:"Kids' maps by language",description:"Languages with the most kids' world maps.",fn:(langs)=>langShare('n_kids',5)(langs.filter(notKQ)).slice(0,20)});
dash.calc('size_langs',{inputs:['images'],title:'Size-debate maps by language',description:'Equal-area, cartogram and Mercator-comparison maps, by language.',fn:(images)=>{
  const c=d3.rollup(images.filter(r=>isW(r)&&SIZE.includes(r.special)),v=>v.length,r=>r.language);return [...c].map(([language,maps])=>({language,maps})).sort((a,b)=>b.maps-a.maps);}});
dash.calc('kids_region',{inputs:['images'],title:"Kids' maps by region",description:"Share of whole-world maps made for children, by region.",fn:(images)=>{
  const by=d3.group(images.filter(r=>isW(r)&&notKQ(r)),r=>r.region);
  return WM.REG.filter(g=>by.has(g)&&by.get(g).length>=10).map(g=>{const x=by.get(g),k=x.filter(r=>+r.kids===1);return {region:g,maps:x.length,kids:k.length,share:WM.pct(k.length,x.length)};});}});
dash.calc('kids_cmp',{inputs:['images'],title:"Kids' vs other maps",description:"Share in other layouts among kids' and other whole-world maps, everywhere and in East Asia.",fn:(images)=>{
  const W=images.filter(r=>isW(r)&&notKQ(r)),f=(g)=>({maps:g.length,share:WM.pct(g.filter(r=>+r.nonstandard===1).length,g.length)});
  const ea=W.filter(r=>r.region==='East Asia');
  return [{group:"Kids' maps, all searches",...f(W.filter(r=>+r.kids===1))},{group:'Other maps, all searches',...f(W.filter(r=>+r.kids!==1))},{group:"Kids' maps, East Asia",...f(ea.filter(r=>+r.kids===1))},{group:'Other maps, East Asia',...f(ea.filter(r=>+r.kids!==1))}];}});
dash.calc('groups_cmp',{inputs:['images'],title:'Share in other layouts by country group',description:'Share of whole-world maps in other layouts, for OECD vs other countries, national vs minority languages, and by script.',fn:(images)=>{
  const W=images.filter(r=>isW(r)&&notKQ(r)),f=(label,g)=>({group:label,maps:g.length,share:WM.pct(g.filter(r=>+r.nonstandard===1).length,g.length),eurasia:WM.pct(g.filter(r=>+r.eurasia_shift===1).length,g.length),kids:WM.pct(g.filter(r=>+r.kids===1).length,g.length)});
  const out=[f('OECD countries',W.filter(r=>+r.oecd===1)),f('Other countries',W.filter(r=>+r.oecd!==1)),f('National languages',W.filter(r=>r.status==='national')),f('Minority languages',W.filter(r=>r.status==='minority'))];
  const by=d3.group(W,r=>r.script);[...by].filter(([s,g])=>g.length>=15).sort((a,b)=>b[1].length-a[1].length).forEach(([s,g])=>out.push(f(s+' script',g)));return out;}});
dash.calc('reuse_top',{inputs:['images'],title:'Most reused map images',description:'Whole-world images that appeared in the most languages’ results.',fn:(images)=>{
  const by=d3.group(images.filter(isW),r=>r.image_group);
  return [...by].map(([g,x])=>({group:g,languages:new Set(x.map(r=>r.language)).size,example:x[0].language+' #'+x[0].rank,band:x[0].centre_band||'',site:x[0].source_domain||'',langs:[...new Set(x.map(r=>r.language))].slice(0,8).join(', ')})).sort((a,b)=>b.languages-a.languages).slice(0,12);}});
dash.calc('local_langs',{inputs:['langs'],title:'Share of each language’s maps found nowhere else',description:'For languages with at least 5 whole-world maps.',fn:(langs)=>langs.filter(r=>+r.n_world>=5&&WM.has(r.local_share)).map(r=>({language:r.language,share:Math.round(1000*r.local_share)/10,world:+r.n_world})).sort((a,b)=>a.share-b.share)});
dash.calc('source_cont',{inputs:['images'],title:'Where the maps come from, by continent',description:'Type of website each whole-world map was found on.',fn:(images)=>{
  const by=d3.group(images.filter(isW),r=>r.continent),T=['Wikipedia','Shop','Stock/Pinterest','Education','News','Social/forum','Other'];
  return WM.CONT.filter(c=>by.has(c)).map(c=>{const g=by.get(c),row={continent:c,maps:g.length};T.forEach(t=>row[t]=WM.pct(g.filter(r=>r.source_type===t).length,g.length));return row;});}});
dash.calc('proj_region',{inputs:['images'],title:'Projection family by region',description:'Shape of the outline that fitted each measured map best.',fn:(images)=>{
  const by=d3.group(images.filter(r=>isW(r)&&WM.has(r.fit_projection)),r=>r.region),T=['Mercator-like','Oval (Robinson-like)','Rectangular (equirect./Miller)'];
  return WM.REG.filter(g=>by.has(g)&&by.get(g).length>=10).map(g=>{const x=by.get(g),row={region:g,maps:x.length};T.forEach(t=>row[t]=WM.pct(x.filter(r=>r.fit_projection===t).length,x.length));return row;});}});
dash.calc('nonstd_list',{inputs:['images'],title:'Every other-layout map',description:'All whole-world maps in other layouts with where they came from.',fn:(images)=>
  images.filter(r=>isW(r)&&+r.nonstandard===1).map(r=>({id:r.id,language:r.language,rank:+r.rank,type:+r.south_up?'South-up':r.special||r.centre_band,centre:WM.has(r.centre_lon)?Math.round(+r.centre_lon):'',kids:+r.kids?'Yes':'',languages:+r.langs_sharing_image,site:r.source_domain||''}))});
