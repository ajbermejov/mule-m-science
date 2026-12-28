'use strict'
;(()=>{
const E=window.MuleCell, model=get('modelCell'),clock=get('apClock'),second=get('addPulse'),base=get('baseCell')
const ap=WB.plot('apGraph',t=>{clock.value=Math.round(t*10)/10;read()})
let trace,reference,fields,pending=0,mode='',loading
const urls=()=>WB.share({model:model.value,...Object.fromEntries(fields.map(f=>[f.key,get('f_'+f.key).value])),s2:+second.checked,at:clock.value,compare:+base.checked},'cell')
const isBR=()=>model.value==='br'
const name=()=>model.selectedOptions[0].text
const unit=()=>isBR()?'mV':''
function read(){
 if(!trace||mode!=='cell')return
 const t=+clock.value,j=Math.round(t*10),m=trace.metrics
 ap.cursor(t)
 get('apTime').textContent=num(t,1)+' ms'
 const voltage=v=>signed(v,isBR()?2:4)
 get('apMetrics').innerHTML=WB.stat(isBR()?'Voltage':'Normalized v',voltage(trace.v[j]),unit(),true)+
  WB.stat('Peak · S₁',voltage(m.peak),unit())+
  WB.stat('Max. slope',num(m.maxRate,isBR()?1:3),isBR()?'mV/ms':'ms⁻¹')+WB.stat('APD90 · S₁',m.apd===null?'—':num(m.apd,1),m.apd===null?'':'ms')
 const current=isBR()?'µA/cm²':'ms⁻¹'
 const rows=[['Variable','Value','Unit'],['Stimulus',signed(trace.stim[j],5),current]]
 trace.ions.forEach((v,i)=>rows.push([(isBR()?['INa','Is','Ix1','IK1']:['Jin','Jout'])[i],signed(v[j],6),current]))
 trace.gates.forEach((v,i)=>rows.push([isBR()?['m','h','j','d','f','x1'][i]:'h',num(v[j],6),'1']))
 if(isBR())rows.push(['Intracellular Ca²⁺',num(trace.ca[j],8),'mM'])
 get('apRows').innerHTML=table(rows)
 remember(urls())
}
function compute(){
 cancelAnimationFrame(pending)
 if(mode!=='cell')return
 const p={second:second.checked}
 for(const f of fields)p[f.key]=get('f_'+f.key).valueAsNumber
 WB.error('')
 try{
  trace=E.simulate(model.value,p)
  if(base.checked&&reference?.model!==model.value)reference=E.simulate(model.value,E.defaults(model.value))
 }catch{
  trace=null
  WB.error('The solver could not compute a voltage trace with these settings. Adjust a parameter or select Reset cell.')
 }
 for(const id of ['saveAP','saveAPFig','linkAP','apClock'])get(id).disabled=!trace
 if(!trace){
  for(const id of ['apMetrics','apCaption','apRows','apTime','apGraph','cellLegend'])get(id).replaceChildren()
  return
 }
 clock.max=trace.duration
 const series=[{v:trace.v,dt:E.sample}]
 if(base.checked)series.push({v:reference.v,dt:E.sample,color:1,dash:'6 5',width:2})
 get('cellLegend').innerHTML=WB.line(name())+(base.checked?WB.line('Default · S₁ only',1,true):'')
 ap.paint({series,unit:unit()||'Normalized v',duration:trace.duration,pos:+clock.value,title:name()+' · action potential',pulses:p.second?[E.start,E.start+p.interval]:[E.start]})
 const m=trace.metrics
 get('apCaption').textContent=(!m.captured?'No capture at S₁.':m.apd===null?'S₁ captured. The trace did not reach 90% repolarization within the measurement window.':'S₁ captured.')+(p.second?' S₂ at '+(E.start+p.interval)+' ms.':'')+(base.checked&&m.apd!==null?' APD90 change from default '+signed(m.apd-reference.metrics.apd,1)+' ms.':'')
 read()
}
function setup(restore){
 model.value=restore?allowed('model',['br','ms'],'br'):model.value
 const key=model.value,p=E.defaults(key)
 get('apHeading').textContent=isBR()?'Membrane voltage':'Normalized voltage'
 fields=E.fields(key)
 second.checked=restore&&single('s2')==='1'
 base.checked=restore&&single('compare')==='1'
 clock.max=second.checked?1000:600
 clock.value=restore?WB.value('at',0,+clock.max,120,.1):120
 for(const id of ['cellSliders','stimSliders','intervalField'])get(id).replaceChildren()
 for(const f of fields){
  const id='f_'+f.key,wrap=document.createElement('div')
  wrap.className='knob'
  wrap.innerHTML=`<div><label for="${id}">${f.label} <span>${f.symbol}</span></label><output for="${id}"></output></div><input id="${id}" type="range" min="${f.min}" max="${f.max}" step="${f.step}">`
  get(f.key==='interval'?'intervalField':['width','amplitude'].includes(f.key)?'stimSliders':'cellSliders').append(wrap)
  const r=get(id)
  r.value=restore?WB.value(f.key,f.min,f.max,p[f.key],f.step):p[f.key]
  function label(){
   const val=num(r.valueAsNumber,(String(f.step).split('.')[1]||'').length)+' '+f.unit
   wrap.querySelector('output').textContent=val
   r.setAttribute('aria-valuetext',val)
  }
  label()
  r.oninput=()=>{label();cancelAnimationFrame(pending);pending=requestAnimationFrame(compute)}
  r.onchange=compute
 }
 get('intervalField').hidden=!second.checked
 get('msgAP').replaceChildren()
 compute()
}
model.onchange=()=>setup(false)
get('resetCell').onclick=()=>{model.value='br';setup(false)}
second.onchange=()=>{get('intervalField').hidden=!second.checked;compute()}
base.onchange=compute
clock.oninput=read
get('saveAP').onclick=()=>download('MULE-M-01-'+trace.model+'.csv',E.csv(trace),'text/csv')
get('saveAPFig').onclick=()=>ap.save('MULE-M-01-'+trace.model+'.svg','MULE-M 1.8.2 · '+name()+' · blue'+(base.checked?', orange dashed default':'')+' · '+fields.filter(f=>second.checked||f.key!=='interval').map(f=>f.symbol+' '+trace.params[f.key]+' '+f.unit).join(' · ')+' · S₁ at 40 ms')
get('linkAP').onclick=()=>clip(sharePath(urls()),get('msgAP'))
async function show(restore){
 const profile=location.hash.split('?')[0]==='#profiles'
 mode=profile?'profiles':'cell'
 WB.error('')
 for(const id of ['navCell','navProfiles'])get(id).removeAttribute('aria-current')
 get(profile?'navProfiles':'navCell').setAttribute('aria-current','page')
 document.querySelector('.labnav .advanced').hash=profile?'celula-profiles':'celula'
 get('singleView').hidden=profile
 get('profileView').hidden=!profile
 if(!profile){
  if(restore||!trace)setup(restore)
  else compute()
  return
 }
 try{
  if(!loading)loading=new Promise((ok,no)=>{
   const s=document.createElement('script')
   s.src='profile-engine.js';s.onload=ok;s.onerror=no
   document.head.append(s)
  })
  await loading
  if(mode!=='profiles')return
  get('profileWait').hidden=true
  get('profilesReady').hidden=false
  window.profilePane.open(restore)
  remember(window.profilePane.url())
 }catch(e){
  loading=null
  get('profileWait').hidden=true
  WB.error('The ventricular signals could not be loaded. Reload this page. If you are working offline, keep the website files together.')
  console.error(e)
 }
}
for(const id of ['navProfiles','navCell'])get(id).addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return
 e.preventDefault()
 const next=id==='navProfiles'?'profiles':'cell'
 if(next!==mode){
  try{history.pushState(null,'','#'+next);show(false)}catch{location.hash=next}
 }
})
addEventListener('hashchange',()=>show(true))
show(true)
})()
