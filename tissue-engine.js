'use strict'
// Mitchell–Schaeffer tissue experiment. MULE-M laboratory 1.9.1, module 02.
;(()=>{
 const nx=120, ny=80, size=nx*ny, dx=.5, dt=.05, duration=200
 const ticks=duration/dt, stepsPerMs=1/dt, sampleStep=10
 const modes=['plane','barrier','focal','pair']
 const defaults=Object.freeze({mode:'plane',d:.2,ratio:3,axis:'x'})
 const coord=(x,y)=>y*nx+x
 const xMM=i=>((i%nx)+.5)*dx, yMM=i=>(Math.floor(i/nx)+.5)*dx
 function create(options={}){
   const {mode,d,ratio,axis}={...defaults,...options}
   if(!modes.includes(mode)||!['x','y'].includes(axis)||!Number.isFinite(d)||d<.05||d>.35||
      !Number.isFinite(ratio)||ratio<1||ratio>8)throw new RangeError('Invalid tissue parameters.')
   const Dx=axis==='x'?d:d/ratio, Dy=axis==='x'?d/ratio:d
   const fx=Dx/(dx*dx),fy=Dy/(dx*dx)
   if(dt*(fx+fy)>.5)throw new RangeError('The diffusion step exceeds the stability limit.')
   const probes=(mode==='focal'?[73,93]:mode==='pair'?[39,60]:[32,86]).map(x=>coord(x,40))
   const blocked=new Uint8Array(size),stimulus=new Float64Array(size)
   const left=new Uint16Array(size),right=new Uint16Array(size),up=new Uint16Array(size),down=new Uint16Array(size)
   const arrival=new Float64Array(size).fill(NaN),gate=new Float64Array(size).fill(1)
   let v=new Float64Array(size),next=new Float64Array(size),tick=0
   const traceA=new Float64Array(ticks/sampleStep+1),traceB=new Float64Array(traceA.length)
   // Only the display frames are quantized. Traces and activation times use the full solver precision.
   const frames=new Uint8Array((duration+1)*size)
   if(mode==='barrier')for(let y=0;y<52;y++)blocked.fill(1,coord(58,y),coord(62,y))
   for(let i=0;i<size;i++){
     const x=i%nx,y=Math.floor(i/nx)
     left[i]=x===0||blocked[i-1]?i:i-1
     right[i]=x===nx-1||blocked[i+1]?i:i+1
     up[i]=y===0||blocked[i-nx]?i:i-nx
     down[i]=y===ny-1||blocked[i+nx]?i:i+nx
     const within=c=>(x-c)**2+(y-40)**2<=36
     if(mode==='focal'?within(60):mode==='pair'?within(22)||within(98):x<8)stimulus[i]=.3
   }
   function advance(count){
     const stop=Math.min(ticks,tick+count)
     while(tick<stop){
       for(let i=0;i<size;i++){
         if(blocked[i])continue
         const u=v[i],h=gate[i],reaction=h*u*u*(1-u)/.3-u/6
         const diffusion=fx*((v[left[i]]-u)+(v[right[i]]-u))+fy*((v[up[i]]-u)+(v[down[i]]-u))
         const updated=u+dt*(reaction+diffusion+(tick<40?stimulus[i]:0))
         next[i]=updated
         gate[i]=h+dt*(u<.13?(1-h)/120:-h/150)
         if(u<.5&&updated>=.5&&Number.isNaN(arrival[i]))arrival[i]=(tick+(.5-u)/(updated-u))*dt
       }
       const previous=v
       v=next;next=previous;tick++
       if(tick%sampleStep===0){
         traceA[tick/sampleStep]=v[probes[0]];traceB[tick/sampleStep]=v[probes[1]]
       }
       if(tick%stepsPerMs===0){
         const start=size*(tick/stepsPerMs)
         for(let j=0;j<size;j++)frames[start+j]=Math.round(255*Math.max(0,Math.min(1,v[j])))
       }
     }
     return tick===ticks
   }
   function result(){
     if(tick!==ticks)throw new Error('The simulation has not finished.')
     const arrivalA=arrival[probes[0]],arrivalB=arrival[probes[1]]
     const delta=arrivalB-arrivalA
     const speed=mode==='plane'&&delta>0?(xMM(probes[1])-xMM(probes[0]))/delta:null
     return {mode,d,ratio,axis,Dx,Dy,arrivalA,arrivalB,delta,speed,probes,arrival,traceA,traceB,blocked,frames}
   }
   return {advance,result,get progress(){return tick/ticks}}
 }
 function simulate(options){
   const run=create(options)
   run.advance(ticks)
   return run.result()
 }
 let current=null
 window.Tissue140={create,simulate,defaults,modes:Object.freeze(modes),nx,ny,size,dx,dt,duration,
   traceInterval:sampleStep*dt,xMM,yMM,get current(){return current},set current(r){current=r}}
})()
