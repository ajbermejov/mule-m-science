(()=>{
"use strict";
// Transformación rígida de promedios calibrados en µV a 1000 Hz.
// i y k son índices de inicio. x e y contienen muestras por filas, I, II y V1 a V6.
"use strict";
const Alineacion=(()=>{
  const seq=n=>Array.from({length:n},(_,i)=>i);
  const c8=seq(8),t36=seq(36),idx=seq(25);
  const suma=a=>a.reduce((r,x)=>r+x,0);
  function med(a){
    a=a.slice().sort((x,y)=>x-y);
    return (a[a.length>>1]+a[(a.length-1)>>1])/2;
  }
  function recorte(x,i,c){
    const w=[1,6,15,20,15,6,1];
    let a=seq(64).map(j=>suma(w.map((v,k)=>v*x[i+j+k-17][c]))/64);
    return [a.slice(2,62),seq(60).map(j=>a[j+4]-a[j])];
  }
  function normal(x){
    const m=suma(x)/36,a=x.map(y=>y-m),n=Math.max(1e-12,Math.sqrt(suma(a.map(y=>y*y))));
    return a.map(y=>y/n);
  }
  function perfil(a,b){
    const f=normal(a.slice(12,48));
    return idx.map(i=>{
      const g=normal(b.slice(i,i+36));
      return suma(t36.map(t=>f[t]*g[t]));
    });
  }
  function optimo(s){
    const m=Math.max(...s),ids=idx.filter(i=>s[i]>=m-1e-12);
    const v=suma(ids)/ids.length;
    const i=v%1===.5&&Math.floor(v)%2===0?Math.floor(v):Math.round(v);
    if(i===0||i===24||ids.length!==1)return i-12;
    const cur=s[i-1]+s[i+1]-2*s[i];
    return i-12+(cur< -1e-10?.5*(s[i-1]-s[i+1])/cur:0);
  }
  function medir(x,y,i,k,fs=1000){
    const fallo=razon=>({valido:false,razon,d:null});
    if(fs!==1000)return fallo("frecuencia");
    for(const [z,j] of [[x,i],[y,k]]){
      if(!Number.isInteger(j)||j<17||j+53>z.length)return fallo("soporte");
      for(let t=j-17;t<j+53;t++)if(z[t].length!==8||Array.from(z[t]).some(u=>!Number.isFinite(u)))return fallo("canales");
    }
    const rango=x=>Math.max(...x)-Math.min(...x),m=k-i,canales=[];
    for(const c of c8){
      const [a,da]=recorte(x,i,c),[b,db]=recorte(y,k,c);
      if(Math.min(rango(a.slice(12,48)),rango(b.slice(12,48)))<50)continue;
      const mezclar=(a,b)=>a.map((v,n)=>(v+b[n])/2);
      const f=mezclar(perfil(a,b),perfil(da,db)),g=mezclar(perfil(b,a),perfil(db,da)).reverse(),s=mezclar(f,g);
      canales.push({c,s,p:optimo(s),f:optimo(f),g:optimo(g)});
    }
    if(!canales.length)return fallo("sin_informacion");
    const u=med(canales.map(z=>z.p)),d=m+u,t=u+12,h=Math.min(23,Math.floor(t));
    for(const z of canales)z.r=z.s[h]+(t-h)*(z.s[h+1]-z.s[h]);
    const n=canales.length,votos=canales.filter(z=>Math.abs(z.p-u)<=2&&z.r>=.8).length;
    const mad=med(canales.map(z=>Math.abs(z.p-u))),r=med(canales.map(z=>z.r));
    const ida=m+med(canales.map(z=>z.f)),vuelta=m+med(canales.map(z=>z.g));
    const influencia=n>1?Math.max(...c8.map(c=>Math.abs(m+med(canales.filter(z=>z.c!==c).map(z=>z.p))-d))):Infinity;
    const motivos=[[n<5,"canales"],[votos<5,"votos"],[r<.85,"forma"],[mad>1.5,"dispersion"],
      [Math.abs(ida-vuelta)>2,"sentidos"],[Math.abs(u)>6,"inicio"],[influencia>1.5,"influencia"],[Math.abs(d)>=32,"limite"]]
      .filter(z=>z[0]).map(z=>z[1]);
    return {d,valido:!motivos.length,razon:motivos.join("+")||"ok",n,votos,mad,r,ida,vuelta,influencia};
  }
  function media(a,j){
    const h=Math.floor(j);
    if(h<30||h+1>=a.length)throw Error("Insufficient data around the measurement window.");
    const f=j-h,v=seq(16).map(i=>a[h-30+2*i]*(1-f)+a[h-29+2*i]*f);
    if(!v.every(Number.isFinite))throw Error("Invalid samples.");
    return (suma(v)-(v[0]+v[15])/2)/15;
  }
  return {medir,media};
})();


const seq=n=>Array.from({length:n},(_,i)=>i);
const gauss=(t,m,w)=>Math.exp(-.5*((t-m)/w)**2);
const canales=t=>seq(8).map(c=>(c%3===0?-1:1)*(450+60*c)*(gauss(t,27+c*.6,7)-.27*gauss(t,12,4)-.48*gauss(t,47+c,10)));
const eje=t=>360*gauss(t,27,9)-275*gauss(t,56,11)+26*gauss(t,90,10);

function simular(d,y,tipo){
  const A=seq(280).map(t=>canales(t-95));
  const B=seq(280).map(t=>canales(t-95-d).map((w,k)=>tipo==="cuatro"&&k<4?0:tipo==="dos"&&k===1?0:tipo==="dos"&&k===4?-w:w));
  const a=seq(280).map(t=>eje(t-95));
  const b=seq(280).map(t=>axisB(t-95-d,y));
  return {A,B,a,b,fit:Alineacion.medir(A,B,95,95+Math.round(d))};
}

function axisB(v,y){
  return eje(v)+y*Math.max(0,Math.min(1,(v-38)/6,(96-v)/6));
}
// Use identical trapezoidal nodes for the analytic and sampled controls.
function compareTiming(q,shift,delta,ja,jb){
  if(!q.fit.valido)return null;
  const baseline=Alineacion.media(q.a,95+ja);
  const known=Alineacion.media(q.b,95+jb+shift)-baseline;
  const estimated=Alineacion.media(q.b,95+jb+q.fit.d)-baseline;
  const nodes=seq(16).map(i=>axisB(jb-30+2*i,delta));
  const exact=(nodes.reduce((sum,v)=>sum+v,0)-(nodes[0]+nodes[15])/2)/15-baseline;
  return {known,estimated,exact,window:exact-delta,interpolation:known-exact,
          estimation:estimated-known,shiftError:q.fit.d-shift};
}
if(typeof module!=="undefined"&&module.exports){
  module.exports=Object.freeze({...Alineacion,simular,compareTiming});
  return;
}
let activa=true;

// DOM access stays inside the exercise. Neither viewer supplies its data.
const panel=document.getElementById('alignment');
const control=name=>panel.querySelector('#aj-'+name);
const write=(name,value)=>{control(name).textContent=value};
const display=(x,precision=2)=>(Math.abs(x)<.5*10**(-precision)?0:x).toFixed(precision).replace('-','−');
// Protect the inclusive band from roundoff in the two trapezoidal means.
const inBand=x=>Math.abs(x)<=5+1e-9;
const signed=x=>{
  const near=Math.abs(Math.abs(x)-5);
  const digits=near>1e-9&&near<.005?Math.min(10,Math.ceil(-Math.log10(near))+1):2;
  return (x>=.005?'+':'')+display(x,digits)+' µV';
};
let current;
let graphWidth=0,graphPending=false,printing=false;
// Keep the printed axis labels legible regardless of the screen width.
window.addEventListener('beforeprint',()=>{printing=true;graph()});
window.addEventListener('afterprint',()=>{printing=false;graph()});
function graph(){
  if(!current||!panel.open)return;
  const svg=control('graph'),width=printing?660:Math.floor(svg.clientWidth);
  if(!width)return;
  const {q,applied,ja,jb}=current;
  const W=width,H=W<520?230:251,L=W<520?39:45,R=W-12;
  const from=-47,to=142;
  const X=t=>L+(t-from)*(R-L)/(to-from),Y=v=>20+(H-90)*(400-v)/800;
  const a='#00665e',b='#a53f14',ink='#38526b';
  function item(tag,attrs,label){
    const elem=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [name,value] of Object.entries(attrs))elem.setAttribute(name,value);
    if(label!==undefined)elem.textContent=label;
    svg.append(elem);
  }
  function line(x1,y1,x2,y2,stroke,w=1,dash='none'){
    item('line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash});
  }
  function text(x,y,value,anchor='middle',fill=ink){
    item('text',{x,y,fill,'text-anchor':anchor,'font-size':W<520?11:13},value);
  }
  graphWidth=width;
  svg.replaceChildren();
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  item('title',{id:'aj-graph-title'},'Synthetic Y signals and measurement windows');
  item('desc',{id:'aj-graph-description'},'Time in milliseconds from the onset in A. The solid line shows A. The dashed line shows B. The two 30 ms windows end at '+ja+' and '+jb+' ms on the displayed time axis. '+control('feedback').textContent);
  text(3,15,'µV','start');
  for(const v of [-300,-150,0,150,300]){
    line(L,Y(v),R,Y(v),v?'#cfdce6':'#7f98ae');
    text(L-6,Y(v)+4,String(v).replace('-','−'),'end');
  }
  const step=W<510?40:20;
  for(let t=Math.ceil(from/step)*step;t<=to;t+=step){
    if(X(t)>R-17)continue;
    line(X(t),20,X(t),H-70,'#e1ebf2');
    text(X(t),H-51,String(t).replace('-','−'));
  }
  text(R,H-51,'ms','end');
  for(const [wave,shift,j,color,level,label] of [[q.a,0,ja,a,H-31,'A'],[q.b,applied,jb,b,H-11,'B']]){
    const path=seq(to-from+1).map(n=>{
      const t=from+n,u=95+t+shift,i=Math.floor(u);
      const y=wave[i]+(u-i)*(wave[i+1]-wave[i]);
      return (n?'L':'M')+X(t).toFixed(2)+' '+Y(y).toFixed(2);
    }).join(' ');
    item('path',{d:path,stroke:color,fill:'none','stroke-width':2.4,'stroke-dasharray':label==='A'?'none':'6 5'});
    line(X(j),20,X(j),H-69,color,1.4,label==='A'?'none':'5 4');
    line(X(j),H-43,X(j),level,color,1.4,label==='A'?'none':'5 4');
    line(X(j-30),level,X(j),level,color,5);
    text(X(j-30)-8,level+4,label,'end',color);
  }
}
function update(save=true){
  write('notice','');
  write('status','');
  const [shift,delta,da,db]=['shift','delta','a','b'].map(key=>{
    const input=control(key),x=Number(input.value);
    const label=display(x,key==='shift'?1:0)+(key==='delta'?' µV':' ms');
    write(key+'-out',label);
    input.setAttribute('aria-valuetext',label);
    return x;
  });
  const q=simular(shift,delta,control('quality').value),f=q.fit;
  const applied=activa&&f.valido?f.d:0,ja=82+da,jb=82+db;
  current={q,applied,ja,jb};
  write('align',activa?'Show unaligned':'Apply alignment');
  control('align').disabled=!f.valido;
  write('lag',f.valido?display(f.d)+' ms':'Rejected');
  const comparison=compareTiming(q,shift,delta,ja,jb);
  write('diagnostic',comparison?[
    'Known shift '+display(shift,1)+' ms. Estimated shift '+display(f.d,6)+' ms.',
    'ΔY at the same J offsets, in µV',
    'Analytic waveform '+display(comparison.exact,6)+'. Interpolated with known shift '+display(comparison.known,6)+'. With estimated shift '+display(comparison.estimated,6)+'.',
    'Contributions to the aligned difference from imposed ΔY, in µV',
    'Window '+display(comparison.window,6)+'. Interpolation '+display(comparison.interpolation,6)+'. Shift estimation '+display(comparison.estimation,6)+'.'
  ].join(' '):'Comparison withheld. Restore a valid alignment to inspect the two shifts.');
  write('votes',(f.votos||0)+' / 8');
  if(!f.valido){
    write('measured','Withheld');write('sign','Indeterminate');
    const reasons=f.razon.split('+'),causes=[];
    if(reasons.includes('limite'))causes.push('The estimated shift must be strictly between −32 and +32 ms.');
    if(reasons.includes('canales')||reasons.includes('votos')){
      causes.push('At least five informative leads must agree. Restore more leads in B.');
    }
    if(!causes.length)causes.push('The signals do not meet the alignment criteria.');
    write('feedback','Indeterminate. Measurement withheld. '+causes.join(' ')+' The graph shows the original timing.');
    panel.dataset.state='check';
  }else{
    const value=Alineacion.media(q.b,95+jb+applied)-Alineacion.media(q.a,95+ja);
    const direction=!activa?'Unaligned':inBand(value)?'In band':value>0?'Positive':'Negative';
    write('measured',signed(value));write('sign',direction);
    panel.dataset.state=activa&&inBand(value-delta)?'ok':'check';
    const note=!activa?'The estimated shift has not been applied.':da===db?
      'Both windows use the same timing adjustment.':'The windows sample different parts of the waveform.';
    write('feedback',(activa?'Aligned. '+direction+'. ':'Unaligned. ')+'Measured ΔY is '+signed(value)+'. Measured ΔY minus imposed ΔY is '+signed(value-delta)+'. '+note);
  }
  write('input-preview',control('delta-out').textContent);
  write('preview',control('measured').textContent);
  graph();
  if(save)remember(stateURL());
}
function markers(a,b){
  control('a').value=a;control('b').value=b;activa=true;update();
}
for(const key of ['shift','delta','a','b'])control(key).addEventListener('input',update);
control('quality').addEventListener('change',update);
control('align').addEventListener('click',()=>{activa=!activa;update()});
control('single').addEventListener('click',()=>markers(0,5));
control('both').addEventListener('click',()=>markers(5,5));
control('zero').addEventListener('click',()=>{control('delta').value=0;markers(0,0)});
function example(shift,delta){
  control('shift').value=shift;control('delta').value=delta;
  control('quality').value='todas';markers(0,0);
}
control('reset').addEventListener('click',()=>example(-17,0));
for(const [id,delta] of [['plus',5],['minus',-5]]){
  control('full-'+id).addEventListener('click',()=>example(-17,delta));
  control('half-'+id).addEventListener('click',()=>example(-16.5,delta));
}
// The session stores only the inputs. All measurements are recalculated locally.
const qualityModes={all:'todas',mixed:'dos',flat:'cuatro'};
const settingsKeys=['shift','delta','a','b','quality','align'];
const sessionInfo={format:'MULE-M/J-point/1',website:'1.13.1',laboratory:'1.9.0',sample_rate_Hz:1000};
const filename='MULE-M-'+sessionInfo.website+'-J-point';
const variant=()=>Object.keys(qualityModes).find(k=>qualityModes[k]===control('quality').value);
function settings(){
  return {shift:+control('shift').value,delta:+control('delta').value,
    a:+control('a').value,b:+control('b').value,quality:variant(),align:Number(activa)};
}
function exactKeys(data,keys){
  return data!==null&&typeof data==='object'&&!Array.isArray(data)&&
    Object.keys(data).length===keys.length&&keys.every(k=>Object.hasOwn(data,k));
}
function valid(s){
  if(!exactKeys(s,settingsKeys)||!Object.keys(qualityModes).includes(s.quality)||![0,1].includes(s.align))return false;
  return ['shift','delta','a','b'].every(k=>{
    const v=s[k],input=control(k);
    return Number.isFinite(v)&&v>=+input.min&&v<=+input.max&&Number.isInteger((v-input.min)/input.step);
  });
}
function applySettings(s){
  for(const key of ['shift','delta','a','b'])control(key).value=s[key];
  control('quality').value=qualityModes[s.quality];
  activa=!!s.align;
}
const stateURL=()=>localLink(settings(),'alignment');
function readLink(query){
  if(query.length>240)return;
  const args=new URLSearchParams(query);
  if([...args].length!==settingsKeys.length||!settingsKeys.every(k=>args.has(k)))return;
  const s=Object.fromEntries(args);
  for(const k of ['shift','delta','a','b','align']){
    if(!/^-?\d{1,2}(?:\.5)?$/.test(s[k]))return;
    s[k]=Number(s[k]);
  }
  if(valid(s))return s;
}
function reveal(){
  const hash=location.hash;
  if(hash==='#alignment'||hash.startsWith('#alignment?')){
    panel.open=true;
    const preset=hash==='#alignment';
    const s=preset?null:readLink(hash.slice('#alignment?'.length));
    applySettings(s||{shift:-17,delta:0,a:0,b:0,quality:'all',align:1});
    update(false);
    if(!preset&&!s)write('notice','The link contains invalid or incomplete settings. The exercise shows the defaults.');
  }else update(false);
}
control('link').onclick=()=>clip(sharePath(stateURL()),control('status'));
control('save').onclick=()=>{
  const text=JSON.stringify({...sessionInfo,settings:settings()},null,2);
  download(filename+'.json',text+'\n','application/json');
};
control('load').onclick=()=>control('file').click();
// Check decoded member names in each object before accepting any session fields.
async function readPointSession(file){
 const text=typeof file.arrayBuffer==='function'
  ?new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
  :await file.text();
 const data=JSON.parse(text,(_,value)=>{
  if(typeof value==='number'&&!Number.isFinite(value))throw Error('Non-finite number');
  return value;
 });
 // JSON.parse has checked the grammar. Strings may contain escaped quotes or braces.
 const objects=[],tokens=/["{}]/g,escapes=/["\\]/g,space=/\s*/y;
 let token;
 while((token=tokens.exec(text))){
  if(token[0]==='{'){objects.push(new Set());continue}
  if(token[0]==='}'){objects.pop();continue}
  escapes.lastIndex=tokens.lastIndex;
  while(escapes.exec(text)[0]==='\\')escapes.lastIndex++;
  tokens.lastIndex=space.lastIndex=escapes.lastIndex;
  space.exec(text);
  if(text[space.lastIndex]!==':')continue;
  const name=JSON.parse(text.slice(token.index,tokens.lastIndex));
  const names=objects[objects.length-1];
  if(names.has(name))throw Error('Duplicate JSON member');
  names.add(name);
 }
 return data;
}

control('file').onchange=async e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(!file)return;
  try{
    if(file.size>4096)throw Error();
    const data=await readPointSession(file);
    if(!exactKeys(data,[...Object.keys(sessionInfo),'settings'])||
      !Object.keys(sessionInfo).every(k=>sessionInfo[k]===data[k]||(k==='website'&&['1.3.0','1.3.1','1.4.0','1.4.1','1.4.2','1.5.0','1.6.0','1.7.0','1.7.1','1.7.2','1.13.0','1.12.1','1.12.0','1.11.0','1.10.0','1.9.2','1.9.1','1.9.0','1.8.0','1.8.0-rc.3','1.8.0-rc.2','1.8.0-rc.1'].includes(data[k])))||!valid(data.settings))throw Error();
    applySettings(data.settings);
    update();
    write('status','Session restored. The exercise recalculated the measurements.');
  }catch{
    write('status','The session could not be opened. Select a J-point JSON file saved by MULE-M website 1.3.0, 1.3.1, 1.4.0, 1.4.1, 1.4.2, 1.5.0, 1.6.0, 1.7.0, 1.7.1, 1.7.2, 1.8.0, 1.9.0, 1.9.1, 1.9.2, 1.10.0, 1.11.0, 1.12.0, 1.12.1, 1.13.0, or 1.13.1. Files from the three 1.8.0 release candidates are also supported.');
  }
};
function exportCSV(){
  const {q,ja,jb,applied}=current,f=q.fit,s=settings();
  const leads=['I','II','V1','V2','V3','V4','V5','V6'];
  const header=['time_ms','Y_A_uV','Y_B_raw_uV','Y_B_display_uV','A_node_weight','B_node_weight',
    ...leads.map(k=>'A_'+k+'_uV'),...leads.map(k=>'B_'+k+'_uV'),
    'shift_B_ms','imposed_delta_Y_uV','J_shift_A_ms','J_shift_B_ms','quality_B','alignment_requested',
    'estimated_shift_ms','applied_shift_ms','lead_votes','total_leads','accepted','rejection_reasons',
    'window_A_start_ms','window_A_end_ms','window_B_raw_start_ms','window_B_raw_end_ms',
    'mean_Y_A_uV','mean_Y_B_uV','delta_Y_uV','error_uV','sign','sample_rate_Hz','website','laboratory','source',
    'analytic_delta_uV','known_shift_delta_uV','estimated_shift_delta_uV','window_effect_uV',
    'interpolation_effect_uV','estimation_effect_uV','shift_error_ms'];
  const controlValues=compareTiming(q,s.shift,s.delta,ja,jb);
  const validFit=f.valido;
  const measure=v=>validFit?v:'';
  const meanA=validFit?Alineacion.media(q.a,95+ja):null;
  const meanB=validFit?Alineacion.media(q.b,95+jb+applied):null;
  const value=validFit?meanB-meanA:null;
  const labels={canales:'insufficient_leads',votos:'insufficient_votes',limite:'shift_limit',
    forma:'correlation',dispersion:'dispersion',sentidos:'direction_disagreement',
    inicio:'onset',influencia:'influence',sin_informacion:'no_information',
    soporte:'insufficient_samples',frecuencia:'sampling_rate'};
  const reasons=validFit?'':f.razon.split('+').map(k=>labels[k]||'other').join('|');
  const source='https://mule-m.org/research-objectives.html#alignment?'+new URLSearchParams(s);
  const values=[s.shift,s.delta,s.a,s.b,s.quality,s.align,measure(f.d),applied,f.votos||0,8,Number(validFit),
    reasons,measure(ja-30),measure(ja),measure(jb+applied-30),measure(jb+applied),
    measure(meanA),measure(meanB),measure(value),measure(value-s.delta),control('sign').textContent,
    sessionInfo.sample_rate_Hz,sessionInfo.website,sessionInfo.laboratory,source,
    ...['exact','known','estimated','window','interpolation','estimation','shiftError'].map(key=>controlValues?.[key]??'')];
  // At 1,000 Hz each exported row spans 1 ms. The two means use 16 nodes at 2 ms intervals.
  function weight(t,j){
    const gap=j-t;
    if(!validFit)return '';
    if(gap<0||gap>30||gap%2)return 0;
    return (gap===0||gap===30)?0.5:1;
  }
  const rows=q.a.map((v,i)=>{
    const t=i-95,u=i+applied,k=Math.floor(u),fraction=u-k;
    let shown='';
    if(u>=0&&u<=q.b.length-1)shown=fraction?q.b[k]*(1-fraction)+q.b[k+1]*fraction:q.b[k];
    return [t,v,q.b[i],shown,weight(t,ja),weight(t,jb),...q.A[i],...q.B[i],...values];
  });
  download(filename+'.csv',linesCSV([header,...rows]),'text/csv');
}
control('csv').onclick=exportCSV;
window.addEventListener('hashchange',reveal);
window.addEventListener('pageshow',reveal);
const shortcut=document.getElementById('aj-shortcut');
if(shortcut)shortcut.addEventListener('click',()=>{panel.open=true;panel.querySelector('summary').focus({preventScroll:true})});
panel.addEventListener('toggle',graph);
// Defer writes beyond observer delivery. The SVG also changes its parent's height.
function fitGraph(){
  if(printing||!panel.open)return;
  const width=Math.floor(control('graph').clientWidth);
  if(width>0&&width!==graphWidth)graph();
}
function requestGraphFit(){
  if(graphPending||!panel.open)return;
  graphPending=true;
  setTimeout(()=>{graphPending=false;fitGraph()},0);
}
new ResizeObserver(requestGraphFit).observe(panel.querySelector('.aj-plot'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitGraph()});
panel.querySelector('.aj-live').hidden=false;
reveal();


})();
