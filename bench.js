'use strict'
const defaults=location.pathname.endsWith('experiment.html')?'weight':location.pathname.endsWith('compare.html')?'position':'lead'
const m=measurements,labUrl='https://ajbermejov.github.io/MULE-M/'
let activity,mode,shown,settings,lesson,guess=''
const drafts=new Map()
const opts=(id,label,pairs)=>'<label>'+label+'<select id="'+id+'">'+pairs.map(([v,t])=>'<option value="'+v+'">'+safe(t)+'</option>').join('')+'</select></label>'
const listChoice=(id,label,vs)=>opts(id,label,vs.map(v=>[v,v]))
const slider=(id,label,a,b,d=1)=>'<div class="slide"><label for="'+id+'">'+label+'</label> <output for="'+id+'" id="'+id+'Text"></output><input type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+d+'"></div>'
const timeControl=slider('at','Time (ms)',0,700)+'<div class="row"><button id="at186">186 ms</button><button id="at202">202 ms</button></div>'
const inputs={
 lead:timeControl+listChoice('digits','Decimal places',[0,1,2,3,4,5,6]),
 position:timeControl,
 protocol:timeControl+listChoice('channel','Lead',Object.keys(recordedLeads))+'<button id="at319">319 ms</button>',
 st:opts('fraction','Diastolic fraction B',[[40,'40%'],[100,'100%']])+listChoice('offset','Time after J (ms)',[0,20,40,60]),
 mesh:opts('metric','Activation marker',[['APD90','Voltage threshold'],['RT90_ATd','Maximum upstroke slope']]),
 apd:opts('pair','Grid and time step',[[0,'1 mm, 0.1 ms'],[1,'1 mm, 0.025 ms'],[2,'0.5 mm, 0.025 ms']]),
 brugada:slider('at','J marker (ms)',230,250,10),
 vt:slider('first','First marker (ms)',0,7596,2)+slider('last','Second marker (ms)',2,7598,2),
 weight:slider('w','Weight w',0,1,.001)+opts('omit','Records included',[[0,'All five'],...m.records.map((r,i)=>[i+1,'Omit '+(i+1)+' ('+r+')'])])+'<div class="row"><button id="startW">w = 0</button><button id="endW">w = 1</button><button id="checkW">All five at 0.35</button><button id="tie">Use exact tie</button></div>'
}
function stateURL(){return localLink({case:activity,mode,...settings,show:shown?1:0,present:document.body.classList.contains('present')?1:0},['choices','outcome','transfer','contact'].includes(location.hash.slice(1).split('?')[0])?location.hash.slice(1).split('?')[0]:'activity')}
function setup(key,style,read=false){
 activity=key;lesson=curriculum[key];mode=style;settings={};guess=''
 get('predict').innerHTML=key==='weight'?'<fieldset><legend>With all five records and equal weights for all twelve leads, which model has the lower pooled root mean square error (RMSE)?</legend><div class="row">'+['KCL 01','Gerach','Tie'].map(v=>'<button type="button" aria-pressed="false" data-guess="'+v+'">'+v+'</button>').join('')+'</div><p>I, II, and V1 through V6 have weight 1. Set a common, dimensionless weight w between 0 and 1 for III, aVR, aVL, and aVF. Use all five records and w = 1 to check your prediction. The data and predictions stay fixed. Δ is the pooled RMSE for KCL 01 minus that for Gerach, in µV. At w = 0.35, would averaging the five individual RMSEs give the same ranking as pooling squared errors first?</p></fieldset>':''
 for(let b of allNodes('[data-guess]'))b.onclick=()=>{guess=b.dataset.guess;for(let n of allNodes('[data-guess]'))n.setAttribute('aria-pressed',String(n===b));render()}
 if(read){
 let presenting=single('present')==='1'||(mode==='free'&&single('show')==='0')
 document.body.classList.toggle('present',presenting)
 get('present').setAttribute('aria-pressed',String(presenting))
 }
 shown=read&&single('show')==='0'?false:mode==='free'||(read&&single('show')==='1')
 const [name,fig,mod,mins,req,goal,question,task,answer,err,next,review,ref,lab]=lesson
 document.title=get('subject').textContent=name;document.title+=' | MULE-M'
 get('mod').innerHTML='<b>'+safe(fig)+'</b><span>'+safe(mod==='08 to 10'?'Modules 08 to 10':/^[0-9]/.test(mod)?'Module '+mod:mod)+'</span><span>'+mins+' min</span>';get('problem').textContent=question
 get('task').textContent=task;get('reason').value=drafts.get(key)||'';get('exercise').value=key
 get('forecast').hidden=mode==='free'
 for(const n of ['free','guided'])get(n).setAttribute('aria-pressed',mode===n)
 get('openlab').href=labUrl+lab
 const experimentLink=get('openlab')
 if(key==='weight'){
  experimentLink.removeAttribute('target')
  experimentLink.removeAttribute('title')
  experimentLink.removeAttribute('aria-description')
 }else{
  experimentLink.target='_blank'
  experimentLink.rel='noopener noreferrer'
  experimentLink.title='Opens in a new tab'
  experimentLink.setAttribute('aria-description',experimentLink.title)
 }
 get('openlab').textContent=key==='weight'?'Open these settings in Lab':'Open the source experiment'
 if(get('weightTransfer'))get('weightTransfer').hidden=key!=='weight'
 get('review').textContent='Follow-up exercise. '+review
 get('resources').innerHTML='<a href="class/'+key+'-student.html" target="_blank" rel="noopener">Student worksheet</a><a href="class/'+key+'-instructor.html" target="_blank" rel="noopener">Instructor guide</a><a href="'+refRoot+ref+'">Source protocol</a><a href="education.html#activities">All activities</a>'
 get('choices').innerHTML=inputs[key]
 const srcLink=document.querySelector('.assets a')
 srcLink.href=refRoot+ref;srcLink.textContent='Source protocol'
 get('resources').innerHTML=get('resources').innerHTML.replace(/<a [^>]+>Source protocol<\/a>/,'')+'<a href="reproducibility.html">Reproducibility</a>'
 if(['brugada','vt'].includes(key))get('resources').innerHTML+='<a href="education.html#pilots">Chapters 25 and 26 and problems 55 to 60</a>'
 const initial={at:key==='brugada'?240:202,first:2068,last:2348,w:0,omit:0,digits:3,channel:'II',fraction:40,offset:20,metric:'APD90',pair:0}
 const invalid=new Set()
 if(read){
 const query=searchState()
 if(query.has('case')&&single('case')!==key)invalid.add('case')
 if(query.has('mode')&&single('mode')!==style)invalid.add('mode')
 if(query.has('show')&&single('show')!==(shown?'1':'0'))invalid.add('show')
 if(query.has('present')&&single('present')!==(document.body.classList.contains('present')?'1':'0'))invalid.add('present')
 }
 for(const e of allNodes('input,select',get('choices'))){
 let id=e.id,v=initial[id]
 if(read&&searchState().has(id)){
 let value=e.tagName==='SELECT'?allowed(id,Array.from(e.options,x=>x.value),null):bounded(id,+e.min,+e.max,null,id!=='w')
 if(value===null||(e.type==='range'&&id!=='w'&&(+value-e.min)%e.step!==0))invalid.add(id)
 else v=typeof v==='string'?value:+value
 }
 settings[id]=v
 e.autocomplete='off'
 if(id==='w')e.onkeydown=event=>{
  if(e.step!=='any'||event.altKey||event.ctrlKey||event.metaKey)return
  const direction=({ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1})[event.key]
  if(!direction)return
  event.preventDefault()
  const raw=settings.w*1000
  settings.w=(direction>0?Math.floor(raw)+1:Math.ceil(raw)-1)/1000
  render()
 }
 e.oninput=()=>{settings[id]=typeof initial[id]==='string'?e.value:+e.value
 if(id==='w'&&e.step==='any')settings.w=Math.round(settings.w*1000)/1000
 if(key==='vt'&&settings.first>=settings.last){if(id==='first')settings.last=settings.first+2;else settings.first=settings.last-2}
 render()}
 }
 if(key==='vt'&&settings.first>=settings.last){
 invalid.add('first');invalid.add('last')
 settings.first=initial.first;settings.last=initial.last
 }
 for(const n of [186,202,319])if(get('at'+n))get('at'+n).onclick=()=>{settings.at=n;render()}
 if(key==='weight'){
 get('startW').onclick=()=>{settings.w=0;render()}
 get('endW').onclick=()=>{settings.w=1;render()}
 get('checkW').onclick=()=>{settings.w=.35;settings.omit=0;render()}
 get('tie').onclick=()=>{let t=pooled(0,settings.omit).tie;if(t>=0&&t<=1)settings.w=t;shown=true;render()}
 }
 render()
 get('invalid').textContent=invalid.size?'Some link settings were invalid. Review the settings below before interpreting the results. '+Array.from(invalid,restoredSetting).join(' '):''
}
function restoredSetting(id){
 if(id==='case')return 'The activity was set to “'+get('exercise').selectedOptions[0].textContent+'.”'
 if(id==='mode')return 'The activity opened in '+get(mode).textContent+' mode.'
 if(id==='show')return 'The result was '+(shown?'shown.':'hidden.')
 if(id==='present')return 'Presentation mode was '+(document.body.classList.contains('present')?'on.':'off.')
 const control=get(id),label=control.labels[0].firstChild.textContent.trim()
 const value=control.tagName==='SELECT'?control.selectedOptions[0].textContent:settings[id]
 const unit=label.endsWith(' (ms)')?' ms':''
 return 'MULE-M reset “'+label.replace(/ \(ms\)$/,'')+'” to '+value+unit+'.'
}
function pooled(w,omit=0){
 const valid=m.groups.filter((g,i)=>i+1!==omit),n=valid.length
 const [a,b,c,d]=[0,1,2,3].map(i=>valid.reduce((s,g)=>s+g[i],0))
 const calc=(a,b,k)=>Math.sqrt((a+w*b)/(k*(8+4*w)))
 const k=calc(a,b,n),g=calc(c,d,n),mean=valid.reduce((s,[x,y,z,t])=>s+(calc(x,y,1)-calc(z,t,1)),0)/n
 return {k,g,d:k-g,tie:(c-a)/(b-d),mean,n}
}
const median=v=>{let s=v.slice().sort((x,y)=>x-y);return (s[(s.length-1)>>1]+s[s.length>>1])/2}
function compareBars(rows,unit,title){
 let top=Math.max(...rows.map(r=>Math.abs(r[1])))*1.04
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+safe(title)+'" width="510" height="144" viewBox="0 0 510 144"><rect width="510" height="144" fill="white"/><g font-family="Arial" font-size="18" fill="#07182c"><text x="255" y="21" text-anchor="middle">0 '+unit+'</text><path d="M255 28V133" stroke="#07182c"/>'+rows.map(([t,y],i)=>'<text x="5" y="'+(62+i*53)+'">'+t+'</text><rect x="'+(255+Math.min(0,141*y/top))+'" y="'+(42+i*53)+'" width="'+(141*Math.abs(y/top))+'" height="26" fill="'+(i?'#006760':'#0040bd')+'"/><text x="505" text-anchor="end" y="'+(62+i*53)+'">'+signed(y,4)+'</text>').join('')+'</g></svg>'
}
function calculate(key,s){
 let {at:t,channel:ch,digits:j,offset:o,first,last,w,omit}=s
 let title=lesson[1]+'. '+lesson[0],origin='Simulation. MULE-M module 08, KCL 01. Qian and Bishop, CC BY 4.0, adapted by MULE-M.',desc='',info='',data,rows,svg,legend
 function pair(a,b,A,B,pos,dt=1,t0=0,unit='mV'){
 legend='Solid blue: '+A+'. Dashed green: '+B+'.'
 svg=curve({a,b,pos,dt,t0,ylabel:unit,name:title+'. '+legend,wide:Math.min(960,get('figurePlot').clientWidth||660)})
 data=[['Time (ms)',A+' ('+unit+')',B+' ('+unit+')'],...a.map((y,i)=>[t0+i*dt,y,b[i]])]
 }
 if(key==='lead'){
 const round=x=>Number(x.toFixed(j)),r=torso.I.map((y,i)=>round(y)+round(torso.III[i])),v=torso.II.map(round)
 const mismatch=v.filter((z,i)=>Math.abs(z-r[i])>1e-8).length
 desc='At '+t+' ms, I + III = '+num(r[t],j)+' mV after rounding each lead. II = '+num(v[t],j)+' mV. The readings differ at '+mismatch+' of 701 samples with '+j+(j===1?' decimal place.':' decimal places.')
 pair(r,v,'I + III after rounding','Rounded II',t)
 rows=[['Lead','Original (mV)','Displayed (mV)'],...['I','III','II'].map(l=>[l,num(torso[l][t],9),num(torso[l][t],j)])]
 data[0].push('I (mV)','III (mV)','II (mV)');torso.I.forEach((v,i)=>data[i+1].push(v,torso.III[i],torso.II[i]))
 info='The two traces overlap at samples where the displayed values agree. Before rounding, lead I (LA − RA) plus lead III (LL − LA) equals lead II (LL − RA) to within 10⁻⁸ mV at all 701 samples. <a href="kcl01-08.csv">Electrode data</a>.'
 }else if(key==='position'||key==='protocol'){
 let shift=key==='position',l=shift?'II':ch,a=torso[l],b=shift?m.ll:recordedLeads[l].slice(0,701)
 if(!shift)origin='Simulation. MULE-M modules 08 and 10, KCL 01. Qian and Bishop, CC BY 4.0, adapted by MULE-M.'
 let ca=shift?'LL at node 3569':'Module 08',cb=shift?'LL at node 4466':'Module 10'
 pair(a,b,ca,cb,t)
 desc='Lead '+l+' at '+t+' ms. A = '+signed(a[t])+' mV. B = '+signed(b[t])+' mV. B − A = '+signed(b[t]-a[t])+' mV. Differences use unrounded values.'
 rows=[['Condition','Lead '+l+' (mV)','Time (ms)'],[ca,signed(a[t],6),t],[cb,signed(b[t],6),t]]
 info=shift?'LL moved from (107, 94, −127) to (59, 117, −107) mm. The other nine electrodes stayed fixed. <a href="kcl01-08.csv">Original CSV</a> and <a href="kcl-ll-4466.csv">relocated CSV</a>.':'The plot spans 0 to 700 ms in each simulation. The time axes have separate origins. Module 10 uses a 3 mm grid. For a separate comparison, pause module 09 at 319 ms with the Beeler–Reuter model. Read the cell (−62.5 mV), tissue site B (−11.6 mV), ventricular root (+14.8 mV), and lead II (−0.384 mV) on their own scales. These readings belong to a third protocol.'
 }else if(key==='st'){
 origin='Teaching diagram. MULE-M ST segment model, synthetic inflation.'
 let a=m.st[0],b=m.st[s.fraction===40?1:2]
 pair(a,b,'Fraction 0%','Fraction '+s.fraction+'%',280+o,1,-220,'µV')
 const read=x=>{let r=median(x.slice(140,160)),j=median(x.slice(275+o,286+o));return [r,j,j-r].map(v=>num(v,3))}
 rows=[['Fraction','Reference (µV)','Window (µV)','ST (µV)'],['0%',...read(a)],[s.fraction+'%',...read(b)]]
 desc='Lead II at J + '+o+' ms. ST displacement at 0% is '+read(a)[2]+' µV and at '+s.fraction+'% is '+read(b)[2]+' µV.'
 info='J is at 60 ms. Subtract the median over −80 to −61 ms from the median over '+(55+o)+' to '+(65+o)+' ms, inclusive. The marker indicates the center sample. The vector has an amplitude of 260 µV, with θ = 65° and β = 20°.'
 }else if(key==='mesh'){
 origin='Simulation. MULE-M ord-checks.csv, pacing at −X, first beat, 0.00625 ms time step.'
 let r=m.mesh.filter(r=>r.metric===s.metric),z=[0,2].map(i=>[r[i].run,r[i+1].dmean-r[i].dmean,r[i+1].gx-r[i].gx])
 desc='Change in regional duration contrast (−X minus +X) with '+s.metric+'. Run u: '+signed(z[0][1],5)+' ms. Run v: '+signed(z[1][1],5)+' ms.'
 legend='Change in duration contrast (ms). Blue shows run u and green shows run v.'
 svg=compareBars(z,'ms',desc)
 rows=[['Run','Change in contrast (ms)','Change in Gx (mV·ms)'],...z.map(([a,b,c])=>[a,signed(b,6),signed(c,6)])]
 data=[['Run','Case','Marker','Mean −X (ms)','Mean +X (ms)','Contrast (ms)','Gx (mV·ms)'],...r.map(v=>[v.run,v.case,v.metric,v.mean_minus,v.mean_plus,v.dmean,v.gx])]
 info='For each mesh, the change is I-1 minus B-1. Run u uses a spatial step of 1/12 mm and run v uses 1/16 mm. Gₓ is the integral of the bipolar signal. The activation marker affects the duration estimate for the same pair of simulations.'
 }else if(key==='apd'){
 origin='Simulation. MULE-M coupled spheres, pacing at −X, no shell.'
 let z=m.sphere.slice(2*s.pair,2*s.pair+2).map(([v,a,b,g],i)=>[i?'B':'A',v,a,b,b-a,g])
 desc='APD90 contrast (+X minus −X) at '+get('pair').selectedOptions[0].textContent+'. A: '+signed(z[0][4])+' ms. B: '+signed(z[1][4])+' ms.'
 legend='APD90 contrast (ms). Blue shows sphere A and green shows sphere B.'
 svg=compareBars(z.map(r=>[r[0],r[4]]),'ms',desc)
 data=[['Sphere','λ','Mean −X (ms)','Mean +X (ms)','Contrast (ms)','Gx (mV·ms)'],...z]
 rows=[data[0],...z.map(([a,b,...rest])=>[a,b,...rest.map(v=>num(v))])]
 info='The sphere experiment defines APD90 contrast as the +X mean minus the −X mean. The mesh exercise uses the opposite order, which reverses the sign for the same two means. Report the sign of Gₓ separately.'
 }else if(key==='brugada'){
 origin='Teaching diagram. MULE-M Brugada pattern, first example.'
 let i=t/10,a=m.br,b=a.map(x=>1.26*x);pair(a,b,'V1','V2',i,10)
 const read=x=>[num(x[i]-x[18],4),num((x[i+8]-x[i])/.08,4)]
 rows=[['Lead','J minus reference (mV)','Slope (mV/s)'],['V1',...read(a)],['V2',...read(b)]]
 desc='At '+t+' ms relative to the 180 ms reference, V1 measures '+read(a)[0]+' mV and V2 measures '+read(b)[0]+' mV.'
 info='Slope = [V(J + 80 ms) − V(J)] / 0.080 s. At 100 Hz, one sample interval spans 10 ms.'
 }else if(key==='vt'){
 origin='Teaching diagram. MULE-M synthetic wide-complex tachycardia, 500 Hz.'
 pair(m.vt,m.vt.map(v=>-.68*v),'V1','II',first/2,2)
 let right=+svg.match(/width="(\d+)"/)[1]-22,bottom=+svg.match(/height="(\d+)"/)[1]-51,x=55+(right-55)*last/7598
 svg=svg.replace('</svg>','<path stroke="#07182c" stroke-dasharray="4 2" stroke-width="2" d="M'+x+' 33V'+bottom+'"/></svg>')
 desc='The markers at '+first+' and '+last+' ms are '+(last-first)+' ms apart. The first and last annotated beats are 3,080 ms apart.'
 rows=[['Interval','Start (ms)','End (ms)','Duration (ms)'],['Manual',first,last,last-first],['Annotated beats',2068,5148,3080],['Episode',2000,5360,3360]]
 data[0].push('Annotated beat');m.vt.forEach((v,i)=>data[i+1].push(i>=1034&&i<=2574&&(i-1034)%140===0?'Yes':''))
 info='The solid cursor marks the first selected sample, and the dashed cursor marks the second. Beat annotations begin at 2,068 ms. The mean cycle length is 3,080 / 11 = 280 ms. The episode excludes the sample at 5,360 ms. Lead II is a scaled, inverted copy of V1.'
 }else{
 let q=pooled(w,omit),tie=q.tie>=0&&q.tie<=1
 origin='Recalculation. Simulated predictions compared with five PTB-XL clinical recordings in the MULE-M module 12 error table.'
 let sample=omit?'Record '+omit+' omitted':'All five records',value=d=>Math.abs(d)<1e-10?'Tie':(d<0?'KCL 01':'Gerach'),prec=d=>signed(d,Math.abs(d)<.001?9:6)
 desc=sample+'. At w = '+w+', pooled Δ = '+prec(q.d)+' µV. Mean of record differences = '+prec(q.mean)+' µV.'
 legend='KCL 01 minus Gerach. Solid blue: pooled RMSE difference. Dashed green: mean of individual RMSE differences.'
 let series=Array.from({length:1001},(_,i)=>pooled(i/1000,omit))
 svg=curve({a:series.map(v=>v.d),b:series.map(v=>v.mean),pos:w*1000,mark:{y:q.d,mean:q.mean},dt:.001,xlabel:'Weight w',ylabel:'Δ (µV)',name:desc,wide:Math.min(960,get('figurePlot').clientWidth||660)})
 data=[['Weight','KCL 01 (µV)','Gerach (µV)','Pooled Δ (µV)','Mean Δ (µV)'],...series.map((v,i)=>[i/1000,v.k,v.g,v.d,v.mean])]
 if(!Number.isInteger(1000*w))data.splice(Math.ceil(1000*w)+1,0,[w,q.k,q.g,q.d,q.mean])
 rows=[['w','KCL 01 (µV)','Gerach (µV)','Pooled Δ (µV)','Lower pooled error','Mean Δ (µV)','Lower mean error'],...Array.from(new Set([0,w,1])).map(x=>{let r=pooled(x,omit);return [x,num(r.k),num(r.g),prec(r.d),value(r.d),prec(r.mean),value(r.mean)]})]
 get('tie').disabled=!tie
 info=(tie?'Pooled errors tie at w ≈ '+q.tie.toFixed(9)+'.':'The pooled errors never coincide between 0 and 1. The calculated root is '+num(q.tie,6)+'.')+' The slider step is 0.001. The tie calculation uses the unrounded root, and all differences are computed before rounding. The example at w = 0.35 was selected after inspection of the five records.'+
 '<h3>Repeat the calculation</h3><p>Number the records in order of appearance in the <a href="'+refRoot+'results/seleccion/errores.csv">source CSV</a>. Each row gives the RMSE for one lead in one record. If you omit a record, exclude all 12 of its rows. For each model, square the RMSE in each remaining row. Sum these squares over I, II, and V1–V6 to obtain A and over III, aVR, aVL, and aVF to obtain B. Both sums are in µV². Let n be the number of retained records.</p><p><b>RMSE(w) = √[(A + w B) / (n (8 + 4w))]</b>. Subtract Gerach from KCL 01. Alternatively, calculate each record’s RMSE first and average the differences. The square root is nonlinear. Pooling the squared errors before taking the root gives larger errors more influence. The models can switch rank even when the predictions stay fixed.</p><p>For a pooled tie, w = (A<sub>Gerach</sub> − A<sub>KCL</sub>) / (B<sub>KCL</sub> − B<sub>Gerach</sub>). If B is equal for both, a tie requires equal A. The leads are related and the subsets overlap. This recalculation uses published errors for 281 samples with unit gain. It does not rerun either simulation or estimate population performance.</p><a href="groups.csv" download>Download the four sums per record</a>'
 }
 return {id:'MULE-M-'+key,title,origin,desc,svg,link:stateURL,data,info,rows,legend}
}
function render(){
 for(let [k,v] of Object.entries(settings)){
 let el=get(k)
 if(k==='w')el.step=Number.isInteger(1000*v)?'0.001':'any'
 el.value=v
 if(el.type==='range')el.setAttribute('aria-valuetext',String(v))
 if(get(k+'Text'))get(k+'Text').value=String(v)
 }
 if(activity==='weight'){
 const {w,omit}=settings,link=new URL('index.html?lang=en&from=experiment#weights',labUrl)
 link.searchParams.set('w',w)
 link.searchParams.set('omit',omit)
 get('openlab').href=link.href
 const other=get('weightTransfer')?.querySelector('a')
 if(other){
 other.href=link.href
 other.textContent='Compare errors in Lab at w = '+w+' ('+(omit?'record '+omit+' omitted':'all five records')+', new tab)'
 }
 }
 get('present').textContent=document.body.classList.contains('present')?'Exit presentation':'Presentation mode'
 get('outcome').hidden=!shown
 get('reveal').hidden=mode==='free'&&!document.body.classList.contains('present')
 get('reveal').textContent=shown?'Hide result':'Show result'
 get('reveal').setAttribute('aria-expanded',shown)
 if(get('tie'))get('tie').hidden=!shown
 operands();get('supplement').replaceChildren()
 get('feedback').textContent=shown&&guess?(settings.w===1&&!settings.omit?(guess==='Gerach'?'Your prediction agrees with the calculation. ':'Check your prediction. ')+'With equal weights, Gerach has the lower pooled error. The pooled difference is positive.':'To check your prediction, select all five records and set w to 1.'):''
 if(shown){
 let f=calculate(activity,settings);setFigure(f)
 get('resultText').innerHTML='<h2>'+safe(f.desc)+'</h2><p>'+safe(f.origin)+'</p>'
 get('figurePlot').innerHTML=f.svg+'<p>'+safe(f.legend)+'</p>'
 get('numeric').innerHTML=table(f.rows);get('numeric').tabIndex=0
 get('observe').innerHTML=f.info;if(activity==='weight')get('supplement').innerHTML=recordPlot(settings.w,settings.omit);get('mechanism').textContent=lesson[8]
 get('commonError').textContent=lesson[9]
 get('transfer').textContent=lesson[10]
 }else{
 currentFigure=null
 for(const x of ['resultText','figurePlot','numeric','observe','mechanism','commonError','transfer'])get(x).replaceChildren()
 const eq=document.querySelector('.equivalent')
 eq.ontoggle=null
 eq.open=false
 eq.querySelector('div').replaceChildren()
 document.querySelector('.assets + .feedback')?.replaceChildren()
 }
 const link=stateURL()
 remember(location.protocol==='file:'?new URL(link).hash:link)
}
function recordPlot(w,omit){
 let full=pooled(w).d,rows=m.groups.map(([a,b,c,d],i)=>{
 let r=Math.sqrt((a+w*b)/(8+4*w))-Math.sqrt((c+w*d)/(8+4*w)),drop=pooled(w,i+1).d
 return [i+1,r,drop,drop-full]
 })
 let bound=Math.max(...rows.map(x=>Math.abs(x[1])),1),limit=Math.max(...rows.map(x=>Math.abs(x[3])),1)
 function bars(index,mx,txt){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="510" height="245" viewBox="0 0 510 245" role="img" aria-label="'+safe(txt)+'"><g font-family="Arial" font-size="17" fill="#07182c"><text x="255" y="21" text-anchor="middle">0 µV</text>'+rows.map(r=>{
 let y=40+41*(r[0]-1),dx=135*r[index]/mx
 return (r[0]===omit?'<rect x="1" y="'+(y-5)+'" width="508" height="33" fill="none" stroke="#0040bd" stroke-width="2"/>':'')+'<text x="7" y="'+(y+17)+'">'+r[0]+'  '+m.records[r[0]-1]+'</text><rect x="'+(255+Math.min(0,dx))+'" y="'+y+'" width="'+Math.abs(dx)+'" height="22" fill="'+(index===1?'#0040bd':'#006760')+'"/><text x="500" y="'+(y+17)+'" text-anchor="end">'+signed(r[index],4)+'</text>'
 }).join('')+'<path d="M255 27V235" stroke="#07182c"/></g></svg>'
 }
 return '<h3>Effect of omitting individual records on the pooled difference</h3><p>Each row represents one record at the selected weight. If you omit a record, an outline marks its row. Both panels show values in µV on different scales.</p><div class="recordPair"><figure><figcaption>Individual Δ (µV)</figcaption>'+bars(1,bound,'Individual RMSE differences')+'</figure><figure><figcaption>Change in pooled Δ after omission (µV)</figcaption>'+bars(3,limit,'Effect of leaving out each record')+'</figure></div><div class="scrolltable" tabindex="0">'+table([['Record','Individual Δ (µV)','Pooled Δ without record (µV)','Change vs. all five (µV)'],...rows.map(([i,d,q,v])=>[i+'  '+m.records[i-1],signed(d,6),signed(q,6),signed(v,6)])])+'</div><p>In the second panel, a bar extending to the right means that omitting the record increases the pooled difference. If the difference changes sign, the models switch rank. Which method of combining errors would you choose before examining another sample?</p>'
}
function operands(){
 if(activity!=='lead'){get('clue').textContent='';return}
 const {at,digits}=settings
 get('clue').textContent='At '+at+' ms, I = '+signed(torso.I[at],digits)+' mV and III = '+signed(torso.III[at],digits)+' mV. Use the displayed values to calculate lead II.'
}

