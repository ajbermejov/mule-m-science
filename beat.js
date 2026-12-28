'use strict'
function sampleAt(plot,clientX,clientY){
  const matrix=plot.getScreenCTM()
  if(!matrix)return Number(get('instant').value)
  const {x}=new DOMPoint(clientX,clientY).matrixTransform(matrix.inverse())
  return Math.min(800,Math.max(0,Math.round(x/.75)))
}
if(get('instant')){
  const time=get('instant'),lead=get('lead'),play=get('play'),plot=get('ecg').querySelector('.wave')
  const angles=Array.from(get('field').querySelectorAll('[data-angle]'))
  let trace=recordedLeads.V6,frame=0,running=false
  function selectLead(){
    trace=recordedLeads[lead.value]
    const hi=trace.indexOf(Math.max(...trace)),lo=trace.indexOf(Math.min(...trace))
    get('stitle').textContent='Module 10, simulated lead '+lead.value
    get('sdesc').textContent='Maximum at '+hi+' ms, minimum at '+lo+' ms. Use the ECG time slider to inspect each sample.'
    plot.querySelector('polyline').setAttribute('points',trace.map((v,i)=>i*.75+','+(150-150*v).toFixed(4)).join(' '))
    read()
  }
  function view(num){
    for(const b of angles)b.setAttribute('aria-pressed',String(Number(b.dataset.angle)===num))
    get('heart').src=['kcl.webp','kcl-b.webp','kcl-c.webp'][num-1]
  }
  function read(){
    const i=Number(time.value),v=trace[i],x=i*.75
    get('probe').setAttribute('d','M'+x+' 0V240')
    get('spot').style.left=i/8+'%'
    get('spot').style.top=(150-150*v)/2.4+'%'
    const text=i+' ms  '+signed(v)+' mV'
    get('reading').textContent=text
    time.setAttribute('aria-valuetext','Lead '+lead.value+', '+text)
    get('previous').disabled=i===0
    get('next').disabled=i===800
    if(!running){
      play.textContent=i===800?'Replay ECG':'Play ECG'
      play.setAttribute('aria-label',play.textContent+' at one-fifth speed')
    }
  }
  function stop(){
    if(!running)return
    running=false
    cancelAnimationFrame(frame)
    read()
    get('paused').textContent='Lead '+lead.value+', '+get('reading').textContent
    storeState()
  }
  function seek(t){
    stop()
    time.value=t
    read()
    storeState()
  }
  play.addEventListener('click',()=>{
    if(running){stop();return}
    document.dispatchEvent(new CustomEvent('m10play'))
    running=true
    play.setAttribute('aria-label','Pause')
    play.textContent='Pause'
    const start=performance.now(),from=+time.value<800?+time.value:0
    function animate(now){
      if(!running)return
      time.value=Math.min(800,from+Math.max(0,Math.floor((now-start)/5)))
      read()
      if(time.value==='800')stop()
      else frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
  })
  document.addEventListener('m8play',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',stop)
  time.addEventListener('pointerdown',stop)
  time.addEventListener('input',()=>seek(time.value))
  function probe(e){seek(sampleAt(plot,e.clientX,e.clientY))}
  plot.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.button){plot.setPointerCapture(e.pointerId);probe(e)}})
  plot.addEventListener('pointermove',e=>{if(plot.hasPointerCapture(e.pointerId))probe(e)})
  for(const [id,direction] of [['previous',-1],['next',1]]){
    get(id).addEventListener('click',()=>{
      seek(Number(time.value)+direction)
      get('paused').textContent='Lead '+lead.value+', '+get('reading').textContent
    })
  }
  for(const a of angles)a.addEventListener('click',()=>view(Number(a.dataset.angle)))
  lead.addEventListener('change',()=>{stop();selectLead();storeState()})
  function restoreFields(field){
    if(Object.hasOwn(recordedLeads,field('lead')))lead.value=field('lead')
    if(/^\d{1,3}$/.test(field('ms'))&&Number(field('ms'))<=800)time.value=field('ms')
    if(/^[123]$/.test(field('view')))view(Number(field('view')))
    if(field('mesh')!==null)get('wire').setAttribute('aria-pressed',String(field('mesh')==='1'))
    const angle=field('rotate')
    if(angle!==null)get('turn').value=/^-?[0-9]{1,3}$/.test(angle)&&Math.abs(Number(angle))<=180?angle:'0'
    selectLead()
  }
  window.addEventListener('hashchange',e=>{
    const [where,fields]=new URL(e.newURL).hash.slice(1).split('?',2)
    if(!fields)return
    const query=new URLSearchParams(fields)
    if(!['lead','ms','rotate','mesh','view'].some(k=>query.has(k)))return
    const field=k=>query.getAll(k).length===1?query.get(k):null
    stop()
    restoreFields(field)
    get('turn').dispatchEvent(new Event('input'))
    storeState()
  })
  restoreFields(single)
  for(const control of [time,lead,play,...angles])control.disabled=false
  window.addEventListener('pagehide',storeState)

  // Chrome drops same-page PDF links when the state fragment is not a literal element ID.
  const sampleLink=document.querySelector('#model10 .ten-study a[href^="#ecg?"]')
  const home=document.querySelector('link[rel="canonical"]')
  if(sampleLink&&home){
    const fragment=sampleLink.getAttribute('href')
    const target=new URL(home.href)
    if(target.origin===location.origin&&target.pathname===location.pathname)target.pathname+='index.html'
    target.hash=fragment
    window.addEventListener('beforeprint',()=>{sampleLink.href=target.href})
    window.addEventListener('afterprint',()=>{sampleLink.href=fragment})

    // Keep references in locally printed PDFs usable away from the test computer.
    if(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
      const references=new Map()
      window.addEventListener('beforeprint',()=>{
        for(const link of document.querySelectorAll('#model10 figcaption a[href], #model10 .ten-study a[href], .library a[href]')){
          const path=link.getAttribute('href')
          if(!/^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/i.test(path))continue
          references.set(link,path)
          link.href=new URL(path,home.href).href
        }
      })
      window.addEventListener('afterprint',()=>{
        for(const [link,path] of references)link.setAttribute('href',path)
        references.clear()
      })
    }
  }
}
