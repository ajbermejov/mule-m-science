'use strict'
;(()=>{
 let E,ecg,cell,s,signals,rows,grid
 const p=id=>get('prof'+id)
 const points=[0,1,2]
 const defaults=()=>({zone:'whole',background:0,active:0,visible:[true,true,true],lead:'V1',clock:340,kind:'abs',A:300,B:400,zoom:true,grid:false})
 function read(){
  const active=WB.value('active',0,2,0),mask=single('visible')
  const visible=points.map(i=>!/^[01]{3}$/.test(mask)||mask[i]==='1'||i===active)
  const zoom=single('zoom')!=='0'
  return {zone:allowed('zone',['whole','0','1','2'],'whole'),background:WB.value('background',0,2,0),
   active,visible,lead:allowed('lead',E.leads,'V1'),clock:WB.value('clock',zoom?180:0,zoom?560:600,340,2),
   kind:allowed('kind',['abs','pos','neg'],'abs'),A:WB.value('A',180,560,300,2),B:WB.value('B',180,560,400,2),zoom,grid:single('grid')==='1'}
 }
 function url(){
  return s?localLink({...s,visible:s.visible.map(Number).join(''),zoom:Number(s.zoom),grid:Number(s.grid)},'profiles'):localLink({},'profiles')
 }
 const visible=()=>points.filter(i=>s.visible[i])
 const label=i=>E.profiles[i].short
 const voltage=x=>signed(x,2)
 const error={absent:'Absent',tie:'Ambiguous',edge:'At edge'}
 const width=x=>x===null?'—':num(x,2)
 const leadIndex=()=>E.leads.indexOf(s.lead)
 const leadSignal=i=>signals[i].lead_uV[leadIndex()]
 const start=()=>s.zoom?180:0
 const end=()=>s.zoom?560:600
 const region=()=>p('Zone').selectedOptions[0].textContent+(s.zone==='whole'?'':' · Background '+label(s.background))
 const showTime=(id,value)=>{p(id).textContent=value+' ms'}
 function series(i,values,dt){
  return {v:values,dt,color:i,dash:['','7 4','2 4'][i],width:i===s.active?3:2}
 }
 function drawECG(){
  const lo=start(),hi=end()
  ecg.paint({unit:'µV',title:'Simulated lead '+s.lead+', '+region()+', '+lo+' to '+hi+' ms, cursor A at '+s.A+' ms, cursor B at '+s.B+' ms',
   cursors:[s.A-lo,s.B-lo],offset:lo,duration:hi-lo,pos:s.clock-lo,interval:[Math.min(s.A,s.B)-lo,Math.max(s.A,s.B)-lo],
   series:visible().map(i=>series(i,leadSignal(i).slice(lo/2,hi/2+1),2))})
 }
 function drawCells(plot=cell){
  const point=E.cellAt(s.active,s.clock)
  plot.paint({unit:'mV',duration:600,pos:Math.max(point.time,0),title:'Membrane voltage from stimulus onset',
   series:visible().map(i=>series(i,E.profiles[i].vm_mV,.1))})
  if(plot===cell)p('CellLegend').innerHTML=visible().map(i=>WB.line(label(i),i,i>0)).join('')
 }
 function cursor(){
  p('Clock').value=s.clock
  showTime('Time',s.clock)
  const i=s.active,r=rows[i],x=E.cellAt(i,s.clock),k=s.clock/2
  if(s.grid)grid.cursor()
  ecg.cursor(s.clock-start())
  cell.cursor(Math.max(0,x.time))
  cell.showCursor(x.value!==null)
  p('Vm').textContent=label(i)+' · '+(x.value===null?'Before stimulus':voltage(x.value)+' mV at '+num(x.time,2)+' ms')
  p('Legend').innerHTML=visible().map(j=>WB.line(label(j)+' '+voltage(leadSignal(j)[k])+' µV',j,j>0)).join('')
  p('Metrics').innerHTML=WB.stat(label(i)+' · '+s.lead,voltage(leadSignal(i)[k]),'µV',true)+
   WB.stat('T peak',r.peak.error?error[r.peak.error]:voltage(r.peak.value),r.peak.error?'':'µV')+
   WB.stat('Peak time',r.peak.error?'—':r.peak.time,r.peak.error?'':'ms')+
   WB.stat('APD90',num(E.profiles[i].metrics.APD90,2),'ms')
 }
 const pairs=[[1,0],[2,0],[2,1]]
 const visiblePairs=()=>pairs.filter(([i,j])=>s.visible[i]&&s.visible[j])
 function difference(results,i,j){
  const a=results[i].peak,b=results[j].peak
  const defined=!a.error&&!b.error
  return {
   value:defined?a.value-b.value:null,time:defined?a.time-b.time:null,
   duration:E.profiles[i].metrics.APD90-E.profiles[j].metrics.APD90,
   status:a.error||b.error?[a.error||'ok',b.error||'ok'].join(' / '):a.value*b.value<0?'opposite polarity':'ok'
  }
 }
 function comparisons(){
  const shown=visiblePairs()
  p('DifferenceTitle').textContent=shown.length?'Pairwise differences · '+s.lead:'Select two or more profiles to compare peaks.'
  p('Differences').hidden=!shown.length
  p('Differences').innerHTML=shown.length?table([
   ['Profiles','Δ peak (µV)','Δ peak time (ms)','Δ APD90 (ms)','Peak polarity'],
   ...shown.map(([i,j])=>{
    const d=difference(rows,i,j)
    return [label(i)+' − '+label(j),d.value===null?'—':voltage(d.value),
     d.time===null?'—':signed(d.time,0),signed(d.duration,2),
     d.value===null?'—':d.status==='opposite polarity'?'Opposite':'Same']
   })
  ]):''
  p('Twelve').hidden=!shown.length
  if(p('Twelve').open)allDifferences()
 }
 function allDifferences(){
  const shown=visiblePairs()
  if(!shown.length||!p('Twelve').open)return
  p('AllDifferences').innerHTML=peakTable(shown)
 }
 function peakTable(shown){
  const headers=shown.map(([i,j])=>label(i)+' − '+label(j))
  const values=E.leads.map((lead,k)=>{
   const results=signals.map(v=>E.measure(v.lead_uV[k],s.kind,s.A,s.B))
   if(!shown.length){
    const peak=results[s.active].peak
    return [lead,peak.error?error[peak.error]:voltage(peak.value),peak.error?'—':peak.time]
   }
   return [lead,...shown.flatMap(([i,j])=>{
    const d=difference(results,i,j)
    return d.value===null?['—','—']:[voltage(d.value)+(d.status==='opposite polarity'?' ▲':''),signed(d.time,0)]
   })]
  })
  if(!shown.length)return table([['Lead','Peak (µV)','Time (ms)'],...values])
  return table([['Lead',...headers.flatMap(name=>[name+' (µV)',name+' (ms)'])],...values])
 }
 function setupReport(){
  const report=p('Report'),plot=WB.plot('profPrintCell',()=>{})
  function prepare(){
   if(get('profileView').hidden||!signals)return
   const shown=visible(),compared=visiblePairs()
   p('PrintRegion').textContent=region()+' · '+p('Distribution').textContent
   p('PrintLegend').innerHTML=shown.map(i=>WB.line(label(i),i,i>0)).join('')
   p('PrintCursor').textContent='ECG cursor · '+label(s.active)+' at '+s.clock+' ms'
   p('PrintLead').textContent='Lead '+s.lead+' · T-wave measurements'
   p('PrintValues').replaceChildren(p('Table').firstElementChild.cloneNode(true))
   p('PrintAB').textContent='A at '+s.A+' ms · B at '+s.B+' ms · Peak window 180–560 ms'
   p('PrintTitle').textContent=compared.length?'T-wave peak differences':'T-wave peaks · '+label(s.active)
   p('PrintCriterion').textContent=p('Kind').selectedOptions[0].textContent+' · 180–560 ms'
   p('PrintPeaks').innerHTML=peakTable(compared)
   p('PrintNote').textContent=(compared.length?'▲ marks opposite polarities. Peak times may refer to different lobes. ':'')+
    'A dash indicates an unavailable measurement. Peak timing and APD90 describe different events.'
   grid.print()
   // Give the plot a fixed paper width even before the print styles take effect.
   report.classList.add('preparing')
   try{
    drawCells(plot)
    plot.showCursor(E.cellAt(s.active,s.clock).value!==null)
   }finally{report.classList.remove('preparing')}
  }
  window.addEventListener('beforeprint',prepare)
  window.matchMedia('print').addEventListener('change',e=>{if(e.matches)prepare()})
  p('Print').onclick=()=>window.print()
 }
 function comparisonCSV(){
  const data=[['Lead','Profile 1','Profile 2','Peak 1 (µV)','Peak 2 (µV)','Peak 1 time (ms)','Peak 2 time (ms)',
   'APD90 1 (ms)','APD90 2 (ms)','Peak 1 minus 2 (µV)','Peak time 1 minus 2 (ms)','APD90 1 minus 2 (ms)',
   'Status','Criterion','Window (ms)','Region','Background','Source','Method','KCL 01','ORd CellML']]
  E.leads.forEach((lead,k)=>{
   const results=signals.map(v=>E.measure(v.lead_uV[k],s.kind,s.A,s.B))
   for(const [i,j] of pairs){
    const a=results[i].peak,b=results[j].peak,d=difference(results,i,j)
    data.push([lead,label(i),label(j),a.value??'',b.value??'',a.time??'',b.time??'',
     E.profiles[i].metrics.APD90,E.profiles[j].metrics.APD90,d.value??'',d.time??'',d.duration,d.status,
     s.kind,'180–560',p('Zone').selectedOptions[0].textContent,s.zone==='whole'?'':label(s.background),
     'MULE-M '+E.version+' · Module 01 · 043102e',E.method,'Qian and Bishop · CC BY 4.0 · '+E.credits.kcl.doi,
     'O’Hara et al. · Steven Niederer · e65b98c · CC BY 3.0 · '+E.credits.ord.doi])
   }
  })
  return linesCSV(data)
 }
 function measure(){
  rows=signals.map((_,i)=>E.measure(leadSignal(i),s.kind,s.A,s.B))
  comparisons()
  showTime('ATime',s.A);showTime('BTime',s.B)
  p('Delta').textContent=label(s.active)+' · B − A = '+voltage(rows[s.active].dv)+' µV'+(s.A===s.B?' · Cursors coincide at '+s.A:' over '+signed(s.B-s.A,0))+' ms'
  p('TableTitle').textContent='Lead '+s.lead+' · '+p('Kind').selectedOptions[0].textContent
  p('Table').innerHTML=table([['Profile','APD90 (ms)','Peak (µV)','Time (ms)','Width (ms)','B − A (µV)'],...visible().map(i=>{
   const r=rows[i],v=r.peak
   return [label(i),num(E.profiles[i].metrics.APD90,2),v.error?error[v.error]:voltage(v.value),v.error?'—':v.time,width(r.width),voltage(r.dv)]
  })])
  p('More').innerHTML=table([['Profile','A (µV)','B (µV)','Area (µV·ms)','Absolute area (µV·ms)','APD30 (ms)','APD50 (ms)'],...visible().map(i=>{
   const r=rows[i],m=E.profiles[i].metrics
   return [label(i),voltage(r.A),voltage(r.B),num(r.signed,2),num(r.absolute,2),num(m.APD30,2),num(m.APD50,2)]
  })])
 }
 function paint(){
  signals=E.project(s.zone,s.background)
  for(const [id,key] of Object.entries({Lead:'lead',Zone:'zone',Kind:'kind',Base:'background',Active:'active',A:'A',B:'B'}))p(id).value=s[key]
  p('BaseBox').hidden=s.zone==='whole'
  p('Base').disabled=s.zone==='whole'
  p('Modes').hidden=false
  p('Detail').hidden=s.grid
  p('Matrix').hidden=!s.grid
  p('GridToggle').setAttribute('aria-pressed',String(s.grid))
  p('DetailToggle').setAttribute('aria-pressed',String(!s.grid))
  p('Intro').textContent=s.grid?'All 12 leads share a voltage scale and a time cursor. Each lead displays the voltage of the active profile at the cursor.':'Cell time starts at stimulus onset. The linked cursors align cellular activation with the earliest ventricular activation.'
  p('GridZoom').checked=p('Zoom').checked=s.zoom
  p('Clock').min=start();p('Clock').max=end()
  points.forEach(i=>{p('Show'+i).checked=s.visible[i];p('Show'+i).disabled=s.visible[i]&&visible().length===1})
  p('Heading').textContent='Lead '+s.lead
  p('Hint').textContent=E.profiles[s.active].name+' profile · '+region()+(s.grid?'. Select a trace to change the lead and time.':'. Select a point on either plot.')
  p('Distribution').textContent=s.zone==='whole'?'Each curve uses one profile throughout both ventricles.':
   'Only '+num(100*E.mass[Number(s.zone)],2)+'% of ventricular volume varies between curves.'
  measure()
  if(!s.grid){drawECG();drawCells()}
  grid.draw(s,signals,visible(),region())
  cursor()
 }
 function commit(){
  p('Msg').replaceChildren()
  remember(url())
 }
 function seek(t){
  s.clock=WB.clamp(2*Math.round(t/2),0,600)
  if(s.clock<start()||s.clock>end()){s.zoom=false;paint()}else cursor()
  commit()
 }
 function signalCSV(){
  const data=[['Time (ms)','Profile','Inner','Middle','Outer',...E.leads.map(l=>l+' (µV)'),'Source','Method','KCL 01','ORd CellML']]
  for(const row of signals)for(let k=0;k<=300;k++)data.push([2*k,row.profile,...row.thirds,...row.lead_uV.map(v=>v[k]),
   'MULE-M '+E.version+' · Module 01 · 043102e',E.method,'Qian and Bishop · CC BY 4.0 · '+E.credits.kcl.doi,
   'O’Hara et al. · Steven Niederer · e65b98c · CC BY 3.0 · '+E.credits.ord.doi])
  return linesCSV(data)
 }
 const signalName='MULE-M-01-profiles.csv',peakName='MULE-M-01-peak-differences.csv'
 async function csvRecord(){
  const files=[[signalName,signalCSV()],[peakName,comparisonCSV()]]
  const record={
   format:'MULE-M/01-CSV-record/1',producer:E.producer,version:E.producerVersion,
   source:{laboratory:'MULE-M',version:E.version,revision:'043102e',module:'01',method:E.method,credits:E.credits},
   units:{voltage:'µV',time:'ms',APD90:'ms'},sampling_ms:E.ecgStep,
   profile_order:E.profiles.map(v=>v.id),leads:E.leads,assignments:signals.map(v=>v.thirds),
   region:s.zone,background:s.zone==='whole'?null:E.profiles[s.background].id,
   peak_criterion:s.kind,peak_window_ms:[180,560],reference_uV:0,
   difference_order:'Profile 1 minus Profile 2, before rounding',limits:E.limits,
   files:[]
  }
  for(const [name,text] of files){
   const bytes=new TextEncoder().encode(text)
   let sha256=null
   if(globalThis.crypto?.subtle){
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    sha256=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
   }
   record.files.push({name,bytes:bytes.length,sha256})
  }
  download('MULE-M-01-CSV-record.json',JSON.stringify(record,null,2),'application/json')
  p('Msg').textContent=record.files.every(f=>f.sha256)?
   'The CSV record includes SHA-256 checksums for both tables at the selected settings.':
   'The CSV record includes the settings and file sizes. This browser could not calculate SHA-256 checksums.'
 }
 async function loadSession(event){
  const file=event.target.files[0]
  if(!file)return
  event.target.value=''
  const previous=s,hash=location.hash
  p('Import').disabled=true
  try{
   if(file.size>6000000)throw Error()
   const x=await ProfileSession.read(file)
   if(s!==previous||location.hash!==hash||get('profileView').hidden)return
   const loaded=ProfileSession.decode(E,x)
   s=loaded.state
   paint();commit()
   p('Msg').textContent=loaded.notice
  }catch{
   p('Msg').textContent='The session could not be loaded. Select an unmodified I11-ORd-fixed JSON file from a supported laboratory or website version. The file size limit is 6 MB.'
  }finally{p('Import').disabled=false}
 }
 function setup(){
  E=window.MuleProfiles
  WB.picker('profLead',E.leads)
  for(const id of ['profBase','profActive'])WB.picker(id,E.profiles.map((v,i)=>[i,v.name+' ('+v.short+')']))
  ecg=WB.plot('profECG',t=>seek(t+start()))
  cell=WB.plot('profCellPlot',t=>seek(t-E.cellAt(s.active,0).time))
  grid=ProfileGrid.attach(E,(lead,clock)=>{s.lead=lead;s.clock=clock;paint();commit()})
  p('GridToggle').onclick=()=>{s.grid=true;paint();commit()}
  p('DetailToggle').onclick=()=>{s.grid=false;paint();commit()}
  p('Clock').oninput=e=>seek(+e.target.value)
  for(const id of ['A','B'])p(id).oninput=e=>{s[id]=+e.target.value;measure();if(!s.grid)drawECG();grid.draw(s,signals,visible(),region());cursor();commit()}
  for(const [id,key] of Object.entries({Lead:'lead',Zone:'zone',Kind:'kind',Base:'background',Active:'active'})){
   p(id).onchange=e=>{
    s[key]=['Base','Active'].includes(id)?+e.target.value:e.target.value
    s.visible[s.active]=true
    paint();commit()
   }
  }
  points.forEach(i=>{p('Show'+i).onchange=e=>{
   s.visible[i]=e.target.checked
   if(!visible().length)s.visible[i]=true
   if(!s.visible[s.active])s.active=visible()[0]
   paint();commit()
  }})
  p('GridZoom').onchange=p('Zoom').onchange=e=>{s.zoom=e.target.checked;s.clock=WB.clamp(s.clock,start(),end());paint();commit()}
  get('resetProfiles').onclick=()=>{s={...defaults(),grid:s.grid};paint();commit()}
  p('Link').onclick=()=>clip(sharePath(url()),p('Msg'))
  p('CSV').onclick=()=>download(signalName,signalCSV(),'text/csv')
  p('ComparisonsCSV').onclick=()=>download(peakName,comparisonCSV(),'text/csv')
  const record=document.createElement('button')
  record.id='profCSVRecord';record.type='button';record.textContent='CSV sources and settings (JSON)'
  record.onclick=async()=>{
   record.disabled=true
   try{await csvRecord()}catch{p('Msg').textContent='The CSV record could not be saved.'}
   finally{record.disabled=false}
  }
  p('ComparisonsCSV').after(record)
  setupReport()
  p('DifferenceBlock').insertAdjacentHTML('afterend',
   '<details id="profTwelve" class="fold"><summary>Peak differences across all twelve leads</summary>'+
   '<p>Each pair compares signed peak voltage (µV) and peak time (ms). ▲ marks opposite polarities. A dash indicates an unavailable peak.</p>'+
   '<div id="profAllDifferences" class="scrolltable" role="region" aria-label="Peak differences by lead" tabindex="0"></div></details>')
  p('Twelve').ontoggle=allDifferences
  p('Load').onchange=loadSession
  p('Import').onclick=()=>p('Load').click()
  p('JSON').onclick=()=>download(E.producer+'-'+E.producerVersion+'-ORd-ECG.json',
   JSON.stringify(ProfileSession.encode(E,s)),'application/json')
 }
 function open(restore){
  if(!E)setup()
  if(restore||!s)s=read()
  p('Msg').replaceChildren()
  paint()
 }
 window.profilePane=Object.freeze({open,url})
})()
