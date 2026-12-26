function sampleAt(plot,clientX,clientY){
  const {x}=new DOMPoint(clientX,clientY).matrixTransform(plot.getScreenCTM().inverse())
  return Math.min(800,Math.max(0,Math.round(x/.75)))
}
if(get('instant')){
  const time=get('instant'),lead=get('lead')
  let trace=recordedLeads.V6
  function selectLead(){
    trace=recordedLeads[lead.value]
    const hi=trace.indexOf(Math.max(...trace)),lo=trace.indexOf(Math.min(...trace))
    get('stitle').textContent='Lead '+lead.value
    get('sdesc').textContent='Maximum at '+hi+' ms, minimum at '+lo+' ms.'
    document.querySelector('.wave polyline').setAttribute('points',trace.map((v,i)=>i*.75+','+(150-150*v).toFixed(4)).join(' '))
    read()
  }
  const angles=[...document.querySelectorAll('[data-angle]')]
  const view=num=>{
    for(const b of angles)b.setAttribute('aria-pressed',String(Number(b.dataset.angle)===num))
    get('heart').src=['kcl.webp','kcl-b.webp','kcl-c.webp'][num-1]
    storeState()
  }
  const read=(event)=>{
    const i=Number(time.value),v=trace[i],x=i*.75
    get('probe').setAttribute('d','M'+x+' 0V240')
    get('spot').style.left=i/8+'%'
    get('spot').style.top=(150-150*v)/2.4+'%'
    get('reading').textContent=i+' ms   '+(v>=.0005?'+':'')+(Math.abs(v)<.0005?0:v).toFixed(3).replace('-', '−').replace('.','.')+' mV'
    time.setAttribute('aria-valuetext',get('reading').textContent)
    get('previous').disabled=i===0
    get('next').disabled=i===800
    if(event!=='frame')storeState()
  }
  for(const a of angles)a.addEventListener('click',()=>view(Number(a.dataset.angle)))
  time.addEventListener('input',read)
  let play=get('play'),running=false,frame=0
  play.disabled=false
  const stop=()=>{
    if(running){get('paused').textContent=get('reading').textContent;storeState()}
    running=false;cancelAnimationFrame(frame)
    play.setAttribute('aria-label','Play ECG at one-fifth speed')
    play.firstElementChild.firstElementChild.setAttribute('d','m7 4 12 8-12 8z')
  }
  
  play.addEventListener('click',()=>{
    if(running){stop();return}
    running=true
    play.setAttribute('aria-label','Pause')
    play.firstElementChild.firstElementChild.setAttribute('d','M8 5v14m8-14v14')
    const start=performance.now(),from=+time.value<800?+time.value:0
    
    function animate(now){
      if(!running)return
      time.value=Math.min(800,from+Math.max(0,Math.floor((now-start)/5)))
      read('frame')
      if(time.value==='800')stop()
      else frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',stop)
  time.addEventListener('input',stop)
  for(const id of ['previous','next'])get(id).addEventListener('click',stop)
  const plot=document.querySelector('.measurement .wave')
  function probe(e){stop();time.value=String(sampleAt(plot,e.clientX,e.clientY));read()}
  plot.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.button){plot.setPointerCapture(e.pointerId);probe(e)}})
  plot.addEventListener('pointermove',e=>{if(plot.hasPointerCapture(e.pointerId))probe(e)})
  plot.addEventListener('click',probe)
  for(const [id,direction] of [['previous',-1],['next',1]]){
    const button=get(id)
    button.addEventListener('click',()=>{
      time.value=String(Number(time.value)+direction)
      read()
    })
  }
  lead.disabled=false
  if(Object.hasOwn(recordedLeads,single('lead')))lead.value=single('lead')
  lead.addEventListener('change',()=>{stop();selectLead()})
  window.addEventListener('hashchange',()=>{
    
    const [where,fields]=location.hash.slice(1).split('?',2)
    if(where&&get(where))get(where).scrollIntoView()
    if(!fields){storeState();return}
    const query=new URLSearchParams(fields)
    const field=k=>query.getAll(k).length===1?query.get(k):null
    stop()
    if(field('scale'))get('fixedScale').checked=field('scale')==='fixed'
    if(field('thorax')||field('scale'))selectTrace(field('thorax')||chosen())
    if(/^[123]$/.test(field('view'))){
      view(Number(field('view')))
      get('wire').setAttribute('aria-pressed',String(field('mesh')==='1'))
      const angle=field('rotate')
      get('turn').value=/^-?[0-9]{1,3}$/.test(angle)&&Math.abs(Number(angle))<=180?angle:'0'
      get('turn').dispatchEvent(new Event('input'))
    }
    if(Object.hasOwn(recordedLeads,field('lead')))lead.value=field('lead')
    if(/^[0-9]{1,3}$/.test(field('ms'))&&Number(field('ms'))<=800)time.value=field('ms')
    selectLead()
    storeState()
  })
  const ms=single('ms')
  if(/^\d{1,3}$/.test(ms)&&Number(ms)<=800)time.value=ms
  view(/^[123]$/.test(single('view'))?Number(single('view')):1)
  selectLead()
  for(const control of [time,...angles])control.disabled=false
  for(const control of [time,lead,get('turn')])control.addEventListener('change',()=>{storeState()})
  for(const control of [get('previous'),get('next'),get('play'),get('wire'),get('restore'),...angles]){
    control.addEventListener('click',()=>queueMicrotask(()=>{storeState()}))
  }
  window.addEventListener('pagehide',saveReader)
  plot.addEventListener('pointerup',saveReader)
  storeState()
}
