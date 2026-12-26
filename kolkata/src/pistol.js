import * as T from 'three'
import {pack,capacity} from './deal.js'

export function sidearm(g,targets,hit,alertPolice){
  const p=g.player
  const hud=document.getElementById('weapon'),aim=document.getElementById('aim')
  const projected=new T.Vector3()
  let owned=false,ammo=0,next=0,lock=null
  function holster(){
    p.armed=false
    p.recoil=0
    lock=null
    hud.hidden=aim.hidden=true
  }
  function restore(data){
    holster()
    owned=data?.owned===true
    ammo=owned&&Number.isInteger(data.ammo)?T.MathUtils.clamp(data.ammo,0,capacity):0
  }
  function canDraw(){
    return !g.place.room&&!g.place.busy&&!p.swimming&&!g.fleet.driving&&!p.portrait
  }
  function toggle(){
    if(p.armed){holster();return}
    if(!owned)return g.notify('L   ·   Meet Raj at After Hours to buy a pistol')
    if(!canDraw())return g.notify('Draw the pistol outside on foot in chase view')
    p.armed=true
    p.strike=0
    g.notify('Turn with drag or arrows   ·   Fire when the ring is red',3)
  }
  function clearPath(dx,dz,d){
    const steps=Math.ceil(d/.32)
    for(let i=1;i<steps;i++){
      const point=[p.x+dx*i/steps,p.z+dz*i/steps]
      if(p.index.blocked(point,.06,true,true)||g.place.closed(point)||g.fleet.blocks(point,.04))return false
    }
    return true
  }
  function select(camera){
    camera.updateMatrixWorld()
    const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
    let best=null,score=Infinity
    for(const a of targets){
      if(a.room||a.kind!=='pedestrian'||Math.abs(a.y-p.ground)>1.6)continue
      const dx=a.pt[0]-p.x,dz=a.pt[1]-p.z
      const depth=dx*s+dz*c,offset=Math.abs(dx*c-dz*s)
      if(depth<.22||depth>30||offset>.42+.085*depth)continue
      const rank=offset/(depth+2)+depth*.002
      if(rank>=score)continue
      projected.set(a.pt[0],a.y+1.22,a.pt[1]).project(camera)
      if(Math.abs(projected.x)>.98||Math.abs(projected.y)>.95||Math.abs(projected.z)>1)continue
      if(!clearPath(dx,dz,Math.hypot(dx,dz)))continue
      score=rank
      best={actor:a,x:projected.x,y:projected.y}
    }
    return best
  }
  function update(dt){
    p.recoil=Math.max(0,(p.recoil||0)-dt)
    if(!p.armed)return
    if(!canDraw()){holster();return}
    p.facing=p.yaw
  }
  // Called after the crowd registers this frame's visible actors and the
  // camera moves. Fire uses the actor highlighted in the rendered frame.
  function sight(camera){
    if(!p.armed)return
    hud.hidden=aim.hidden=false
    const text='Pistol   ·   '+ammo+(ammo?' rounds   /   J Fire':'   /   L Restock')+'   /   Z Holster'
    if(hud.textContent!==text)hud.textContent=text
    lock=ammo?select(camera):null
    aim.className=lock?'locked':''
    aim.style.left=(50+50*(lock?.x||0))+'%'
    aim.style.top=(50-50*(lock?.y||0))+'%'
  }
  function fire(){
    if(!canDraw()||p.y>.35||g.time<next)return
    if(!ammo)return g.notify('Empty   ·   L to return to Raj for ammunition')
    next=g.time+.32
    ammo--
    p.recoil=.2
    g.sound?.shot?.()
    if(lock)hit(lock.actor)
    else{
      alertPolice()
      g.notify('Missed   ·   Police alerted',1.5)
    }
    lock=null
  }
  return {toggle,fire,sight,update,restore,reset(){next=0;holster()},
    supply(){owned=true;ammo=Math.min(capacity,ammo+pack)},
    get owned(){return owned},get ammo(){return ammo}}
}
