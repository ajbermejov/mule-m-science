'use strict'
function surfaceRenderer(bytes){
 const n=20388, m=41618
 const v=new Float32Array(bytes,0,n*3), tri=new Uint16Array(bytes,n*12,m*3), type=new Uint8Array(bytes,n*12+m*6,n)
 const pos=new Float32Array(n*3)
 const radians=Math.PI/180
 const presets=[[-14,40,-32],[60,24,-20],[145,15,16]]
 let prev=0,pixel,zbuf
 function render(w,view,rot,wire){
  if(prev!==w){
   prev=w;pixel=new Uint8ClampedArray(w*w*4);zbuf=new Float32Array(w*w)
  }
  pixel.fill(0);zbuf.fill(-1e10)
  const [a,b,c]=presets[view-1]
  const u=(a+rot)*radians,o=b*radians,t=c*radians
  const ca=Math.cos(u),sa=Math.sin(u),cb=Math.cos(o),sb=Math.sin(o),cc=Math.cos(t),sc=Math.sin(t)
  let x0=1e5,x1=-1e5,y0=1e5,y1=-1e5,z0=1e5,z1=-1e5
  for(let i=0;i<n*3;i+=3){
    const x=v[i]*ca-v[i+1]*sa,y=v[i+1]*ca+v[i]*sa,z=v[i+2]*cb-y*sb
    const l=pos[i]=x*cc-z*sc,h=pos[i+1]=-z*cc-x*sc,d=pos[i+2]=v[i+2]*sb+y*cb
    x0=Math.min(l,x0);x1=Math.max(l,x1);y0=Math.min(h,y0);y1=Math.max(h,y1);z0=Math.min(d,z0);z1=Math.max(d,z1)
  }
  const scale=w*.951/Math.max(x1-x0,y1-y0)
  for(let i=0;i<n*3;i+=3){
   pos[i]=(pos[i]-(x0+x1)/2)*scale+w*.5
   pos[i+1]=(pos[i+1]-(y0+y1)/2)*scale+w*.5
   pos[i+2]=(pos[i+2]-(z0+z1)/2)*scale+w*.5
  }
  for(let i=0;i<tri.length;i+=3){
   const vertexA=tri[i],vertexB=tri[i+1],vertexC=tri[i+2],aa=3*vertexA,bb=3*vertexB,dd=3*vertexC
   const x=pos[aa],y=pos[aa+1],z=pos[aa+2],bx=pos[bb],by=pos[bb+1],cx=pos[dd],cy=pos[dd+1]
   const u=bx-x,v=by-y,h=pos[bb+2]-z,s=cx-x,t=cy-y,k=pos[dd+2]-z
   const D=u*t-s*v
   if(Math.abs(D)<.001)continue
   const nx=(v*k-h*t)/D, ny=(h*s-u*k)/D,mag=Math.sqrt(nx*nx+ny*ny+1)
   const light=(.63-.48*nx-.68*ny)/mag
   const vent=type[vertexA]+type[vertexB]+type[vertexC]>1
   const left=Math.ceil(Math.min(x,bx,cx)),right=Math.max(x,bx,cx),top=Math.ceil(Math.min(y,by,cy)),bottom=Math.max(y,by,cy)
   const l1=Math.abs(D)/Math.sqrt(s*s+t*t),l2=Math.abs(D)/Math.sqrt(u*u+v*v),l3=Math.abs(D)/Math.sqrt((u-s)**2+(v-t)**2)
   const line=Math.max(.56,w*.00098)
   for(let j=top;j<=bottom;j++)for(let q=left;q<=right;q++){
    const a=((q-x)*t-(j-y)*s)/D,b=((j-y)*u-(q-x)*v)/D
    if(a<0||b<0||a+b>1)continue
    const off=j*w+q,d=z+a*h+b*k
    if(zbuf[off]>d)continue
    zbuf[off]=d
    const val=Math.min(1,Math.max(0,.27+.47*light+.88*(d/w-.55)-.07*(j/w-.5)))
    const border=Math.min(1,Math.max(0,line+.42-Math.min(a*l1,b*l2,(1-a-b)*l3)))
    const stroke=(wire?.94:.62)*border
    const lit=1-stroke
    const r=wire?238:vent?127+132*Math.pow(val,.62):23+200*val
    const g=wire?243:vent?27+161*val:45+192*val
    const bl=wire?245:vent?2+122*val*val:57+185*val
    pixel[4*off]=r*lit+stroke*(vent?114:13)
    pixel[4*off+1]=g*lit+stroke*(vent?38:36)
    pixel[4*off+2]=bl*lit+stroke*(vent?10:48)
    pixel[4*off+3]=255
   }
  }
  return pixel
 }
 return render
}
if(typeof module!=='undefined')module.exports=surfaceRenderer
