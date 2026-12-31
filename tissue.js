'use strict'
;(()=>{
 const E=window.Tissue140, $=id=>document.getElementById('ts'+id), panel=get('tissue')
 const {nx,ny,size,traceInterval,duration,xMM,yMM}=E
 const graph=WB.plot('tsGraph',t=>{if(E.current){stop();seek(Math.round(t))}})
 const canvas=$('Map'),ctx=canvas.getContext('2d'),image=ctx.createImageData(nx,ny)
 const controls=['Mode','Axis','Ratio','D']
 const stops=[[17,23,71],[25,74,114],[6,125,133],[67,159,136],[140,189,121],[245,215,91]]
 const palette=Array.from({length:256},(_,j)=>{
   const x=j*5/255,i=Math.min(4,Math.floor(x))
   return stops[i].map((c,k)=>Math.round(c+(x-i)*(stops[i+1][k]-c)))
 })
 const base={...E.defaults,t:110,view:'activation'}
 let state={...base},animation=0,job=0,sequence=0
 const f=(x,n=2)=>Number.isFinite(x)?num(x,n):'—'
 const str=x=>Number.isFinite(x)?x:''
 const link=()=>localLink(state,'tissue')
 const name=()=>String($('Mode').selectedOptions[0].textContent)
 const titles=['model','module','lab_version','experiment','fiber_axis','D_long_mm2_per_ms','ratio','Dx_mm2_per_ms','Dy_mm2_per_ms','cursor_ms']
 const settings=r=>['Mitchell-Schaeffer','02','1.9.1',r.mode,r.axis,r.d,r.ratio,r.Dx,r.Dy,state.t]
 function save(kind){
   const r=E.current
   if(!r)return
   halt()
   const rows=[],meta=settings(r)
   if(kind==='traces'){
     rows.push([...titles,'A_x_mm','A_y_mm','B_x_mm','B_y_mm','A_activation_ms','B_activation_ms','B_minus_A_ms','plane_speed_m_per_s','t_ms','v_A','v_B'])
     const common=[...meta,...r.probes.flatMap(i=>[xMM(i),yMM(i)]),...['arrivalA','arrivalB','delta','speed'].map(k=>str(r[k]))]
     for(let i=0;i<r.traceA.length;i++)rows.push([...common,i*traceInterval,r.traceA[i],r.traceB[i]])
   }else{
     rows.push([...titles,'x_mm','y_mm','blocked','probe','first_activation_ms','activated_by_cursor'])
     for(let i=0;i<size;i++)rows.push([...meta,xMM(i),yMM(i),r.blocked[i],['A','B'][r.probes.indexOf(i)]||'',str(r.arrival[i]),r.blocked[i]?'':Number(r.arrival[i]<=state.t)])
   }
   download('MULE-M-02-'+r.mode+'-'+kind+'.csv',linesCSV(rows),'text/csv')
 }
 function stop(){
   if(animation)window.SampleView?.pause()
   cancelAnimationFrame(animation);animation=0
   $('Play').textContent='Play'
 }
 function playback(){
   if(animation){stop();return}
   if(!E.current)return
   if(state.t===duration)seek(0)
   let origin=null
   const from=state.t
   $('Play').textContent='Pause'
   function update(now){
     if(origin===null)origin=now
     const t=Math.min(duration,from+Math.floor((now-origin)/35))
     if(t!==state.t)seek(t,false)
     if(t===duration){stop();remember(link());return}
     animation=requestAnimationFrame(update)
   }
   animation=requestAnimationFrame(update)
 }
 function showKey(){
   const activation=state.view==='activation'
   $('Activation').setAttribute('aria-pressed',String(activation))
   $('Voltage').setAttribute('aria-pressed',String(!activation))
   $('Unit').textContent=activation?'Activation time (ms)':'Normalized voltage v'
   const ticks=activation?[0,50,100,150,200]:[0,.25,.5,.75,1]
   $('Key').querySelector('.tsTicks').innerHTML=ticks.map(n=>'<span>'+n+'</span>').join('')
   $('KeyText').innerHTML=(activation?'<span class="tsShades"></span>No activation by the cursor time':'Dark blue indicates rest. Lighter colors indicate higher voltage.')+
     (state.mode==='barrier'?'<span class="tsShades tsBlock"></span>Hatched insulating barrier':'')
 }
 function paintField(r){
   let active=0,eligible=0
   const t=state.t,activation=state.view==='activation'
   const blocked=[33,41,54],hatch=[180,193,206],waiting=[246,248,250]
   for(let i=0;i<size;i++){
     let color
     if(r.blocked[i])color=(i%nx+Math.floor(i/nx))%4<2?blocked:hatch
     else{
       eligible++
       const fired=r.arrival[i]<=t
       if(fired)active++
       color=activation?(fired?palette[Math.round(r.arrival[i]*255/duration)]:waiting):palette[r.frames[t*size+i]]
     }
     image.data[4*i]=color[0];image.data[4*i+1]=color[1];image.data[4*i+2]=color[2];image.data[4*i+3]=255
   }
   ctx.putImageData(image,0,0)
   $('Percent').textContent=num(100*active/eligible,1)+'% activated'
   canvas.setAttribute('aria-label',[$('Unit').textContent,name(),t+' ms',$('Percent').textContent,
     ...r.probes.map((n,j)=>(j?'B':'A')+(r.arrival[n]<=t?' activated':' below threshold so far'))].join(', '))
 }
 function seek(t,updateURL=true){
   const r=E.current
   if(!r)return
   state.t=t
   $('Copied').replaceChildren()
   $('Time').value=t;$('Clock').textContent=t+' ms'
   $('Time').setAttribute('aria-valuetext',t+(t===1?' millisecond':' milliseconds'))
   $('Legend').innerHTML=WB.line('A  '+f(r.traceA[t/traceInterval],3),0)+WB.line('B  '+f(r.traceB[t/traceInterval],3),1,true)
   paintField(r);graph.cursor(t)
   window.SampleView?.draw(r,t)
   $('Printed').textContent=name()+' · '+state.axis.toUpperCase()+' fibers · D∥ = '+state.d+' mm²/ms · D∥/D⊥ = '+state.ratio+' · '+t+' ms'
   if(updateURL)remember(link())
 }
 function planePanel(root, check) {
   function add(parent, tag, content) {
     const node = document.createElement(tag)
     if (content) node.textContent = content
     parent.append(node)
     return node
   }
   const box = add(root, 'details')
   box.className = 'mm-plane-check fold'
   add(box, 'summary', 'Plane wave · check convergence')
   add(box, 'p', 'From rest, stimulate the left 4 mm for 2 ms and follow B at x = ' + check.x +
     ' mm for up to ' + check.limit + ' ms. Identical rows reduce the uniform sheet to one dimension. The first three runs refine time, then the last two refine space at the same time step.')
   const button = add(box, 'button', 'Compare arrival times')
   button.type = 'button'
   button.className = 'btn quiet'
   const report = add(box, 'p')
   report.setAttribute('role','status')
   const table = add(add(box,'div'), 'table')
   table.parentElement.className = 'scrolltable'
   table.hidden = true
   table.setAttribute('aria-label','Plane wave arrival at B by mesh and time step')
   const head = add(add(table,'thead'),'tr')
   for (const label of ['Δx (mm)','Δt (ms)','B (ms)']) add(head,'th',label).scope = 'col'
   const body = add(table,'tbody')
   let cancel
   function stop() {
     if (!cancel) return
     cancel()
     cancel = null
     button.textContent = 'Compare arrival times'
     report.textContent = ''
     table.hidden = true
     body.replaceChildren()
   }
   box.ontoggle = () => { if (!box.open && cancel) stop() }
   button.onclick = () => {
     if (cancel) return stop()
     body.replaceChildren()
     report.textContent = 'Computing arrival times…'
     button.textContent = 'Cancel comparison'
     cancel = check.run((rows, done) => {
       const {dx,dt,arrival} = rows[rows.length-1]
       const row = add(body,'tr')
       for (const value of [dx === 1/6 ? '1/6' : String(dx), String(dt), arrival === null ? '—' : arrival.toFixed(3)]) add(row,'td',value)
       table.hidden = false
       if (!done) return
       cancel = null
       button.textContent = 'Repeat comparison'
       const first = rows[0].arrival
       const later = first === null ? 'No crossing at B by ' + check.limit + ' ms on the original mesh. ' :
         first > 200 ? 'On the original mesh B crosses at ' + first.toFixed(3) + ' ms, beyond 200 ms. ' : ''
       const changes = rows.some(r => r.arrival !== null && r.arrival <= 200) &&
         rows.some(r => r.arrival === null || r.arrival > 200)
       report.textContent = later + (changes ? 'The grid or time step changes whether B crosses by 200 ms. ' : '') +
         'These comparisons test sensitivity to resolution. A dash means no crossing by ' + check.limit + ' ms.'
     },() => {
       stop()
       report.textContent = 'Comparison unavailable for these parameters.'
     })
   }
   return () => { stop(); box.remove() }
 }
 let closePlane
 function display(r){
   E.current=r
   showKey()
   r.probes.forEach((i,j)=>{
     const probe=$(j?'B':'A')
     probe.style.left=xMM(i)/60*100+'%';probe.style.top=yMM(i)/40*100+'%'
   })
   $('Coords').textContent='x = '+r.probes.map(i=>xMM(i)).join(' / ')+' mm'
   graph.paint({duration,pos:state.t,unit:'Normalized voltage v',domain:[0,1],title:'Voltage at probes A and B in the tissue sheet',
     series:[{v:r.traceA,dt:traceInterval,color:0},{v:r.traceB,dt:traceInterval,color:1,dash:true}]})
   const metric=(label,v,u,n=2,accent=false)=>WB.stat(label,f(v,n),Number.isFinite(v)?u:'',accent)
   $('Metrics').innerHTML=metric('Arrival at A',r.arrivalA,'ms')+metric('Arrival at B',r.arrivalB,'ms',2,true)+
     metric('B − A',r.delta,'ms')+metric('Plane speed',r.speed,'m/s',3)
   const notes={
     plane:'Plane speed uses the 27 mm separation between probes. Arrival times use the full 200 ms recording.',
     barrier:'The barrier lengthens the path. Compare the arrival at B with the plane wave at the same diffusion settings.',
     focal:'Both probes lie to the right of the central stimulus. The curvature of the wavefront changes as it spreads.',
     pair:'The probes record waves from two sites. Their time difference cannot determine a single propagation speed.'
   }
   $('Note').textContent=notes[state.mode]+(!Number.isFinite(r.delta)?' A dash marks an unavailable measurement within 200 ms.':'')
   $('Arrival').textContent=Number.isFinite(r.arrivalB)?'':
     'No threshold crossing at B within 200 ms. The observation window alone cannot establish conduction block.'+
     (r.mode==='plane'?' Compare arrival times over a longer interval below.':'')
   if(r.mode==='plane')closePlane=planePanel($('Plane'),E.comparePlane(r))
   seek(state.t,false)
   $('Progress').hidden=true
   panel.querySelector('.tsBody').inert=false
   panel.setAttribute('aria-busy','false')
 }
 function solve(delay=0){
   stop();clearTimeout(job)
   if(closePlane){closePlane();closePlane=null}
   $('Arrival').textContent=''
   const runId=++sequence
   E.current=null
   window.SampleView?.pending()
   $('Copied').replaceChildren()
   panel.setAttribute('aria-busy','true')
   panel.querySelector('.tsBody').inert=true
   $('Progress').textContent='Simulating the wavefront…'
   $('Progress').hidden=false
   $('DValue').textContent=num(state.d,2)+' mm²/ms'
   $('D').setAttribute('aria-valuetext',num(state.d,2)+' square millimeters per millisecond')
   $('RatioValue').textContent=state.ratio+' ×'
   let task
   function step(){
     if(runId!==sequence)return
     try{
       task??=E.create(state)
       const end=performance.now()+11
       do{
         if(task.advance(24)){display(task.result());return}
       }while(performance.now()<end)
       job=setTimeout(step,0)
     }catch{
       E.current=null
       window.SampleView?.failure()
       panel.setAttribute('aria-busy','false')
       $('Progress').textContent='The calculation stopped. Reset the experiment to try again.'
     }
   }
   job=setTimeout(step,delay)
 }
 function restore(reset=false){
   window.SampleView?.reset()
   const query=reset?new URLSearchParams():searchState()
   const parsed={...base}
   let invalid=false
   for(const k of Object.keys(base)){
     const values=query.getAll(k)
     if(!values.length)continue
     const v=values[0]
     const valid={mode:E.modes,axis:['x','y'],view:['activation','voltage']}[k]
     if(values.length!==1){invalid=true;continue}
     if(valid){
       if(valid.includes(v))parsed[k]=v
       else invalid=true
     }else{
       const [min,max,scale]={d:[.05,.35,100],ratio:[1,8,2],t:[0,duration,1]}[k]
       const n=Number(v)
       if(/^\d{1,3}(?:\.\d{1,6})?$/.test(v)&&n>=min&&n<=max&&Math.abs(n*scale-Math.round(n*scale))<1e-8)parsed[k]=n
       else invalid=true
     }
   }
   state=parsed
   $('Warning').hidden=!invalid
   $('Warning').textContent=invalid?'Invalid or repeated settings were reset to their defaults.':''
   for(const key of controls)$(key).value=state[key.toLowerCase()]
   if(reset)remember(link())
   solve()
 }
 for(const k of controls){
   const el=$(k)
   el.addEventListener(el.type==='range'?'input':'change',()=>{
     state[k.toLowerCase()]=el.type==='range'?el.valueAsNumber:el.value
     $('Warning').hidden=true
     remember(link());solve(el.type==='range'?100:0)
   })
 }
 for(const view of ['Activation','Voltage'])$(view).onclick=()=>{
   if(!E.current)return
   halt()
   state.view=view.toLowerCase()
   showKey();seek(state.t)
 }
 $('Reset').onclick=()=>restore(true)
 $('Time').oninput=()=>{stop();seek($('Time').valueAsNumber)}
 $('Play').onclick=()=>{playback();if(!animation)remember(link())}
 $('CSV').onclick=()=>save('traces')
 $('MapCSV').onclick=()=>save('activation')
 $('Link').onclick=()=>{stop();remember(link());clip(sharePath(link()),$('Copied'))}
 function halt(){if(animation){stop();remember(link())}}
 window.addEventListener('beforeprint',halt)
 window.addEventListener('pagehide',halt)
 window.addEventListener('hashchange',()=>{if(!location.hash||/^#tissue(?:\?|$)/.test(location.hash))restore()})
 restore()
})()
