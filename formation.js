'use strict'
;(async()=>{
 const names=['RA','LA','LL','RL','C1','C2','C3','C4','C5','C6']
 const leads=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6']
 const rows=[[-1,1,0],[-1,0,1],[0,-1,1],[1,-.5,-.5],[-.5,1,-.5],[-.5,-.5,1],
   ...leads.slice(6).map((_,i)=>[-1/3,-1/3,-1/3,0,...Array.from({length:6},(_,j)=>+(i===j))])]
 const formulas=['LA − RA','LL − RA','LL − LA','RA − (LA + LL)/2','LA − (RA + LL)/2','LL − (RA + LA)/2',...leads.slice(6).map((_,i)=>'C'+(i+1)+' − WCT')]
 const symbols=new Map([[1,'+1'],[-1,'−1'],[-.5,'−½'],[-1/3,'−⅓']])
 const lead=get('lfLead'),clock=get('lfAt'),ref=get('lfRef'),swap=get('lfSwap')
 const csv=get('lfCsv'),copy=get('lfCopy'),move=get('lfMove')
 csv.disabled=copy.disabled=true
 const engine=leadEngine08(await prepareThorax({measurementOnly:true}))
 let sites,data,samples,solution,referenceError,einError,applied
 const g=WB.plot('lfGraph',v=>{clock.value=Math.round(v);read()})
 WB.picker('lfLead',leads)
 const position=()=>({...engine.defaults,...sites})
 const url=()=>localLink({...sites,lead:lead.value,at:clock.value,reference:ref.value,swap:+swap.checked},'formation')
 const rowHTML=leads.map((name,i)=>'<tr><th scope="row"><button data-channel="'+name+'">'+name+'</button></th>'+names.map((n,j)=>{
   const w=rows[i][j]||0
   return '<td class="'+(w>0?'pos':w<0?'neg':'')+'">'+(symbols.get(w)||'')+'</td>'
 }).join('')+'<td id="lfV'+i+'"></td><td id="lfD'+i+'"></td></tr>').join('')
 get('lfMatrix').innerHTML='<table><thead><tr>'+['Lead',...names,'mV','Δ mV'].map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody>'+rowHTML+'</tbody></table>'
 const buttons=allNodes('[data-channel]',get('lfMatrix'))
 for(const b of buttons)b.onclick=()=>{lead.value=b.dataset.channel;plot()}
 function solve(){
  referenceError=0;einError=0
  samples=Array.from({length:701},(_,t)=>{
   const raw=names.map(n=>data[n][t])
   if(swap.checked)[raw[0],raw[1]]=[raw[1],raw[0]]
   const z=ref.value==='RL'?raw[3]:ref.value==='WCT'?(raw[0]+raw[1]+raw[2])/3:0
   const shifted=raw.map(x=>x-z)
   const values=rows.map(row=>{
    const dot=p=>row.reduce((sum,w,j)=>sum+w*p[j],0)
    const v=dot(shifted)
    referenceError=Math.max(referenceError,Math.abs(v-dot(raw)))
    return v
   })
   einError=Math.max(einError,Math.abs(values[0]+values[2]-values[1]))
   return {shifted,z,values}
  })
  solution=leads.map((_,j)=>samples.map(s=>s.values[j]))
  get('lfCheck').textContent='Largest change from the common offset across all 12 leads and 701 samples: '+(referenceError<1e-12?'below 10⁻¹²':referenceError.toExponential(3))+' mV. Max |I + III − II| '+(einError<1e-12?'< 10⁻¹²':einError.toExponential(3))+' mV.'
  get('lfSites').textContent=Object.keys(sites).length?'Repositioned sites · '+Object.entries(sites).map(([k,v])=>k+' '+v).join(', '):'Standard electrode sites on the KCL 01 torso.'
  plot()
 }
 function plot(){
  const k=lead.value,j=leads.indexOf(k)
  const same=solution[j].every((v,t)=>Math.abs(v-data[k][t])<1e-12)
  get('lfLegend').innerHTML=WB.line('Current')+(same?'<span>Overlaps baseline</span>':WB.line('Baseline',1,true))
  get('lfTitle').textContent='Lead '+k+' = '+formulas[j]
  g.paint({series:[...(same?[]:[{v:data[k],dt:1,color:1,dash:'6 4'}]),{v:solution[j],dt:1,color:0}],unit:'mV',duration:700,pos:+clock.value,title:'Lead '+k+' over 700 ms, current and baseline'})
  get('lfHint').textContent=swap.checked?'Swapping RA and LA reverses the polarity of lead I and interchanges II with III and aVR with aVL. Lead aVF, the Wilson central terminal, and all six precordial leads remain unchanged.':'Subtracting the same reference potential from all channels leaves every lead voltage unchanged because the coefficients in each row sum to zero.'
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===j));b.closest('tr').classList.toggle('active',i===j)})
  read()
 }
 function read(){
  const k=lead.value,j=leads.indexOf(k),t=+clock.value,{shifted,values,z}=samples[t]
  g.cursor(t)
  get('lfTime').textContent=t+' ms'
  get('lfStats').innerHTML=[['Current '+k,values[j]],['Baseline',data[k][t]],['Change',values[j]-data[k][t]],['Offset',z]].map(([l,v],i)=>WB.stat(l,signed(v,4),'mV',i===0)).join('')
  get('lfTerms').innerHTML=names.map((n,i)=>rows[j][i]?'<div>'+n+' · '+symbols.get(rows[j][i])+'<b>'+signed(shifted[i],4)+' mV</b></div>':'').join('')
  get('lfResult').textContent=formulas[j]+' = '+signed(values[j],5)+' mV'
  leads.forEach((n,i)=>{get('lfV'+i).textContent=signed(values[i],4);get('lfD'+i).textContent=signed(values[i]-data[n][t],4)})
  const setup=new URLSearchParams({...sites,lead:k,at:t})
  if(ref.value!=='mean')setup.set('reference05',ref.value)
  if(swap.checked)setup.set('swap05','1')
  move.href='electrodes.html#setup?'+setup
  get('lfMsg').textContent='';rememberExperiment(url());applied=location.href
 }
 function restore(read){
  csv.disabled=copy.disabled=true
  WB.error('')
  const requested={}
  if(read){
   const query=searchState()
   for(const name of names)if(query.has(name))requested[name]=WB.value(name,0,17317,-1)
  }
  try{sites=engine.configuration(requested)}catch{
   sites={}
   WB.error('Invalid or overlapping electrode sites. Standard positions restored.')
  }
  data=engine.compute(sites)
  lead.value=read?allowed('lead',leads,'II'):'II';clock.value=read?WB.value('at',0,700,202):202
  ref.value=read?allowed('reference',['mean','WCT','RL'],'mean'):'mean'
  swap.checked=read&&single('swap')==='1'
  solve()
  csv.disabled=copy.disabled=false
 }
 // A settings link can change before the browser delivers its hashchange event.
 function sync(){
  if(location.href!==applied&&(!location.hash||/^#formation(?:\?|$)/.test(location.hash)))restore(true)
 }
 clock.oninput=read;lead.onchange=plot;ref.onchange=swap.onchange=solve
 get('lfReset').onclick=()=>restore(false)
 move.addEventListener('click',sync)
 copy.onclick=()=>{sync();clip(sharePath(url()),get('lfMsg'))}
 csv.onclick=()=>{
  sync()
  const header=['t_ms','reference','offset_mV','RA_LA_exchanged',...names.map(n=>n+'_mV'),...leads.map(n=>n+'_mV'),...leads.map(n=>'baseline_'+n+'_mV'),...names.map(n=>n+'_physical_node'),'source']
  const positions=position()
  const records=samples.map(({shifted,values,z},t)=>[t,ref.value,z,+swap.checked,...shifted,...values,...leads.map(n=>data[n][t]),...names.map(n=>positions[n]),'KCL 01 · Qian and Bishop (2022), adapted, CC BY 4.0, doi:10.5281/zenodo.7253863 · MULE-M web 1.10.0'])
  download('MULE-M-05-08-leads.csv',linesCSV([header,...records]),'text/csv')
 }
 restore(true)
 addEventListener('hashchange',sync)
 addEventListener('pageshow',e=>{if(e.persisted)sync()})
})().catch(()=>WB.error('The KCL 01 torso could not be loaded. Reload this page. If you are working offline, keep the website files together.'))
