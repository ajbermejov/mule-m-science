'use strict';
let boot=true, reader08
function chosen(){return get('channel').value}
function selectTrace(k){reader08.choose(k)}
function homeState(){
 const mode=document.querySelector('[data-angle][aria-pressed=true]')
 return {...reader08.state(),lead:get('lead').value,ms:get('instant').value,rotate:get('turn').value,mesh:get('wire').getAttribute('aria-pressed')==='true'?1:0,view:mode?.dataset.angle||1}
}
// Keep the landing URL shareable. Only omit the fragment for this exact starting view.
const landingState=localLink({
 thorax:'II',t08:202,scale:'fit',yaw08:0,tilt08:0,map08:'fusion',zoom08:100,opacity08:50,
 atlas08:1,contours08:1,fixed08:0,labels08:1,lead:'V6',ms:229,rotate:0,mesh:0,view:1
})
const landingURL=new URL(location.href)
landingURL.hash=''
if(!/^\?v=[a-z0-9_-]{1,24}$/i.test(landingURL.search))landingURL.search=''
let restoring=false;
function storeState(){
 if(boot||restoring||!reader08)return
 let id=location.hash.slice(1).split('?')[0];if(!get(id))id=''
 const link=localLink(homeState(),id)
 remember(link===landingState?landingURL.href:link)
}
const saveReader=storeState;
(()=>{
 const by=id=>get(({lead:'channel',fixed:'fixedScale',equation:'equation',predictLead:'predictLead'})[id]||'m8-'+id)
 const panel=get('case08'),all=s=>allNodes(s,panel)
 const data=torso,cols=Object.keys(data),leads=cols.slice(-12),sites=cols.slice(0,10),ids=[13526,13632,3569,3757,10400,10393,9351,8311,8303,8295]
 const projectKeys=[],projection=get('projection'),projecting=()=>!projection.hidden
 const pauseTen=()=>document.dispatchEvent(new Event('m8play'))
 function explain(){
  const [p,...r]=pairs[lead],limbs={LL:'left leg',RA:'right arm',LA:'left arm'}
  if(r.length===1)return 'The positive electrode is on the '+limbs[p]+'. The reference is the '+limbs[r[0]]+'.'
  if(r.length===2)return 'The reference is the mean of the other two limb potentials.'
  return p+' is the chest electrode. The Wilson central terminal (WCT) is the mean of RA, LA and LL.'
 }
 let prevKey='',tableData
 function save(){
  if(!reader08)return
  const [p,...r]=pairs[lead]
  if(lead!==prevKey){
   prevKey=lead
   tableData=[['Time (ms)',...[p,...r].map(j=>j+' (mV)'),'Reference (mV)',lead+' (mV)'],...data[lead].map((v,i)=>[i,...[p,...r].map(j=>data[j][i]),r.reduce((s,j)=>s+data[j][i],0)/r.length,v])]
  }
  const limit=by('fixed').checked?3:Math.ceil(Math.max(...data[lead].map(Math.abs))*10)/10
  const desc='Sinus rhythm with lungs, 1 ms sampling. '+by('eq').textContent+' = '+signed(data[lead][t])+' mV at '+t+' ms. '+explain()+' Range ±'+limit.toFixed(1)+' mV. Standard electrode sites. Values are rounded for display.'
  if(currentFigure?.desc!==desc)setFigure({id:'MULE-M-F1-'+lead,row:t,title:'Figure 1. Simulated lead '+lead,origin:'MULE-M module 08, kcl01-08.csv. KCL 01 adapted from Qian and Bishop, Whole Torso Computational Models (2022), doi:10.5281/zenodo.7253863 (CC BY 4.0).',desc,svg:curve({a:data[lead],range:limit,pos:t,wide:760,name:desc}),link:()=>localLink(homeState(),'thorax'),data:tableData})
  storeState()
 }
const pairs={I:['LA','RA'],II:['LL','RA'],III:['LL','LA'],aVR:['RA','LA','LL'],aVL:['LA','RA','LL'],aVF:['LL','RA','LA']};
for(let i=1;i<=6;i++)pairs['V'+i]=['C'+i,'RA','LA','LL'];
const dpr=()=>Math.max(1.5,Math.min(window.devicePixelRatio||1,2.5));
const cap=(v,l,h)=>Math.max(l,Math.min(v,h));
const formatSignal=(a,p=3)=>(Math.abs(a)<.5*Math.pow(.1,p)?0:a).toFixed(p).replace(/^-/,'−').replace(/^(?=[0-9])/,a>=.5*Math.pow(.1,p)?'+':'');
let compared=false
let lead='II',t=202,playFrame=0,yaw=0,pitch=0,drag=null,spinFrame=0,fieldScale,tab=[];

let engine,frame,lastMap='',zoom=1,mode='fusion',retries=0
const scene=by('scene'), surface=by('surface'), label=by('labels')
const options=all('[data-y],[data-m8],.magnify button,.tools button,.layers input,.optics input')
function power(on){
 by('download').disabled=!on||by('download').hasAttribute('aria-busy')
 for(const b of options)b.disabled=!on
 scene.tabIndex=on?0:-1
 scene.setAttribute('aria-busy',String(!on))
 guide()
}
function unavailable(){
 engine=frame=drag=null;lastMap=''
 by('failure').hidden=false;by('stagebox').hidden=true
 power(false);scene.setAttribute('aria-busy','false')
 by('skinkey').hidden=by('myokey').hidden=true
}
async function loadModel(){
 const retry=!by('failure').hidden
 by('failure').hidden=true;by('stagebox').hidden=false;by('loading').hidden=false
 power(false)
 by('myokey').hidden=by('skinkey').hidden=false
 try{
  if(!window.prepareThorax)await new Promise((ok,no)=>{
   const script=document.createElement('script')
   const timer=setTimeout(()=>finish(no),30000)
   function finish(done){clearTimeout(timer);script.remove();done()}
   script.src=retry&&/^https?:$/.test(location.protocol)?'geometry.js?retry='+(++retries):'geometry.js'
   script.onerror=()=>finish(no);script.onload=()=>finish(ok)
   document.head.appendChild(script)
  })
  const scale=1.5
  engine=await window.prepareThorax({scale})
  if(engine.nodes.join()!==ids.join())throw new Error('Unrecognized electrode positions')
  surface.width=engine.width;surface.height=engine.height
  label.width=engine.width*2;label.height=engine.height*2
  by('loading').hidden=true;power(true);drawSurface()
  if(retry)scene.focus({preventScroll:true})
 }catch{unavailable();if(retry)by('retry').focus({preventScroll:true})}
}
by('retry').onclick=loadModel
function drawSurface(){
 const integrated=mode==='fusion',skinMode=mode==='skin'
 for(let b of all('[data-m8]'))b.setAttribute('aria-pressed',String(b.dataset.m8===mode))
 by('alpha').hidden=!integrated;by('percent').textContent=by('opacity').value+'%'
 by('overlay').hidden=skinMode;by('isolines').hidden=!skinMode
 by('uniform').hidden=mode==='inside'
 by('myokey').hidden=!by('failure').hidden||skinMode
 by('skinkey').hidden=!by('failure').hidden||mode==='inside'
 const side=({0:'Anterior',90:'Left lateral',180:'Posterior',270:'Right lateral'})[yaw]
 const pose=side&&!pitch?side:yaw+'° / '+pitch+'°'
 by('view').textContent=pose+(zoom===1?'':' '+Math.round(100*zoom)+'%')
 scene.setAttribute('aria-label',by('view').textContent+'. The arrow keys rotate the torso. Plus and minus adjust the zoom. Home restores the anterior view and resets the zoom.')
 for(let b of all('[data-y]'))b.setAttribute('aria-pressed',String((Number(b.dataset.y)+360)%360===yaw&&pitch===0))
 guide()
 if(!engine)return
 const params={preview:!!drag,yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180,zoom,mode,limit:by('constant').checked?2.5:0,opacity:by('opacity').valueAsNumber/100,contours:by('lines').checked,time:t,atlas:by('atlas').checked}
 const k=JSON.stringify(params)
 if(k!==lastMap){
  const next=engine.draw(params)
  if(next.time!==t||!next.sample.leads.every((v,i)=>Math.abs(v-data[leads[i]][t])<1e-8))throw new Error('Sample mismatch')
  frame=next
  if(frame.width!==surface.width){
   surface.width=frame.width;surface.height=frame.height
   label.width=frame.width*2;label.height=frame.height*2
  }
  surface.getContext('2d').putImageData(new ImageData(frame.pixels,frame.width,frame.height),0,0)
  by('negative').textContent='−'+frame.limit.toFixed(2)
  by('limit').textContent='+'+frame.limit.toFixed(2)+' mV'
  surface.dataset.time=t
  lastMap=k
 }
 by('closer').disabled=zoom>=2.1;by('farther').disabled=zoom<=.7
 fieldScale=Math.max(50,Math.min(scene.clientWidth*650/800,scene.clientHeight))
 drawPins()
}
function drawPins(){
 if(!frame)return
 const masked=by('eq').hidden,selected=masked?[]:pairs[lead]
 const {width:w,height:h,x,y,visible}=frame
 const g=label.getContext('2d')
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h)
 if(!by('pins').checked)return
 const r=w*(fieldScale<260?.026:.024)
 g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<ids.length;i++){
  const n=ids[i],s=sites[i],j=selected.indexOf(s)
  if(!visible(n))continue
  const tag=i<4?s:String(i-3)
  g.beginPath();g.arc(x[n],y[n],r,0,Math.PI*2)
  g.fillStyle=j===0?'#006862':j>0?'#673e90':'#282623';g.fill()
  g.strokeStyle=j===0?'#ffcd58':'#fff';g.lineWidth=r*(j===0?.23:.12);g.stroke()
  g.fillStyle='white';g.font='600 '+(r*1.10)+'px Plex,Arial'
  g.fillText(tag,x[n],y[n]+.04*r)
  if(j>=0){
   const X=x[n]-r*.78,Y=y[n]-r*.86
   g.beginPath();g.arc(X,Y,r*.465,0,Math.PI*2);g.fill()
   g.strokeStyle='#07182c';g.lineWidth=r*.11;g.stroke()
   g.beginPath();g.moveTo(X-r*.28,Y);g.lineTo(X+r*.28,Y)
   if(j===0){g.moveTo(X,Y-r*.28);g.lineTo(X,Y+r*.28)}g.stroke()
  }
 }
}
function refreshSurface(){try{drawSurface()}catch{unavailable()}}
function spin(angle,tilt=0){
 yaw=(Math.round(angle)%360+360)%360;pitch=cap(Math.round(tilt),-85,85)
 if(yaw===0&&!pitch)compared=false
 if(!drag)storeState()
 if(!spinFrame)spinFrame=requestAnimationFrame(()=>{spinFrame=0;refreshSurface()})
}
function magnify(amount){zoom=cap(Math.round(100*(zoom+amount))/100,.7,2.1);spin(yaw,pitch)}
function standard(y=0){zoom=1;spin(y)}
scene.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!engine||!fieldScale)return
 drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId];scene.setPointerCapture(e.pointerId)
}
scene.onpointermove=e=>{if(drag&&drag[4]===e.pointerId)spin(drag[2]+(drag[0]-e.clientX)*226/fieldScale,drag[3]+(e.pointerType==='touch'?0:(e.clientY-drag[1])*140/fieldScale))}
scene.onlostpointercapture=scene.onpointerup=scene.onpointercancel=()=>{if(drag){drag=null;spin(yaw,pitch)}}
scene.onkeydown=e=>{
 if(!engine||e.ctrlKey||e.altKey||e.metaKey)return
 let a={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-7],ArrowDown:[0,7]}[e.key]
 if(a){e.preventDefault();spin(yaw+a[0],pitch+a[1])}
 else if(e.key==='Home'){e.preventDefault();standard()}
 else if(['+','=','-'].includes(e.key)){e.preventDefault();magnify(e.key==='-'?-.15:.15)}
}
by('home').onclick=()=>standard()
by('closer').onclick=()=>magnify(.15)
by('farther').onclick=()=>magnify(-.15)
for(let b of all('[data-y]'))b.onclick=()=>standard(Number(b.dataset.y))
for(let b of all('[data-m8]'))b.onclick=()=>{mode=b.dataset.m8;spin(yaw,pitch)}
for(const [id,x,y] of [['left',-15,0],['right',15,0],['up',0,-7],['down',0,7]])by(id).onclick=()=>spin(yaw+x,pitch+y)
for(const id of ['constant','atlas','lines','opacity','pins'])by(id).oninput=()=>spin(yaw,pitch)

