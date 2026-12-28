'use strict'
// A session describes a fixed experiment. Only its controls may change the display.
globalThis.ProfileSession=(()=>{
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
  check(['1.8.2','1.9.0','1.9.1'].includes(x.version)&&x.method===engine.method)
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
  expected.version=x.version
  expected.section={open:section.open,angle:section.angle,depth:section.depth}
  if(x.web_view==='grid')expected.web_view='grid'
  check(match(expected,x))
  const notes=[]
  if(section.open)notes.push('The spatial section is available in the advanced laboratory.')
  if(!state.zoom&&x.window_ms[0]!==0)notes.push('The full beat is shown to preserve the cursor time.')
  if(x.scale==='lead')notes.push('The grid uses a common voltage scale.')
  if(!a)notes.push('The file contains no T-wave settings. The viewer uses lead V1 with cursor A at 300 ms and cursor B at 400 ms.')
  return {state,notice:['Session '+x.version+' verified. All twelve leads match the recalculated signals.',...notes].join(' ')}
 }
 return Object.freeze({encode,decode})
})()

