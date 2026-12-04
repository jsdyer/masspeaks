import {el,fmt,options,table,start} from './ui.mjs';
import {histogram,binName,views,intervalIndex} from './model.mjs';

start(data=>{
  options('window',[['psi','J/ψ · 2.5–3.7'],['ups','Upsilon · 8–11.5'],['z','Z · 65–110'],['low','Two peaks · 2–12']]);
  options('width',[5,10,25,50,100].map(n=>[n,(n/100).toFixed(2)+' GeV/c²']));
  options('charge',[['both','Both groups'],['op','Opposite charges'],['same','Matching charges']]);
  options('scale',[['counts','Number of pairs'],['share','% of each charge group']]);
  const plot=el('plot'), bin=el('bin'), groups=['opposite-charge','same-charge'];
  let rows=[],series=[],left=0,right=0;
  const percent=()=>el('scale').value==='share';
  const value=(r,i)=>percent()?100*r.counts[i]/data.totals[i]:r.counts[i];
  const display=(r,i)=>percent()?fmt(value(r,i),4)+'%':fmt(value(r,i),0);
  const detail=(r,i)=>display(r,i)+(percent()?' ('+fmt(r.counts[i],0)+' of '+fmt(data.totals[i],0)+')':'');
  function selected(save=true){
    const k=Number(bin.value),r=rows[k];
    el('prev').disabled=k===0;
    el('next').disabled=k===rows.length-1;
    el('result').textContent=binName(r)+' GeV/c² · '+series.map(i=>detail(r,i)+' '+groups[i]+' pairs').join(' and ');
    el('context').textContent=series.map(i=>{
      const neighbours=[];
      if(k>0) neighbours.push(display(rows[k-1],i)+' immediately to the left');
      if(k+1<rows.length) neighbours.push(display(rows[k+1],i)+' immediately to the right');
      return (i?'Matching':'Opposite')+' charges have '+neighbours.join(' and ')+'.';
    }).join(' ');
    const url=new URL(location.href);
    url.search=new URLSearchParams({view:el('window').value,width:el('width').value,charge:el('charge').value,scale:el('scale').value,edge:r.lo});
    url.hash='explore';
    el('link').href=url;
    if(save) history.replaceState(null,'',url);
    draw();
  }
  function draw(){
    const max=Math.max(percent()?.001:1,...rows.flatMap(r=>series.map(i=>value(r,i))));
    const w=plot.clientWidth,h=240,dpr=window.devicePixelRatio||1;
    plot.width=w*dpr;plot.height=h*dpr;
    const ctx=plot.getContext('2d');ctx.scale(dpr,dpr);
    left=percent()?76:55;right=w-16;
    const top=14,bottom=h-30,lo=rows[0].lo,hi=rows.at(-1).hi;
    const x=edge=>left+(right-left)*(edge-lo)/(hi-lo);
    const active=rows[Number(bin.value)];
    ctx.fillStyle='#d4e6de';
    ctx.fillRect(x(active.lo),top,x(active.hi)-x(active.lo),bottom-top);
    ctx.fillStyle='#36484b';ctx.font='12px system-ui';
    for(const f of [0,.5,1]){
      const y=bottom-(bottom-top)*f;
      ctx.fillText(fmt(max*f,percent()?4:1)+(percent()?'%':''),1,y+4);
      ctx.strokeStyle='#d7e0da';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
    }
    rows.forEach(r=>series.forEach((i,col)=>{
      const bar=(bottom-top)*value(r,i)/max,step=(x(r.hi)-x(r.lo))/series.length;
      ctx.fillStyle=i?'#b35327':'#005658';
      ctx.fillRect(x(r.lo)+col*step,bottom-bar,step*.93,bar);
    }));
    ctx.fillStyle='#152e31';
    const mid=(x(active.lo)+x(active.hi))/2;
    ctx.beginPath();ctx.moveTo(mid-5,2);ctx.lineTo(mid+5,2);ctx.lineTo(mid,11);ctx.fill();
    ctx.textAlign='center';
    const target=(hi-lo)/(w<500?5:10);
    const spacing=[5,10,20,25,50,100,200,250,500,1000].find(n=>n>=target);
    const ticks=[lo];
    for(let edge=Math.ceil(lo/spacing)*spacing;edge<hi;edge+=spacing){
      if(x(edge)-x(lo)>=36 && x(hi)-x(edge)>=36)ticks.push(edge);
    }
    for(const edge of [...ticks,hi])ctx.fillText(fmt(edge/100,2),x(edge),h-8);
  }
  function update(edge,save=true){
    const key=el('window').value,view=views[key];
    rows=histogram(data.bins,...view.range,Number(el('width').value));
    series=el('charge').value==='both'?[0,1]:[el('charge').value==='same'?1:0];
    el('interval-title').textContent=view.title;
    el('hint').textContent=(series.length===1?'The guided comparison uses both charge groups. Choose the example above to restore both. ':'')+view.hint;
    for(const a of document.querySelectorAll('[data-view]')){
      if(a.dataset.view===key)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    options('bin',rows.map((r,i)=>[i,binName(r)]),intervalIndex(rows,edge,series[0]));
    table('rows',['Mass (GeV/c²)',...series.map(i=>i?'Matching charges':'Opposite charges')],rows.map(r=>[binName(r),...series.map(i=>detail(r,i))]));
    el('legend-opposite').hidden=!series.includes(0);
    el('legend-same').hidden=!series.includes(1);
    el('vertical').textContent=percent()?'↑ Share of each charge group in this interval (%)':'↑ Number of muon pairs in each mass interval';
    el('caption').textContent='The triangle marks your interval. '+(percent()?
      'Each percentage uses the full group, including pairs outside this view. There are '+fmt(data.totals[0],0)+' opposite-charge pairs and '+fmt(data.totals[1],0)+' matching-charge pairs.':
      'Each pair adds one to a bar. The vertical scale adjusts when you change views.');
    selected(save);
  }
  function restore(){
    const q=new URLSearchParams(location.search);
    const key=Object.hasOwn(views,q.get('view'))?q.get('view'):'psi';
    el('window').value=key;
    for(const [id,fallback] of Object.entries({width:views[key].width,charge:'both',scale:'counts'})){
      el(id).value=q.get(id);
      if(!el(id).value)el(id).value=fallback;
    }
    update(Number(q.get('edge')),false);
  }
  for(const a of document.querySelectorAll('[data-view]'))a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();history.pushState(null,'',a.href);restore();
    el('explore').focus({preventScroll:true});el('explore').scrollIntoView();
  };
  window.addEventListener('popstate',restore);
  el('window').onchange=()=>{el('width').value=views[el('window').value].width;update();};
  for(const id of ['width','charge','scale'])el(id).onchange=()=>update(rows[Number(bin.value)].lo);
  bin.onchange=()=>selected();
  el('prev').onclick=()=>{bin.selectedIndex--;selected();};
  el('next').onclick=()=>{bin.selectedIndex++;selected();};
  plot.onclick=e=>{
    const px=e.clientX-plot.getBoundingClientRect().left;
    if(px<left||px>right)return;
    const edge=rows[0].lo+(rows.at(-1).hi-rows[0].lo)*(px-left)/(right-left);
    bin.selectedIndex=rows.findIndex(r=>edge<r.hi);
    if(bin.selectedIndex<0)bin.selectedIndex=rows.length-1;
    selected();
  };
  restore();new ResizeObserver(draw).observe(plot);
});