// Only process PNGs encoded from this canvas. Keep image data and color profiles intact.
async function figurePNG(blob){
 const bytes=await blob.arrayBuffer(),data=new DataView(bytes)
 if(data.byteLength<20||data.getUint32(0)!==0x89504e47||data.getUint32(4)!==0x0d0a1a0a)throw Error('Invalid PNG')
 const parts=[]
 let start=0
 for(let pos=8;pos+12<=data.byteLength;){
  const end=pos+12+data.getUint32(pos)
  if(end>data.byteLength)break
  const type=String.fromCharCode(...new Uint8Array(bytes,pos+4,4))
  if(type==='eXIf'||type==='deBG'){
   parts.push(blob.slice(start,pos))
   start=end
  }
  if(type==='IEND'&&end===data.byteLength){
   if(!parts.length)return blob
   return new Blob([...parts,blob.slice(start)],{type:'image/png'})
  }
  pos=end
 }
 throw Error('Incomplete PNG')
}

by('download').onclick=()=>{
 stopBeat();drag=null;refreshSurface()
 if(!frame||!engine)return
 const name='MULE-M-KCL01-08-'+lead+'-'+t+'ms-'+mode+'.png'
 const dest=document.createElement('canvas'),ctx=dest.getContext('2d')
 const integrated=mode==='fusion',inSkin=mode==='skin'
 dest.width=1200;dest.height=integrated?1384:1332
 ctx.fillStyle='#fff';ctx.fillRect(0,0,dest.width,dest.height)
 ctx.fillStyle='#191919';ctx.fillRect(0,96,1200,975)
 ctx.drawImage(surface,0,96,1200,975);ctx.drawImage(label,0,96,1200,975)
 ctx.fillStyle='#07182c';ctx.font='600 34px Plex,Arial'
 ctx.fillText('KCL 01     '+t+' ms     '+by('eq').textContent+'     '+by('reading').textContent,36,45)
 ctx.font='25px Plex,Arial'
 const optics=(integrated?'Integrated view, '+by('opacity').value+'% skin opacity':inSkin?'Skin, contours '+(by('lines').checked?'on':'off'):'Organs')
 ctx.fillText(optics+(!inSkin?', atlas '+(by('atlas').checked?'on':'off'):'')+'     Yaw '+yaw+'°     Pitch '+pitch+'°     Zoom '+Math.round(100*zoom)+'%',36,80)
 let y=1113
 function bar(title,lo,hi,palette){
  ctx.fillStyle='#07182c';ctx.font='600 29px Plex,Arial';ctx.fillText(title,36,y)
  ctx.font='28px Plex,Arial';ctx.textAlign='right';ctx.fillText(lo,310,y);ctx.textAlign='left';ctx.fillText(hi+' mV',1022,y)
  let g=ctx.createLinearGradient(333,0,1000,0)
  palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v))
  ctx.fillStyle=g;ctx.fillRect(333,y-23,667,24);y+=52
 }
 if(!inSkin)bar('Myocardium','−85','+25',['#3854b6','#348cec','#26c3d6','#59e4b7','#f7ec75','#ffab48','#fa5147','#bd224b'])
 if(mode!=='inside')bar('Skin','−'+frame.limit.toFixed(2),'+'+frame.limit.toFixed(2),['#302378','#2d54c6','#129add','#61d1da','#d5edeb','#ffdb93','#ff904a','#db3845','#851439'])
 ctx.fillStyle='#07182c';ctx.font='25px Plex,Arial'
 ctx.fillText('Simulated sinus rhythm with lungs. '+(inSkin?'The skin range is '+(by('constant').checked?'fixed.':'set for this sample.'):'Shading and depth affect the displayed colors.'),36,y)
 ctx.fillText('MULE-M 1.8.0, module 08. Alejandro Bermejo. Revision 10e2f5a. https://mule-m.org/',36,y+36)
 ctx.fillText('Adapted from Qian and Bishop, Whole Torso Computational Models, case 01 (2022).',36,y+72)
 ctx.fillText('https://doi.org/10.5281/zenodo.7253863     https://creativecommons.org/licenses/by/4.0/',36,y+108)
 const button=by('download'),caption=button.textContent
 button.disabled=true;button.setAttribute('aria-busy','true')
 get('pngStatus').textContent=button.textContent='Preparing PNG…'
 async function finish(blob){
  try{
   if(!blob)throw Error('Missing PNG')
   const png=await figurePNG(blob)
   download(name,png,'image/png')
   get('pngStatus').textContent='PNG ready.'
  }catch{
   get('pngStatus').textContent='Image export failed.'
   document.querySelector('#thorax .feedback').textContent='The browser could not generate the PNG. Try again.'
  }finally{
   button.removeAttribute('aria-busy');button.disabled=!engine;button.textContent=caption
  }
 }
 try{dest.toBlob(finish,'image/png')}catch{finish(null)}
}


