'use strict';
(()=>{
 const isModel=location.pathname.endsWith('experiment.html');
 const host=document.querySelector(isModel?'#outcome':'#thorax');
 if(!host)return;
 const p=document.createElement('p'),a=document.createElement('a');
 a.target='_blank';a.rel='noopener noreferrer';
 p.append(a);host.append(p);
 const note=document.createElement('small');
 note.style.display='block';
 note.textContent=isModel?'Lab compares the same five recordings. Module 12 also tests each omission at fixed, uniform weights. Older releases require manual selection.':'Use the integrated view in module 08. Older releases open the default example. The camera and surface display are independent.';
 p.append(note);
 function update(){
  const url=new URL(isModel?'index.html?lang=en&from=experiment#weights':'laboratorio.html?lang=en&from=signals&ll=standard#torax',"https://ajbermejov.github.io/MULE-M/");
  const args=new URLSearchParams(location.hash.split('?')[1]||location.search);
  if(isModel){
   const w=document.querySelector('#w')?.getAttribute('aria-valuetext')??args.get('w')??document.querySelector('#weight, #w')?.value??'0.35', omit=document.querySelector('#omit')?.value??args.get('omit')??'0';
   if(!/^(?:0|1|0?\.\d{1,20}|1\.0{1,20}|[1-9](?:\.\d{1,18})?e-(?:[1-9]|1\d|20))$/.test(w)||!/^[0-5]$/.test(omit))return;
   url.searchParams.set('w',w);url.searchParams.set('omit',omit);
   a.textContent='Compare the errors at weight '+w+' in Lab (new tab)'
  }else{
   const ms=document.getElementById('m8-track').value,lead=document.getElementById('channel').value;
   if(!/^\d{1,3}$/.test(ms)||!/^(I{1,3}|aV[RLF]|V[1-6])$/.test(lead))return;
   url.searchParams.set('thorax',lead);url.searchParams.set('t08',ms);
   for(const link of host.querySelectorAll('a[href*="laboratorio.html"]'))link.href=url;
   a.textContent='Open '+lead+' at '+ms+' ms in Lab 08 (new tab)'
  }
  a.href=url
 }
 for(const evt of ['input','change','click','hashchange','pageshow','focusin'])window.addEventListener(evt,()=>requestAnimationFrame(update));
 host.addEventListener('click',update,true);
 update();
})();
