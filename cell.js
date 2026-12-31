'use strict'
;(()=>{
const E=window.MuleCell, model=get('modelCell'),clock=get('apClock'),second=get('addPulse'),base=get('baseCell')
const ap=WB.plot('apGraph',t=>{clock.value=Math.round(t*10)/10;read()})
let trace,reference,fields,pending=0,mode='',loading
const urls=()=>WB.share({model:model.value,...Object.fromEntries(fields.map(f=>[f.key,get('f_'+f.key).value])),s2:+second.checked,at:clock.value,compare:+base.checked},'cell')
const isBR=()=>model.value==='br'
const name=()=>model.selectedOptions[0].text
const unit=()=>isBR()?'mV':''
function captureText({model, params, metrics, upstroke: u, v}) {
  const br = model === 'br'
  const first = Math.round(u.start / u.sample)
  const offset = first + Math.round(params.width / u.sample)
  // The stored maximum comes from the S1 window. Preserve the earliest sample in a tie.
  const peakAt = v.indexOf(metrics.peak, first)
  const criterion = 'S₁ voltage criterion ' + (metrics.captured ? 'met (' : 'unmet (') +
    (br ? 'peak ' : 'normalized peak ') + (metrics.captured ? '> ' : '≤ ') + (br ? '0 mV).' : '0.5).')
  const time = (peakAt * u.sample).toFixed(1) + ' ms'
  const phase = peakAt < offset ? 'during the pulse' : peakAt === offset ? 'at pulse offset' : 'after the pulse'
  const timing = params.amplitude === 0 ? ' S₁ amplitude is zero. The first maximum occurs at ' + time + '.' :
    ' The sampled peak occurs ' + phase + ' (' + time + ').'
  const sodium = br && params.na === 0 ? ' Fast sodium conductance is zero.' : ''
  return criterion + timing + sodium + (metrics.captured ? ' This criterion alone cannot establish a regenerative response.' : '')
}
function upstrokeText({model, metrics, upstroke: u}) {
  const format = (rate, at) => rate.toFixed(3) + (model === 'br' ? ' mV/ms' : ' ms⁻¹') + ' at ' + at.toFixed(2) + ' ms'
  const warning = u.late ? 'Late upstroke. The strongest sampled rise before the S₁ peak falls outside the first 50 ms (' +
    format(u.lateMax, u.lateAt) + '). ' + (u.alternate === null ? 'Recovery is incomplete.' :
    'From that rise to the same 90% recovery at ' + u.recovery.toFixed(3) + ' ms, the duration is ' +
    u.alternate.toFixed(3) + ' ms. The reported APD90 of ' + metrics.apd.toFixed(3) + ' ms uses the original window.') : ''
  return {
    warning,
    sample: 'Trace (' + u.sample + ' ms) · ' + format(metrics.maxRate, u.sampledAt),
    step: 'Solver (' + u.step + ' ms) · ' + format(u.internalMax, u.internalAt),
    note: 'Both maxima include the stimulus and use the first 50 ms from S₁ onset. APD90 starts at the sample with the steepest upstroke in the first 50 ms after S₁ onset. A narrow upstroke can peak between stored samples, changing the order of slopes across settings.'
  }
}
function read(){
 if(!trace||mode!=='cell')return
 const t=+clock.value,j=Math.round(t*10),m=trace.metrics
 ap.cursor(t)
 get('apTime').textContent=num(t,1)+' ms'
 const voltage=v=>signed(v,isBR()?2:4)
 get('apMetrics').innerHTML=WB.stat(isBR()?'Voltage':'Normalized v',voltage(trace.v[j]),unit(),true)+
  WB.stat('Peak · S₁',voltage(m.peak),unit())+
  WB.stat('Max. sampled slope',num(m.maxRate,isBR()?1:3),isBR()?'mV/ms':'ms⁻¹')+WB.stat('APD90 · S₁',m.apd===null?'—':num(m.apd,1),m.apd===null?'':'ms')
 const current=isBR()?'µA/cm²':'ms⁻¹'
 const rows=[['Variable','Value','Unit'],['Stimulus',signed(trace.stim[j],5),current]]
 trace.ions.forEach((v,i)=>rows.push([(isBR()?['INa','Is','Ix1','IK1']:['Jin','Jout'])[i],signed(v[j],6),current]))
 trace.gates.forEach((v,i)=>rows.push([isBR()?['m','h','j','d','f','x1'][i]:'h',num(v[j],6),'1']))
 if(isBR())rows.push(['Intracellular Ca²⁺',num(trace.ca[j],8),'mM'])
 get('apRows').innerHTML=table(rows)
 rememberExperiment(urls())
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
 for(const id of ['saveAP','saveUpstroke','saveAPFig','linkAP','apClock'])get(id).disabled=!trace
 get('apSlope').hidden=!trace
 if(!trace){
  for(const id of ['apLate','apSample','apStep','apNote','apMetrics','apCaption','apRows','apTime','apGraph','cellLegend'])get(id).replaceChildren()
  return
 }
 clock.max=trace.duration
 const series=[{v:trace.v,dt:E.sample}]
 if(base.checked)series.push({v:reference.v,dt:E.sample,color:1,dash:'6 5',width:2})
 get('cellLegend').innerHTML=WB.line(name())+(base.checked?WB.line('Default · S₁ only',1,true):'')
 ap.paint({series,unit:unit()||'Normalized v',duration:trace.duration,pos:+clock.value,title:name()+' · action potential',pulses:p.second?[E.start,E.start+p.interval]:[E.start]})
 get('slopeStatus').textContent=''
 const m=trace.metrics, comparison=upstrokeText(trace)
 get('apLate').textContent=comparison.warning
 get('apSample').textContent=comparison.sample
 get('apStep').textContent=comparison.step
 get('apNote').textContent=comparison.note
 get('apCaption').textContent=captureText(trace)+(m.captured&&m.apd===null?' The trace did not reach 90% repolarization within the measurement window.':'')+(p.second?' S₂ at '+(E.start+p.interval)+' ms.':'')+(base.checked&&m.apd!==null?' APD90 change from default '+signed(m.apd-reference.metrics.apd,1)+' ms.':'')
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
get('slopeRecord').onclick=async()=>{
 const data=trace
 const bytes=new TextEncoder().encode(E.upstrokeCSV(data))
 const file='MULE-M-01-'+data.model+'-upstroke'
 const record={format:'MULE-M/01-upstroke/1',producer:'mule-m-science',version:websiteVersion,
   model:data.model==='br'?'Beeler–Reuter':'Mitchell–Schaeffer',
   source:'MULE-M 1.8.2 · Module 01 · Isolated cell',method:'S1, first 50 ms including stimulus',
   units:{time:'ms',slope:data.model==='br'?'mV/ms':'1/ms',amplitude:data.model==='br'?'µA/cm²':'1/ms'},
   parameters:data.params,sample_ms:data.upstroke.sample,step_ms:data.upstroke.step,
   file:file+'.csv',bytes:bytes.length,sha256:null}
 try{
   if(globalThis.crypto?.subtle){
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    record.sha256=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
   }
 }catch{}
 if(trace!==data||mode!=='cell')return
 download(file+'.json',JSON.stringify(record,null,2),'application/json')
 get('slopeStatus').textContent=record.sha256?'Record prepared with the CSV checksum.':'Record prepared. This browser could not calculate the checksum.'
}
get('saveUpstroke').onclick=()=>download('MULE-M-01-'+trace.model+'-upstroke.csv',E.upstrokeCSV(trace),'text/csv')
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
  rememberExperiment(window.profilePane.url())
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
addEventListener('hashchange',()=>{
 if(location.hash!=='#contact'&&location.hash!=='#main')show(true)
})
show(true)
})()
