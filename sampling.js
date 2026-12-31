'use strict'
;(() => {
 const by=id=>document.getElementById('sp'+id)
 const E=window.Tissue140, calc=window.Sampling02
 if(!E||!calc||!by('Study'))return
 const time=document.getElementById('tsTime')
 const pause=()=>{const p=document.getElementById('tsPlay');if(p.textContent==='Pause')p.click()}
 const mm=x=>x===null?'—':x.toFixed(2)
 const signed=x=>x===null?'—':(x>0?'+':'')+mm(x)
 const selected=()=>Number(by('Step').value)
 const spokenUnit=(n,unit)=>n+' '+unit+(n===1?'':'s')
 const anchor=()=>Number(by('Anchor').value)
 const announce=s=>{if(by('Live').textContent!==s)by('Live').textContent=s}
 const reason={
   before:'No sampled site has reached the activation threshold yet.',
   after:'All sampled sites have reached the activation threshold.',
   ambiguous:'The activation pattern is inconsistent with a single wavefront moving to the right.',
   invalid:'Some observations are missing or invalid.'
 }
 const labels={
   closer:'The estimate at 2 mm spacing is closer to the reference midpoint.',
   farther:'The estimate at 2 mm spacing is farther from the reference midpoint.',
   equal:'Both estimates are equally far from the reference midpoint.',
   unavailable:'The estimates at 4 mm and 2 mm spacing cannot be compared.'
 }
 const predictions={closer:'a decrease',equal:'no change',farther:'an increase'}
 function explainMissing(rows){
   const clauses=[]
   for(const status of ['before','after','ok']){
     const spacings=rows.filter(m=>m.status===status).map(m=>m.q/2+' mm')
     if(!spacings.length)continue
     if(spacings.length===rows.length)return reason[status]+' No grid brackets the wavefront.'
     const list=spacings.length===3?spacings.slice(0,2).join(', ')+', and '+spacings[2]:spacings.join(' and ')
     const grids=list+(spacings.length===1?' grid':' grids')
     if(status==='ok')clauses.push('The '+grids+(spacings.length===1?' brackets':' bracket')+' the wavefront.')
     else if(status==='before')clauses.push('No site on the '+grids+' has reached threshold yet.')
     else clauses.push('All sites on the '+grids+' have reached threshold.')
   }
   return clauses.join(' ')
 }
 let last=null,revealed=false,guess='',trial=null
 for(let r=0;r<8;r++)by('Anchor').add(new Option(mm(E.xMM(r))+' mm',String(r)))
 const guide=document.querySelector('.spJump')
 guide.onclick=e=>{e.preventDefault();by('Title').tabIndex=-1;by('Title').focus({preventScroll:true});document.getElementById('sampling').scrollIntoView()}
 function resetGuess(){
   guess=''
   by('Guess').value=''
   by('Feedback').hidden=true
   by('Feedback').textContent=''
 }
 function hide(){
   resetGuess()
   revealed=false
   by('Results').hidden=true
   by('Challenge').hidden=false
   by('FineKey').hidden=true
   by('Body').replaceChildren()
   for(const k of ['Verdict','Why','Caption','Task','Live'])by(k).textContent=''
 }
 function inactive(s,canReturn=true){
   if(by('Study').hidden && by('Notice').textContent===s && by('Return').hidden===!canReturn)return
   last=null;hide()
   by('Study').hidden=true
   by('Notice').hidden=false
   by('Notice').textContent=s
   by('Return').hidden=!canReturn
   by('Plot').replaceChildren()
   by('Plot').removeAttribute('aria-label')
   by('Observation').textContent=''
   announce(s)
 }
 function reset(){
   by('Anchor').value='0';by('Step').value='8';by('Fine').checked=true
   hide()
 }
 function paint(){
   if(!last||by('Study').hidden)return
   const {s,t,rows,r}=last
   const row=rows.find(m=>m.q===selected())
   const ref=rows[3].mid
   const overlay=revealed&&by('Fine').checked&&ref!==null
   by('FineKey').hidden=!overlay
   by('Fine').disabled=ref===null
   const obs=row.mid===null?reason[row.status]:
     'The sites at '+mm(row.left)+' mm and '+mm(row.right)+' mm bracket the wavefront. The midpoint is at '+mm(row.mid)+' mm.'
   by('Observation').textContent=obs
   const el=by('Plot')
   const w=Math.max(216,Math.floor(el.clientWidth)),h=127
   const span=w<470?9:16, margin=52
   const center=row.mid??(row.status==='before'?0:60)
   const start=Math.min(60-span,Math.max(0,Math.round(center-span/2)))
   const x=v=>margin+(w-margin*2)*(v-start)/span
   const line=(x1,y1,x2,y2,c,extra='')=>'<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="'+c+'" '+extra+'/>'
   let g='<svg aria-hidden="true" width="100%" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'
   if(row.mid!==null)g+='<rect x="'+x(row.left)+'" y="34" width="'+(x(row.right)-x(row.left))+'" height="45" fill="#fae2c7"/>'
   const divisions=w<470?1:4
   for(let j=0;j<=divisions;j++){
     const v=start+span*j/divisions,pos=x(v)
     g+=line(pos,33,pos,92,'#becbd7')+'<text text-anchor="middle" x="'+pos+'" y="110">'+v+'</text>'
   }
   g+=line(x(start),57,x(start+span),57,'#64798b')
   if(overlay)g+=line(x(ref),32,x(ref),90,'#075e57','stroke-width="2.5" stroke-dasharray="5 3"')
   for(const i of row.indices){
     const u=E.xMM(i)
     if(u<start||u>start+span)continue
     const cx=x(u),active=s.arrival[40*120+i]<=t
     const size=Math.min((u===row.left||u===row.right)?5:3.3, (w-2*margin)/span*0.21)
     g+=active?'<circle cx="'+cx+'" cy="57" r="'+size+'" fill="#124b98"/>':
       '<rect x="'+(cx-size)+'" y="'+(57-size)+'" width="'+(2*size)+'" height="'+(2*size)+'" stroke="#1b364c" stroke-width="1.7" fill="white"/>'
     if(u===row.left||u===row.right){
       const left=u===row.left,dx=left?-5:5
       g+='<text x="'+(cx+dx)+'" y="23" text-anchor="'+(left?'end':'start')+'">'+mm(u)+'</text>'
     }
   }
   if(row.mid!==null){
     const pos=x(row.mid)
     g+=line(pos,39,pos,74,'#9b410d','stroke-width="2"')+'<path d="M'+pos+' 65 l7 7 -7 7 -7 -7Z" fill="#9b410d"/>'
   }
   el.innerHTML=g+'</svg>'
   el.setAttribute('aria-label','Row 40 at y = 20.25 mm. The plot spans x = '+start+' to '+(start+span)+' mm. Sites are '+row.q/2+' mm apart. '+obs+(overlay?' The dashed line marks the reference midpoint at '+mm(ref)+' mm.':''))
   by('Pattern').textContent='x (mm) · '+row.indices.length+' sites along the row · First site at '+mm(E.xMM(row.indices[0]))+' mm'
 }
 function results(){
   const {rows,verdict,delta,t,r}=last
   const [a,b,,ref]=rows
   by('Verdict').textContent=labels[verdict]
   by('Why').textContent=delta===null?explainMissing(rows):
     'The 2 mm grid samples the midpoint of the 4 mm interval at '+mm(a.mid)+' mm. '+
     (b.left===a.mid?'This site has reached threshold, so the wavefront lies in the right half of the interval. ':
       'This site has yet to reach threshold, so the wavefront lies in the left half of the interval. ')+
     'The absolute difference from the reference ('+mm(ref.mid)+' mm) '+
     (verdict==='equal'?'stays at '+mm(a.abs)+' mm.':
       (verdict==='closer'?'decreases':'increases')+' from '+mm(a.abs)+' mm to '+mm(b.abs)+' mm ('+signed(delta)+' mm).')
   by('Feedback').hidden=!guess
   if(guess)by('Feedback').textContent='You predicted '+predictions[guess]+' in the absolute difference at '+t+' ms with the anchor at '+mm(E.xMM(r))+' mm.'
   by('Caption').textContent='Measurements in millimeters at '+t+' ms · Anchor at '+mm(E.xMM(r))+' mm'
   const body=by('Body');body.replaceChildren()
   for(const m of rows){
     const tr=body.insertRow(),th=document.createElement('th')
     th.scope='row'
     th.textContent=m.q===1?'0.5 (full)':String(m.q/2)
     tr.append(th)
     if(m.mid===null){
       const note=document.createElement('span'),cause=document.createElement('span')
       note.className='spCause'
       note.textContent=m.status==='after'?'All activated':m.status==='before'?'None activated':'No interval'
       cause.id='spCause'+m.q
       cause.hidden=true
       cause.textContent=reason[m.status]||'No interval is available.'
       th.append(note,cause)
       tr.setAttribute('aria-describedby',cause.id)
     }
     const values=[m.left,m.right,m.width,m.mid,ref.mid,m.error,m.abs]
     values.forEach((v,i)=>{
       const cell=tr.insertCell()
       if(v!==null && i!==5){cell.textContent=mm(v);return}
       const mark=document.createElement('span'),spoken=document.createElement('span')
       mark.setAttribute('aria-hidden','true')
       mark.textContent=v===null?'—':signed(v)
       spoken.className='spLive'
       spoken.textContent=v===null?'Unavailable':
         (v<0?'minus ':v>0?'plus ':'')+(Math.abs(v)===1?'1 millimeter':mm(Math.abs(v))+' millimeters')
       cell.append(mark,spoken)
     })
   }
   trial={t:t===68?83:68,r:(r+3)%8}
   by('Task').textContent='Set the time to '+trial.t+' ms and the anchor to '+mm(E.xMM(trial.r))+' mm. Use the endpoints at 4 mm and 2 mm spacing to explain your prediction. Then advance to 200 ms. Can you still bracket the wavefront? Explain why a missing interval alone cannot establish conduction block.'
 }
 function draw(s,t){
   if(s.mode!=='plane'||s.d!==0.2||s.axis!=='x'||s.ratio!==3){
     inactive('This experiment requires a plane wave, horizontal fibers, a longitudinal diffusion coefficient of 0.20 mm²/ms, and an anisotropy ratio of 3.');return
   }
   const r=anchor(),q=selected()
   if(!Number.isInteger(t)||t<0||t>200||by('Anchor').selectedIndex<0||![8,4,2,1].includes(q)){
     inactive('The sampling settings are invalid. Restore the default settings to continue.');return
   }
   if(!last||t!==last.t||r!==last.r||q!==last.q||s!==last.s){resetGuess();announce('')}
   // Changing only the displayed spacing preserves all four sampled intervals.
   if(last && last.s===s && last.t===t && last.r===r && last.q!==q){
     last.q=q
     paint()
     return
   }
   const computed=calc.evaluate(s,t,r)
   if(computed.rows.some(m=>['invalid','ambiguous'].includes(m.status))){
     inactive('The data are invalid or inconsistent with a single wavefront moving to the right.');return
   }
   last={s,t,r,q,...computed}
   by('Notice').hidden=true;by('Return').hidden=true;by('Study').hidden=false
   by('Time').style.setProperty('--elapsed',t/2+'%')
   by('Time').value=t;by('Time').setAttribute('aria-valuetext',spokenUnit(t,'millisecond'))
   by('Clock').textContent=t+' ms'
   paint()
   if(revealed)results()
 }
 const seek=t=>{time.value=String(t);time.dispatchEvent(new Event('input',{bubbles:true}))}
 function announceObservation(){
   announce('Sites are '+spokenUnit(selected()/2,'millimeter')+' apart. '+by('Observation').textContent+(revealed?' '+labels[last.verdict]:''))
 }
 by('Time').oninput=e=>seek(e.target.valueAsNumber)
 by('Time').onchange=()=>{if(last)announceObservation()}
 for(const id of ['Step','Anchor'])by(id).onchange=()=>{
   pause();if(E.current)draw(E.current,time.valueAsNumber)
   if(last)announceObservation()
 }
 by('Fine').onchange=paint
 by('Return').onclick=()=>{document.getElementById('tsReset').click();by('Title').tabIndex=-1;by('Title').focus()}
 by('Guess').onfocus=pause
 by('Reveal').onclick=()=>{
   pause()
   if(!last)return
   guess=by('Guess').value
   revealed=true;by('Challenge').hidden=true;by('Results').hidden=false
   paint();results();by('Verdict').focus()
   // The focused heading provides the result and its description.
   announce('')
 }
 by('Again').onclick=()=>{pause();hide();paint();by('Guess').focus()}
 by('Try').onclick=()=>{
   pause();const next=trial
   hide();by('Anchor').value=String(next.r);by('Step').value='8'
   seek(next.t);by('Time').focus()
 }
 by('Save').onclick=()=>{
   pause()
   if(!last||!revealed)return
   const {s,t,r,q,rows,delta,verdict}=last
   const data=[['website_version','model_module','mode','axis','D_long_mm2_per_ms','ratio','row','y_mm','time_ms','r','anchor_mm','selected_mm','spacing_mm','first_index','index_stride','last_index','status','left_mm','right_mm','width_mm','midpoint_mm','reference_mm','signed_mm','absolute_mm','delta_abs_2_minus_4_mm','comparison']]
   for(const m of rows)data.push(['git:'+window.csvSource.revision,'02-1.9.1',s.mode,s.axis,s.d,s.ratio,40,20.25,t,r,E.xMM(r),q/2,m.q/2,m.indices[0],m.q,m.indices.at(-1),m.status,m.left,m.right,m.width,m.mid,rows[3].mid,m.error,m.abs,delta,verdict].map(v=>v??''))
   const name='MULE-M-02-sampling-'+t+'ms-r'+r+'.csv',csv=linesCSV(data)
   download(name,csv,'text/csv')
   window.csvSource.record(by('Record'),name,csv,{
     page:'tissue.html#sampling',model_module:'02-1.9.1',
     time_ms:t,anchor_mm:E.xMM(r),selected_mm:q/2,activation_file:'MULE-M-02-plane-activation.csv'
   })
   announce('CSV download requested for the comparison at '+spokenUnit(t,'millisecond')+'.')
 }
 new ResizeObserver(paint).observe(by('Plot'))
 window.SampleView={draw,reset,pause:()=>{if(last)announce('Simulation paused at '+spokenUnit(last.t,'millisecond')+'.'+(revealed?' '+labels[last.verdict]:''))},
   pending:()=>inactive('Calculating the activation map…',false),
   failure:()=>inactive('The simulation stopped. Restore the default settings to try again.')}
})()
