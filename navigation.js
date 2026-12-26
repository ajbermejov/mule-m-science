'use strict';
(()=>{
 const btn=get('openNav'),panel=get('side'),menu=get('modules')
 const small=matchMedia('(max-width:1120px)')
 function responsive(){return small.matches||!get('case08')}
 function open(b,back=true){
  document.body.classList.toggle('drawer',b)
  btn.setAttribute('aria-expanded',String(b))
  for(let n of allNodes('#siteHeader,#finder,main,footer,.skip'))n.inert=b
  if(b){
   get('closeNav').focus();menu.scrollTop=0
  }else if(back)btn.focus({preventScroll:true})
 }
 btn.hidden=false
 btn.onclick=()=>open(true)
 get('closeNav').onclick=get('shade').onclick=()=>open(false)
 panel.addEventListener('keydown',e=>{
  if(!document.body.classList.contains('drawer'))return
  if(e.key==='Escape'){e.preventDefault();open(false)}
  if(e.key!=='Tab')return
  const items=allNodes('button,summary,a',menu).filter(e=>e.getClientRects().length)
  if(e.shiftKey&&e.target===items[0]){e.preventDefault();items.at(-1).focus()}
  if(!e.shiftKey&&e.target===items.at(-1)){e.preventDefault();items[0].focus()}
 })
 panel.addEventListener('click',e=>{
  const a=e.target.closest('a[href]')
  if(!a)return
  if(document.body.classList.contains('drawer'))open(false)
  const id=a.getAttribute('href')
  if(id.startsWith('#')){
   const dest=get(id.slice(1));if(!dest)return
   dest.tabIndex=-1;requestAnimationFrame(()=>dest.focus({preventScroll:true}))
  }
 })
 small.addEventListener('change',()=>{if(document.body.classList.contains('drawer'))open(false,false)})
 window.addEventListener('pagehide',()=>{if(document.body.classList.contains('drawer'))open(false,false)})
 if(get('case08')){
  function track(){
   const ten=get('model10').getBoundingClientRect().top<innerHeight*.45
   for(let b of allNodes('[data-module="8"],[data-module="10"]',panel))
    if(b.dataset.module===(ten?'10':'8'))b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')
  }
  window.addEventListener('scroll',track,{passive:true});track()
 }
})()
