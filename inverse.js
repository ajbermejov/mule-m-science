'use strict'
;(()=>{
const {mesh,leads,pairs,signals,checks,conditions}=recoveryData
const full='111111111111',eight='110000111111',defaults={inv:60,P:25,Q:50}
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0)
const sum=a=>a.reduce((s,x)=>s+x,0)
const volume=mesh.tet.map(([a,b,c,d])=>{
 const [x,y,z]=[b,c,d].map(i=>mesh.xyz[i].map((v,j)=>v-mesh.xyz[a][j]))
 return Math.abs(dot(x,[y[1]*z[2]-y[2]*z[1],y[2]*z[0]-y[0]*z[2],y[0]*z[1]-y[1]*z[0]]))/6
})
const totalVolume=sum(volume)
function recovery(pair){
 const p=pairs[pair],u=p.a.map((v,i)=>v-p.b[i])
 const A=mesh.F.map((row,i)=>mesh.activation[i]+280+dot(row,p.a))
 const B=mesh.F.map((row,i)=>mesh.activation[i]+280+dot(row,p.b))
 const diff=mesh.F.map(row=>dot(row,u))
 const nodal=Math.sqrt(dot(mesh.mass,diff.map(x=>x*x)))
 const integral=Math.sqrt(mesh.tet.reduce((s,t,i)=>{
  const x=t.map(j=>diff[j])
  return s+volume[i]*(sum(x)**2+dot(x,x))/20
 },0)/totalVolume)
 const traces=signals[pair]
 const errors=traces?leads.map((_,j)=>{
  const a=traces.A[j].slice(90,251),b=traces.B[j].slice(90,251)
  return Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])**2,0)/161)
 }):p.late
 if(!Number.isFinite(integral)||!(Math.abs(nodal-p.dr)<1e-8)||!errors.every((x,j)=>Math.abs(x-p.late[j])<1e-8))
  throw Error('Inconsistent I11-A data')
 return {A,B,nodal,integral,errors}
}
function test(errors,mask,limit){
 const included=errors.filter((_,i)=>mask[i]==='1'),max=Math.max(...included)
 const lead=leads[errors.findIndex((v,i)=>mask[i]==='1'&&v===max)]
 return {max,lead,count:included.length,pass:max<=limit}
}

