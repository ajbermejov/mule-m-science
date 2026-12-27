'use strict'
;(()=>{
 let E,ecg,cell,s,signals,rows
 const p=id=>get('prof'+id)
 const points=[0,1,2]
 const defaults=()=>({zone:'whole',background:0,active:0,visible:[true,true,true],lead:'V1',clock:340,kind:'abs',A:300,B:400,zoom:true})
 function read(){
  const active=WB.value('active',0,2,0),mask=single('visible')
  const visible=points.map(i=>!/^[01]{3}$/.test(mask)||mask[i]==='1'||i===active)
  const zoom=single('zoom')!=='0'
  return {zone:allowed('zone',['whole','0','1','2'],'whole'),background:WB.value('background',0,2,0),
   active,visible,lead:allowed('lead',E.leads,'V1'),clock:WB.value('clock',zoom?180:0,zoom?560:600,340,2),
   kind:allowed('kind',['abs','pos','neg'],'abs'),A:WB.value('A',180,560,300,2),B:WB.value('B',180,560,400,2),zoom}
 }
 function url(){
  return s?localLink({...s,visible:s.visible.map(Number).join(''),zoom:Number(s.zoom)},'profiles'):localLink({},'profiles')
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
  ecg.paint({unit:'µV',title:'Simulated lead '+s.lead+', '+region()+', '+lo+' to '+hi+' ms',
   offset:lo,duration:hi-lo,pos:s.clock-lo,interval:[Math.min(s.A,s.B)-lo,Math.max(s.A,s.B)-lo],
   series:visible().map(i=>series(i,leadSignal(i).slice(lo/2,hi/2+1),2))})
 }
 function drawCells(){
  const point=E.cellAt(s.active,s.clock)
  cell.paint({unit:'mV',duration:600,pos:Math.max(point.time,0),title:'Membrane voltage from stimulus onset',
   series:visible().map(i=>series(i,E.profiles[i].vm_mV,.1))})
  p('CellLegend').innerHTML=visible().map(i=>WB.line(label(i),i,i>0)).join('')
 }
 function cursor(){
  p('Clock').value=s.clock
  showTime('Time',s.clock)
  const i=s.active,r=rows[i],x=E.cellAt(i,s.clock),k=s.clock/2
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
 function measure(){
  rows=signals.map((_,i)=>E.measure(leadSignal(i),s.kind,s.A,s.B))
  showTime('ATime',s.A);showTime('BTime',s.B)
  p('Delta').textContent=label(s.active)+' · B − A = '+voltage(rows[s.active].dv)+' µV over '+signed(s.B-s.A,0)+' ms'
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
  p('Zoom').checked=s.zoom
  p('Clock').min=start();p('Clock').max=end()
  points.forEach(i=>{p('Show'+i).checked=s.visible[i];p('Show'+i).disabled=s.visible[i]&&visible().length===1})
  p('Heading').textContent='Lead '+s.lead
  p('Hint').textContent=E.profiles[s.active].name+' profile · '+region()+'. Select a point on either plot.'
  p('Distribution').textContent=s.zone==='whole'?'Each curve uses one profile throughout both ventricles.':
   'Only '+num(100*E.mass[Number(s.zone)],2)+'% of ventricular volume varies between curves.'
  measure();drawECG();drawCells();cursor()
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
 function csv(){
  const data=[['Time (ms)','Profile','Inner','Middle','Outer',...E.leads.map(l=>l+' (µV)'),'Source','Method','KCL 01','ORd CellML']]
  for(const row of signals)for(let k=0;k<=300;k++)data.push([2*k,row.profile,...row.thirds,...row.lead_uV.map(v=>v[k]),
   'MULE-M '+E.version+' · Module 01 · 043102e',E.method,'Qian and Bishop · CC BY 4.0 · '+E.credits.kcl.doi,
   'O’Hara et al. · Steven Niederer · e65b98c · CC BY 3.0 · '+E.credits.ord.doi])
  download('MULE-M-01-profiles.csv',linesCSV(data),'text/csv')
 }
 function setup(){
  E=window.MuleProfiles
  WB.picker('profLead',E.leads)
  for(const id of ['profBase','profActive'])WB.picker(id,E.profiles.map((v,i)=>[i,v.name+' ('+v.short+')']))
  ecg=WB.plot('profECG',t=>seek(t+start()))
  cell=WB.plot('profCellPlot',t=>seek(t-E.cellAt(s.active,0).time))
  p('Clock').oninput=e=>seek(+e.target.value)
  for(const id of ['A','B'])p(id).oninput=e=>{s[id]=+e.target.value;measure();drawECG();cursor();commit()}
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
  p('Zoom').onchange=e=>{s.zoom=e.target.checked;s.clock=WB.clamp(s.clock,start(),end());paint();commit()}
  get('resetProfiles').onclick=()=>{s=defaults();paint();commit()}
  p('Link').onclick=()=>clip(sharePath(url()),p('Msg'))
  p('CSV').onclick=csv
  p('JSON').onclick=()=>download('MULE-M-'+E.version+'-ORd-ECG.json',
   JSON.stringify(E.session({...s,window_ms:[start(),end()]})),'application/json')
 }
 function open(restore){
  if(!E)setup()
  if(restore||!s)s=read()
  p('Msg').replaceChildren()
  paint()
 }
 window.profilePane=Object.freeze({open,url})
})()
