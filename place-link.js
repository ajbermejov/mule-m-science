'use strict'
;(()=>{
 const a=get('place08')
 function link(){
  if(!a||typeof homeState!=='function')return
  const p=homeState()
  a.href='electrodes.html#setup?'+new URLSearchParams({lead:p.thorax,at:p.t08,yaw:p.yaw08,pitch:p.tilt08,zoom:p.zoom08,layer:p.map08})
 }
 if(a)for(const e of ['focus','pointerdown','click','contextmenu'])a.addEventListener(e,link)
})()
