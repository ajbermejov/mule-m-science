'use strict';
(()=>{
 const host=document.getElementById('thorax'),transfer=document.getElementById('transfer08');
 if(!host||!transfer)return;
 const track=document.getElementById('m8-track'),channel=document.getElementById('channel');
 const links=[transfer.querySelector('a'),...host.querySelectorAll('a[href*="laboratorio.html"]')];
 let previous='';
 function update(){
  const ms=track.value,lead=channel.value;
  if(!/^\d{1,3}$/.test(ms)||+ms>700||!/^(I{1,3}|aV[RLF]|V[1-6])$/.test(lead))return;
  const sample=lead+' at '+ms+' ms';
  if(sample===previous)return;
  previous=sample;
  const url=new URL('https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en&from=signals&ll=standard#torax');
  url.searchParams.set('thorax',lead);url.searchParams.set('t08',ms);
  for(const link of links)link.href=url.href;
  links[0].textContent='Open '+sample+' in Lab 08 (new tab)';
  transfer.hidden=false;
 }
 // The trace updates this value for playback, keyboard, chart and history changes.
 new MutationObserver(update).observe(track,{attributes:true,attributeFilter:['aria-valuetext']});
 window.addEventListener('pageshow',update);
 update();
})();
