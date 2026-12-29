'use strict'
// A session describes a fixed experiment. Only its controls may change the display.
globalThis.ProfileSession=(()=>{
// Check decoded member names in each object before accepting any session fields.
async function readSession11(file){
 const text=typeof file.arrayBuffer==='function'
  ?new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
  :await file.text();
 const data=JSON.parse(text,(_,value)=>{
  if(typeof value==='number'&&!Number.isFinite(value))throw Error('Non-finite number');
  return value;
 });
 // JSON.parse has checked the grammar. Strings may contain escaped quotes or braces.
 const objects=[],tokens=/["{}]/g,escapes=/["\\]/g,space=/\s*/y;
 let token;
 while((token=tokens.exec(text))){
  if(token[0]==='{'){objects.push(new Set());continue}
  if(token[0]==='}'){objects.pop();continue}
  escapes.lastIndex=tokens.lastIndex;
  while(escapes.exec(text)[0]==='\\')escapes.lastIndex++;
  tokens.lastIndex=space.lastIndex=escapes.lastIndex;
  space.exec(text);
  if(text[space.lastIndex]!==':')continue;
  const name=JSON.parse(text.slice(token.index,tokens.lastIndex));
  const names=objects[objects.length-1];
  if(names.has(name))throw Error('Duplicate JSON member');
  names.add(name);
 }
 return data;
}
// Independently check the saved contact-to-lead identities in µV.
function validLeads11(contacts,leads,factor){
 for(let i=0;i<301;i++){
  const [ra,la,ll,,...chest]=contacts.map(row=>factor*row[i]);
  const I=la-ra,II=ll-ra,ref=(ra+la+ll)/3;
  const derived=[I,II,II-I,-(I+II)/2,I-II/2,II-I/2,...chest.map(v=>v-ref)];
  if(derived.some((value,j)=>Math.abs(value-leads[j][i])>1e-7))return false;
 }
 return true;
}
 function check(valid){if(!valid)throw new Error('Unsupported or inconsistent profile session.')}
 function match(expected,input,tolerance=0){
  if(typeof expected==='number')return Number.isFinite(input)&&Math.abs(expected-input)<=tolerance
  if(!expected||typeof expected!=='object')return expected===input
  if(!input||typeof input!=='object'||Array.isArray(expected)!==Array.isArray(input))return false
  if(Array.isArray(expected))return expected.length===input.length&&expected.every((v,i)=>match(v,input[i],tolerance))
  const keys=Object.keys(expected)
  return keys.length===Object.keys(input).length&&keys.every(k=>Object.hasOwn(input,k)&&
   match(expected[k],input[k],k==='signals'?1e-7:tolerance))
 }
 function encode(engine,state){
  const file=engine.session({...state,window_ms:state.zoom?[180,560]:[0,600]})
  if(state.grid)file.web_view='grid'
  return file
 }
 function decode(engine,x){
  const previous=['1.8.2','1.9.0','1.9.1','1.9.2','1.10.0','1.11.0','1.11.1','1.12.0','1.12.1','1.12.2']
  const historical=previous.includes(x.version)&&!('format' in x)&&!('producer' in x)
  const website=x.producer===engine.producer&&[engine.producerVersion,'1.8.0','1.8.0-rc.3','1.8.0-rc.2','1.8.0-rc.1'].includes(x.version)
  const laboratory=x.producer==='MULE-M'&&['1.14.0','1.13.0','1.13.0-rc.3','1.13.0-rc.2','1.13.0-rc.1'].includes(x.version)
  check(x.method===engine.method&&(historical||x.format===engine.format&&(website||laboratory)))
  if('web_view' in x)check(x.web_view==='grid'&&(website||historical&&x.version==='1.8.2'))
  const ids=engine.profiles.map(p=>p.id),a=x.analysis,section=x.section
  check(['whole','0','1','2'].includes(x.zone)&&['lead','common'].includes(x.scale))
  check(Array.isArray(x.visible_profiles)&&x.visible_profiles.length<=3)
  check(typeof section.open==='boolean'&&Number.isInteger(section.angle)&&Math.abs(section.angle)<=180&&
   Number.isInteger(section.depth)&&section.depth>=-65&&section.depth<=100&&!(section.open&&a))
  const state={
   zone:x.zone,background:ids.indexOf(x.background),active:ids.indexOf(x.selected),
   visible:ids.map(id=>x.visible_profiles.includes(id)),clock:x.cursor_ms,
   lead:a?a.lead:'V1',kind:a?a.kind:'abs',A:a?a.A:300,B:a?a.B:400,
   zoom:match([180,560],x.window_ms)&&x.cursor_ms>=180&&x.cursor_ms<=560,
   grid:x.web_view==='grid'||!a
  }
  // Reconstruct from the built-in mesh and traces, then compare every field.
  // Lab sessions tolerate 10⁻⁷ µV only in the recomputed contact and lead arrays.
  const expected=engine.session({...state,window_ms:x.window_ms,scale:x.scale,analysis:!!a})
  if(historical){
   delete expected.format
   delete expected.producer
  }else expected.producer=x.producer
  expected.version=x.version
  expected.section={open:section.open,angle:section.angle,depth:section.depth}
  if(x.web_view==='grid')expected.web_view='grid'
  check(match(expected,x))
  check(x.signals.every(row=>validLeads11(row.contact_uV,row.lead_uV,1)))
  const notes=[]
  if(section.open)notes.push('The spatial section is available in the advanced laboratory.')
  if(!state.zoom&&x.window_ms[0]!==0)notes.push('The full beat is shown to preserve the cursor time.')
  if(x.scale==='lead')notes.push('The grid uses a common voltage scale.')
  if(!a)notes.push('The file contains no T-wave settings. The viewer uses lead V1 with cursor A at 300 ms and cursor B at 400 ms.')
  return {state,notice:['Session '+(x.producer||'MULE-M')+' '+x.version+' verified. All twelve leads match the recalculated signals.',...notes].join(' ')}
 }
 return Object.freeze({encode,decode,read:readSession11})
})()

