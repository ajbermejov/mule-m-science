'use strict'
;(()=>{
const {leads,records,scores,median}=selectionData
const metrics=['rmse','mae','r']
const pairs=[]
for(let i=0;i<5;i++)for(let j=i+1;j<6;j++){
 const name=leads[i]+'-'+leads[j]
 pairs.push({name,weights:leads.map((_,k)=>k===i||k===j||k>=6?100:0)})
}
const by=id=>get('sel'+id)
const all=leads.map(()=>100)
const presets=[...pairs,{name:'all',weights:all}]
const preset=key=>presets.find(p=>p.name===key)
const activeKey=weights=>presets.find(p=>weights.every((w,i)=>w===p.weights[i]))?.name
const interpret=(v,metric)=>metric===2? -v:v
const sum=arr=>arr.reduce((a,b)=>a+b,0)
const defaultState=()=>({metric:'rmse',omit:'all',weights:pairs[0].weights.slice()})
let state=defaultState()
function score(rows,weights,metric){
 const norm=rows.length*sum(weights)
 const [k,g]=[0,1].map(m=>{
  let value=0
  for(const record of rows)for(let i=0;i<weights.length;i++){
   const x=scores[record][i][m][metric]
   value+=weights[i]*(metric===0?x*x:x)
  }
  return metric===0?Math.sqrt(value/norm):value/norm
 })
 return {k,g,d:k-g}
}
function radius(rows){
 const h=leads.map((_,i)=>sum(rows.map(r=>scores[r][i][0][0]**2-scores[r][i][1][0]**2)))
 return Math.abs(sum(h))/sum(h.map(Math.abs))
}
function selected(){
 return records.map((_,i)=>i).filter(i=>records[i]!==state.omit)
}
function restore(){
 const params=searchState()
 state=defaultState()
 by('Warning').hidden=true
 const p=single('pair'),w=single('weights')
 const values=w?.split(',')
 const valid=(!params.has('metric')||metrics.includes(single('metric')))&&
  (!params.has('omit')||['all',...records].includes(single('omit')))&&
  (!params.has('pair')||(!params.has('weights')&&preset(p)))&&
  (!params.has('weights')||(values?.length===12&&values.every(x=>/^(?:\d{1,2}|100)$/.test(x))&&values.some(x=>Number(x)>0)))
 if(valid){
  if(p)state.weights=preset(p).weights.slice()
  if(w)state.weights=values.map(Number)
  state.metric=single('metric')||'rmse'
  state.omit=single('omit')||'all'
 }else{
  by('Warning').textContent='The settings link contains invalid values. The default comparison is shown.'
  by('Warning').hidden=false
 }
 by('Weights').open=!activeKey(state.weights)
 render(false)
}
function url(){
 const key=activeKey(state.weights)
 const params=key?{pair:key}:{weights:state.weights.join(',')}
 return localLink({...params,metric:state.metric,omit:state.omit},'selection')
}
function choose(key){
 state.weights=preset(key).weights.slice()
 render()
}
function setup(){
 for(const rec of records)by('Omit').add(new Option('Omit '+rec,rec))
 for(const item of pairs){
  const button=document.createElement('button')
  button.type='button'
  button.dataset.pair=item.name
  button.className='selAxis'
  button.innerHTML=`<span>${item.name.replace('-',' + ')}</span><span class="selTrack" aria-hidden="true"><i></i></span><span></span>`
  button.onclick=()=>choose(item.name)
  by('Pairs').append(button)
  item.button=button
 }
 by('Ranges').innerHTML=leads.map(lead=>`<div><label for="weight-${lead}">${lead}</label><input id="weight-${lead}" type="range" min="0" max="100" step="1"><output for="weight-${lead}"></output></div>`).join('')
 leads.forEach((name,i)=>{
  const field=get('weight-'+name)
  field.oninput=()=>{
   if(!field.valueAsNumber&&sum(state.weights)===state.weights[i]){
    field.value=state.weights[i]
    by('Limit').textContent='At least one lead must have a positive weight.'
    return
   }
   state.weights[i]=field.valueAsNumber
   render()
  }
 })
 by('Metric').onchange=e=>{state.metric=e.target.value;render()}
 by('Omit').onchange=e=>{state.omit=e.target.value;render()}
 by('First').onclick=()=>choose('I-II')
 by('Second').onclick=()=>choose('I-III')
 by('All').onclick=()=>choose('all')
 by('Reset').onclick=()=>{state=defaultState();by('Weights').open=false;render()}
 by('Link').onclick=()=>clip(sharePath(url()),by('Copy'))
 by('CSV').onclick=save
 get('selection').hidden=false
 restore()
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#selection?'))restore()})
}
function render(change=true){
 const rows=selected(),metric=metrics.indexOf(state.metric),weights=state.weights
 const key=activeKey(weights),unit=metric===2?'':' µV',digits=metric===2?5:3
 const measure=['RMSE','MAE','mean Pearson r'][metric]
 by('Limit').textContent=''
 by('Copy').replaceChildren()
 by('Metric').value=state.metric
 by('Omit').value=state.omit
 const dim=weights.filter(Boolean).length
 by('Leads').textContent=key==='all'?'All 12 leads at equal weight':key?key.replace('-',' + ')+' with V1–V6':'Individual weights · '+dim+(dim===1?' active lead':' active leads')
 for(const [id,p] of [['First','I-II'],['Second','I-III'],['All','all']])by(id).setAttribute('aria-pressed',String(key===p))
 leads.forEach((name,i)=>{
  const field=get('weight-'+name),label=num(weights[i]/100,2)
  field.value=weights[i]
  field.setAttribute('aria-valuetext',label)
  field.nextElementSibling.textContent=label
 })
 const current=score(rows,weights,metric)
 for(const [id,v]of [['K',current.k],['G',current.g],['Delta',current.d]]){
  const n=by(id)
  n.dataset.value=String(v)
  n.textContent=(id==='Delta'?signed(v,digits):num(v,digits))+unit
 }
 const winner=interpret(current.d,metric)<0?'KCL 01':'Gerach'
 by('Interpret').textContent=(Math.abs(current.d)<1e-12?'The models tie.':winner+' has the '+(metric===2?'higher ':'lower ')+measure+'.')+' '+(metric===2?'A positive Δ favors KCL 01.':'A negative Δ favors KCL 01.')
 by('Unit').textContent=measure+unit.replace(' µV',' (µV)')
 const results=pairs.map(p=>score(rows,p.weights,metric))
 const span=Math.max(...results.map(x=>Math.abs(x.d)),1e-12)
 const ticks=metric===2?4:2
 by('Left').textContent=signed(-span,ticks)
 by('Right').textContent=signed(span,ticks)
 let kCount=0,gCount=0
 pairs.forEach(({button,name},i)=>{
  const {d}=results[i],bar=button.querySelector('i')
  const k=interpret(d,metric)<-1e-12,g=interpret(d,metric)>1e-12
  if(k)kCount++
  if(g)gCount++
  button.setAttribute('aria-pressed',String(name===key))
  button.dataset.delta=String(d)
  button.lastElementChild.textContent=signed(d,digits)
  button.setAttribute('aria-label',name.replace('-',' and ')+', V1 through V6, '+measure+' difference '+signed(d,digits)+unit)
  bar.style.width=Math.abs(d)*50/span+'%'
  bar.style.left=(50+Math.min(0,d)*50/span)+'%'
  bar.style.background=k?'#0045ca':'#ac4708'
 })
 by('Counts').textContent=`${rows.length} ECGs · ${kCount} of 15 pairs favor KCL 01 and ${gCount} favor Gerach. The chart shows KCL 01 − Gerach.`
 const rad=radius(rows)
 by('Radius').dataset.value=String(rad)
 by('Radius').textContent=`For these ${rows.length} ECGs, independent changes of up to ±${num(100*rad,2)}% around unit weight can bring the two pooled RMSEs to a tie. This is the smallest such bound for these records.`
 by('MedianRows').innerHTML=table([['ECG','Windows','Original (µV)','Median beat (µV)'],...rows.map(i=>[records[i],...median[i]])])
 if(change){by('Warning').hidden=true;remember(url())}
}
function save(){
 const rows=selected()
 const csv=[['comparison','measure','units','KCL_01','Gerach','KCL_minus_Gerach','records',...leads.map(l=>'weight_'+l),'displayed_measure','source']]
 for(const {name,weights}of [{name:'selected',weights:state.weights},...pairs]){
  metrics.forEach((kind,i)=>{
   const {k,g,d}=score(rows,weights,i)
   csv.push([name,['pooled_RMSE','MAE','mean_Pearson_r'][i],kind==='r'?'1':'uV',k,g,d,rows.map(j=>records[j]).join('|'),...weights.map(w=>w/100),state.metric,'MULE-M 1.9.1 module 12 / PTB-XL 1.0.3 (Wagner et al., CC BY 4.0)'])
  })
 }
 download('MULE-M-12-lead-selection.csv',linesCSV(csv),'text/csv')
}
setup()
})()
