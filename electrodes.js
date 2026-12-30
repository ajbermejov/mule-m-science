'use strict'
; (async()=>{
 const engine=await prepareThorax({scale:1.5})
 const E=leadEngine08(engine), ref=E.compute()
 const canvas=get('torso08'),ctx=canvas.getContext('2d')
 const clock=get('leadClock'),site=get('pickSite'),node=get('pickNode'),lead=get('pickLead'),layer=get('layer08')
 const picker=get('picker08'),reposition=get('reposition08'),trialInput=get('trialNode08')
 const adjacent=get('adjacent08'),place=get('place08'),reading=get('reading08')
 let trial=null
 const graph=WB.plot('leadGraph',t=>{clock.value=Math.round(t);scrub()})
 let frame,drag,changed={},now=ref,yaw=0,pitch=0,zoom=100,pending=0
 // These settings belong to module 05. Module 08 only edits physical sites.
 const form=get('form08'),note=form.parentElement.querySelector('.note'),defaultNote=note.textContent
 let connection={}
 const at=()=>clock.valueAsNumber
 const positions=()=>({...E.defaults,...changed})
 const coordinates=()=>E.sites.map(s=>[s,positions()[s],E.defaults[s],...E.point(positions()[s])])
 const url=()=>localLink({site:site.value,...changed,lead:lead.value,at:at(),yaw,pitch,zoom,layer:layer.value,...connection},'setup')
 const persist=()=>{
  rememberExperiment(url())
  const params=new URLSearchParams({...changed,lead:lead.value,at:at()})
  if(connection.reference05)params.set('reference',connection.reference05)
  if(connection.swap05)params.set('swap','1')
  form.href='formation.html#formation?'+params
  get('back08').href='signals.html#thorax?'+new URLSearchParams({thorax:lead.value,t08:at(),yaw08:yaw,tilt08:pitch,zoom08:zoom,map08:layer.value})
 }
 const active=()=>positions()[site.value]
 function notice(){
  const name=site.value,id=active()
  const msg=name+' at '+id+' · '+(changed[name]!==undefined?'standard '+E.defaults[name]:'standard site')
  const status=msg+(name==='RL'?' · RL does not enter the lead equations.':layer.value==='inside'?' · Choose a skin view to see the electrode.':!frame.visible(id)?' · Outside view. Rotate the torso.':'')
  if(get('siteNotice').textContent!==status)get('siteNotice').textContent=status
  get('undoSite').disabled=!Object.prototype.hasOwnProperty.call(changed,name)
  get('allSites').disabled=!Object.keys(changed).length
 }
 function nearby(id){
  const origin=new Option('Near '+id,'')
  origin.disabled=true
  adjacent.replaceChildren(origin,...engine.electrodeField.neighbors(id).map(n=>new Option(n,n)))
  adjacent.value=''
 }
 function clearTrial(message='Choose an adjacent node or enter a number. Press Enter to preview or Escape to cancel.'){
  trial=null
  trialInput.removeAttribute('aria-invalid')
  place.disabled=true
  place.classList.remove('primary')
  reading.textContent=message
 }
 function showPicker(open){
  WB.error('')
  picker.hidden=!open
  get('directNode08').hidden=get('applySite').hidden=open
  get('placement08').classList.toggle('exploring',open)
  reposition.setAttribute('aria-expanded',String(open))
  reposition.textContent=open?'Cancel':'Reposition'
  clearTrial()
  if(open){
   picker.setAttribute('aria-label','Reposition '+site.value)
   place.textContent='Place '+site.value
   trialInput.value=active()
   nearby(active())
  }
 }
 function cancelTrial(){
  showPicker(false)
  paint()
  reposition.focus()
 }
 function previewNode(){
  WB.error('')
  const raw=trialInput.value.trim()
  const id=/^\d+$/.test(raw)?Number(raw):null
  if(!E.nodes.includes(id)){
   clearTrial('Enter a valid KCL 01 skin node or choose an adjacent node.')
   trialInput.setAttribute('aria-invalid','true')
  }else{
   trialInput.removeAttribute('aria-invalid')
   trialInput.value=trial=id
   nearby(id)
  }
  paint()
 }
 function showTrial(){
  const occupied=Object.entries(positions()).find(([,id])=>id===trial)
  const visible=layer.value!=='inside'&&frame.visible(trial)
  const point=E.point(trial).map(n=>num(n,2)).join(', ')
  const status='Preview · Node '+trial+' at '+frame.time+' ms · (x, y, z) = ('+point+') mm · '+
   signed(frame.potential(trial),4)+' mV relative to the area-weighted mean skin potential.'+
   (occupied?(trial===active()?' Current position.':' '+occupied[0]+' already occupies this node.'):'')+
   (visible?'':layer.value==='inside'?' Choose a skin view to see this node.':' Outside view. Rotate the torso.')
  if(reading.textContent!==status)reading.textContent=status
  place.disabled=!!occupied
  place.classList.toggle('primary',!occupied)
  if(!visible||trial===active())return
  const r=frame.width*.019
  ctx.save()
  ctx.beginPath();ctx.arc(frame.x[trial],frame.y[trial],r,0,Math.PI*2)
  ctx.lineWidth=r*.52;ctx.strokeStyle='#102a43';ctx.stroke()
  ctx.lineWidth=r*.24;ctx.strokeStyle='white';ctx.setLineDash([r*.52,r*.27]);ctx.stroke()
  ctx.restore()
 }
 function paint(preview=false){
  const angle=Math.PI/180
  frame=engine.draw({time:at(),yaw:yaw*angle,pitch:pitch*angle,zoom:zoom/100,mode:layer.value,limit:0,opacity:.5,contours:true,atlas:true,preview})
  const {width:w,height:h,x,y}=frame
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.putImageData(new ImageData(frame.pixels,w,h),0,0)
  const pose=(!pitch&&({0:'Anterior',90:'Left lateral',180:'Posterior',270:'Right lateral'})[yaw])||yaw+'° / '+pitch+'°'
  get('mapPose').textContent=pose+' · '+at()+' ms'+(zoom!==100?' · '+zoom+'%':'')
  get('low08').textContent='−'+frame.limit.toFixed(2)
  get('high08').textContent='+'+frame.limit.toFixed(2)+' mV'
  get('skinKey').hidden=layer.value==='inside'
  get('muscleKey').hidden=layer.value==='skin'
  canvas.setAttribute('aria-label','KCL 01 · '+get('mapPose').textContent+' · '+site.value+' at node '+active()+'. Use arrow keys to rotate, plus and minus to zoom.')
  if(layer.value!=='inside'){
   ctx.textAlign='center';ctx.textBaseline='middle'
   const order=[...E.sites.filter(s=>s!==site.value),site.value]
   for(const s of order){
    const id=positions()[s],selected=s===site.value,r=w*(selected?.031:.023)
    if(!frame.visible(id))continue
    ctx.beginPath();ctx.arc(x[id],y[id],r,0,Math.PI*2)
    ctx.fillStyle=selected?'#ffcd54':changed[s]!==undefined?'#00625f':'#0b1c2f'
    ctx.fill();ctx.strokeStyle=selected?'#231505':'#fff';ctx.lineWidth=r*.11;ctx.stroke()
    ctx.fillStyle=selected?'#0c1827':'white'
    ctx.font='600 '+r*(s.startsWith('C')?1.12:.9)+'px Plex,Arial'
    ctx.fillText(s.replace(/^C/,''),x[id],y[id]+r*.03)
   }
  }
  if(trial!==null)showTrial()
  notice()
  if(!preview)persist()
 }
 function metric(){
  const l=lead.value,t=at(),v=now[l][t],b=ref[l][t]
  graph.cursor(t)
  get('quickLead').textContent='Lead '+l+' · '+signed(v)+' mV ↓'
  get('leadTime').textContent=t+' ms'
  get('leadMetrics').innerHTML=WB.stat('Current · '+l,signed(v),'mV',true)+WB.stat('Standard',signed(b),'mV')+WB.stat('Difference',signed(v-b),'mV')
  get('tabTitle').textContent='Leads at '+t+' ms · mV'
  get('tabECG').innerHTML=table([['Lead','Current','Standard','Difference'],...E.leads.map(k=>[k,...[now[k][t],ref[k][t],now[k][t]-ref[k][t]].map(z=>signed(z,6))])])
 }
 function chart(){
  const l=lead.value
  const lines=[{v:now[l],dt:1}]
  const same=now[l].every((v,i)=>Math.abs(v-ref[l][i])<1e-12)
  if(!same)lines.push({v:ref[l],dt:1,color:1,dash:'6 5',width:2})
  get('legend08').innerHTML=same?WB.line('Current and standard waveforms overlap'):WB.line('Current placement')+WB.line('Standard',1,true)
  graph.paint({series:lines,unit:'mV',duration:700,pos:at(),title:'Lead '+l+' · current and standard electrode placement'})
  metric()
 }
 function scrub(){
  cancelAnimationFrame(pending)
  pending=requestAnimationFrame(()=>{metric();paint()})
 }
 function setSites(changes){
  WB.error('')
  try{
   const next=E.configuration(changes),data=E.compute(next)
   changed=next;now=data
  }catch(e){WB.error(e instanceof RangeError?e.message:'Unable to calculate this placement. The previous recording is still shown.');return}
  if(!picker.hidden)showPicker(false)
  node.value=active()
  get('tabSites').innerHTML=table([['Site','Node','Standard','x (mm)','y (mm)','z (mm)'],...coordinates().map(r=>[...r.slice(0,3),...r.slice(3).map(n=>num(n,2))])])
  chart();paint()
 }
 function move(id){
  if(!Number.isInteger(id)||!E.nodes.includes(id)){
   WB.error('Enter a valid KCL 01 skin node or select one on the torso. The placement is unchanged.');return
  }
  setSites({...changed,[site.value]:id})
 }
 function restore(read){
  cancelAnimationFrame(pending)
  let changes={},invalid=false
  site.value=read?allowed('site',E.sites,'LL'):'LL'
  lead.value=read?allowed('lead',E.leads,'II'):'II'
  layer.value=read?allowed('layer',['skin','fusion','inside'],'fusion'):'fusion'
  clock.value=read?WB.value('at',0,700,202):202
  yaw=read?WB.value('yaw',0,359,0):0
  pitch=read?WB.value('pitch',-85,85,0):0
  zoom=read?WB.value('zoom',70,210,100):100
  if(read){
   connection={}
   const reference=allowed('reference05',['WCT','RL'],null)
   if(reference)connection.reference05=reference
   if(single('swap05')==='1')connection.swap05=1
   note.textContent=reference||connection.swap05?'Module 08 uses the standard arm connections and skin mean. Module 05 retains its connection settings.':defaultNote
   for(const k of E.sites)if(searchState().has(k))changes[k]=WB.value(k,0,17317,-1)
   try{changes=E.configuration(changes)}catch{changes={};invalid=true}
  }
  setSites(changes)
  if(invalid)WB.error('Invalid or overlapping electrode sites in this link. Standard sites were restored.')
 }
 function rotate(y,p,z,preview=false){
  yaw=(Math.round(y)%360+360)%360;pitch=WB.clamp(Math.round(p),-85,85);zoom=WB.clamp(z,70,210)
  paint(preview)
 }
 canvas.tabIndex=0
 canvas.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return
  drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>4)drag.moved=true
  if(drag.moved)rotate(drag.yaw+dx*.6,drag.pitch-dy*.5,zoom,true)
 }
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{if(drag){drag=null;paint()}}
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const moved=drag.moved;drag=null
  if(moved){paint();return}
  if(layer.value==='inside'){WB.error('Select Skin or Skin + heart to place an electrode by clicking the torso.');return}
  const r=canvas.getBoundingClientRect()
  move(E.pick(frame,(e.clientX-r.left)*frame.width/r.width,(e.clientY-r.top)*frame.height/r.height))
 }
 canvas.onkeydown=e=>{
  const delta={ArrowLeft:[-15,0,0],ArrowRight:[15,0,0],ArrowUp:[0,10,0],ArrowDown:[0,-10,0],'+':[0,0,10],'-':[0,0,-10]}[e.key]
  if(!delta)return
  e.preventDefault();rotate(yaw+delta[0],pitch+delta[1],zoom+delta[2])
 }
 get('left08').onclick=()=>rotate(yaw-15,pitch,zoom)
 get('right08').onclick=()=>rotate(yaw+15,pitch,zoom)
 get('out08').onclick=()=>rotate(yaw,pitch,zoom-10)
 get('in08').onclick=()=>rotate(yaw,pitch,zoom+10)
 get('front08').onclick=()=>rotate(0,0,100)
 reposition.onclick=e=>{
  if(!picker.hidden){cancelTrial();return}
  showPicker(true)
  if(!e.detail){trialInput.focus();trialInput.select()}
 }
 trialInput.oninput=()=>{
  const hadTrial=trial!==null
  clearTrial()
  adjacent.value=[...adjacent.options].some(o=>o.value===trialInput.value)?trialInput.value:''
  if(hadTrial)paint()
 }
 adjacent.onchange=()=>{
  if(!adjacent.value)return
  trialInput.value=adjacent.value
  trialInput.oninput()
 }
 trialInput.onkeydown=adjacent.onkeydown=e=>{
  if(e.key==='Enter'&&!e.altKey&&!e.isComposing&&
     (e.currentTarget===trialInput||adjacent.value)){e.preventDefault();previewNode()}
 }
 get('setupReady').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!picker.hidden&&!e.isComposing){e.preventDefault();cancelTrial()}
 })
 get('preview08').onclick=previewNode
 place.onclick=()=>{
  if(trial===null||place.disabled)return
  move(trial)
  if(picker.hidden)reposition.focus()
 }
 get('applySite').onclick=()=>move(/^\d{1,5}$/.test(node.value.trim())?Number(node.value.trim()):null)
 node.onkeydown=e=>{if(e.key==='Enter')get('applySite').click()}
 get('undoSite').onclick=()=>move(E.defaults[site.value])
 for(const [id,n] of [['try1',4466],['try2',8455]])get(id).onclick=()=>{
  if(!picker.hidden)showPicker(false)
  site.value='LL';node.value=active();paint();move(n)
 }
 get('allSites').onclick=()=>setSites({})
 get('resetSites').onclick=()=>restore(false)
 clock.oninput=scrub
 site.onchange=()=>{WB.error('');node.value=active();if(!picker.hidden)showPicker(true);paint()}
 lead.onchange=()=>{chart();persist()}
 layer.onchange=()=>{WB.error('');paint()}
 get('link08').onclick=()=>clip(sharePath(url()),get('msg08'))
 get('fig08').onclick=()=>graph.save('MULE-M-08-'+lead.value+'.svg','MULE-M 1.8.2 · KCL 01 · Qian and Bishop (2022), adapted, CC BY 4.0 · doi:10.5281/zenodo.7253863 · Lead '+lead.value+' · Blue current, dashed orange standard where distinct · '+E.sites.map(k=>k+' '+positions()[k]).join(' · '))
 get('nodes08').onclick=()=>download('MULE-M-08-sites.csv',linesCSV([['electrode','node','standard_node','x_mm','y_mm','z_mm'],...coordinates()]),'text/csv')
 get('export08').onclick=()=>{
  const ids=E.positions(changed)
  const rows=[['t_ms',...E.columns.map(k=>k+'_mV'),...E.leads.map(k=>'ref_'+k+'_mV'),...E.sites.map(k=>k+'_node')]]
  for(let i=0;i<701;i++)rows.push([i,...E.columns.map(k=>now[k][i]),...E.leads.map(k=>ref[k][i]),...ids])
  download('MULE-M-08-KCL01.csv',linesCSV(rows),'text/csv')
 }
 WB.picker('pickLead',E.leads);WB.picker('pickSite',E.sites)
 get('navLeads').setAttribute('aria-current','page')
 get('mapWait').hidden=true
 get('setupReady').hidden=false
 restore(true)
 addEventListener('hashchange',()=>{if(!location.hash||/^#setup(?:\?|$)/.test(location.hash))restore(true)})
})().catch(e=>{
 get('mapWait').hidden=true;get('setupReady').hidden=true
 WB.error('The KCL 01 torso could not be calculated. Check the local files and reload this page.')
 console.error(e)
})
