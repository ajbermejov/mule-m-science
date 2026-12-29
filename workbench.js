'use strict'
;(()=>{
for(const button of allNodes('.wb [data-jump]'))button.onclick=()=>{
 const field=get(button.dataset.jump)
 field.scrollIntoView({block:'center'})
 field.focus({preventScroll:true})
}
const colors=['#0045ca','#ae4408','#00746d','#584086']
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
function value(k,min,max,fallback,step=1){
 const s=single(k),n=Number(s)
 return s!==null&&/^-?\d{1,6}(?:\.\d{1,10})?$/.test(s)&&n>=min&&n<=max&&Math.abs((n-min)/step-Math.round((n-min)/step))<1e-7?n:fallback
}
function line(name,i=0,dash=false){
 return `<span class="lineKey" style="--trace:${colors[i]}"><i class="${dash?(i===2?'dot':'dash'):''}"></i>${safe(name)}</span>`
}
function stat(label,val,unit='',accent=false){
 return `<div${accent?' class="markVal"':''}><span>${safe(label)}</span><strong>${safe(val)}${unit?' <small>'+safe(unit)+'</small>':''}</strong></div>`
}
function share(obj,id,element){
 const url=localLink(obj,id)
 if(element)clip(url,get(element))
 return url
}
function picker(id,vals){
 get(id).replaceChildren(...vals.map(v=>Array.isArray(v)?new Option(v[1],v[0]):new Option(v,v)))
}
function error(msg){
 get('calcError').hidden=!msg
 get('calcError').textContent=msg
}
function plot(id,onPoint){
 const host=get(id)
 let config,box,index,resize=0,hidden=false
 function paint(c){
  config=c
  if(!host.clientWidth)return
  const w=Math.max(210,host.clientWidth),h=host.clientHeight||270
  const font=clamp(parseFloat(getComputedStyle(document.documentElement).fontSize)*.87,13,w<460?16:21)
  const {series,unit,duration,pos,title,interval,pulses,domain}=c
  const lo=domain?.[0]??Math.min(0,...series.map(s=>Math.min(...s.v)))
  const hi=domain?.[1]??Math.max(0,...series.map(s=>Math.max(...s.v)))
  const rough=(hi-lo||1)/4,base=10**Math.floor(Math.log10(rough))
  const step=[1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*base>=rough)*base
  const bottom=Math.floor(lo/step)*step,top=Math.ceil(hi/step)*step||((lo===hi)?step:0)
  const textNum=v=>String(Number(v.toPrecision(5))).replace('-','−')
  const digits=Math.max(textNum(top-step).length,textNum(bottom).length,textNum(top).length,textNum(bottom+step).length)
  // Long unit labels need their own row above the clock.
  const clockRow=!c.cursors&&unit.length>8
  const x0=Math.max(42,Math.round((digits*.62+.9)*font)),x1=w-13,y0=font+13+(c.cursors?font+4:clockRow?font+7:0),y1=h-2*font-4
  const X=t=>x0+t*(x1-x0)/duration,Y=v=>y0+(top-v)/(top-bottom)*(y1-y0)
  box={x0,x1,w,duration,clockRow}
  const label=(x,y,text,anchor='middle',fill='#334e69')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}">${safe(text)}</text>`
  const grid=(x,y,xx,yy,col='#d8e2ec',t=1)=>`<path d="M${x} ${y}L${xx} ${yy}" fill="none" stroke="${col}" stroke-width="${t}"/>`
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" aria-label="${safe(title)}" role="img" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${host.closest('.profileGraphs')?'':'<title>'+safe(title)+'</title>'}<rect width="100%" height="100%" fill="white"/><g font-family="Arial,sans-serif" font-size="${font}">`
  if(interval)svg+=`<rect x="${X(interval[0])}" y="${y0}" width="${X(interval[1])-X(interval[0])}" height="${y1-y0}" fill="#e1f3ef"/>`
  const tickCount=Math.round((top-bottom)/step)
  for(let i=0;i<=tickCount;i++){
   let v=bottom+i*step;if(Math.abs(v)<step*.00001)v=0
   svg+=grid(x0,Y(v),x1,Y(v),v===0?'#889eb5':'#cedbe7',v===0?1.45:1)+label(x0-8,Y(v)+font*.34,textNum(v),'end')
   if(i<tickCount)for(let k=1;k<5;k++)svg+=grid(x0,Y(v+k*step/5),x1,Y(v+k*step/5),'#e7edf3',.7)
  }
  const many=duration===700?7:duration===600?6:5
  const ticks=duration===380?((x1-x0)>font*19?4:2):(x1-x0)>many*font*4.4?many:duration===600&&(x1-x0)>font*14?3:2
  for(let i=0;i<=ticks*5;i++){
   const t=i*duration/(ticks*5)
   svg+=grid(X(t),y0,X(t),y1,i%5?'#e7edf3':'#cedbe7',i%5?.7:1)
   if(!(i%5))svg+=label(X(t),y1+font*1.52,Math.round(t+(c.offset||0)),!i?'start':i===ticks*5?'end':'middle')
  }
  const axisY=font+3
  svg+=label(x0,axisY,unit,'start')+label(x1,axisY,'Time (ms)','end')
  if(c.cursors){
   const [a,b]=c.cursors.map(X),ink='#075c56',y=y0-3
   const middle=(a+b)/2,arrow=a<b?'→':'←'
   svg+='<g class="measurementCursors">'+grid(a,y0,a,y1,ink,1.3)
   if(a!==b)svg+=grid(b,y0,b,y1,ink,1.3)
   if(Math.abs(b-a)<font*3){
    const text=a===b?'A = B':a<b?'A → B':'B ← A'
    svg+=label(clamp(middle,x0+font*1.6,x1-font*1.6),y,text,'middle',ink)
   }else{
    svg+=label(a,y,'A','middle',ink)+label(middle,y,arrow,'middle',ink)+label(b,y,'B','middle',ink)
   }
   svg+='</g>'
  }
  if(pulses)pulses.forEach((v,i)=>{
   svg+=grid(X(v),y0,X(v),y1,'#b34a10',1.3)
   svg+=label(X(v)+3,y0+font+3,i?'S₂':'S₁','start','#9f3900')
  })
  for(const s of series){
   const pts=Array.from(s.v,(v,j)=>X(j*s.dt).toFixed(2)+','+Y(v).toFixed(2)).join(' ')
   svg+=`<polyline points="${pts}" fill="none" stroke="${colors[s.color||0]}" style="stroke:${colors[s.color||0]};stroke-width:${s.width||2.6}" stroke-width="${s.width||2.6}" stroke-linejoin="round" stroke-linecap="round" ${s.dash?'stroke-dasharray="'+s.dash+'"':''}/>`
  }
  svg+='</g><g class="cursor"></g></svg>'
  host.innerHTML=svg
  box.Y=Y;box.X=X;box.y0=y0;box.y1=y1;box.font=font
  cursor(pos)
  host.querySelector(".cursor").style.visibility=hidden?"hidden":""
 }
 function cursor(time){
  index=time
  if(!box||!host.clientWidth)return
  const {X,Y,y0,y1,x0,x1,font}=box,x=X(time)
  const t=Number((time+(config.offset||0)).toFixed(2))+' ms',tagW=(t.length*.56+1)*font
  const mid=clamp(x,x0+tagW/2,x1-tagW/2)
  let svg=`<path stroke="#102c48" d="M${x} ${y0} V${y1}" stroke-width="1.5" stroke-dasharray="4 3"/>`
  for(const s of config.series){
   const j=clamp(Math.round(time/s.dt),0,s.v.length-1)
   if(time>(s.v.length-1)*s.dt+1e-8)continue
   svg+=`<circle cx="${x}" cy="${Y(s.v[j])}" r="5.2" stroke="white" stroke-width="2" fill="${colors[s.color||0]}"/>`
  }
  const dy=box.clockRow?font+7:0
  if(box.clockRow||(mid-tagW/2>x0+font*2.7&&mid+tagW/2<x1-font*5.3))svg+=`<rect x="${mid-tagW/2}" y="${1+dy}" width="${tagW}" height="${font+7}" rx="3" fill="#102c48"/><text x="${mid}" y="${font+1+dy}" fill="white" font-size="${font}" font-family="Arial,sans-serif" text-anchor="middle">${t}</text>`
  host.querySelector('.cursor').innerHTML=svg
 }
 function move(e){if(!box)return;const rect=host.getBoundingClientRect()
  onPoint(clamp(((e.clientX-rect.left)*box.w/rect.width-box.x0)/(box.x1-box.x0),0,1)*box.duration)
 }
 host.onpointerdown=e=>{if(e.isPrimary&&e.button===0){host.setPointerCapture(e.pointerId);move(e)}}
 host.onpointermove=e=>{if(host.hasPointerCapture(e.pointerId))move(e)}
 new ResizeObserver(()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(()=>{if(config&&host.clientWidth)paint({...config,pos:index??config.pos})})}).observe(host)
 function save(file,caption){
  if(!host.firstElementChild)return
  const s=host.firstElementChild.cloneNode(true)
  const w=Number(s.getAttribute('width')),h=Number(s.getAttribute('height'))
  const n=Math.max(16,Math.floor((w-26)/8.3)),rows=[]
  let row=''
  for(const term of caption.split(' ')){if(row.length+term.length>n){rows.push(row);row=''}row+=(row?' ':'')+term}
  rows.push(row)
  const height=h+24+rows.length*19
  s.setAttribute('viewBox','0 0 '+w+' '+height);s.setAttribute('height',height)
  s.insertAdjacentHTML('beforeend',rows.map((r,i)=>`<text x="10" y="${h+19+i*19}" font-size="14" font-family="Arial,sans-serif" fill="#07182c">${safe(r)}</text>`).join(''))
  download(file,s.outerHTML,'image/svg+xml')
 }
 function showCursor(show){
  hidden=!show
  const group=host.querySelector('.cursor')
  if(group)group.style.visibility=hidden?'hidden':''
 }
 return {paint,cursor,save,showCursor}
}
window.WB=Object.freeze({colors,clamp,value,line,stat,share,picker,error,plot})
})()

