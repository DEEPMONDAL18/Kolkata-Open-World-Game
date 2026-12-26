import {makeShop} from './shops.js'
import {portal,platform} from './finishes.js'
import {clubFloor} from './club-floor.js'
import {club,lounge} from './lounge.js'
import {gates} from './gates.js'
import * as T from 'three'
import {masonry} from './stone.js'
import {mesh,box,group,label,clearGroup} from './props.js'
import {length} from './geo.js'
import {doorway,fronts,gate} from './district.js'

export const accessible=(hour,day,school=false)=>school?
  day!==0&&hour>=7&&hour<18:hour>=8&&hour<22
function newRoom(){
  const scene=new T.Scene()
  scene.background=new T.Color(0x241d18)
  const light=new T.DirectionalLight(0xffedcf,1.76)
  light.position.set(-3,6,-2)
  scene.add(new T.HemisphereLight(0xfff7eb,0xffdbcf,1.97),light)
  return scene
}
function station(stop){
  const scene=newRoom(),m=masonry(),{box:B}=m
  const train=group(scene),steel=0x808e98,navy=0x193f78,white=0xf1f5ee
  const destination=stop.name.startsWith('Maidan')?'Park Street':'Maidan'
  const floor=z=>Math.max(0,Math.min(3.6,(-1-z)*.5))
  B(0,-.19,.5,32,.38,24,0xb1b8b9)
  B(0,7.3,-6,32,.41,12,0xdfdcd2)
  B(0,4.91,9,32,.34,18,0xeef0e6)
  B(0,3.85,-11,32,7.7,.14,0xcaccbc)
  B(0,3,18,32,10,.15,0x586060)
  for(const s of [-1,1]){
    B(16*s,3,3,.21,9,30,white)
    B(3*s,3.45,-5.5,.27,7.6,11,white)
    B(2.84*s,2.98,-4.6,.083,.066,8.09,steel,0,.4636)
    B(6.26*s,1.6,2,7.41,3.2,.45,navy)
    for(const x of [.83,2.5]){B(x*s,.56,2,.4,1.12,1.69,steel);B(x*s,1.14,1.3,.31,.08,.25,0x179e65)}
  }
  for(let i=0;i<24;i++){
    B(0,3.455-i*.15,-8.05+i*.3,5.82,.29,.309,0x909499)
    B(0,3.61-i*.15,-7.94+i*.3,5.82,.016,.063,0xffcd50)
  }
  B(0,1.8,-9.62,6,3.6,2.81,0x93989b)
  for(const z of [-8,-4,1,5,9])B(0,z<0?7:4.62,z,22,.09,.41,0xfffbce)
  for(let j=-15;j<16;j+=2)B(j,.005,6,.017,.014,12,steel)
  B(0,.026,11.5,32,.037,.41,0xffca34)
  B(0,-1,15,32,.25,4.6,0x2b3036)
  for(const z of [13.8,15.3])B(0,-.77,z,32,.12,.13,steel)
  const updateClock=platform(scene,m,stop,destination)
  scene.add(m.finish())
  const tr=masonry(),TBox=tr.box
  TBox(0,-.37,0,30,.73,3.1,steel)
  TBox(0,2.98,0,30,.26,3.11,white)
  for(const s of [-1,1]){
    TBox(0,2.65,s*1.49,30,.43,.12,navy)
    for(let k=-3;k<=3;k++){
      const x=k*4.15
      if(k===0&&s<0)continue
      TBox(x,1.26,s*1.49,4.14,2.51,.14,white)
      TBox(x,.5,s*1.58,4.14,.32,.055,navy)
      TBox(x,1.65,s*1.58,3.61,.97,.077,0x203c4b)
      for(const u of [-1.05,0,1.05])TBox(x+u,1.65,s*1.635,.064,1,.04,steel)
      TBox(x,.46,s*1.07,3.8,.22,.61,0x285387)
      TBox(x,1.3,s*.66,.04,2.73,.04,steel)
    }
  }
  train.add(tr.finish());train.position.set(-48,0,14.45)
  const doors=[-1,1].map(s=>{const door=group(train)
    box(door,steel,0,1.2,0,2.072,2.46,.11)
    box(door,0x273e50,0,1.59,-.067,1.44,1,.023)
    door.position.set(s*1.04,0,-1.49);return door})
  function blocked([x,z],r,_ignore,cam){
    if(z< -10.78+r||z>12.49-r||Math.abs(x)>(z<0?2.77:15.75)-r)return true
    if(cam)return false
    if(Math.abs(z-2)<.81+r&&[.83,2.5].some(v=>Math.abs(Math.abs(x)-v)<r+.2))return true
    if(Math.abs(z-2)<.29+r&&Math.abs(x)>2.7-r)return true
    if(Math.abs(z-6.08)<.57+r&&Math.abs(Math.abs(x)-8)<1.58+r)return true
    return Math.abs(z-7)<.48+r&&[5,11].some(v=>Math.abs(Math.abs(x)-v)<.46+r)
  }
  return {scene,updateClock,train,doors,destination,blocked,floor,start:[0,-8.8],elapsed:0,
    seated:[[-9,5.91,0],[-7,5.91,0],[8,5.91,0],[9,5.91,0]],
    people:[[-10.42,8.34],[-8.74,9.71],[10.39,9.27],[7.38,8.81],[-1.72,1],[-1.72,.1],[1.72,1],[2.8,9],[-3.7,10.1],[4.2,9.5]]}
}

