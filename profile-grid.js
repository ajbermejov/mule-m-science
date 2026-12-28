'use strict'
globalThis.ProfileGrid=(()=>{
 const order=['I','aVR','V1','V4','II','aVL','V2','V5','III','aVF','V3','V6']
 const dash=['','7 4','1 4']
 const dot=x=>Number(x.toFixed(2))
 const clockValue=x=>signed(x,2)+' µV'
 const label=(x,y,text,size,anchor='start',color='#38516a',weight=400)=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${safe(text)}</text>`
 function scale(state,signals,shown){
  const lo=state.zoom?180:0,hi=state.zoom?560:600
  let max=0
  for(const i of shown)for(const trace of signals[i].lead_uV)
   for(let j=lo/2;j<=hi/2;j++)max=Math.max(max,Math.abs(trace[j]))
  const unit=10**Math.floor(Math.log10(max||1))
  const limit=Math.ceil((max||1)*1.025/unit*4)*unit/4
  return {lo,hi,limit}
 }
 function shape(data,w,h){
  const {s,limit,lo,hi}=data,compact=w<220
  const gap=compact?5:10
  const left=gap+String(limit).length*(compact?6:7)+13,right=w-gap
  const top=30,bottom=h-20,mid=(top+bottom)/2
  const X=t=>dot(left+(right-left)*(t-lo)/(hi-lo)),Y=v=>dot(mid-v*(bottom-top)/(2*limit))
  const amp=compact?11:12
  const band=`<rect x="${X(Math.min(s.A,s.B))}" y="${top}" width="${dot(Math.abs(X(s.B)-X(s.A)))}" height="${bottom-top}" fill="#e1f3ef"/>`
  let lines='',ticks=''
  for(let i=0;i<=8;i++){
   const t=lo+(hi-lo)*i/8,x=X(t)
   lines+=`M${x} ${top}V${bottom}`
   if(i%(compact?8:w<284?4:2)===0)ticks+=label(x,h-5,t,amp,!i?'start':i===8?'end':'middle')
  }
  for(const v of [-limit,-limit/2,0,limit/2,limit]){
   lines+=`M${left} ${Y(v)}H${right}`
   if(v===0||Math.abs(v)===limit)ticks+=label(left-4,Y(v)+4,String(v).replace('-','−'),amp,'end')
  }
  const axes=band+`<path stroke="#d7e3ed" d="${lines}"/><path stroke="#9bb0c5" d="M${left} ${mid}H${right}"/>`+ticks
  return {X,Y,top,bottom,left,right,w,h,compact,axes}
 }
 function row(data,box,lead){
  const {s,shown,signals,engine}=data,{X,Y,top,bottom,w,compact,axes}=box
  const leadIndex=engine.leads.indexOf(lead),selected=s.lead===lead
  const trace=i=>signals[i].lead_uV[leadIndex]
  const activeColor=WB.colors[s.active]
  const accessibleName=()=> 'Select lead '+lead+', '+engine.profiles[s.active].short+' profile, '+clockValue(trace(s.active)[s.clock/2])+' at '+s.clock+' ms'
  function marker(){
   const x=X(s.clock),v=trace(s.active)[s.clock/2]
   return label(w-9,18,clockValue(v),compact?12:14,'end',activeColor,500)+
    `<path d="M${x} ${top}V${bottom}" stroke="#0f2c46" stroke-width="1.2" stroke-dasharray="4 3"/>`+
    `<circle cx="${x}" cy="${Y(v)}" r="3.6" stroke="white" stroke-width="1.2" fill="${activeColor}"/>`
  }
  let body=label(9,18,lead,compact?14:16,'start',selected?'#0045ca':'#07182c',700)+axes
  for(const i of shown){
   const line=trace(i),points=[]
   for(let t=data.lo;t<=data.hi;t+=2)points.push(X(t)+','+Y(line[t/2]))
   body+=`<polyline fill="none" stroke="${WB.colors[i]}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${i===s.active?2.3:1.75}" stroke-dasharray="${dash[i]||'none'}" points="${points.join(' ')}"/>`
  }
  return {body,marker,accessibleName}
 }
 function figure(data){
  const {s,shown,engine,region,lo,hi,limit}=data
  const w=337,h=164,box=shape(data,w,h)
  const title='Cell profiles and the 12-lead ECG'
  let diagram=label(28,38,title,26,'start','#07182c',700)+
   label(1376,37,region,18,'end')+
   label(28,73,`Time ${lo}–${hi} ms   ·   Voltage ±${limit} µV   ·   A ${s.A} ms   ·   B ${s.B} ms`,17)+
   label(1376,73,engine.profiles[s.active].short+' at '+s.clock+' ms',17,'end',WB.colors[s.active],600)
  shown.forEach((v,i)=>{
   const x=759+i*119
   diagram+=`<path d="M${x} 68h34" stroke="${WB.colors[v]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${dash[v]||'none'}"/>`+
    label(x+42,73,engine.profiles[v].short,17)
  })
  order.forEach((lead,n)=>{
   const r=row(data,box,lead)
   diagram+=`<g transform="translate(${28+(n%4)*w} ${92+Math.floor(n/4)*h})"><rect width="${w}" height="${h}" fill="${s.lead===lead?'#f0f6ff':'#fff'}" stroke="#adbfce"/>${r.body}${r.marker()}</g>`
  })
  diagram+=label(28,613,'MULE-M · Module 01 · I11-ORd-fixed · Laboratory '+engine.version+' (043102e) · Fixed activation, first beat. Shading marks the interval between A and B.',16)+
   label(28,639,'KCL 01 adapted from Qian and Bishop (CC BY 4.0, doi:10.5281/zenodo.7253863) · ORd CellML e65b98c, O’Hara et al. and S. Niederer (CC BY 3.0, doi:10.1371/journal.pcbi.1002061).',15)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1404" height="660" viewBox="0 0 1404 660" role="img" aria-label="${title}" font-family="Arial,sans-serif"><rect width="1404" height="660" fill="white"/>${diagram}</svg>`
 }
 function printGrid(data){
  const box=shape(data,168,105)
  get('profPrintScale').textContent=`Time ${data.lo}–${data.hi} ms · Common scale ±${data.limit} µV · Shading between cursors A and B`
  get('profPrintGrid').innerHTML=order.map(lead=>{
   const r=row(data,box,lead)
   return `<svg viewBox="0 0 ${box.w} ${box.h}" role="img" aria-label="Lead ${lead}" font-family="Arial,sans-serif">${r.body}${r.marker()}</svg>`
  }).join('')
 }
 function attach(engine,select){
  const host=get('profGrid')
  let data,box,markers=[],pending=0
  const buttons=order.map(lead=>{
   const button=document.createElement('button')
   button.type='button'
   button.dataset.lead=lead
   button.setAttribute('aria-label','Select lead '+lead)
   button.onclick=e=>{
    const rect=button.querySelector('svg').getBoundingClientRect()
    const x=(e.clientX-rect.left)*box.w/rect.width,y=(e.clientY-rect.top)*box.h/rect.height
    const t=e.detail&&x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom?
     data.lo+(x-box.left)*(data.hi-data.lo)/(box.right-box.left):data.s.clock
    select(lead,2*Math.round(t/2))
   }
   host.appendChild(button)
   return button
  })
  function render(){
   const w=buttons[0].clientWidth,h=buttons[0].clientHeight
   if(!data||!w||!h||host.closest('[hidden]'))return
   box=shape(data,w,h)
   markers=buttons.map(button=>{
    const lead=button.dataset.lead,r=row(data,box,lead)
    button.setAttribute('aria-pressed',String(data.s.lead===lead))
    button.setAttribute('aria-label',r.accessibleName())
    button.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" font-family="Arial,sans-serif">${r.body}<g class="gridMarker">${r.marker()}</g></svg>`
    const mark=button.querySelector('.gridMarker')
    return ()=>{
     mark.innerHTML=r.marker()
     button.setAttribute('aria-label',r.accessibleName())
    }
   })
  }
  const observer=new ResizeObserver(()=>{
   cancelAnimationFrame(pending)
   pending=requestAnimationFrame(()=>{if(buttons[0].clientWidth!==box?.w||buttons[0].clientHeight!==box?.h)render()})
  })
  observer.observe(buttons[0])
  get('profGridSVG').onclick=()=>download('MULE-M-01-twelve-leads.svg',figure(data),'image/svg+xml')
  return {
   draw(s,signals,shown,region){
    data={s,engine,signals,shown,region,...scale(s,signals,shown)}
    if(s.grid){
     get('profGridScale').textContent=`Time ${data.lo}–${data.hi} ms · Voltage ±${data.limit} µV`
     get('profGridLegend').innerHTML=shown.map(i=>WB.line(engine.profiles[i].short,i,i>0)).join('')
     render()
    }
   },
   print(){printGrid(data)},
   cursor(){for(const move of markers)move()}
  }
 }
 return Object.freeze({attach})
})()

