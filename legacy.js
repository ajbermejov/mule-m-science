'use strict'
;(()=>{
 const page=location.pathname.split('/').pop()||'index.html'
 // A hash can carry newer settings than an earlier query, especially on local files.
 function settings(){
  const url=new URL(location.href),args=url.searchParams;
  const fragment=new URLSearchParams(url.hash.split('?')[1]);
  for(const key of new Set(fragment.keys())){
   if(key!=='show')args.delete(key);
   for(const value of fragment.getAll(key))args.append(key,value);
  }
  return args;
 }
 function value(key){
  const values=settings().getAll(key);
  return values.length===1?values[0]:null;
 }
 function store(view,fields){
  const url=new URL(location.href),args=new URLSearchParams(fields);
  const lang=value('lang');
  if(lang==='es'||lang==='en')args.set('lang',lang);
  // Keep the address of the file unchanged. Only the fragment is writable on file URLs.
  if(url.protocol==='file:')url.hash=view+'?'+args;
  else{url.search=args;url.hash=view}
  if(url.href!==location.href)try{history.replaceState(history.state,'',url.href)}catch{}
 }
 window.MuleViewState=Object.freeze({value,store});
 const parts=location.hash.slice(1).split('?'),args=settings()
 let id=/^[a-zA-Z0-9_-]{1,48}$/.test(parts[0])?parts[0]:''
 let next=new URL(location.href),target=page
 let dummy=document.querySelector('[data-destination]')
 if(dummy){next=new URL(dummy.href);target=next.pathname.split('/').pop()}
 if(target==='index.html'){
 if('forum answers query searchGH found faqs nomatch post topic tip question empty topicLink draftinfo'.split(' ').includes(id)){target='forum.html'}
 if(['education','edgraph','leadResult','leadMeaning'].includes(id))id='thorax'
 if(id==='research'){if(args.has('w')){target='experiment.html';id='weight'}else{target='research.html';id='main'}}
 if(['resgraph','w','weight','difference','winner'].includes(id)){target='experiment.html';id='weight'}
 }
 if(target==='experiment.html'&&'unit sample current weight tie low high delta verdict transfer charttitle curveDesc graph cursor point note results count feedback explain compare35 metricInputs metricP winnerP metricI winnerI'.split(' ').includes(id)){
 if(!args.has('mode'))args.set('mode','free')
 if(id==='compare35'&&!args.has('w'))args.set('w','0.35')
 if(id!=='transfer')id=['unit','sample','current','weight','tie','low','high'].includes(id)?'choices':'outcome'
 }
 // Public parameters returned by the laboratory belong to a specific view.
 if(target==='index.html'&&id==='v3')target='research.html'
 const positions=target==='index.html'&&id==='positions'
 const section=target==='index.html'&&['','main','top','home','correspondence'].includes(id)
 const pair=target==='research.html'&&(id==='v3'||args.has('t'))
 if((positions||section||pair)&&(dummy||args.has('lang')||target!==page||parts[0]!==id)){
  const keep=new URLSearchParams()
  function take(k,test){
   const list=args.getAll(k)
   if(list.length===1&&test(list[0]))keep.set(k,list[0])
  }
  take('lang',v=>['en','es'].includes(v))
  if(pair)take('t',v=>/^\d{3}$/.test(v)&&+v>=250&&+v<=400&&+v%2===0)
  if(positions){
   take('thorax',v=>/^(?:I{1,3}|aV[RLF]|V[1-6])$/.test(v))
   take('ll',v=>['standard','3569','4466'].includes(v))
  }
  if(section)take('section',v=>v==='septum'||v==='wall')
  if(positions||keep.has('section'))take('t08',v=>/^\d{1,3}$/.test(v)&&+v<=700)
  next=new URL(target,next)
  next.search=keep
  next.hash=id
  if(dummy||target!==page)location.replace(next.href)
  else if(location.href!==next.href)try{history.replaceState(history.state,'',next.href)}catch{}
  return
 }
 if(dummy||args.has('lang')||target!==page||parts[0]!==id||id==='transfer'){
 let clean=new URLSearchParams()
 for(let k of 'grid zone background active visible kind A B zoom clock lang at digits w omit lead scale thorax t08 yaw08 tilt08 map08 zoom08 opacity08 atlas08 contours08 fixed08 labels08 ms rotate mesh view mode case present first last metric pair channel offset fraction'.split(' ')){
 if(args.getAll(k).length===1&&/^[-a-zA-Z0-9_.]{1,24}$/.test(args.get(k)))clean.set(k,args.get(k))
 }
 for(const value of args.getAll('show')){
 if(/^(?:0|1|answer|v6|tworesults|limb|rubric|solution|reference|post|kcl|gerach|body|ord|ptb|glasgow|staff|huca|leipzig)$/.test(value))clean.append('show',value)
 }
 next=new URL(target,next);next.search='';next.hash=id+(clean.size?'?'+clean:'')
 if(dummy||target!==page)location.replace(next.href)
 else try{history.replaceState(null,'',next.href)}catch{}
 }
})()
