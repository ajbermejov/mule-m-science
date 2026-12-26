'use strict'
const coordinates={RA:[364,180],LA:[769,174],RL:[372,582],LL:[758,589],C1:[528,309],C2:[602,308],C3:[671,351],C4:[715,394],C5:[801,394],C6:[866,394]}
const poles={I:['LA','RA'],II:['LL','RA'],III:['LL','LA'],aVR:['RA','LA','LL'],aVL:['LA','RA','LL'],aVF:['LL','RA','LA']}
for(let i=1;i<=6;i++)poles['V'+i]=['C'+i,'RA','LA','LL']
const names={RA:'right arm',LA:'left arm',LL:'left leg'}
const mini=allNodes('[data-channel]')
const chosen=()=>get('channel').value
let boot=true
function homeState(){
 const mode=document.querySelector('[data-angle][aria-pressed=true]')
 return {thorax:chosen(),scale:get('fixedScale').checked?'fixed':'fit',lead:get('lead').value,ms:get('instant').value,rotate:get('turn').value,mesh:get('wire').getAttribute('aria-pressed')==='true'?1:0,view:mode?.dataset.angle||1}
}
function storeState(){
 if(boot)return
 let id=location.hash.slice(1).split('?')[0];if(!get(id))id=''
 remember(localLink(homeState(),id))
}
const saveReader=storeState
const presentation=get('projection')
const projecting=()=>!presentation.hidden
const leadButtons=[]
function syncPresentation(key){
 if(!projecting())return
 for(const b of leadButtons)b.setAttribute('aria-pressed',String(b.value===key))
 get('predictLead').textContent='At 202 ms, how would you calculate the voltage in lead '+key+'?'
}
function setAnswer(visible){
 get('equation').hidden=!visible
 get('predictLead').hidden=visible
 get('answerToggle').textContent=visible?'Hide calculation':'Show calculation'
 get('answerToggle').setAttribute('aria-expanded',String(visible))
}
function renderLead(){
 const signal=get('large'),active=projecting()
 const width=signal.clientWidth
 return active?Math.min(570,width):width
}
function preparePresentation(){
 const enter=get('project'),panel=get('case08'),home=panel.parentNode,after=panel.nextSibling
 const full=get('screenToggle'),leave=get('leaveProject'),stage=get('projectDisplay')
 const fullNow=()=>document.fullscreenElement===presentation
 let disabled=[],scrollY=0
 const updateFull=()=>{
  const active=fullNow()
  full.textContent=active?'Exit full screen':'Full screen'
  full.setAttribute('aria-pressed',String(active))
  if(projecting())presentation.scrollTop=0
 }
 const choose=(button)=>{
  selectTrace(button.value)
  if(matchMedia('(max-width:760px)').matches){
   get('channel').focus({preventScroll:true})
   get('channel').scrollIntoView({block:'start'})
  }
 }
 for(const key of Object.keys(poles)){
  const b=document.createElement('button')
  b.type='button';b.value=key;b.textContent=key
  b.setAttribute('aria-label','Lead '+key)
  b.onclick=()=>choose(b)
  b.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   const i=leadButtons.indexOf(b),n=leadButtons.length
   const step=matchMedia('(max-width:540px)').matches?4:matchMedia('(max-width:900px)').matches?6:12
   const diff={ArrowLeft:-1,ArrowRight:1,ArrowDown:step===12?1:step,ArrowUp:step===12?-1:-step,Home:-i,End:n-i-1}[e.key]
   if(diff===undefined)return
   e.preventDefault()
   const dest=leadButtons[(i+diff+n)%n]
   dest.focus()
   if(!matchMedia('(max-width:760px)').matches)selectTrace(dest.value)
  }
  leadButtons.push(b)
  get('projectControls').append(b)
 }
 enter.hidden=false
 enter.onclick=()=>{
  if(projecting()||document.body.classList.contains('maxOn'))return
  scrollY=window.scrollY
  if(get('play').getAttribute('aria-label')==='Pause')get('play').click()
  disabled=Array.from(document.body.children).filter(el=>el!==presentation&&!el.inert)
  disabled.forEach(el=>el.inert=true)
  presentation.hidden=false
  document.documentElement.classList.add('presentFigure')
  stage.prepend(panel)
  selectTrace(chosen())
  updateFull()
  presentation.scrollTop=0
  get('answerToggle').focus({preventScroll:true})
 }
 function end(){
  if(!projecting())return
  if(fullNow())document.exitFullscreen().catch(()=>{})
  presentation.hidden=true
  setAnswer(true)
  home.insertBefore(panel,after)
  document.documentElement.classList.remove('presentFigure')
  disabled.forEach(el=>el.inert=false)
  selectTrace(chosen())
  enter.focus({preventScroll:true})
  window.scrollTo(0,scrollY)
 }
 leave.onclick=async()=>{
  if(fullNow()){
   try{await document.exitFullscreen()}
   catch{if(fullNow()){get('projectMessage').textContent='Exit full screen with Escape, then close the presentation.';return}}
  }
  end()
 }
 get('answerToggle').onclick=()=>{
  setAnswer(get('equation').hidden)
  selectTrace(chosen())
  revealReading()
 }
 if(document.fullscreenEnabled&&presentation.requestFullscreen){
  full.hidden=false
  full.onclick=async()=>{
   try{
    if(fullNow())await document.exitFullscreen()
    else await presentation.requestFullscreen()
   }catch{full.hidden=true;leave.focus();get('projectMessage').textContent='Full screen is unavailable. Presentation mode remains active.'}
  }
  document.addEventListener('fullscreenchange',updateFull)
 }
 presentation.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(!e.defaultPrevented&&!fullNow()){e.preventDefault();end()}
   return
  }
  if(e.key!=='Tab')return
  const first=get('answerToggle'),last=leadButtons.at(-1)
  if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
 })

 window.addEventListener('pagehide',end)
}
preparePresentation()

