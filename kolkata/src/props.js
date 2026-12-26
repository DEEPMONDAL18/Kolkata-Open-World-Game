import * as T from 'three'
const pigment=new Map()
export function paint(color){
  if(!pigment.has(color))pigment.set(color,new T.MeshLambertMaterial({color}))
  return pigment.get(color)
}
const unit=new T.BoxGeometry(), ball=new T.SphereGeometry(1,10,8),cyl=new T.CylinderGeometry(1,1,1,12)
export function add(parent,object,x=0,y=0,z=0){
  parent.add(object);object.position.set(x,y,z);return object
}
export const group=(p,...a)=>add(p,new T.Group(),...a)
export function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1){
  const m=add(parent,new T.Mesh(geo,c?.isMaterial?c:paint(c)),x,y,z)
  m.scale.set(w,h,d);m.receiveShadow=true
  return m
}
export const box=(p,...a)=>mesh(p,unit,...a)
export const egg=(p,...a)=>mesh(p,ball,...a)
export const tube=(p,c,x,y,z,r,h)=>mesh(p,cyl,c,x,y,z,r,h,r)
const labels=new Map()
export function label(p,words,x,y,z,w,h,yaw=Math.PI,col='#15394b',ink='#fff5d5'){
  const key=[words,w,h,col,ink].join(' ')
  if(!labels.has(key)){
    const c=document.createElement('canvas');c.width=768;c.height=Math.min(768,Math.round(c.width*h/w))
    const ctx=c.getContext('2d')
    ctx.fillStyle=col;ctx.fillRect(0,0,c.width,c.height)
    ctx.font='bold '+Math.floor(c.height*.57)+'px sans-serif'
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(words,384,c.height*.54,712)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
    labels.set(key,new T.MeshBasicMaterial({map}))
  }
  const q=mesh(p,new T.PlaneGeometry(w,h),labels.get(key),x,y,z)
  q.rotation.y=yaw
  return q
}
// Room-specific text leaves the cache with its room.
export function roomLabel(p,words,x,y,z,w,h,yaw=Math.PI,col='#15394b',ink='#fff5d5'){
  const q=label(p,words,x,y,z,w,h,yaw,col,ink)
  labels.delete([words,w,h,col,ink].join(' '))
  q.material.userData.local=true
  return q
}
export function clearGroup(g){
  g.traverse(o=>{
    if(o.geometry&&![unit,ball,cyl].includes(o.geometry))o.geometry.dispose()
    if(o.material?.userData.local){o.material.map?.dispose();o.material.dispose()}
  })
  g.removeFromParent()
}
