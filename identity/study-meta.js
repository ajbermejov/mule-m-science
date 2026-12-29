'use strict';
(()=>{
 const title=document.querySelector('title[data-title-en]');
 if(!title)return;
 if(document.documentElement.lang==='en'){
  document.title=title.dataset.titleEn;
  const meta=document.querySelector('meta[name=description]');
  meta.content=meta.dataset.descriptionEn;
  document.querySelector('link[rel=canonical]').href=document.querySelector('link[hreflang=en]').href;
 }else document.title=title.dataset.titleEs;
})();
