'use strict';
(()=>{
 const root=document.querySelector('.mxStudy');
 if(!root)return;
 const q=root.id==='v3', data=q?{"protocol":"I11-A","pair":"Q","lead":"V3","yaw":55,"section":10,"range":[-85,15],"rest":310,"columns":7,"width":280,"height":244,"times":[250,252,254,256,258,260,262,264,266,268,270,272,274,276,278,280,282,284,286,288,290,292,294,296,298,300,302,304,306,308,310,312,314,316,318,320,322,324,326,328,330,332,334,336,338,340,342,344,346,348,350,352,354,356,358,360,362,364,366,368,370,372,374,376,378,380,382,384,386,388,390,392,394,396,398,400],"waves":[[-8.580375993050282e-13,-8.580375993050282e-13,-8.580375993050282e-13,-8.580375993050282e-13,-8.580375993050282e-13,-8.580375993050282e-13,0.0016229338089836492,0.030730479187302984,0.18980550009667946,0.6326635355637875,1.6998967598865122,3.778655571106232,7.104412810895459,11.911591101544934,18.03874858986462,24.9189249939191,32.164116897227494,39.20308991177804,44.991193406108536,49.12810383607733,52.69259872189846,56.9157539098898,61.83204071441382,67.30660272507887,73.03801986659757,78.8392884847016,84.56272149707868,90.08501517187767,95.23389109881796,99.82532826253251,103.70514052719079,106.70549218330814,108.62370355933831,109.35403341007566,108.88625758696915,107.2255011398262,104.39158259762593,100.44143042391502,95.5211250848497,89.84013287361046,83.80614014929648,77.88409982746941,72.39714317937782,67.67624676484684,63.66436031103452,59.90560902316755,56.12855180289506,51.88271633015781,46.247090696778166,38.94651212550735,31.185069659505004,24.3179284848201,18.50106752355855,13.717224978305348,9.777374000798272,6.600471374123563,4.137196738929226,2.353941645531006,1.158468804735499,0.4362672139158975,0.09136807538759882,0.00222250187540773,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[-8.580375993050282e-13,-0.0016567627974739655,-0.052012683876410226,-0.2154209206157504,-0.6321158209561214,-1.3867443228937615,-2.490246014241302,-4.067253720079538,-6.325851989567066,-9.444854685627375,-13.589224707289926,-18.66266452117588,-24.663590374430044,-31.6948568743403,-39.71077052207241,-48.581589521128485,-57.99868504590265,-67.43194614010234,-76.24907980779614,-83.9596863882605,-90.25136477609834,-94.71322286891453,-95.6088565677042,-91.96276885727465,-84.07965130448675,-72.59158441436749,-57.94562135764725,-40.57264179630754,-21.17637582998973,-0.5409083209917895,20.662976118722696,41.836545964991345,62.526415467433836,82.41777887807659,101.15050899601496,118.43015377547941,134.04818635666823,147.69676928580725,159.0010032565816,167.6334771778378,173.30047651357296,175.99080338132393,175.62098008150895,172.02645646888328,165.21527236802052,155.30397030639966,142.6125788597933,127.70708285580577,111.27973024117705,93.90429982795453,75.99908255394203,58.10221088386078,42.09728573692501,29.125344687256238,19.06376676863514,11.477077314787785,6.12721017713973,2.802364193713202,1.0255789728344986,0.24474603175832738,0.02372222790000824,0.00016857806439637428,0,0,0,0,0,0,0,0,0,0,0,0,0,0]]}:{"columns":9,"size":360,"times":[202,210,218,225,233,241,249,256,264,272,280,288,295,303,311,319,326,334,342,350,358,365,373,381,389,396,404,412,420,428,435,443,451,459,466,474,482,490,498,505,513,521,529,536,544,552,560,568,575,583,591,599,606,614,622,630,638,645,653,661,669,676,684,692,0,8,15,23,31,39,46,54,62,70,78,85,93,101,109,116,124,132,140,148,155,163,171,179,186,194]}, times=data.times;
 const one=selector=>root.querySelector(selector);
 if(q&&location.protocol==='file:'){
  one('a[download][href="preview/v3-q.json"]')?.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
   e.preventDefault();
   download('v3-q.json',JSON.stringify(data)+'\n','application/json');
  });
 }
 const slider=one('input'),play=one('.mxPlay'),image=one('.mxSlice'),link=one('#openPairQ');
 // The entire atlas is required for every time, including bookmarked positions.
 if('IntersectionObserver' in window){
  const show=()=>{image.dataset.ready='';near.disconnect()};
  const near=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))show()
  },{rootMargin:'240px 0px'});
  near.observe(image);
  image.dataset.deferred='';
  root.addEventListener('focusin',show,{once:true});
  window.addEventListener('beforeprint',show,{once:true});
  if(location.hash.slice(1).split('?')[0]===root.id||location.search.includes('t='))show()
 }else image.dataset.ready='';
 const dots=root.querySelectorAll('circle'), numbers=root.querySelectorAll('.mxReadings b');
 const source=link?.getAttribute('href');
 const digits=q?3:4, n=times.length, cols=data.columns, rows=Math.ceil(n/cols);
 let i=times.indexOf(q?310:202), job=null;
 const fmt=v=>(Number(Math.abs(v).toFixed(digits))===0?'':v<0?'−':'+')+Math.abs(v).toFixed(digits);
 function read(index){
  i=index;
  const t=times[i],v=q?data.waves.map(row=>row[i]):[torso.RA[t],torso.LL[t],torso.II[t]];
  const x=53+(q?(t-250)/150:t/700)*327;
  image.style.backgroundPosition=(i%cols/(cols-1)*100)+'% '+(Math.floor(i/cols)/(rows-1)*100)+'%';
  one('.mxCursor').setAttribute('transform','translate('+x+' 0)');
  dots.forEach((dot,k)=>{
   dot.setAttribute('cx',x);
   dot.setAttribute('cy',q?149-v[k]*.62:104-v[2]*166);
  });
  numbers.forEach((b,k)=>b.textContent=fmt(v[k]));
  one('.mxTime').textContent=t+' ms';
  slider.value=i;
  slider.setAttribute('aria-valuetext',Array.from(one('.mxReadings').children,e=>e.textContent).join(', '));
  if(link){
   const url=new URL(source,location.href);
   url.searchParams.set('t',String(t));
   link.href=url.href;
   link.querySelector('span').textContent=t+' ms';
  }
 }
 function restore(){
  const raw=window.MuleViewState?MuleViewState.value('t'):new URLSearchParams(location.search).get('t')??new URLSearchParams(location.hash.split('?')[1]).get('t');
  const index=q&&/^\d{3}$/.test(raw)?times.indexOf(Number(raw)):-1;
  read(index>=0?index:times.indexOf(q?310:202));
 }
 function remember(){
  if(!q)return;
  if(window.MuleViewState){MuleViewState.store('v3',{t:times[i]});return}
  const link=new URL(location.href);
  link.searchParams.set('t',times[i]);
  try{history.replaceState(history.state,'',link.href)}catch{}
 }
 function pause(){
  if(job!==null)remember();
  clearInterval(job);job=null;play.textContent='Play';
 }
 play.onclick=()=>{
  if(job!==null){pause();return}
  if(i===n-1)read(0);
  play.textContent='Pause';
  job=setInterval(()=>{
   read(i+1);
   if(i===n-1)pause();
  },q?76:60);
 };
 slider.oninput=()=>{clearInterval(job);job=null;pause();read(Number(slider.value));remember()};
 for(const button of root.querySelectorAll('[data-at]')){
  button.onclick=()=>{pause();read(times.indexOf(Number(button.dataset.at)));remember()};
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')pause()});
 document.addEventListener('visibilitychange',pause);
 window.addEventListener('pagehide',pause);
 function revisit(){
  clearInterval(job);job=null;pause();
  if(q&&location.hash.split('?')[0]==='#v3')restore();
 }
 window.addEventListener('popstate',revisit);
 window.addEventListener('hashchange',revisit);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',pause);
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{
  if(!items[0].isIntersecting)pause();
 }).observe(one('.mxScene'));
 restore();
 one('.mxAdjust').hidden=false;
})();