export function venues(g){
  const {world,player:p,engine,hero}=g,{data,index,art}=world
  const shops=fronts.map(f=>doorway(data,f))
  const stops=data.metro.filter(s=>s.type==='subway_entrance'&&/^(Maidan|Park Street)/.test(s.name))
  let room,source,origin,transition,schoolClosed
  const arch=group(engine.scene)
  arch.position.set(gate[0],0,gate[1]);arch.rotation.y=-.371
  for(const x of [-1.53,1.53]){
    box(arch,0x23332e,x,1.55,0,3.07,.09,.12)
    for(let k=-7;k<=7;k++)box(arch,0x1d3032,x+k*.201,1.49,0,.061,2.98,.083)
  }
  const entrances=stops.map(s=>{
    const m=group(engine.scene,s.pt[0],0,s.pt[1]),r=index.road(s.pt)
    if(r)m.rotation.y=-Math.atan2(r.dz,r.dx)
    portal(m,s)
    return m
  })
  const doors=gates(g,shops)
  const closed=pt=>doors.blocked(pt)||schoolClosed&&Math.abs((pt[0]-gate[0])*.932+(pt[1]-gate[1])*.362)<3.26&&
    Math.abs((pt[0]-gate[0])*.362-(pt[1]-gate[1])*.932)<.52
  function move(x,z,angle){
    Object.assign(p,{x,z,vx:0,vy:0,vz:0,y:0,ground:0,boom:undefined,facing:angle,yaw:angle,pitch:.112,portrait:false})
  }
  // Prepare just the nearest doorway in idle time. Retain up to three
  // reusable rooms, dropping a spent train scene after a completed trip.
  const rooms=new Map()
  let check=0,pending
  function prepare(s){
    if(rooms.has(s))return rooms.get(s)
    const v=s.pt?station(s):s.name===club?lounge(art,clubFloor(g),p):makeShop(s)
    rooms.set(s,v)
    if(rooms.size>3){
      const first=rooms.keys().next().value,old=rooms.get(first)
      rooms.delete(first);clearGroup(old.scene)
    }
    return v
  }
  function preload(){
    if(!engine.renderer||g.ride||room||g.time<check||pending)return
    check=g.time+.38
    const here=[p.x,p.z]
    let score=14,candidate
    for(const s of [...shops,...stops,...index.shopDoors]){
      const d=length(s.pt||s.at(1),here)
      if(d<score){score=d;candidate=s}
    }
    if(!candidate||rooms.has(candidate))return
    pending=candidate
    const work=()=>{
      pending=null
      if(room||g.ride||length(candidate.pt||candidate.at(1),[p.x,p.z])>17)return
      const v=prepare(candidate)
      if(engine.renderer.compileAsync)engine.renderer.compileAsync(v.scene,engine.camera).catch(()=>{})
    }
    if(window.requestIdleCallback)window.requestIdleCallback(work,{timeout:400})
    else setTimeout(work,45)
  }
  function outside(){
    if(!room)return
    room.social?.reset()
    room.service?.reset(g)
    engine.scene.add(hero.model,hero.shade)
    g.life?.leaveRoom()
    if(room.train){rooms.delete(source);clearGroup(room.scene)}
    room=undefined
    p.index=index;p.indoor=false;p.distance=2.56
    move(...origin)
  }
  function open(place){
    origin=[p.x,p.z,p.yaw+Math.PI];source=place
    room=prepare(place)
    room.social?.reset()
    p.indoor=true;p.index=room
    move(...room.start,0)
    p.ground=room.floor?.(p.z)||0
    p.distance=room.train?2.49:2.8
    if(room.train)p.pitch=.21
    room.scene.add(hero.model,hero.shade)
    g.life?.enterRoom(room)
  }
  function interaction(){
    if(transition||g.ride||p.swimming)return
    if(room){
      if(room.riding)return {text:room.arrived?'Leave train at '+room.destination:'Blue Line   •   '+room.destination,run:room.arrived?outside:null}
      if(room.train&&p.z>8&&Math.abs(p.x)<3.65){
        if(room.elapsed<5.6)return {text:'Train arriving at the platform'}
        return {text:'Board for '+room.destination,run:()=>{room.riding=true;room.clock=0;move(0,14.36,Math.PI/2)}}
      }
      if(room.train&&p.z> -6)return {text:'Follow the gates to the platform   ·   Return upstairs to exit'}
      return room.social?.interaction()||room.service?.interaction(g)||{text:'Exit '+source.name,run:outside}
    }
    if(p.ground>1.5)return
    const pt=[p.x,p.z]
    const stop=stops.find(s=>length(s.pt,pt)<3.55)
    if(stop)return {text:'Enter '+stop.name,run:()=>open(stop)}
    if(schoolClosed&&length(gate,pt)<6)return {text:'College closed   ·   Mon–Sat, 7 am – 6 pm'}
    const door=shops.find(s=>length(s.at(.65),pt)<(s.name==='Peter Cat'?3.7:3.14))||index.shopDoors?.find(s=>length(s.at(.65),pt)<2.71)
    if(door){
      if(door.name!==club&&!accessible(g.hour,g.day))return {text:door.name+' closed   ·   8 am – 10 pm'}
      return {text:'Enter '+door.name,run:()=>{transition={door,t:0}}}
    }
  }
  function update(dt){
    preload()
    schoolClosed=!accessible(g.hour,g.day,true)
    arch.visible=schoolClosed&&length(gate,[p.x,p.z])<182
    entrances.forEach((m,i)=>m.visible=length(stops[i].pt,[p.x,p.z])<195)
    if(!room)doors.update([p.x,p.z],!accessible(g.hour,g.day),transition)
    if(transition){
      transition.t+=dt
      if(transition.t>=.59){const {door}=transition;transition=null;open(door)}
    }
    if(!room)return
    room.social?.update(dt)
    room.service?.update(g,dt)
    room.animate?.(g.time,dt)
    if(room.train){
      room.updateClock(g.hour,room.changed)
      room.elapsed+=dt
      room.train.position.x=-48*Math.max(0,1-room.elapsed/5)**2
      if(room.riding){
        room.clock+=dt
        const t=Math.max(0,room.clock-1)
        const shift=29*Math.min(1,t/6)
        room.scene.children.forEach(o=>{if(o.isMesh)o.visible=t<.4||t>5.6})
        room.train.position.x=shift;p.x=shift
        if(t>2.6&&!room.changed){
          room.changed=true
          const end=stops.find(a=>a.name===room.destination+' Gate '+(room.destination==='Maidan'?1:3))
          origin=freeExit(index,end.pt)
          room.train.position.x=0
          room.scene.children.forEach(o=>{if(o.isMesh)o.position.x+=29})
        }
        room.arrived=t>=6.25
      }
      const amount=room.riding?Math.max(0,1-room.clock*1.9,Math.min(1,(room.clock-6.77)*2)):Math.min(1,Math.max(0,(room.elapsed-5)*1.7))
      room.doors.forEach((door,i)=>door.position.x=(i?1:-1)*(1.04+2.07*amount))
    }
    p.ground=room.floor?.(p.z)||0
  }
  function rideCamera(cam){
    if(!room?.riding)return false
    cam.position.set(p.x-2.62,1.55,p.z+.69)
    cam.lookAt(p.x+1.6,1.28,p.z-.39)
    return true
  }
  function reset(){transition=null;outside()}
  return {get outside(){return origin},get room(){return room},get busy(){return !!transition||room?.riding||room?.social?.busy||room?.service?.busy},get title(){return room?.riding?room.destination+' · Metro':room?source.name:''},stops,shops,interaction,update,reset,closed,rideCamera}
}
export function freeExit(index,[x,z]){
  for(let r=2.6;r<8;r+=.4)for(let j=0;j<12;j++){
    const a=j*Math.PI/6,pt=[x+r*Math.sin(a),z+r*Math.cos(a)]
    if(!index.blocked(pt,.4))return [...pt,a]
  }
  return [x,z,0]
}
