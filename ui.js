'use strict';
const get=id=>document.getElementById(id),allNodes=(sel,root=document)=>Array.from(root.querySelectorAll(sel))
const rev='10e2f5a2e64d86a30e7132f4e93a43bfe55c2c89'
const refRoot='https://github.com/ajbermejov/MULE-M/blob/'+rev+'/'
const num=(n,k=3)=>Number(n).toFixed(k).replace(/^-/,'−')
const signed=(n,k=3)=>Math.abs(n)<.5*10**(-k)?Number(0).toFixed(k):(n>0?'+':'')+num(n,k)
const safe=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]))
const searchState=()=>new URLSearchParams(location.hash.includes('?')?location.hash.split('?')[1]:location.search)
const single=k=>{let v=searchState().getAll(k);return v.length===1?v[0]:null}
function allowed(k,vals,def){let v=single(k);return vals.includes(v)?v:def}
function bounded(key,min,max,fallback,integer=true){
 const token=single(key)
 if(token===null)return fallback
 const valid=/^-?\d{1,5}(?:\.\d{1,20})?$/.test(token)||(key==='w'&&/^[1-9](?:\.\d{1,18})?e-(?:[1-9]|1\d|20)$/.test(token))
 const value=Number(token)
 return valid&&value>=min&&value<=max&&(!integer||Number.isInteger(value))?value:fallback
}
function localLink(obj,id=''){
 const u=new URL(location.href);u.search='';u.hash=''
 const q=new URLSearchParams(obj).toString()
 return u.href+'#'+id+(q?'?'+q:'')
}
function remember(url){if(location.href!==url)try{history.replaceState(null,'',url)}catch{}}
// Let the browser reach the page anchor before saving interactive settings.
let firstExperimentView=true
function rememberExperiment(url){
 const keepAnchor=firstExperimentView&&(location.hash==='#contact'||location.hash==='#main')
 firstExperimentView=false
 if(!keepAnchor)return remember(url)
 // Loading the torso can push the footer beyond the initial viewport.
 if(location.hash==='#contact')requestAnimationFrame(()=>{
  const footer=get('contact')
  if(location.hash==='#contact'&&footer&&footer.getBoundingClientRect().top>=innerHeight)footer.scrollIntoView()
 })
}
async function clip(s,where){
 where.replaceChildren()
 try{await navigator.clipboard.writeText(s);where.textContent='Copied.'}catch{
 let a=document.createElement('textarea');a.readOnly=true;a.value=s;a.setAttribute('aria-label','Text to copy')
 where.append('Copy the selected text using your keyboard or device menu.',a);a.select()
 }
}
function download(name,data,type){
 const u=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}))
 let a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)
}
const linesCSV=rows=>rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
function table(rows,limit=Infinity){
 return '<table>'+rows.slice(0,limit).map((r,i)=>(i===0?'<thead>':i===1?'<tbody>':'')+'<tr>'+r.map((v,j)=>i===0?'<th scope="col">'+safe(v)+'</th>':j===0?'<th scope="row">'+safe(v)+'</th>':'<td>'+safe(v)+'</td>').join('')+'</tr>'+(i===0?'</thead>':'')).join('')+'</tbody></table>'
}
function curve({a,b=null,t0=0,dt=1,pos=null,range=null,ylabel='mV',xlabel='Time (ms)',name,wide=650,ref='',mark=null}){
 const w=Math.min(1180,Math.max(272,wide)),h=w<440?220:239,p=55,q=w-22,u=33,v=h-51
 const N=a.length,mx=range||Math.max(...a.map(Math.abs),...((b||[]).map(Math.abs)),.001)*1.08
 const X=i=>p+(q-p)*i/(N-1),Y=y=>(v+u)/2-y*(v-u)/2/mx
 let str='<svg role="img" aria-label="'+safe(name)+'" xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/><g font-family="Arial,sans-serif" fill="#07182c" font-size="14">'
 const text=(x,y,t,anc='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anc+'">'+safe(t)+'</text>'
 str+=text(4,17,ylabel,'start')+text((q+p)/2,h-4,xlabel)
 const grid=(x,y,xx,yy,c)=>'<line x1="'+x+'" x2="'+xx+'" y1="'+y+'" y2="'+yy+'" stroke="'+c+'"/>'
 let n=w<445?2:4
 for(let j=0;j<=n;j++){
 let t=j*(N-1)/n,x=X(t);str+=grid(x,u,x,v,'#d7e3ef')+text(x,v+20,+((t0+t*dt).toFixed(3)),j===n?'end':j===0?'start':'middle')
 }
 for(let y of [-mx,0,mx])str+=grid(p,Y(y),q,Y(y),y===0?'#5f748d':'#d7e3ef')+text(p-5,Y(y)+4,+y.toPrecision(3),'end')
 for(let [i,src] of [a,b].entries())if(src)str+='<polyline stroke="'+(i?'#006760':'#0040bd')+'" stroke-width="2.3" '+(i?'stroke-dasharray="7 4"':'')+' fill="none" points="'+src.map((y,j)=>X(j).toFixed(2)+','+Y(y).toFixed(2)).join(' ')+'"/>'
 if(pos!==null){
 let x=X(pos);str+=grid(x,u,x,v,mark?'#082344':'#b43900')
 let y=mark?mark.y:a[pos]
 str+='<circle cx="'+x+'" cy="'+Y(y)+'" r="5" stroke="white" fill="'+(mark?'#082344':'#b43900')+'"/>'
 if(b)str+='<rect x="'+(x-4)+'" y="'+(Y(mark?mark.mean:b[pos])-4)+'" width="8" height="8" fill="#006760" stroke="white"/>'
 }
 return str+'</g></svg>'
}
let currentFigure
function sharePath(link){const u=new URL(link);return u.protocol==='file:'?u.pathname.split('/').pop()+u.hash:u.href}
const websiteVersion='1.11.0'
function figureSource(f){
 // A figure link is built from the active controls, never from a local folder or the incoming query.
 const page=new URL(f.link()).pathname.split('/').pop()
 const id=['signals.html','experiment.html','compare.html','lesson.html'].includes(page)?page:'experiment.html'
 return 'https://mule-m.org/'+id+new URL(f.link()).hash
}
function setFigure(f){
 f.origin+=' MULE-M 1.8.0. Credit MULE-M and observe source terms in licenses.html.'
 
 if(currentFigure?.desc!==f.desc||currentFigure?.legend!==f.legend)document.querySelector('.assets + .feedback')?.replaceChildren()
 const sameTable=currentFigure?.data===f.data&&Number.isInteger(f.row)
 currentFigure=f
 const e=document.querySelector('.equivalent')
 if(!e)return
 const pane=e.lastElementChild
 function showTable(reuse){
  if(!e.open)return
  if(!reuse||!pane.querySelector('table'))pane.innerHTML='<p>'+safe(f.desc)+'</p>'+table(f.data)
  else pane.firstElementChild.textContent=f.desc
  if(!Number.isInteger(f.row))return
  pane.querySelector('[aria-current]')?.removeAttribute('aria-current')
  const row=pane.querySelector('tbody').rows[f.row]
  row.setAttribute('aria-current','true')
  pane.scrollTop+=row.getBoundingClientRect().top-pane.getBoundingClientRect().top-(pane.clientHeight-row.offsetHeight)/2
 }
 e.ontoggle=()=>showTable(false)
 if(e.open)showTable(sameTable);else pane.replaceChildren()
}
function svgFile(f){
 const doc=new DOMParser().parseFromString(f.svg,'image/svg+xml'),svg=doc.documentElement
 const w=svg.viewBox.baseVal.width||+svg.getAttribute('width'),h=svg.viewBox.baseVal.height||+svg.getAttribute('height')
 let lines=[]
 for(const s of [f.title,f.desc,f.legend||'',f.origin,'MULE-M 1.8.0   '+rev,'Website '+websiteVersion,figureSource(f)]){
 let a=''
 for(const word of s.split(' ').flatMap(token=>token.match(/.{1,68}/gu)||[''])){if(a.length+word.length>77){lines.push(a);a=''}a+=(a?' ':'')+word}lines.push(a)
 }
 let H=h+110+lines.length*22,W=Math.max(810,w+50)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><title>'+safe(f.title)+'</title><rect width="100%" height="100%" fill="white"/><g transform="translate('+((W-w)/2)+' 24)">'+f.svg+'</g>'+lines.map((s,i)=>'<text x="24" y="'+(h+58+i*22)+'" font-family="Arial" font-size="15" fill="#082344">'+safe(s)+'</text>').join('')+'</svg>'
}
allNodes('[data-do]').forEach(bt=>bt.addEventListener('click',()=>{
 const f=currentFigure;if(!f)return
 const action=bt.dataset.do,zone=bt.parentElement.nextElementSibling
 if(action==='cite')clip('Bermejo Valdés, Alejandro Jesús. MULE-M 1.8.0. '+f.title+'. '+f.desc+' '+f.origin+' https://github.com/ajbermejov/MULE-M/tree/'+rev+'. Website '+websiteVersion+'. '+figureSource(f),zone)
 if(action==='url')clip(sharePath(f.link()),zone)
 if(action==='csv')download(f.id+'.csv',linesCSV([f.data[0].concat(['Source','Version','Revision','Conditions','Website version','Figure URL']),...f.data.slice(1).map(r=>[...r,f.origin,'1.8.0',rev,f.desc+(f.legend?' '+f.legend:''),websiteVersion,figureSource(f)])]),'text/csv')
 if(action==='svg')download(f.id+'.svg',svgFile(f),'image/svg+xml')
 if(action==='enlarge'){
 const wrap=bt.closest('section')||get('main')
 let active=wrap.classList.toggle('maximized');bt.textContent=active?'Exit enlarged view':'Enlarge figure'
 document.body.classList.toggle('maxOn',active)
 for(let n=wrap;n.parentElement&&n!==document.body;n=n.parentElement)for(let child of n.parentElement.children)if(child!==n)child.inert=active
 if(active){
 const exit=document.createElement('button')
 exit.id='exitFigure';exit.type='button';exit.textContent='Exit enlarged view'
 exit.addEventListener('click',()=>bt.click())
 wrap.prepend(exit);wrap.scrollTop=0;exit.focus({preventScroll:true})
 }else{get('exitFigure')?.remove();bt.focus()}
 if(get('figurePlot')&&typeof render==='function')render()
 }
}))
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.maximized [data-do=enlarge]')?.click()})
if(get('print')){get('print').disabled=false;get('print').onclick=()=>{
 if(!get('sheet')){window.print();return}
 document.body.classList.add('sheetOnly')
 const clear=()=>document.body.classList.remove('sheetOnly')
 window.addEventListener('afterprint',clear,{once:true})
 try{window.print()}finally{clear()}
}}
if(location.protocol!=='file:')for(let e of allNodes('.localHelp'))e.hidden=true
function anchorTo(){
 for(let part of searchState().getAll('show')){
  let panel=get(part);if(panel?.tagName==='DETAILS'&&part!=='draft')panel.open=true
 }
 let id=location.hash.slice(1).split('?')[0],e=get(id)
 if(!e)return
 for(let n=e;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true
 if(id&&!e.matches('main[data-study] > [data-settings]'))e.scrollIntoView()
}
for(let panel of allNodes('details[id]'))if(['answer','v6','tworesults','limb','rubric','solution','reference'].includes(panel.id))panel.addEventListener('toggle',()=>{
 let parts=new URLSearchParams(),id=location.hash.slice(1).split('?')[0]
 for(let x of allNodes('details[id][open]'))parts.append('show',x.id)
 if(!get(id)||get(id).tagName==='DETAILS'&&!get(id).open)id='main'
 remember(location.href.split(/[?#]/)[0]+'#'+id+(parts.size?'?'+parts:''))
})
window.addEventListener('load',anchorTo);window.addEventListener('hashchange',anchorTo)

// Resolve current experiment links against the public page only while printing local copies.
if((location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname))&&
   document.querySelector('main[data-study], main #experiments')){
 const canonical=document.querySelector('link[rel="canonical"][href^="https://mule-m.org/"]')
 const originals=new Map()
 window.addEventListener('beforeprint',()=>{
  if(!canonical)return
  for(const link of document.querySelectorAll('main a[href]')){
   const path=link.getAttribute('href')
   if(!path||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path))continue
   const target=new URL(path,canonical.href).href
   originals.set(link,{path,target})
   link.setAttribute('href',target)
  }
 })
 window.addEventListener('afterprint',()=>{
  for(const [link,{path,target}] of originals)if(link.getAttribute('href')===target)link.setAttribute('href',path)
  originals.clear()
 })
}