function revealReading(){
 if(matchMedia('(max-width:760px)').matches)get('channel').scrollIntoView({block:'start'})
}

function drawThorax(key,plus,minus){
 let desc='Anterior torso at 202 ms. '+plus+' is positive. Reference electrodes: '+minus.join(', ')+'.'
 let frame='<svg viewBox="214 0 699 764" xmlns="http://www.w3.org/2000/svg" aria-label="'+desc+'" role="img"><image x="0" y="0" width="1118" height="764" href="kcl08.png"/>'
 for(let [n,[x,y]] of Object.entries(coordinates)){
 const hi=plus===n,ref=minus.includes(n),c=hi?'#0040bd':ref?'#006760':'#07182c'
 frame+='<g transform="translate('+x+' '+y+')"><circle r="30" fill="'+c+'" stroke="white" stroke-width="'+(hi||ref?5:2)+'"/><text y="10" fill="white" text-anchor="middle" font-family="Arial" font-size="29" font-weight="bold">'+n+'</text>'
 if(hi||ref){
 let dy=n==='C3'? -46:(n==='C1'||n==='C2'?-48:47)
 frame+='<rect x="-21" y="'+(dy-20)+'" width="42" height="40" fill="white"/><text text-anchor="middle" y="'+(dy+13)+'" font-size="44" font-weight="bold" fill="'+c+'">'+(hi?'+':'−')+'</text>'
 }
 frame+='</g>'
 }
 get('scene').innerHTML=frame+'</svg>'
}
function selectTrace(key){
 if(!Object.hasOwn(poles,key))return
 get('channel').value=key
 syncPresentation(key)
 const [p,...m]=poles[key],a=torso[key],n=a[202],r=m.reduce((s,j)=>s+torso[j][202],0)/m.length
 const ref=m.length===1?m[0]:m.length===2?'('+m.join(' + ')+') / 2':'WCT'
 drawThorax(key,p,m)
 get('formula08').textContent=key+' = '+p+' − '+ref+' = '+signed(n)+' mV'
 get('operands').textContent=[p,...m].map(j=>j+' '+signed(torso[j][202],4)).join('    ')+(m.length>1?'    '+(m.length===2?'Mean':'WCT')+' '+signed(r,4):'')+' mV'
 let note=m.length===1?'The positive electrode is on the '+names[p]+'. The reference is the '+names[m[0]]+'.':m.length===2?'The '+names[p]+' potential is measured relative to the mean of the other two limb potentials.':'The reference is the Wilson central terminal (WCT), the mean of RA, LA, and LL. '+p+' is the chest electrode.'
 get('meaning08').textContent=note+(key==='II'?' Which electrode do leads II and III share?':key==='III'?' Lead II shares LL but uses RA as its reference.':'')
 for(let b of mini)b.setAttribute('aria-pressed',String(b.dataset.channel===key))
 const fixed=get('fixedScale').checked
 const limit=fixed?3:Math.ceil(Math.max(...a.map(Math.abs))*10)/10
 const scaleText=(fixed?'Fixed range for all leads':'Range fitted to '+key)+' (±'+num(limit,1)+' mV)'
 get('gain').textContent=scaleText
 let svg=curve({a,range:limit,pos:202,wide:renderLead(),name:'Lead '+key+' at 202 ms'+(get('equation').hidden?'':', '+signed(n)+' mV')+'. Simulation. '+scaleText})
 get('large').innerHTML=svg
 setFigure({id:'MULE-M-F1-'+key,title:'Figure 1. Simulated lead '+key,origin:'Simulation. MULE-M module 08, KCL 01, Qian and Bishop (CC BY 4.0), adapted by MULE-M.',desc:'Sinus rhythm with lungs, 1 ms sampling. '+get('formula08').textContent+' at 202 ms. '+note+' '+scaleText+'. Values are rounded for display.',svg,link:()=>localLink(homeState(),'thorax'),data:[['Time (ms)',...[p,...m].map(j=>j+' (mV)'), 'Reference (mV)',key+' (mV)'],...a.map((v,i)=>[i,...[p,...m].map(j=>torso[j][i]),m.reduce((s,j)=>s+torso[j][i],0)/m.length,v])]})
 storeState()
}
for(let b of mini){
 let k=b.dataset.channel,t=torso[k],x=202*200/700
 let y=v=>54-v*18
 b.innerHTML='<span><b>'+k+'</b>'+signed(t[202])+' mV</span><svg aria-hidden="true" viewBox="0 0 200 108"><path stroke="#d3e2f0" stroke-width="1" d="'+Array.from({length:8},(_,i)=>'M'+i*200/7+' 0v108').join(' ')+Array.from({length:7},(_,i)=>'M0 '+i*18+'h200').join(' ')+'"/><path stroke="#5f748d" d="M0 54h200"/><polyline fill="none" stroke="#0040bd" stroke-width="1.7" vector-effect="non-scaling-stroke" points="'+t.map((v,i)=>(i*200/700).toFixed(2)+','+y(v).toFixed(3)).join(' ')+'"/><path stroke="#b43900" stroke-width="1.7" d="M'+x+' 0v108"/><circle cx="'+x+'" cy="'+y(t[202])+'" r="4.8" fill="#b43900" stroke="white"/></svg>'
 b.onclick=()=>{selectTrace(k);if(matchMedia('(max-width:1180px)').matches){get('channel').focus({preventScroll:true});get('channel').scrollIntoView({block:'start'})}}
}
get('fixedScale').checked=single('scale')==='fixed'
get('fixedScale').onchange=()=>selectTrace(chosen())
for(const [i,button] of mini.entries())button.addEventListener('keydown',e=>{
 const n=matchMedia('(max-width:760px)').matches?2:4
 const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:n,ArrowUp:-n,Home:-i,End:mini.length-1-i}[e.key]
 if(delta===undefined||e.metaKey||e.altKey||e.ctrlKey)return
 e.preventDefault()
 let target=mini[(i+delta+mini.length)%mini.length]
 target.focus()
 if(!matchMedia('(max-width:1180px)').matches)selectTrace(target.dataset.channel)
})
get('channel').onchange=()=>{selectTrace(chosen());revealReading()}
get('allLeads').onclick=()=>{let open=get('leads08').classList.toggle('open');get('allLeads').textContent=open?'Hide lead overview':'Show all 12 leads';get('allLeads').setAttribute('aria-expanded',open)}
selectTrace(allowed('thorax',Object.keys(poles),'II'))
let resizeFrame
function scaleToViewport(){
 cancelAnimationFrame(resizeFrame)
 resizeFrame=requestAnimationFrame(()=>{
  const signal=get('large').querySelector('svg')
  const width=Math.min(1180,Math.max(272,renderLead()))
  if(signal&&Number(signal.getAttribute('width'))!==width)selectTrace(chosen())
 })
}
window.addEventListener('resize',scaleToViewport)
document.addEventListener('fullscreenchange',scaleToViewport)
document.querySelector('[data-do="enlarge"]').addEventListener('click',scaleToViewport)
document.fonts.ready.then(scaleToViewport)
get('saveBeat').onclick=()=>clip(sharePath(localLink(homeState(),'model10')),get('beatMsg'))
window.addEventListener('load',()=>{boot=false;storeState()})
