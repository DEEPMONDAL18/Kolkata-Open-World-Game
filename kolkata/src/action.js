import {sidearm} from './pistol.js'
import {length} from './geo.js'

// Keep outcomes on individual actors. A fresh visit restores the district.
export function encounters(g){
  const p=g.player,targets=[],dead=new Map(),patrol=[],hud=document.getElementById('alert')
  let level=0,deadline=0,nextHit=0,capture=0,lastText=''
  function alertPolice(){
    level=Math.min(5,level+1);deadline=g.time+18+level*4
  }
  const gun=sidearm(g,targets,hit,alertPolice)
  function reset(){
    gun.reset()
    g.life?.calm?.()
    targets.length=patrol.length=0;dead.clear()
    level=capture=nextHit=p.strike=0;hud.hidden=true
  }
  function hit(a){
    if(dead.has(a.id))return
    dead.set(a.id,{...a,since:g.time})
    if(a.kind==='pedestrian')g.life?.panic?.(a)
    alertPolice()
    g.notify((a.kind==='pedestrian'?'Pedestrian':a.kind[0].toUpperCase()+a.kind.slice(1))+' killed   ·   Police alerted',2.1)
  }
  function attack(){
    if(p.armed)return gun.fire()
    if(g.time<nextHit||g.fleet.driving||p.swimming||g.place.busy||p.y>.35)return
    nextHit=g.time+.48;p.strike=.42
    let best,range=2.12
    for(const a of targets){
      if(dead.has(a.id)||Math.abs(p.ground-a.y)>1.54||a.room!==g.place.room)continue
      const distance=length([p.x,p.z],a.pt)
      if(distance>=range)continue
      const delta=Math.atan2(a.pt[0]-p.x,a.pt[1]-p.z)
      if(distance>.8&&Math.cos(delta-p.yaw)<.04)continue
      const mid=[(p.x+a.pt[0])/2,(p.z+a.pt[1])/2]
      if(p.index.blocked(mid,.06,true,true)||(!p.indoor&&g.place.closed(mid)))continue
      best=a;range=distance
    }
    if(best){
      p.facing=Math.atan2(best.pt[0]-p.x,best.pt[1]-p.z)
      hit(best)
    }else g.notify('Move closer and face a pedestrian or animal',1)
  }
  function actor(id,kind,pt,y){
    const a={id,kind,pt,y,room:g.place.room}
    if(!dead.has(id)){
      targets.push(a)
      if(g.ride&&g.ride.kind!=='tram'&&Math.abs(g.ride.speed)>5&&Math.abs(y-p.ground)<1){
        const dx=pt[0]-p.x,dz=pt[1]-p.z,s=Math.sin(p.facing),c=Math.cos(p.facing)
        if(Math.abs(dx*c-dz*s)<g.ride.width*.5+.18&&Math.abs(dx*s+dz*c)<g.ride.l*.5+.2)hit(a)
      }
    }
    const fallen=dead.get(id)
    return fallen?Math.min(1,(g.time-fallen.since)*2.54+.02):0
  }
  function update(dt){
    gun.update(dt)
    targets.length=0;p.strike=Math.max(0,(p.strike||0)-dt)
    if(!level)return
    if(g.time>deadline){
      level--;deadline=g.time+6
      if(!level){patrol.length=0;capture=0;hud.hidden=true;g.notify('Pursuit ended');return}
    }
    const pt=[p.x,p.z]
    if(!g.place.room){
      while(patrol.length<Math.min(level+1,4)){
        const o=g.life.routes.find(r=>length(r.q,pt)>14&&length(r.q,pt)<29&&!patrol.some(a=>length(a.pos,r.q)<4))
        if(!o)break
        patrol.push({pos:[...o.q],yaw:0})
      }
    }
    let caught=false
    for(const a of patrol){
      if(g.place.room)break
      const dist=length(pt,a.pos)
      if(dist<1.63&&p.ground<.4&&!p.swimming&&p.speed<3) caught=true
      a.yaw=Math.atan2(p.x-a.pos[0],p.z-a.pos[1])
      if(dist<1.05)continue
      for(const rot of [0,.68,-.68,1.4,-1.4]){
        const v=dt*(3.12+level*.35),q=[a.pos[0]+v*Math.sin(a.yaw+rot),a.pos[1]+v*Math.cos(a.yaw+rot)]
        if(!g.world.index.blocked(q,.28)&&!g.place.closed(q)){a.pos=q;break}
      }
    }
    capture=Math.max(0,capture+dt*(caught?1:-1.65))
    if(capture>1.52){g.jump(0);g.notify('Caught   ·   Back on Park Street',3);return}
    const text='Wanted  '+'★'.repeat(level)+'   ·   '+(caught?'Police nearby':Math.ceil(deadline-g.time)+' s')
    if(lastText!==text){hud.textContent=text;lastText=text}
    hud.hidden=false
  }
  return {gun,reset,attack,actor,update,patrol,dead,get level(){return level}}
}
