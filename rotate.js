'use strict'
let deliver
function loadSurface(encoded){
  const bytes=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0))
  if(bytes.length===514752&&deliver)deliver(surfaceRenderer(bytes.buffer))
}
{
  const turn=get('turn'),wire=get('wire'),reset=get('restore'),canvas=get('surface')
  const left=get('ten-left'),right=get('ten-right'),retry=get('ten-retry'),fault=get('ten-fault')
  const object=canvas.parentElement,heart=get('heart')
  const views=Array.from(get('field').querySelectorAll('[data-angle]'))
  let ctx=canvas.getContext('2d',{alpha:true}),render=null,drag=null,req=0,last=0,loading=false
  function queue(){cancelAnimationFrame(req);req=requestAnimationFrame(paint)}
  function enabled(on){
    for(const el of [left,right,turn,reset,wire])el.disabled=!on
    object.classList.toggle('still',!on)
    get('ten-instruction').textContent=on?'Drag to rotate':'Rotation'
    object.tabIndex=on?0:-1
  }
  function thumbnail(){canvas.hidden=true;heart.classList.remove('held')}
  function fail(){
    loading=false
    drag=null
    render=null
    enabled(false)
    thumbnail()
    turn.value=0
    wire.setAttribute('aria-pressed','false')
    get('ten-degrees').textContent='0°'
    turn.setAttribute('aria-valuetext','0°')
    fault.textContent='The 3D view could not load. Select a preset view or try again.'
    retry.hidden=false
    storeState()
  }
  function load(){
    if(loading || !ctx){if(!ctx)fail();return}
    loading=true
    fault.textContent='Loading the mesh…'
    retry.hidden=true
    const script=document.createElement('script')
    script.src='kcl.js'
    let settled=false
    function finish(draw){
      if(settled)return
      settled=true
      deliver=null
      clearTimeout(timer)
      script.remove()
      loading=false
      if(!draw){fail();return}
      render=draw
      fault.textContent=''
      enabled(true)
      queue()
    }
    const timer=setTimeout(()=>finish(null),15000)
    deliver=finish
    script.onerror=()=>finish(null)
    script.onload=()=>finish(null)
    document.head.appendChild(script)
  }
  function paint(){
    const rot=Number(turn.value),show=wire.getAttribute('aria-pressed')==='true'
    turn.setAttribute('aria-valuetext',rot+'°')
    get('ten-degrees').textContent=rot+'°'
    if(!drag)storeState()
    if(!rot&&!show){thumbnail();return}
    if(!render){if(retry.hidden)load();return}
    const i=views.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1
    const size=drag||last?400:Math.max(560,Math.min(1080,Math.round(object.clientWidth*2.5)))
    try{
      if(size!==canvas.width)canvas.width=canvas.height=size
      ctx.putImageData(new ImageData(render(size,i,rot,show),size,size),0,0)
      canvas.hidden=false
      heart.classList.add('held')
    }catch{fail()}
  }
  function change(){
    clearTimeout(last);last=setTimeout(()=>{last=0;queue()},120)
    queue()
  }
  function spin(value){turn.value=((Math.round(value)+180)%360+360)%360-180;change()}
  function zero(){
    drag=null
    turn.value='0'
    wire.setAttribute('aria-pressed','false')
    paint()
  }
  function end(){if(drag){drag=null;queue()}}
  object.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary||turn.disabled)return
    drag=[e.clientX,+turn.value,e.pointerId]
    object.setPointerCapture(e.pointerId)
  })
  object.addEventListener('pointermove',e=>{
    if(!drag||drag[2]!==e.pointerId)return
    spin(drag[1]-(e.clientX-drag[0])*240/object.clientWidth)
  })
  for(const key of ['pointerup','pointercancel','lostpointercapture'])object.addEventListener(key,end)
  for(const b of views)b.addEventListener('click',zero)
  turn.addEventListener('input',change)
  turn.addEventListener('change',storeState)
  reset.addEventListener('click',()=>views[0].click())
  left.addEventListener('click',()=>spin(+turn.value-15))
  right.addEventListener('click',()=>spin(+turn.value+15))
  object.addEventListener('keydown',e=>{
    if(turn.disabled)return
    if(e.key==='Home')reset.click()
    else if(e.key==='ArrowRight')right.click()
    else if(e.key==='ArrowLeft')left.click()
    else return
    e.preventDefault()
  })
  wire.addEventListener('click',()=>{wire.setAttribute('aria-pressed',String(wire.getAttribute('aria-pressed')!=='true'));paint()})
  retry.addEventListener('click',()=>{
    ctx=canvas.getContext('2d',{alpha:true})
    if(!ctx){fail();return}
    enabled(true)
    retry.hidden=true
    wire.setAttribute('aria-pressed','true')
    wire.focus()
    paint()
  })
  if(ctx){enabled(true);paint()}else fail()
}
