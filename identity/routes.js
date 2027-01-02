'use strict';
(() => {
  const historical = new Set(["siteHeader", "openFinder", "openNav", "finder", "find", "closeFind", "findStatus", "findList", "shade", "side", "modules", "closeNav", "main", "gx-estudio", "st-estudio", "thorax", "thoraxTitle", "place08", "openRecord", "m8-reset", "project", "case08", "m8-play", "m8-slow", "m8-back", "m8-forward", "m8-timeBox", "m8-track", "channel", "m8-stage", "m8-stagebox", "m8-scene", "m8-surface", "m8-labels", "m8-loading", "m8-view", "m8-hint", "m8-closer", "m8-farther", "m8-home", "m8-failure", "m8-retry", "m8-myokey", "m8-skinkey", "m8-negative", "m8-limit", "m8-extra", "m8-alpha", "m8-opacity", "m8-percent", "m8-isolines", "m8-lines", "m8-overlay", "m8-atlas", "m8-pins", "m8-uniform", "m8-constant", "m8-positive", "m8-reference", "m8-camera", "m8-left", "m8-right", "m8-tilt", "m8-up", "m8-down", "equation", "m8-eq", "m8-leadName", "m8-sample", "m8-reading", "m8-terms", "openRow", "m8-status", "predictLead", "m8-operands", "m8-chart", "m8-prompt", "m8-step", "m8-polarity", "m8-gridToggle", "m8-overview", "fixedScale", "m8-grid", "record08", "recordValue", "m8-download", "pngStatus", "table08", "tableReading", "method08", "m8-example", "m8-solve", "m8-answer", "reconstruct08", "model10", "ten-title", "wire", "field", "heart", "surface", "ten-instruction", "rotation-unit", "turn", "ten-degrees", "ten-left", "ten-right", "restore", "ten-fault", "ten-retry", "ecg", "lead", "reading", "paused", "stitle", "sdesc", "small", "big", "probe", "spot", "instant", "play", "previous", "next", "saveBeat", "beatMsg", "track-a", "scientific-collaborators", "collaborators-title", "contact", "prepareInquiry", "requestRights", "inquiry", "intent", "requestScope", "requestedMaterial", "decision", "draft", "letter", "openEmail", "closeInquiry", "projection", "projectionTitle", "answerToggle", "maskReading", "screenToggle", "leaveProject", "projectDisplay", "projectControls", "projectMessage"]);
  const scopes = {research:'research.html', education:'signals.html#thorax', experiments:'laboratory.html#experiments', publications:'publications.html', about:'about.html', profiles:'cell.html#profiles', torax:'signals.html#thorax'};
  function resolve() {
    const [id, tail] = location.hash.slice(1).split('?');
    if (!id || id==='contact' || id==='main') return;
    let path=Object.hasOwn(scopes,id)?scopes[id]:historical.has(id)?'signals.html#'+id:null;
    if (!path) return;
    const dest=new URL(path,location.href);
    const args = new URLSearchParams(location.search);
    for(const [key,value] of new URLSearchParams(tail)) if(key==='show')args.append(key,value); else args.set(key,value);
    const keep=new URLSearchParams();
    for(const [key,value] of args)if(/^(?:yaw08|tilt08|map08|zoom08|opacity08|atlas08|contours08|fixed08|labels08|thorax|t08|lead|ms|mesh|rotate|view|grid|zone|background|active|visible|kind|A|B|zoom|present|first|last|metric|pair|channel|offset|fraction|clock|scale|lang|show|w|omit|mode|at|digits|case)$/.test(key)&&/^[-a-zA-Z0-9_.]{1,24}$/.test(value))keep.append(key,value);
    if(keep.size)dest.hash+=('?'+keep);
    location.replace(dest);
  }
  resolve();
  const part=location.hash.slice(1).split('?')[0];
  if(location.protocol!=='file:'){
    // Reserve the header's type metrics before the first layout.
    for(const face of ['barlow','montserrat','plex-sans']){
      const link=document.createElement('link');
      link.rel='preload';link.as='font';link.type='font/woff2';link.crossOrigin='anonymous';
      link.href='identity/'+face+'.woff2';document.head.append(link);
    }
    if(['','main','home','top','mesh'].includes(part)){
      const link=document.createElement('link');
      link.rel='preload';link.as='script';link.fetchPriority='high';link.href='identity/ventricles.js';document.head.append(link);
    }
  }
  // Preserve the published stills and the native module directory if the viewer fails to load.
  document.addEventListener('DOMContentLoaded',()=>{
    const root=document.getElementById('mx-institute');
    if(!root || root.hasAttribute('data-current'))return;
    root.dataset.static='';
    const movie=root.querySelector('.movie');
    const poster=document.createElement('img');
    poster.className='stillPoster';
    poster.src='identity/poster.webp';
    poster.alt='Simulated ventricular transmembrane potential at 202 ms in the KCL 01 heart model.';
    movie.replaceWith(poster);
    const tip=root.querySelector('.motion-tip');
    const methods=document.createElement('a');
    methods.href='reproducibility.html#thorax';
    methods.textContent='Module 08 methods';
    tip.replaceChildren('Static view at 202 ms. Reload the page to retry the interactive model. ',methods);
    const modules=document.createElement('a');
    modules.href='laboratory.html';
    modules.textContent='Modules';
    root.querySelector('.mobilepaths button').replaceWith(modules);
    root.querySelectorAll('.rail .find,.toggle,#mx-lesson #mx-time,#mx-lesson .rangeends,#mx-lesson .tableview').forEach(el=>el.hidden=true);
    const preview=document.createElement('img');
    preview.id='study-preview';
    preview.className='staticPanel';
    preview.src='identity/v3-rest.webp';
    preview.alt='Ventricular repolarization in KCL 01, pair Q at 310 ms.';
    root.querySelector('#study-preview').replaceWith(preview);
    root.querySelector('#frontThorax').src='identity/module08.png';
    root.querySelector('#lead-preview').remove();
    root.querySelector('#mx-teaching .spotlight').setAttribute('aria-describedby','frontThorax');
  },{once:true});
  window.addEventListener('hashchange',resolve);
})();