// A shared orthographic projection and depth buffer keep the two fields aligned.
const stops=[[73,72,175],[19,122,177],[0,183,200],[153,215,159],[255,227,116],[241,139,68],[206,59,54]]
const palette=Array.from({length:1025},(_,i)=>{
 const t=i/1024*6,j=Math.min(5,Math.floor(t))
 return stops[j].map((v,k)=>Math.round(v+(stops[j+1][k]-v)*(t-j)))
})
function renderMaps(A,B,angle){
 const canvases=[get('invA'),get('invB')],ctx=canvases.map(c=>c.getContext('2d'))
 const width=canvases[0].width,depth=new Float64Array(width*width).fill(-Infinity)
 const images=ctx.map(g=>g.createImageData(width,width))
 const lo=Math.floor(Math.min(...A,...B)),hi=Math.ceil(Math.max(...A,...B))
 const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
 const pts=mesh.xyz.map(([x,y,z])=>[x*c-y*s,-z,x*s+y*c])
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys)
 const scale=.94*width/Math.max(xmax-xmin,ymax-ymin)
 for(const p of pts){
  p[0]=width/2+(p[0]-(xmax+xmin)/2)*scale
  p[1]=width/2+(p[1]-(ymax+ymin)/2)*scale
 }
 const rgb=(data,i,v)=>{
  const col=palette[Math.max(0,Math.min(1024,Math.round((v-lo)*1024/(hi-lo))))]
  data[i]=col[0];data[i+1]=col[1];data[i+2]=col[2];data[i+3]=255
 }
 for(const [a,b,d] of mesh.faces){
  const [x,y,z]=pts[a],[r,t,u]=pts[b],[l,m,n]=pts[d]
  const det=(t-m)*(x-l)+(l-r)*(y-m)
  if(Math.abs(det)<1e-10)continue
  const x0=Math.floor(Math.min(x,r,l)),x1=Math.ceil(Math.max(x,r,l))
  const y0=Math.floor(Math.min(y,t,m)),y1=Math.ceil(Math.max(y,t,m))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const h=((t-m)*(i+.5-l)+(l-r)*(j+.5-m))/det,k=((m-y)*(i+.5-l)+(x-l)*(j+.5-m))/det,f=1-h-k
   if(h<0||k<0||f<0)continue
   const index=j*width+i,dist=h*z+k*u+f*n
   if(depth[index]>=dist)continue
   depth[index]=dist
   rgb(images[0].data,index*4,h*A[a]+k*A[b]+f*A[d])
   rgb(images[1].data,index*4,h*B[a]+k*B[b]+f*B[d])
  }
 }
 get('invLow').textContent=lo+' ms'
 get('invHigh').textContent=hi+' ms'
 get('invDeg').textContent=angle+'°'
 canvases.forEach((canvas,i)=>{
  ctx[i].putImageData(images[i],0,0)
  const values=i?B:A
  canvas.setAttribute('aria-label',`Map ${i?'B':'A'}, recovery from ${num(Math.min(...values),1)} to ${num(Math.max(...values),1)} ms, rotation ${angle} degrees`)
 })
}
function settings(){
 const q=searchState(),pair=allowed('pair',Object.keys(defaults),'inv'),mask=single('mask')
 const limit=WB.value('limit',0,100,defaults[pair],.1)
 const angle=bounded('angle',-180,180,18),lead=allowed('lead',leads,'V5'),time=WB.value('time',180,500,360,2)
 const next={pair,limit,mask:/^[01]{12}$/.test(mask)&&mask.includes('1')?mask:full,angle,lead,time}
 const bad=Object.keys(next).some(k=>q.has(k)&&(single(k)===null||
  (typeof next[k]==='number'?(!/^-?\d{1,6}(?:\.\d{1,10})?$/.test(single(k))||Number(single(k))!==next[k]):single(k)!==next[k])))
 if(bad)warn('Some settings in the link were invalid. Defaults replaced those values.')
 return next
}
function warn(text){
 get('invWarning').textContent=text
 get('invWarning').hidden=!text
}
let state,model
const plot=WB.plot('invPlot',v=>{state.time=180+2*Math.round(v/2);cursor();store()})
function store(){
 get('invCopied').textContent=''
 remember(WB.share(state,'inverse'))
}
function cursor(){
 const {pair,lead,time}=state
 if(!signals[pair])return
 const i=leads.indexOf(lead),j=time/2
 get('invInstant').textContent=time+' ms'
 get('invTime').value=time
 get('invLegend').innerHTML=['A','B'].map((key,k)=>WB.line(key+' '+signed(signals[pair][key][i][j],2)+' µV',k,k===1)).join('')
 plot.cursor(time-180)
}
function wave(){
 const {pair,lead,time}=state
 const show=!!signals[pair]
 get('invSignals').hidden=!show
 get('invAvailability').hidden=show
 if(!show)return
 get('invLead').value=lead
 const i=leads.indexOf(lead)
 const series=['A','B'].map((key,k)=>({v:signals[pair][key][i].slice(90,251),color:k,dt:2,dash:k?'7 5':''}))
 plot.paint({series,unit:'µV',duration:320,offset:180,pos:time-180,title:'Lead '+lead+', recovery pair '+pair+', 180 to 500 ms'})
 cursor()
}
function analyze(){
 const {mask,limit}=state
 const v=test(model.errors,mask,limit)
 get('invLimit').value=limit
 get('invTol').textContent=num(limit,1)+' µV'
 get('invAll').setAttribute('aria-pressed',String(mask===full))
 get('invEight').setAttribute('aria-pressed',String(mask===eight))
 get('invBars').style.setProperty('--tolerance',limit+'%')
 allNodes('#invBars label').forEach((row,i)=>{
  const x=model.errors[i],on=mask[i]==='1',over=on&&x>limit
  row.className=on?(over?'excess':''):'excluded'
  const box=row.querySelector('input')
  box.checked=on
  box.setAttribute('aria-label',leads[i]+', '+num(x,2)+' microvolts'+(over?', exceeds tolerance':''))
  row.querySelector('i').style.width=x+'%'
  row.querySelector('.invValue').textContent=(over?'× ':'')+num(x,2)
 })
 get('invMax').textContent=num(v.max,2)
 get('invWorst').textContent=v.lead
 get('invCount').textContent='('+v.count+(v.count===1?' lead)':' leads)')
 get('invStatus').textContent=v.pass?'Within tolerance':'Outside tolerance'
 get('invStatus').classList.toggle('over',!v.pass)
}
function refresh(){
 model=recovery(state.pair)
 get('invCase').value=state.pair
 get('invAngle').value=state.angle
 get('invNodal').textContent=num(model.nodal,5)
 get('invIntegral').textContent=num(model.integral,5)
 renderMaps(model.A,model.B,state.angle)
 analyze()
 wave()
}
const origin='MULE-M 1.9.1 I11-A, KCL 01 adapted from Shuang Qian and Martin Bishop, doi:10.5281/zenodo.7253863, CC BY 4.0'
function comparison(){
 const {pair,mask,limit}=state,{max,lead,pass}=test(model.errors,mask,limit)
 const head=['pair','lead','included','RMS_uV','tolerance_uV','maximum_uV','limiting_lead','compatible','nodal_ms','integral_ms','start_ms','end_ms','step_ms','source']
 const rows=leads.map((name,i)=>[pair,name,mask[i],model.errors[i],limit,max,lead,pass,model.nodal,model.integral,180,500,2,origin])
 download('MULE-M-I11-A-'+pair+'.csv',linesCSV([head,...rows]),'text/csv')
}
function traces(){
 const {pair,lead}=state,s=signals[pair],j=leads.indexOf(lead)
 if(!s)return
 const rows=[['pair','lead','time_ms','A_uV','B_uV','source']]
 for(let i=90;i<=250;i++)rows.push([pair,lead,i*2,s.A[j][i],s.B[j][i],origin])
 download('MULE-M-I11-A-'+pair+'-'+lead+'.csv',linesCSV(rows),'text/csv')
}
function init(){
 state=settings()
 WB.picker('invLead',leads)
 get('invBars').innerHTML=leads.map(name=>`<label><span class="invKey"><input type="checkbox">${name}</span><span class="invTrack"><i></i></span><span class="invValue"></span></label>`).join('')
 get('invChecks').innerHTML=Object.entries(conditions).map(([key,title])=>{
  const cells=['boundary','candidate'].map((k,i)=>{
   const item=checks.find(z=>z.name===key&&z.case===k)
   return `<td>${num(item.late,2)}</td><td>${item.largest}</td><td>${item.late<=(i?50:25)?'Yes':'No'}</td>`
  })
  return `<tr><th scope="row">${safe(title)}</th>${cells.join('')}</tr>`
 }).join('')
 get('invBars').onchange=e=>{
  const mask=allNodes('#invBars input').map(x=>x.checked?'1':'0').join('')
  if(!mask.includes('1')){
   e.target.checked=true
   warn('At least one lead must remain selected. Select another lead before clearing this one.')
   return
  }
  warn('');state.mask=mask;analyze();store()
 }
 get('invCase').onchange=e=>{
  warn('');state.pair=e.target.value;state.limit=defaults[state.pair];state.mask=full;refresh();store()
 }
 get('invReset').onclick=()=>{
  warn('');state={pair:'inv',limit:60,mask:full,angle:18,lead:'V5',time:360};refresh();store()
 }
 get('invEight').onclick=()=>{warn('');state.mask=eight;analyze();store()}
 get('invAll').onclick=()=>{warn('');state.mask=full;analyze();store()}
 get('invLimit').oninput=e=>{state.limit=Number(e.target.value);analyze();store()}
 get('invAngle').oninput=e=>{state.angle=Number(e.target.value);renderMaps(model.A,model.B,state.angle);store()}
 get('invLead').onchange=e=>{state.lead=e.target.value;wave();store()}
 get('invTime').oninput=e=>{state.time=Number(e.target.value);cursor();store()}
 get('invCSV').onclick=comparison
 get('invSamples').onclick=traces
 get('invLink').onclick=()=>clip(sharePath(WB.share(state,'inverse')),get('invCopied'))
 refresh()
}
try{init()}catch(e){
 warn('Unable to verify the recovery data. Reopen the complete local archive or reload the page.')
 for(const el of allNodes('#inverse button, #inverse input, #inverse select, #invReset'))el.disabled=true
 throw e
}
})()