function plot(c,k,big){
 const w=c.clientWidth,h=c.clientHeight,d=dpr();
 if(w<5||h<5)return;
 c.width=w*d;c.height=h*d;
 const ct=c.getContext('2d');ct.scale(d,d);
 const labelSize=projecting()&&w>440?16:w>410?14:12
 const l=big?Math.ceil(labelSize*3.25):1,r=big?w-8:w-1,top=big?14:1,bt=big?h-27:h-1;
 const lim=big&&!by('fixed').checked?Math.ceil(Math.max(...data[k].map(Math.abs))*10)/10:3;
 const x=i=>l+(r-l)*i/700,y=v=>(bt+top)*.5-v*(bt-top)/(lim*2);
 c._plot={x,y,l,r,top,bt,lim,k};
 ct.font=labelSize+'px Meter,monospace';ct.lineWidth=.8;
 const line=(x,y,x2,y2,clr)=>{ct.beginPath();ct.moveTo(x,y);ct.lineTo(x2,y2);ct.strokeStyle=clr;ct.stroke()};
 for(let j=0;j<=700;j+=100)line(x(j),top,x(j),bt,'#d7e6f7');
 for(let i=-2;i<=2;i++){let p=y(i*lim/2);line(l,p,r,p,i===0?'#889db4':'#d7e6f7')}
 if(big){
  ct.fillStyle='#374d65';ct.textAlign='right';
  for(let i of [lim,0,-lim])ct.fillText(String(i).replace('-','−'),l-7,y(i)+4);
  ct.fillText('mV',l-7,top+labelSize+8);
  for(let i of (w<600||projecting())?[0,350,700]:[0,100,200,300,400,500,600,700]){ct.textAlign=i===700?'right':i===0?'left':'center';ct.fillText(i===700?'700 ms':String(i),x(i),h-4)}
 }
 ct.beginPath();ct.moveTo(x(0),y(data[k][0]));
 for(let i=1;i<=700;i++)ct.lineTo(x(i),y(data[k][i]));
 ct.strokeStyle='#0047d7';ct.lineWidth=big?2.45:1.55;ct.lineJoin='round';ct.stroke();
 const base=document.createElement('canvas');base.width=c.width;base.height=c.height;base.getContext('2d').drawImage(c,0,0);
 Object.assign(c._plot,{ct,base,w,h,d,big});
}
function cursor(c){
 const o=c._plot;if(!o||!c.offsetWidth)return;
 const {ct,base,x,y,top,bt,w,h,d,k,big}=o;
 ct.clearRect(0,0,w,h);ct.drawImage(base,0,0,base.width/d,base.height/d);
 ct.strokeStyle='#c43d00';ct.lineWidth=big?1.55:1;
 ct.beginPath();ct.moveTo(x(t),top);ct.lineTo(x(t),bt);ct.stroke();
 ct.beginPath();ct.fillStyle='#c43d00';ct.arc(x(t),y(data[k][t]),big?5.3:2.9,0,Math.PI*2);ct.fill();ct.strokeStyle='white';ct.stroke();
}
function draw(){
 plot(by('chart'),lead,true);
 tab.forEach(v=>plot(v.c,v.k,false));update();
}
function guide(){
 const step=by('step'),prompt=by('prompt')
 const rotated=yaw!==0||pitch!==0
 const exercise=lead==='II'&&(t===202||t===203)
 prompt.parentElement.hidden=!by('failure').hidden||by('equation').hidden
 step.disabled=!engine
 if(prompt.parentElement.hidden)return
 let message,action
 if(!exercise||playFrame){
  message='Does the viewing angle affect lead II?'
  action='Set lead II at 202 ms'
 }else if(t===203){
  message='At 203 ms, lead II is more negative than at 202 ms.'
  action='Back to 202 ms'
 }else if(!rotated){
  message='At 202 ms, will rotating the view change lead II voltage?'
  action='Show left lateral view'
 }else if(compared){
  message=by('eq').hidden?'Back at 202 ms. Show the calculation to explain the sign.':'LL has a lower potential than RA, so LL − RA is negative.'
  action='Anterior view'
 }else{
  message='The view has rotated. The electrode positions and lead II voltage are unchanged.'
  action='Advance 1 ms'
 }
 if(prompt.textContent!==message)prompt.textContent=message
 if(step.textContent!==action)step.textContent=action
}
by('step').onclick=()=>{
 if(playFrame||lead!=='II'||(t!==202&&t!==203))initial()
 else if(t===203)seek(202)
 else if(!yaw&&!pitch)spin(90)
 else if(compared)spin(0)
 else seek(203)
 requestAnimationFrame(()=>{announce();get('projectMessage').textContent=projecting()?by('prompt').textContent:''})
}
function announce(){
 if(!playFrame)by('status').textContent='Lead '+lead+', '+t+' ms'+(by('equation').hidden?'':', '+by('reading').textContent)
}
function update(){
 if(engine&&frame?.time!==t)refreshSurface()
 if(document.activeElement!==by('timeBox')||by('timeBox').valueAsNumber!==t)by('timeBox').value=t;by('track').value=t;
 by('back').disabled=t===0;by('forward').disabled=t===700;
 const v=formatSignal(data[lead][t])+' mV';
 by('sample').textContent=t+' ms'
 guide()
 by('reading').textContent=v;
 const measurement='Lead '+lead+' · '+t+' ms · '+v
 get('recordValue').textContent=measurement
 get('tableReading').textContent=measurement+' · Rounded for display. The table shows the original values.'
 get('reconstruct08').href='lesson.html?mode=free&at='+t
 const blind=by('equation').hidden;
 by('predictLead').textContent='How would you calculate lead '+lead+' at '+t+' ms?';
 if(blind){
  const list=['RA','LA','LL'];
  if(lead[0]==='V')list.push('C'+lead[1]);
  by('operands').innerHTML=list.map(k=>'<span><strong>'+k+'</strong>'+formatSignal(data[k][t],4)+' mV</span>').join('');
 }
 const pair=pairs[lead],ref=pair.slice(1),pos=pair[0];
 by('track').setAttribute('aria-valuetext',t+(t===1?' millisecond':' milliseconds')+', lead '+lead+(blind?'':', '+v));
 by('chart').setAttribute('aria-label','Simulated lead '+lead+(blind?'':', '+v)+' at '+t+' ms. Main range ±'+(by('chart')._plot?.lim||3)+' mV. Use the time control to select a sample.');
 const tokens=pair.map(x=>x+' '+formatSignal(data[x][t],4));
 if(ref.length>1)tokens.push((ref.length===3?'WCT':'Mean')+' '+formatSignal(ref.reduce((n,k)=>n+data[k][t],0)/ref.length,4));
 by('terms').innerHTML=tokens.map(x=>'<span>'+x+' mV</span>').join('');
 cursor(by('chart'));
 for(const v of tab){const a=formatSignal(data[v.k][t]);v.num.textContent=a;v.b.setAttribute('aria-label','Lead '+v.k+(blind?'':', '+a+' mV'));cursor(v.c)}
 if(!playFrame||get('table08').open)save()
}
function choose(k){
 if(!leads.includes(k))return;
 if(k!==lead)compared=false
 lead=k;by('lead').value=k;
 by('leadName').textContent='Lead '+lead
 const [p,...r]=pairs[k];
 const text=r.length===1?r[0]:r.length===3?'WCT':'('+r.join(' + ')+') / 2';
 by('eq').textContent=k+' = '+p+' − '+text;
 by('positive').textContent='+ '+p;by('reference').textContent='− '+text;
 for(const v of tab)v.b.setAttribute('aria-pressed',String(v.k===k));
 by('polarity').textContent=explain();
 for(let b of projectKeys)b.setAttribute('aria-pressed',String(b.value===lead));
 drawPins();draw()
}
const small=matchMedia('(max-width:720px)');
function collapse(b){
 by('overview').classList.toggle('open',b);by('gridToggle').setAttribute('aria-expanded',String(b));
 by('gridToggle').textContent=b?'Hide 12 leads':'Show all 12 leads';
}
by('lead').replaceChildren(...leads.map(k=>new Option(k,k)));
for(let i of [0,3,6,9,1,4,7,10,2,5,8,11]){
 const k=leads[i],b=document.createElement('button');
 b.dataset.channel=k;
 b.onkeydown=e=>{
  const n=small.matches?(matchMedia('(max-width:370px)').matches?2:3):4;
  const i=tab.findIndex(o=>o.b===b);
  const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:n,ArrowUp:-n,Home:-i,End:11-i}[e.key];
  if(delta===undefined||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();const o=tab[(i+delta+12)%12];o.b.focus();if(!small.matches){stopBeat();choose(o.k)}
 };
 b.innerHTML='<span></span><b>'+k+'</b><canvas aria-hidden="true"></canvas>';
 by('grid').appendChild(b);tab.push({b,k,c:b.lastElementChild,num:b.firstElementChild});
 b.onclick=()=>{stopBeat();if(small.matches)collapse(false);choose(k);if(small.matches){by('gridToggle').focus({preventScroll:true});by('eq').scrollIntoView({block:'center'})}};
}
function stopBeat(){
 if(playFrame)queueMicrotask(save);
 cancelAnimationFrame(playFrame);playFrame=0;by('play').textContent=t===700?'Replay ECG':'Play ECG';
 guide()
}
function seek(j){
 compared=t===203&&Number(j)===202&&lead==='II'
 t=cap(Math.round(Number(j)||0),0,700);stopBeat();update()
}
by('track').onpointerdown=stopBeat;
by('lead').onchange=()=>{stopBeat();choose(by('lead').value)};
by('play').onclick=()=>{
 if(playFrame){stopBeat();announce();return}
 compared=false;pauseTen();
 if(t===700)t=0;
 const start=performance.now(),p=t;
 by('play').textContent='Pause';
 function tick(now){
  t=cap(Math.round(p+(now-start)/5),p,700);update();
  if(t===700)stopBeat();else playFrame=requestAnimationFrame(tick)
 }
 playFrame=requestAnimationFrame(tick);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBeat()});