function initBench(){
 let key=allowed('case',Object.keys(curriculum),defaults)
 setup(key,allowed('mode',['guided','free'],single('w')!==null||single('omit')!==null?'free':'guided'),true)
}
get('reason').oninput=e=>drafts.set(activity,e.target.value)
window.addEventListener('pagehide',()=>{drafts.clear();get('reason').value=''})
 get('exercise').onchange=e=>setup(e.target.value,mode)
get('guided').onclick=()=>setup(activity,'guided')
get('free').onclick=()=>{mode='free';shown=true;get('free').setAttribute('aria-pressed','true');get('guided').setAttribute('aria-pressed','false');get('forecast').hidden=true;render()}
get('reveal').onclick=()=>{shown=!shown;render();if(shown)get('resultText').scrollIntoView({block:'nearest'})}
get('reset').onclick=()=>{drafts.delete(activity);setup(activity,mode)}
get('present').onclick=()=>{get('present').setAttribute('aria-pressed',document.body.classList.toggle('present'));if(mode==='free'&&!document.body.classList.contains('present'))shown=true;render()}
window.addEventListener('hashchange',()=>{
 if(!location.hash.includes('?'))return
 initBench()
 if(location.hash.startsWith('#contact?'))requestAnimationFrame(()=>{
  if(location.hash.startsWith('#contact?'))get('contact').scrollIntoView()
 })
})
window.addEventListener('pageshow',e=>{if(e.persisted&&location.hash.includes('?'))initBench()})
initBench()

let viewportSize=get('figurePlot').clientWidth
let plotFrame
new ResizeObserver(()=>{
 cancelAnimationFrame(plotFrame)
 plotFrame=requestAnimationFrame(()=>{
 let next=get('figurePlot').clientWidth
 if(!next||next===viewportSize)return
 viewportSize=next
 if(shown){
 const f=calculate(activity,settings)
 setFigure(f)
 get('figurePlot').innerHTML=f.svg+'<p>'+safe(f.legend)+'</p>'
 }
 })
}).observe(get('figurePlot'))
