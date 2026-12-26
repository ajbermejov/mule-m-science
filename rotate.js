'use strict'
let deliver
function loadSurface(encoded){
 const bytes=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0))
 if(bytes.length===514752)deliver(surfaceRenderer(bytes.buffer))
}
{
 const turn=get('turn'),wire=get('wire'),reset=get('restore'),canvas=get('surface')
 const object=canvas.parentElement,heart=get('heart')
 const ctx=canvas.getContext('2d',{alpha:true})
 const views=[...document.querySelectorAll('[data-angle]')]
 let render=null,state=null,drag=null,req=0,last=0
 function load(){
   if(!state)state=new Promise((resolve,reject)=>{
    deliver=resolve
    const script=document.createElement('script')
    script.src='kcl.js'
    script.onerror=reject
    document.head.appendChild(script)
   })
   return state
 }
 function paint(){ storeState();
   const rot=Number(turn.value),show=wire.getAttribute('aria-pressed')==='true'
   turn.setAttribute('aria-valuetext',rot+'°')
   storeState()
   if(!rot&&!show){
     canvas.hidden=true;heart.classList.remove('held');return
   }
   if(!render){
     load().then(p=>{render=p;queue()}).catch(()=>{
       turn.value='0';wire.setAttribute('aria-pressed','false')
       wire.disabled=true;turn.disabled=true;reset.disabled=true;canvas.hidden=true;heart.classList.remove('held')
       object.classList.add('still');storeState()
     })
     return
   }
   const i=views.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1
   const size=drag||last?480:1080
   if(size!==canvas.width)canvas.width=canvas.height=size
   ctx.putImageData(new ImageData(render(size,i,rot,show),size,size),0,0)
   canvas.hidden=false;heart.classList.add('held')
 }
 function queue(){cancelAnimationFrame(req);req=requestAnimationFrame(paint)}
 function change(){
   clearTimeout(last);last=setTimeout(()=>{last=0;queue()},120)
   queue()
 }
 function zero(){
   drag=null;turn.value='0';wire.setAttribute('aria-pressed','false');paint()
 }
 function end(){drag=null;queue()}
 object.addEventListener('pointerdown',e=>{
   if(e.button||!e.isPrimary||turn.disabled)return
   drag=[e.clientX,+turn.value]
   object.setPointerCapture(e.pointerId)
 })
 object.addEventListener('pointermove',e=>{
   if(!drag||!e.isPrimary)return
   turn.value=((Math.round(drag[1]+(e.clientX-drag[0])*240/object.clientWidth)+1980)%360+360)%360-180
   change()
 })
 for(const key of ['pointerup','pointercancel','lostpointercapture'])object.addEventListener(key,end)
 for(const b of views)b.addEventListener('click',zero)
 turn.addEventListener('input',change)
 reset.addEventListener('click',()=>views[0].click())
 wire.addEventListener('click',()=>{wire.setAttribute('aria-pressed',String(wire.getAttribute('aria-pressed')!=='true'));paint()})
 if(ctx){
   turn.disabled=false;wire.disabled=false;reset.disabled=false
   if(/^-?[0-9]{1,3}$/.test(single('rotate'))&&Math.abs(Number(single('rotate')))<=180)turn.value=single('rotate')
   if(single('mesh')==='1')wire.setAttribute('aria-pressed','true')
   paint()
 }
}
