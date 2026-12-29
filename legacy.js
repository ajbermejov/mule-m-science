'use strict'
;(()=>{
 const page=location.pathname.split('/').pop()||'index.html'
 const parts=location.hash.slice(1).split('?'),args=new URLSearchParams(location.search)
 let id=/^[a-zA-Z0-9_-]{1,48}$/.test(parts[0])?parts[0]:''
 for(const [k,v] of new URLSearchParams(parts[1]))k==='show'?args.append(k,v):args.set(k,v)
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
