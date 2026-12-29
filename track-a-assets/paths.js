/* Schematic drawn at equal arc-length increments along two smooth centre lines. */
(() => {
  'use strict';
  const svg = document.querySelector('#wave'), clock = document.querySelector('#clock');
  const fmt = n => n.toFixed(2), pi = Math.PI;
  const centre = t => -Math.sin(2*pi*t)+.21*Math.sin(4*pi*t);
  function arc(amp) {
    const s = [0];
    for (let k=1;k<=1000;k++) s.push(s[k-1]+Math.hypot(.47,amp*(centre(k/1000)-centre((k-1)/1000))));
    return s;
  }
  const short = 28, len = arc(short)[1000] / .95;
  let lo=short, hi=79;
  for(let n=0;n<40;n++) { const m=(lo+hi)/2; if(arc(m)[1000]>len) hi=m; else lo=m; }
  const paths = [[lo,89,'#68e4d1','92.40','A'],[short,239,'#ffb06e','87.78','B']].map(([amp,y,c,mm,letter])=>{
    const cum=arc(amp), total=cum[1000];
    const xy = t => [66+470*t, y+amp*centre(t)];
    function at(f) {
      const d = total*f;
      let l=0,h=1000;
      while(h-l>1) { const mid=(h+l)>>1; if (cum[mid]<d) l=mid; else h=mid; }
      return xy((l+(d-cum[l])/(cum[h]-cum[l]))/1000);
    }
    function thread(t,s) {
      const [x,b]=xy(t),rad=5+14*Math.sin(pi*t)**.66;
      return [x+s*rad*(.8+.65*Math.cos(2*pi*t)),b+s*rad*(.86+.44*Math.cos(2*pi*t+.6))+s*s*rad*.55*Math.sin(2*pi*t)];
    }
    const coords=([x,y])=>fmt(x)+','+fmt(y);
    let code='<g fill="none" stroke="'+c+'" stroke-linecap="round">';
    for(let i=0;i<19;i++) {
      const s=(i-9)/9;
      const pts=Array.from({length:101},(_,j)=>coords(thread(j/100,s))).join(' ');
      code+='<polyline stroke-width="'+(i===9?1.6:.8)+'" opacity="'+(i===9?.87:.42)+'" points="'+pts+'"/>';
    }
    for(let i=0;i<=70;i++) {
      const pts=Array.from({length:11},(_,j)=>coords(thread(i/70,j/5-1))).join(' ');
      code+='<polyline opacity=".26" stroke-width=".74" points="'+pts+'"/>';
    }
    code+='<path stroke="url(#glow'+letter+')" stroke-width="3.2" d="M'+Array.from({length:151},(_,j)=>coords(xy(j/150))).join(' L')+'"/>';
    for(let k=0;k<=5;k++){
      const [x,yy]=at(k/5);
      code+='<circle cx="'+x+'" cy="'+yy+'" r="'+(k===0||k===5?5:3.4)+'" fill="#132f40" stroke-width="2"/>';
    }
    code+='</g><circle cx="30" cy="'+y+'" r="16" stroke="'+c+'" fill="'+c+'" fill-opacity=".09"/><text x="30" y="'+(y+6)+'" font-size="17" font-weight="680" text-anchor="middle" fill="'+c+'">'+letter+'</text>';
    code+='<text x="551" y="'+(y-42)+'" text-anchor="end" fill="'+c+'" font-size="18" font-weight="600">'+mm+' mm</text>';
    code+='<defs><radialGradient id="halo'+letter+'"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient><linearGradient gradientUnits="userSpaceOnUse" id="glow'+letter+'" x1="66" x2="536"><stop stop-color="'+c+'" stop-opacity=".15"/><stop id="progress'+letter+'" stop-color="'+c+'" offset=".6"/><stop id="edge'+letter+'" stop-color="'+c+'" stop-opacity="0" offset=".6"/></linearGradient></defs>';
    code+='<g id="dot'+letter+'"><circle r="31" fill="url(#halo'+letter+')"/><circle r="12" fill="none" stroke="'+c+'" stroke-width="1"/><circle r="6.8" fill="white" stroke="'+c+'" stroke-width="2.4"/></g>';
    return {code,at,letter};
  });
  svg.innerHTML='<defs><pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#99c3cb" opacity=".23"/></pattern></defs><rect width="600" height="312" fill="url(#dots)"/><path d="M66 14v280 M536 14v280" stroke="#90b4c4" opacity=".3" stroke-dasharray="3 5"/>'+paths.map(p=>p.code).join('');
  const play=document.querySelector('#play'), initial=play.innerHTML, paused='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14m8-14v14" stroke-width="4"/></svg>';
  let running=false, elapsed=86, frame=0, start=0;
  function show(t) {
    elapsed=t;
    clock.value=Math.round(t);
    document.querySelector('#readout b').textContent=clock.value;
    for(const p of paths) {
      const [x,y]=p.at(t/140);
      document.getElementById('dot'+p.letter).setAttribute('transform','translate('+x+' '+y+')');
      for(const id of ['progress','edge']) document.getElementById(id+p.letter).setAttribute('offset',(x-66)/470);
    }
  }
  function toggle(on) {
    running=on;
    play.innerHTML=on?paused:initial;
    const label=on?'Pause wave motion':elapsed>=140?'Replay wave motion':'Play wave motion';
    play.setAttribute('aria-label',label);play.title=label;
    cancelAnimationFrame(frame);
    if(on) {
      start=performance.now()-(elapsed>=140?0:elapsed)*35;
      frame=requestAnimationFrame(advance);
    }
  }
  function advance(now) {
    if(!running)return;
    const t=Math.max(0,Math.min(140,(now-start)/35));
    show(t);
    if(t>=140) toggle(false);else frame=requestAnimationFrame(advance);
  }
  clock.oninput=()=>{show(+clock.value);toggle(false)};
  play.onclick=()=>toggle(!running);
  document.getElementById('rewind').onclick=()=>{show(0);toggle(false)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(false)});
  show(elapsed);
})();
