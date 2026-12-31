'use strict'
;(()=>{
const pole=get('grPace'), marker=get('grMarker'), slider=get('grBeat'), view=get('grView')
const places={minus:'-1',plus:'1'}
const url=()=>localLink({pairPole:pole.value,pairBeat:slider.value,pairMarker:marker.value,view:view.value},'gradient')
const subtract=(a,b)=>a-b
function pairs(side,kind){
 const k=kind==='threshold'?2:4
 const measure=row=>[row[k],row[k+1],row[k]-row[k+1],row[0]]
 return ordSeries140['B'+places[side]].map((b,j)=>{
  const B=measure(b),I=measure(ordSeries140['I'+places[side]][j])
  return {B,I,d:I.map((v,k)=>subtract(v,B[k]))}
 })
}
let data
const hosts=[get('grChartA'),get('grChartG')]
function paint(host,field,unit,label){
 const w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 const j=Number(slider.value)-1
 const series=view.value==='both'?['B','I']:['d']
 const values=data.flatMap(p=>series.map(key=>p[key][field]))
 const lo=Math.min(...values),hi=Math.max(...values),pad=Math.max(.001,(hi-lo)*.085)
 const step=(hi-lo+2*pad)/4, bottom=lo-pad, top=hi+pad
 const ticks=Array.from({length:5},(_,i)=>bottom+step*i)
 const fmt=v=>num(v,step>=1?1:step>=.1?2:3)
 const fs=w<420?12:14
 const left=Math.max(...ticks.map(v=>fmt(v).length))*fs*.61+12,right=w-15
 const x=t=>left+(right-left)*t/43, y=v=>25+(h-53)*(top-v)/(top-bottom)
 const line=(x,y,x1,y1,color,extra='')=>`<path d="M${x} ${y}L${x1} ${y1}" stroke="${color}" fill="none" ${extra}/>`
 const text=(x,y,v,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${v}</text>`
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} over 44 pairs of beats" viewBox="0 0 ${w} ${h}" font-size="${fs}" fill="#284965">`
 svg+=text(left,15,unit,'start')+text(right,15,'Beat','end')
 for(const v of ticks)svg+=line(left,y(v),right,y(v),'#d0deeb')+text(left-7,y(v)+4,fmt(v),'end')
 for(const b of [1,8,15,22,29,36,44])svg+=line(x(b-1),25,x(b-1),h-28,'#dbe6f1')+text(x(b-1),h-6,b)
 if(top>0&&bottom<0)svg+=line(left,y(0),right,y(0),'#567088','stroke-dasharray="4 3"')
 svg+=line(x(j),21,x(j),h-26,'#173754','stroke-width="1.5" stroke-dasharray="4 3"')
 for(const key of series){
  const color=key==='I'?'#ad4500':'#0045ca'
  const points=data.map((p,i)=>x(i).toFixed(2)+','+y(p[key][field]).toFixed(2)).join(' ')
  svg+=`<polyline points="${points}" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" fill="none" ${key==='I'?'stroke-dasharray="7 3"':''}/>`
  svg+=`<circle cx="${x(j)}" cy="${y(data[j][key][field])}" r="5.6" stroke="#fff" stroke-width="2" fill="${color}"/>`
 }
 host.innerHTML=svg+'</svg>'
 host.onpointerdown=e=>{if(e.isPrimary&&e.button===0){host.setPointerCapture(e.pointerId);move(e)}}
 host.onpointermove=e=>{if(host.hasPointerCapture(e.pointerId))move(e)}
 function move(e){const beat=1+Math.round(43*(e.clientX-host.getBoundingClientRect().left-left)/(right-left));select(beat)}
}
function draw(){
 paint(hosts[0],2,'ms','APD90 contrast')
 paint(hosts[1],3,'mV·ms','Bipolar integral')
}
function select(n){
 slider.value=WB.clamp(n,1,44)
 const beat=+slider.value,side=pole.value==='minus'?'−X':'+X'
 get('grPrev').disabled=beat===1;get('grNext').disabled=beat===44
 get('grNumber').textContent=beat
 const p=data[beat-1],v=p.d
 get('grAPD').textContent='Δ '+signed(v[2],5)+' ms'
 get('grG').textContent='Δ '+signed(v[3],5)+' mV·ms'
 get('grCaption').textContent='Beat '+beat+' · '+side+' · '+marker.selectedOptions[0].text
 get('grTable').innerHTML=['Mean APD90 at −X (ms)','Mean APD90 at +X (ms)','Contrast (ms)','Gₓ (mV·ms)'].map((m,k)=>
  '<tr><th scope="row">'+m+'</th>'+['B','I','d'].map(key=>'<td>'+signed(p[key][k],5)+'</td>').join('')+'</tr>').join('')
 get('grSummary').textContent=v[2]*v[3]<0?'Opposite changes':'Changes in the same direction'
 get('grInterpret').textContent='At beat '+beat+', the APD90 contrast '+(v[2]<0?'decreases':'increases')+' by '+num(Math.abs(v[2]),5)+' ms. Gₓ increases by '+num(v[3],5)+' mV·ms.'
 get('grCaveat').textContent=beat===1&&pole.value==='minus'?'This first beat is sensitive to spatial resolution. The change in APD90 contrast reverses sign on a finer mesh.':'The changes in APD90 contrast and Gₓ have opposite signs in 87 of 88 pairs across the two pacing sites. The exception is the first beat paced from −X.'
 get('grKey').innerHTML=view.value==='both'?WB.line('Baseline B')+WB.line('Intervention I',1,true):WB.line('Intervention minus baseline')
 const params=new URLSearchParams({pairPole:pole.value,pairBeat:beat,pairMarker:marker.value})
 params.set('pairView',view.value)
 get('grFull').href='https://ajbermejov.github.io/MULE-M/ord.html?'+params+'#pairs'
 get('grMsg').textContent=''
 draw()
 rememberExperiment(location.protocol==='file:'?new URL(url()).hash:url())
}
function update(){data=pairs(pole.value,marker.value);select(+slider.value)}
function restore(initial){
 pole.value=initial?allowed('pairPole',['minus','plus'],'minus'):'minus'
 slider.value=initial?WB.value('pairBeat',1,44,44):44
 marker.value=initial?allowed('pairMarker',['threshold','slope'],'threshold'):'threshold'
 view.value=initial?allowed('view',['delta','both'],'delta'):'delta'
 update()
}
const readings=document.querySelector('.grRead')
readings?.addEventListener('keydown',e=>{
 if(e.target!==readings||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
 if(readings.scrollWidth<=readings.clientWidth)return
 e.preventDefault()
 readings.scrollLeft+=e.key==='ArrowRight'?40:-40
})
pole.onchange=marker.onchange=view.onchange=update
slider.oninput=()=>select(+slider.value)
get('grReset').onclick=()=>restore(false)
get('grNext').onclick=()=>select(+slider.value+1)
get('grPrev').onclick=()=>select(+slider.value-1)
get('grLink').onclick=()=>clip(sharePath(url()),get('grMsg'))
get('grCSV').onclick=()=>{
 const figure='https://mule-m.org/gradient.html'+new URL(url()).hash
 const rows=[['pace','beat','B_Gx_mV_ms','I_Gx_mV_ms','dG_mV_ms','B_contrast_threshold_ms','I_contrast_threshold_ms','ddAPD_ms','B_contrast_slope_ms','I_contrast_slope_ms','ddSlope_ms','displayed_marker','selected','source',
  'B_mean_APD90_threshold_minusX_ms','B_mean_APD90_threshold_plusX_ms','I_mean_APD90_threshold_minusX_ms','I_mean_APD90_threshold_plusX_ms',
  'B_mean_APD90_slope_minusX_ms','B_mean_APD90_slope_plusX_ms','I_mean_APD90_slope_minusX_ms','I_mean_APD90_slope_plusX_ms','Website version','Figure URL']]
 for(const side of ['minus','plus']){
  const slope=pairs(side,'slope')
  pairs(side,'threshold').forEach((p,i)=>{
   const q=slope[i]
   rows.push([places[side],i+1,p.B[3],p.I[3],p.d[3],p.B[2],p.I[2],p.d[2],q.B[2],q.I[2],q.d[2],marker.value,+(pole.value===side&&i+1===+slider.value),'MULE-M 1.9.1 ord-beats.csv · contrast −X minus +X · change I minus B',
    p.B[0],p.B[1],p.I[0],p.I[1],q.B[0],q.B[1],q.I[0],q.I[1],websiteVersion,figure])
  })
 }
 download('MULE-M-ORd-88-pairs.csv',linesCSV(rows),'text/csv')
}
function restoreComparison(){
 if(location.hash.split('?')[0]==='#gradient')restore(true)
}
window.addEventListener('hashchange',restoreComparison)
window.addEventListener('pageshow',e=>{if(e.persisted)restoreComparison()})
restore(true)
new ResizeObserver(draw).observe(get('gradient'))
})()
