'use strict';
(()=>{
 const host=document.getElementById('thorax'),transfer=document.getElementById('transfer08');
 if(!host||!transfer)return;
 const track=document.getElementById('m8-track'),channel=document.getElementById('channel');
 const links=[transfer.querySelector('a'),...host.querySelectorAll('a[href*="laboratorio.html"]')];
 // The lab uses the lead and time. These display settings are for the return link.
 const defaults={scale:'fit',yaw08:0,tilt08:0,map08:'fusion',zoom08:100,opacity08:50,
  atlas08:1,contours08:1,fixed08:0,labels08:1};
 let previous='';
 function update(){
  const ms=track.value,lead=channel.value;
  if(!/^\d{1,3}$/.test(ms)||+ms>700||!/^(I{1,3}|aV[RLF]|V[1-6])$/.test(lead))return;
  const sample=lead+' at '+ms+' ms';
  const view=typeof reader08==='undefined'?defaults:reader08?.state()||defaults;
  const settings=Object.keys(defaults).filter(k=>String(view[k])!==String(defaults[k]));
  const current=sample+settings.map(k=>'&'+k+'='+view[k]).join('');
  if(current===previous)return;
  previous=current;
  const url=new URL('https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en&from=signals&ll=standard#torax');
  url.searchParams.set('thorax',lead);url.searchParams.set('t08',ms);
  for(const key of settings)url.searchParams.set(key,view[key]);
  for(const link of links)link.href=url.href;
  links[0].textContent='Open '+sample+' in Lab 08 (new tab)';
  transfer.hidden=false;
 }
 // The trace updates this value for playback, keyboard, chart and history changes.
 const changes=new MutationObserver(update);
 changes.observe(track,{attributeFilter:['aria-valuetext']});
 changes.observe(document.getElementById('m8-scene'),{attributeFilter:['aria-label']});
 for(const link of links)for(const event of ['focus','pointerdown','click','contextmenu'])link.addEventListener(event,update);
 window.addEventListener('pageshow',update);
 update();
})();
