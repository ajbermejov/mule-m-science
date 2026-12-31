'use strict'
// Distances in mm, times in ms. Inputs are never modified.
;(() => {
  const valid = (s,t,r) => s && s.mode==='plane' && s.axis==='x' && s.d===0.2 && s.ratio===3 && s.Dx===0.2 && s.Dy===0.2/3 &&
    Number.isFinite(t) && t>=0 && t<=200 && Number.isInteger(r) && r>=0 && r<8 &&
    s.arrival?.length===9600 && s.blocked?.length===9600

  function measure(s,t,r,q) {
    const m={q,indices:[],left:null,right:null,width:null,mid:null,status:'invalid'}
    if (!valid(s,t,r) || ![8,4,2,1].includes(q)) return m
    // Include all observed centers to the left of the anchor.
    let last=null, next=null
    for (let i=r%q;i<120;i+=q) {
      const j=40*120+i
      const a=s.arrival[j]
      if (s.blocked[j]!==0 || !(Number.isNaN(a) || (Number.isFinite(a) && a>0 && a<=200))) return m
      m.indices.push(i)
      // In an intact engine record, NaN is the no-crossing sentinel at 200 ms.
      if (a<=t) {
        if (next!==null) return {...m,status:'ambiguous'}
        last=i
      } else if (next===null) next=i
    }
    if (last===null) return {...m,status:'before'}
    if (next===null) return {...m,status:'after'}
    const left=window.Tissue140.xMM(last),right=window.Tissue140.xMM(next)
    return {...m,left,right,width:right-left,mid:(left+right)/2,status:'ok'}
  }
  const classify=delta=>!Number.isFinite(delta)?'unavailable':delta<0?'closer':delta>0?'farther':'equal'
  function evaluate(s,t,r) {
    const rows=[8,4,2,1].map(q=>measure(s,t,r,q))
    const ref=rows[3].mid
    for (const m of rows) {
      m.error=m.mid===null || ref===null ? null : m.mid-ref
      m.abs=m.error===null ? null : Math.abs(m.error)
    }
    const delta=rows[0].abs===null || rows[1].abs===null ? null : rows[1].abs-rows[0].abs
    const verdict=classify(delta)
    return {rows,delta,verdict}
  }
  window.Sampling02=Object.freeze({evaluate,measure,classify})
})()
