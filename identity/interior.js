'use strict';
;(()=>{
 const select=q=>document.querySelector(q);
 const contact=select('#contact .contactEmail'),call=select('#mxShort');
 if(contact&&call&&'IntersectionObserver' in window)new IntersectionObserver(items=>{
  call.hidden=items[0].isIntersecting
 }).observe(contact);
 const ask=select('.mxAsk'),button=select('#openFinder'),box=select('#finder');
 ask.addEventListener('click',()=>{
  if(box.hidden)button.click();
  select('#find').focus();
  box.scrollIntoView({block:'start'})
 });
 new MutationObserver(()=>{
  ask.setAttribute('aria-expanded',String(!box.hidden));
  if(box.hidden&&button.offsetWidth===0&&document.activeElement===document.body)ask.focus({preventScroll:true})
 }).observe(box,{attributes:true,attributeFilter:['hidden']});
 select('#modules').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.body.classList.contains('drawer')){
   const group=e.target.closest('details[open]');
   if(group){group.open=false;group.querySelector('summary').focus()}
  }
 });
})();