by('track').oninput=e=>seek(e.target.value);
by('timeBox').onchange=e=>seek(e.target.value);
by('timeBox').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault();seek(e.target.value);announce()
 }
};
by('timeBox').onfocus=stopBeat;
by('back').onclick=()=>{seek(t-1);announce()};by('forward').onclick=()=>{seek(t+1);announce()};
by('fixed').onchange=draw;
by('gridToggle').onclick=()=>{collapse(!by('overview').classList.contains('open'));draw()};
function sample(e){
 const o=by('chart')._plot;if(!o)return;
 const r=e.clientX-by('chart').getBoundingClientRect().left;
 seek(700*(r-o.l)/(o.r-o.l));
}
by('chart').onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.target.setPointerCapture(e.pointerId);sample(e)}};
by('chart').onpointermove=e=>{if(e.isPrimary&&e.target.hasPointerCapture(e.pointerId))sample(e)};
by('solve').onclick=()=>{const v=by('answer').hidden;by('answer').hidden=!v;by('solve').textContent=v?'Hide answer':'Check answer';by('solve').setAttribute('aria-expanded',String(v))};
function initial(){
 stopBeat();compared=false;t=202;standard();choose('II');
 if(!by('answer').hidden)by('solve').click();
}
by('reset').onclick=()=>{
 by('constant').checked=by('fixed').checked=false;by('pins').checked=by('atlas').checked=by('lines').checked=true;mode='fusion';by('opacity').value=50;by('camera').open=false;collapse(false);initial();
};
by('example').onclick=()=>{initial();get('thorax').scrollIntoView();by('play').focus({preventScroll:true})};

 function state(){
  return {thorax:lead,t08:t,scale:by('fixed').checked?'fixed':'fit',yaw08:yaw,tilt08:pitch,map08:mode,zoom08:Math.round(zoom*100),opacity08:by('opacity').value,atlas08:Number(by('atlas').checked),contours08:Number(by('lines').checked),fixed08:Number(by('constant').checked),labels08:Number(by('pins').checked)}
 }
 function restore(){
  compared=false;stopBeat()
  t=bounded('t08',0,700,202);by('fixed').checked=single('scale')==='fixed';
  mode=allowed('map08',['fusion','skin','inside'],'fusion');zoom=bounded('zoom08',70,210,100)/100
  by('opacity').value=bounded('opacity08',0,100,50)
  by('pins').checked=single('labels08')!=='0';by('atlas').checked=single('atlas08')!=='0'
  by('lines').checked=single('contours08')!=='0';by('constant').checked=single('fixed08')==='1'
  choose(allowed('thorax',leads,'II'));spin(bounded('yaw08',0,359,0),bounded('tilt08',-85,85))
 }
 reader08={choose,state}
 document.addEventListener('m10play',stopBeat)
 window.addEventListener('hashchange',()=>{
  restoring=true
  if(['thorax','t08','scale','yaw08','tilt08','map08','zoom08','opacity08','atlas08','contours08','fixed08','labels08'].some(k=>single(k)!==null))restore()
  queueMicrotask(()=>{restoring=false;storeState()})
 })
 window.addEventListener('load',()=>{boot=false;storeState()})
 get('saveBeat').onclick=()=>clip(sharePath(localLink(homeState(),'model10')),get('beatMsg'))
 for(let b of allNodes('.assets [data-do]'))b.addEventListener('click',()=>{stopBeat();save()},true)
 document.querySelector('.equivalent').addEventListener('click',()=>{stopBeat();save()},true)
 for(const id of ['openRecord','openRow']){
  get(id).addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault();stopBeat();save()
   const dest=id==='openRow'?get('table08'):get('record08')
   if(dest===get('table08')){
    if(dest.open)dest.ontoggle()
    else dest.open=true
   }
   const target=dest.querySelector(':scope > summary')||dest
   target.focus({preventScroll:true});dest.scrollIntoView({block:'start'})
  })
 }
 const mask=get('maskReading')
 const enter=get('project'),full=get('screenToggle'),exit=get('leaveProject'),toggle=get('answerToggle')
 const home=panel.parentNode, after=panel.nextSibling
 let disabled=[],scrollY=0
 function reveal(on,blind=false){
  by('equation').hidden=blind
  by('eq').hidden=by('terms').hidden=by('polarity').hidden=!on
  by('leadName').hidden=on
  by('operands').hidden=by('predictLead').hidden=!blind
  by('status').textContent=get('projectMessage').textContent=''
  panel.classList.toggle('blind',blind)
  mask.hidden=on
  mask.textContent=blind?'Show voltage':'Hide voltage'
  mask.setAttribute('aria-expanded',String(!blind))
  toggle.textContent=on?'Hide calculation':'Show calculation';toggle.setAttribute('aria-expanded',String(on))
  drawPins();draw()
 }
 mask.onclick=()=>{stopBeat();reveal(false,!by('equation').hidden)}
 function fullState(){
  const b=document.fullscreenElement===projection
  full.textContent=b?'Exit full screen':'Full screen';full.setAttribute('aria-pressed',String(b))
  if(projecting())projection.scrollTop=0
 }
 for(const k of leads){
  const b=document.createElement('button');b.value=b.textContent=k;b.setAttribute('aria-label','Lead '+k)
  b.onclick=()=>{stopBeat();choose(k)}
  b.onkeydown=e=>{
   const step=matchMedia('(max-width:540px)').matches?4:matchMedia('(max-width:900px)').matches?6:1
   const i=projectKeys.indexOf(b),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-step,ArrowDown:step,Home:-i,End:11-i}[e.key]
   if(d===undefined)return
   e.preventDefault();const n=projectKeys[(i+d+12)%12];n.focus();n.click()
  }
  projectKeys.push(b);get('projectControls').append(b)
 }
 enter.hidden=false
 enter.onclick=()=>{
  stopBeat();pauseTen();scrollY=window.scrollY
  disabled=Array.from(document.body.children).filter(el=>el!==projection&&!el.inert)
  disabled.forEach(el=>el.inert=true)
  projection.hidden=false;document.documentElement.classList.add('presentFigure')
  get('projectDisplay').prepend(panel);choose(lead);fullState()
  toggle.focus({preventScroll:true})
 }
 function end(){
  if(!projecting())return
  stopBeat();projection.hidden=true;home.insertBefore(panel,after)
  document.documentElement.classList.remove('presentFigure')
  disabled.forEach(el=>el.inert=false);reveal(true)
  enter.focus({preventScroll:true});window.scrollTo(0,scrollY)
 }
 exit.onclick=async()=>{if(document.fullscreenElement===projection)await document.exitFullscreen().catch(()=>{});end()}
 toggle.onclick=()=>{stopBeat();reveal(by('eq').hidden)}
 if(document.fullscreenEnabled&&projection.requestFullscreen){
  full.hidden=false
  full.onclick=async()=>{
   try{if(document.fullscreenElement===projection)await document.exitFullscreen();else await projection.requestFullscreen()}
   catch{full.hidden=true;exit.focus();get('projectMessage').textContent='Full screen is unavailable. Presentation mode remains active.'}
  }
 }
 document.addEventListener('fullscreenchange',fullState)
 projection.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();end()}
  if(e.key!=='Tab')return
  const buttons=allNodes('button,input,select,[tabindex="0"]',projection).filter(b=>b.getClientRects().length&&!b.disabled)
  if(e.shiftKey&&e.target===buttons[0]){e.preventDefault();buttons.at(-1).focus()}
  if(!e.shiftKey&&e.target===buttons.at(-1)){e.preventDefault();buttons[0].focus()}
 })
 window.addEventListener('pagehide',()=>{stopBeat();end()})
 new ResizeObserver(()=>{spin(yaw,pitch);draw()}).observe(by('stage'))
 new ResizeObserver(draw).observe(by('chart'))
 small.addEventListener('change',()=>{collapse(false);draw()})
 document.fonts.ready.then(()=>{spin(yaw,pitch);draw()})
 const paper=document.createElement('div')
 paper.className='mapsOnPaper'
 panel.append(paper)
 const printed=document.createElement('div')
 printed.id='m8-printTrace'
 by('chart').after(printed)
 const composite=document.createElement('canvas')
 composite.id='m8-printMap';composite.setAttribute('aria-hidden','true');scene.append(composite)
 window.addEventListener('beforeprint',()=>{
  drag=null;stopBeat();pauseTen();draw();refreshSurface()
  if(engine){
   composite.width=surface.width;composite.height=surface.height
   const c=composite.getContext('2d')
   c.fillStyle='#191919';c.fillRect(0,0,composite.width,composite.height)
   c.drawImage(surface,0,0);c.drawImage(label,0,0,composite.width,composite.height)
  }
  const blind=by('eq').hidden
  printed.hidden=by('equation').hidden
  printed.innerHTML=printed.hidden?'':curve({a:data[lead],range:by('chart')._plot.lim,pos:t,wide:450,name:by('chart').getAttribute('aria-label')})
  const layer={fusion:"Integrated view",inside:"Organs",skin:"Skin"}[mode]
  const header='<p><b>Simulated sinus rhythm at '+t+' ms.</b> '+(frame?layer+'. '+by('view').textContent+'. '+(mode==='fusion'?'Skin opacity '+by('opacity').value+'%. ':'')+(mode==='inside'?'':'Skin range '+(by('constant').checked?'fixed':'automatic')+'. '):'')+'The ECG uses the default electrode sites in module 08.</p>'
  paper.innerHTML=header+(blind?'':'<h3>Lead voltages at '+t+' ms (mV)</h3><div class="paperValues">'+tab.map(v=>'<span><b>'+v.k+'</b>'+formatSignal(data[v.k][t])+'</span>').join('')+'</div>')+'<p>Fixed anatomy. Shading and transparency affect integrated views. Bones and great vessels are landmarks. The calculation excludes both.</p><p>MULE-M 1.8.0, revision 10e2f5a. KCL 01 adapted from Qian and Bishop, 2022 (CC BY 4.0). DOI 10.5281/zenodo.7253863. For teaching and research only.</p>'
 })


 window.addEventListener('afterprint',()=>{printed.replaceChildren();draw();spin(yaw,pitch)})
 restore();loadModel()
})()

