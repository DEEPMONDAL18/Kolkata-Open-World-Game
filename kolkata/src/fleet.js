import {sound} from './audio.js'
import * as T from 'three'
import {vehicle,specs} from './motors.js'
import {inBounds} from './player.js'
import {length,segment,between} from './geo.js'

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const offset=([x,z],yaw,fwd=0,side=0)=>[x+Math.sin(yaw)*fwd+Math.cos(yaw)*side,z+Math.cos(yaw)*fwd-Math.sin(yaw)*side]
export function fleet(g){
  const {world,player:p,traffic:{pool},engine:{scene}}=g
  const audio=g.sound=sound(g),spares=new Map()
  const roadKinds=Object.keys(specs).filter(k=>k!=='tram')
  let turning=0,boarding,angle=0,steerView=0
  function make(kind){
    const obj=vehicle(kind,4);scene.add(obj)
    return {obj,kind,l:specs[kind][1],width:specs[kind][2],driver:new T.Vector3(),pitch:0,lean:0,owned:true,speed:0}
  }
  // A short passenger shuttle on the locally saved Maidan rail alignment.
  const tram=make('tram'),rail=world.data.rails[26].filter(q=>Math.hypot(...q)<1080)
  let travelled=12,sign=1,wait=0
  const legs=rail.slice(1).map((b,i)=>({a:rail[i],b,...segment(rail[i],b)}))
  const routeLength=legs.reduce((s,e)=>s+e.d,0)
  function railAt(d){
    for(const e of legs){if(d<=e.d)return between(e.a,e.b,d/e.d);d-=e.d}
    return rail.at(-1)
  }
  function railStep(dt){
    wait-=dt
    tram.speed=wait>0?0:Math.min(10,tram.speed+dt*2)
    travelled+=tram.speed*sign*dt
    if(travelled>routeLength-8||travelled<8){
      sign*=-1;wait=7;travelled=clamp(travelled,8,routeLength-8)
    }
    tram.pt=railAt(travelled)
    const e=segment(railAt(travelled-4),railAt(travelled+4))
    tram.yaw=Math.atan2(e.dx,e.dz)+(sign<0?Math.PI:0)
    tram.obj.visible=g.ride===tram||length([p.x,p.z],tram.pt)<235
    position(tram)
  }
  railStep(0)
  function position(a){
    const y=(a.height||0)+.072-(a.sink||0)
    a.obj.position.set(a.pt[0],y,a.pt[1]);a.obj.rotation.set(a.pitch,a.yaw,a.lean,'YXZ')
    a.driver.set(0,0,a.kind==='auto'?.15:-.13).applyQuaternion(a.obj.quaternion).add(a.obj.position)
    if(a===g.ride)Object.assign(p,{x:a.pt[0],z:a.pt[1],ground:a.height||0,speed:Math.abs(a.speed),facing:a.yaw})
  }
  function near(){
    let candidate,score=Infinity
    for(const a of [tram,...pool]){
      if(a!==tram&&(!a.active||a.speed>3.5)||Math.abs((a.height||0)-p.ground)>1.1)continue
      const d=length(a.pt,[p.x,p.z])-a.l*.35
      if(d<6.8&&d+(a.stopped?0:3)<score){candidate=a;score=d+(a.stopped?0:3)}
    }
    return candidate
  }
  function blocks(pt,r,except){
    return pool.some(a=>{
      if(!a.active||a===except||Math.abs((a.height||0)-p.ground)>1.2)return false
      const x=pt[0]-a.pt[0],z=pt[1]-a.pt[1],s=Math.sin(a.yaw),c=Math.cos(a.yaw)
      return Math.abs(x*c-z*s)<r+a.width*.47&&Math.abs(x*s+z*c)<r+a.l*.49
    })
  }
  function enter(a){
    Object.assign(a,{active:false,owned:true,speed:0,sink:0})
    if(a===tram)wait=Math.min(wait,1.1)
    g.ride=a;boarding=null;turning=steerView=p.entering=0
    p.facing=p.yaw=angle=a.yaw;p.vx=p.vz=p.vy=p.y=p.speed=0;p.portrait=false;p.pitch=.17
    a.obj.visible=true;position(a)
  }
  function detach(remove){
    const a=g.ride
    if(!a)return
    g.ride=null
    if(a!==tram){
      Object.assign(a,{active:!remove,owned:spares.get(a.kind)===a,stopped:true,speed:0,lean:0,pitch:0})
      a.obj.visible=!remove;position(a)
    }
    p.portrait=false;p.speed=p.vx=p.vz=p.entering=0;p.boom=undefined;p.pitch=.12
  }
  function reset(){
    if(boarding){boarding.stopped=true;boarding=null}
    detach(!!g.ride?.sink);p.entering=0
    for(const a of spares.values()){a.active=false;a.obj.visible=false}
  }
  function exit(){
    const a=g.ride
    if(!a)return
    if(Math.abs(a.speed)>2&&a!==tram)return g.notify('Brake with Space before getting out')
    for(const dist of [a.width*.5+.68,2.6,3.8,5.1,7])for(const side of [-1,1])for(const forward of [0,1,-1]){
      const q=offset(a.pt,a.yaw,forward,side*dist)
      if(world.index.blocked(q,.38,false,false,true)||blocks(q,.35)||g.place.closed(q)||!inBounds(...q))continue
      if(p.ground>.1&&(!g.deck(q,p.ground).y||g.deck(q,p.ground).room<.38))continue
      detach(!!a.sink);[p.x,p.z]=q;p.entering=1;p.facing=p.yaw=a.yaw;return
    }
    g.notify('Move to a clear spot to get out')
  }
  function interact(){
    if(g.place.room||g.place.busy||boarding||p.swimming||p.y>0)return
    audio.activate()
    if(g.ride)return exit()
    const a=near()
    if(!a)return g.notify('Walk to a stopped vehicle or press V to drive')
    if(a===tram)return enter(a)
    a.stopped=true;a.speed=0;boarding=a
  }
  function fits(pt,yaw,w,l,except,driving){
    if(!inBounds(...pt))return false
    const deck=g.deck(pt,p.ground)
    if(p.ground>.17&&!deck.y)return false
    for(const d of [0,1,-1]){
      const q=offset(pt,yaw,d*(l-w*.86)*.5)
      if(deck.y>.02){if((g.deck(q,deck.y).room??99)<w*.48)return false}
      else if(world.index.blocked(q,w*.43,false,false,driving)||g.place.closed(q)||blocks(q,w*.43,except))return false
    }
    return true
  }
  function next(){
    if(g.place.room||g.place.busy||boarding||p.swimming||g.ride===tram||g.ride?.sink)return
    audio.activate()
    const kind=roadKinds[(roadKinds.indexOf(g.ride?.kind)+1)%roadKinds.length]
    const [,l,w]=specs[kind],r=world.index.road([p.x,p.z],r=>r.w>=5)
    if(!r||r.dist>28)return g.notify('Get closer to a road')
    let yaw=Math.atan2(r.dx,r.dz)
    if(Math.cos(yaw-p.yaw)<0)yaw+=Math.PI
    const from=g.ride?.pt||r.near
    let spot
    for(const dist of [0,5,-5,10,-10,15,-15]){
      for(const side of [0,1.55,-1.55,3,-3]){
        const q=offset(from,yaw,dist,side)
        if(fits(q,yaw,w,l,spares.get(kind),false)){spot=q;break}
      }
      if(spot)break
    }
    if(!spot)return g.notify('Find a wider stretch of road')
    detach(true)
    if(!spares.has(kind)){const a=make(kind);spares.set(kind,a);pool.push(a)}
    const a=spares.get(kind)
    a.pt=spot;a.yaw=yaw;a.height=g.deck(spot,p.ground).y
    enter(a)
  }
  function step(keys,dt){
    if(boarding){
      p.entering+=dt*2.75
      if(p.entering>=1)enter(boarding)
      return
    }
    const a=g.ride
    if(!a||a===tram||a.sink)return
    const [,l,w,max,acc,axle]=specs[a.kind],held=k=>+keys.has(k)
    const control=held('KeyW')-held('KeyS'),braking=held('Space')
    turning+=(held('KeyA')-held('KeyD')-turning)*(1-Math.exp(-8*dt))
    let v=a.speed
    const drag=braking?15:control===0?1.75:.02
    v=Math.sign(v)*Math.max(0,Math.abs(v)-dt*drag)
    if(!braking)v+=dt*control*(v*control<0?10:acc*(control<0?.56:1))
    v=clamp(v,-6.2,max)
    const yaw=a.yaw+turning*dt*clamp(v*.54/axle,-1.35,1.35)/(1+.027*Math.abs(v))*(braking?1.47:1)
    const q=offset(a.pt,yaw,v*dt)
    if(!fits(q,yaw,w,l,a,true)){a.speed=p.speed=0;p.edge=!inBounds(...q);return}
    p.edge=false;a.pt=q;a.speed=v;a.yaw=yaw
    a.height=g.deck(q,p.ground).y
    const front=g.deck(offset(q,yaw,axle*.5),a.height).y
    a.pitch=clamp((a.height-front)*2/axle,-.14,.14)
    a.lean=turning*clamp(v/10,-1,1)*(['scooter','sport'].includes(a.kind)?-.31:.025)
    if(!a.height&&g.water.pool(q)){a.speed=0;a.sink=.001;g.notify('Engine stalled in deep water   ·   E to swim')}
    position(a)
  }
  function update(dt){
    if(g.place.room)return
    railStep(dt)
    if(!boarding)p.entering=Math.max(0,p.entering-3*dt)
    const a=g.ride
    if(a?.sink){a.sink=Math.min(1.6,a.sink+dt*.7);position(a)}
  }
  function camera(cam,dt){
    const a=g.ride
    if(!a)return false
    const heavy=a.l>6
    steerView=wrap(p.yaw-angle)*Math.exp(-dt*(Math.abs(a.speed)>1?2.3:.4))
    angle+=wrap(a.yaw-angle)*(1-Math.exp(-dt*6.1));p.yaw=angle+steerView
    const bearing=p.yaw+(p.portrait?1.97:0)
    const dx=Math.sin(bearing),dz=Math.cos(bearing)
    let r=p.portrait?a.l*.97+1.2:a.l*.81+3.42+Math.abs(a.speed)*.057
    for(let t=1.4;t<r;t+=.38){
      if(!a.height&&world.index.blocked([p.x-t*dx,p.z-t*dz],.23,true,true)){r=t-.21;break}
    }
    const h=(heavy?2.86:1.34)+p.ground
    cam.position.set(p.x-r*dx,(p.portrait?h*.85+r*.102:h+r*.237),p.z-r*dz)
    if(p.portrait)cam.lookAt(p.x,h*.594,p.z)
    else cam.lookAt(p.x+dx*2,h-.12,p.z+dz*2)
    return true
  }
  function tip(){
    if(g.place.room||g.place.busy||p.swimming)return ''
    const a=g.ride||near()
    if(!a)return ''
    const name=specs[a.kind][0]
    if(!g.ride)return 'E   ·   '+(a===tram?'Board ':'Enter ')+name
    return name+'   ·   '+(a.sink?'Stalled':Math.round(Math.abs(a.speed)*3.6)+' km/h')+'   ·   E to exit'+(a===tram?'':'   ·   V to switch')
  }
  function shuttle(){
    travelled=12;wait=12;sign=1;railStep(0)
    p.x=tram.pt[0]+3.1;p.z=tram.pt[1];p.yaw=p.facing=-Math.PI/2
    g.notify('Maidan tram   ·   E to board')
  }
  return {get driving(){return !!(boarding||g.ride)},blocks,interact,step,update,camera,shuttle,reset,next,tip,tram,horn(){audio.activate();audio.horn()}}
}
