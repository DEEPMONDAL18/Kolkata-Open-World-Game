import * as T from 'three'
import {between,segment,length,randomSeed} from './geo.js'
import {vehicle,specs} from './motors.js'
import {inBounds} from './player.js'
import {mesh} from './props.js'

const streetTypes=new Set(['primary','secondary','tertiary','trunk','residential'])
export function network(data){
  const starts=new Map(),edges=[],signals=data.signals
  function build(a,b,r,sign){
    const edge={a,b,r,sign,...segment(a,b)}
    if(!starts.has(a+''))starts.set(a+'',[])
    starts.get(a+'').push(edge);edges.push(edge)
    return edge
  }
  for(const r of data.roads){
    if(r.foot||r.fly||r.w<5.1||!streetTypes.has(r.kind)||r.name==='Park Street Flyover')continue
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i]
      if(!r.reverse)build(a,b,r,1)
      if(!r.oneway||r.reverse)build(b,a,r,-1)
    }
  }
  for(const e of edges){
    e.next=(starts.get(e.b+'')||[]).filter(q=>q.b+''!==e.a+''&&e.dx*q.dx+e.dz*q.dz>-.78)
      .sort((u,v)=>Number(v.r.name===e.r.name)-Number(u.r.name===e.r.name)+(v.dx-u.dx)*e.dx+(v.dz-u.dz)*e.dz)
    e.light=signals.some(p=>length(e.b,p)<3.4)
    e.minor=e.next.some(q=>q.r.w>e.r.w+1.7)
  }
  return edges
}
export function lane(e,t,number=0){
  const offset=e.r.oneway?Math.max(0,e.r.w*.5-1.65-Math.min(number,1)*3.06):
    Math.min(e.r.w*.5-1.22,e.r.w*.25,1.66)+(e.r.w>12?number*2.84:0)
  return [e.a[0]+e.dx*t+e.dz*offset,e.a[1]+e.dz*t-e.dx*offset]
}
const park=r=>r.name==='Park Street'||r.name==='Mother Teresa Sarani'
export const red=(r,t)=>((t+(park(r)?0:12))%24)>10.3
const types=['car','taxi','scooter','car','auto','taxi','bus','car','sport','truck','auto','car']
export function traffic(g){
  const {data,index}=g.world,scene=g.engine.scene,edges=network(data)
  const rand=randomSeed(1724),pool=[],lights=[]
  const drawn=new T.Group();scene.add(drawn)
  const redMat=new T.MeshBasicMaterial({color:0xff311a}),greenMat=new T.MeshBasicMaterial({color:0x52ff86})
  // Use the actual posts. A signal at a shifted corner must move with its bulb.
  // The two illuminated lenses are one assembly. Keep the circular
  // faces just proud of the housing and align them to the traffic axis.
  const lenses=new T.CylinderGeometry(.15,.15,.69,12,1,false)
  const faces=lenses.index.array.slice(12*6)
  lenses.clearGroups()
  lenses.setIndex(new T.BufferAttribute(faces,1))
  lenses.rotateZ(Math.PI*.5)
  for(const {r,pt,dx,dz} of index.signalPosts||[]){
    const obj=mesh(drawn,lenses,redMat,pt[0],4.16,pt[1])
    obj.rotation.y=-Math.atan2(dz,dx)
    lights.push({r,pt,obj})
  }
  let prev=[Infinity,Infinity],near=[],timer=0,count=0,sequence=0
  function retire(a){a.obj.visible=false;a.active=false}
  function spawn(kind,e,t,lateral,forced=false){
    const pt=lane(e,t,lateral),l=specs[kind][1]
    if(kind==="truck"&&e.r.w<8||!inBounds(...pt)||index.blocked(pt,specs[kind][2]*.46)||(!forced&&length(pt,prev)<16)||
      pool.some(a=>a.active&&length(a.pt,pt)<(l+a.l)*.5+3))return
    let a=pool.find(c=>c.kind===kind&&!c.active&&!c.owned)
    if(!a){
      const obj=vehicle(kind,count++);drawn.add(obj)
      a={kind,obj,l,width:specs[kind][2],driver:new T.Vector3(),pitch:0,lean:0}
      pool.push(a)
    }
    Object.assign(a,{active:true,pt,e,t,lateral,target:lateral,speed:forced?0:4+rand()*3,
      cruise:Math.min((e.r.limit||38)/3.6,specs[kind][3]*.6)*(rand()*.35+.72),
      yaw:Math.atan2(e.dx,e.dz),wait:0,stopped:forced,delay:0})
    a.obj.rotation.set(0,0,0);a.height=0;a.sink=0
    a.obj.position.set(pt[0],.068,pt[1]);a.obj.rotation.y=a.yaw;a.obj.visible=true
    return a
  }
  const parked=[]
  for(const [n,q] of [[0,[26,-27]],[1,[-42,-109]],[2,[150,121]],[3,[361,340]],[4,[515,413]],[5,[720,540]]]){
    const r=index.road(q,park)
    if(!r)continue
    const {near,dx,dz}=r,s=dx<0?-1:1
    const e={a:near,dx:dx*s,dz:dz*s,r:{...r.r,w:18.3}}
    const a=spawn(['taxi','car','auto','scooter','bus','truck'][n],e,0,2.06,true)
    if(a)parked.push(a)
  }
  function refill(pt){
    near=edges.filter(e=>Math.min(length(pt,e.a),length(pt,e.b))<282&&e.d>6&&e.next.length)
    const priority=near.filter(e=>park(e.r)||/Chowringhee|Jawaharlal/.test(e.r.name))
    near.push(...priority,...priority,...priority)
    prev=pt
  }
  function update(dt){
    if(g.place.room)return
    const p=[g.player.x,g.player.z],quality=scene.userData.quality
    if(length(p,prev)>48){refill(p);timer=0}
    const night=g.hour<6||g.hour>=22
    const capacity=Math.round((quality==='low'?15:quality==='high'?40:27)*(night?.46:1))
    const cars=pool.filter(c=>c.active&&!c.stopped)
    timer-=dt
    if(timer<0&&near.length&&cars.length<capacity){
      for(let i=0;i<42;i++){
        const e=near[(rand()*near.length)|0]
        const car=spawn(types[sequence++%types.length],e,e.d*rand(),rand()<.56?0:1)
        if(car&&cars.push(car)>=capacity)break
      }
      timer=.52
    }
    for(const h of lights){
      const halt=red(h.r,g.time)
      h.obj.visible=length(h.pt,p)<110;h.obj.material=halt?redMat:greenMat
      h.obj.position.y=halt?4.16:3.26
    }
    for(const a of pool)if(a.active&&a.stopped)a.obj.visible=length(a.pt,p)<205
    for(const a of cars){
      const d=length(a.pt,p)
      if(d>527||!inBounds(...a.pt)||a.wait>22||(cars.length>capacity&&d>205)){retire(a);continue}
      a.obj.visible=d<(quality==='low'?137:260)
      a.delay+=dt
      if(d>300&&a.delay<.48)continue
      const step=a.delay;a.delay=0
      let e=a.e,limit=a.cruise,block=false
      const check=(q,w,l,speed,isPlayer=false)=>{
        const x=q[0]-a.pt[0],z=q[1]-a.pt[1],ahead=x*e.dx+z*e.dz
        if(ahead<.001||ahead>20)return
        const side=Math.abs(x*e.dz-z*e.dx)
        if(side<(a.width+w)*.5+.21){
          const room=ahead-(a.l+l)/2
          limit=Math.min(limit,Math.max(0,(room-(isPlayer?1.7:1.01))*.87+speed*.41))
          block=room<10
        }
      }
      if(d<27&&g.player.ground<1)check(p,g.ride?.width||.53,g.ride?.l||.51,0,true)
      if(d<300){
        for(const b of pool)if(a!==b&&b.active&&Math.abs(a.pt[0]-b.pt[0])<22)check(b.pt,b.width,b.l,b.speed)
        for(const q of g.life?.crossers||[])check(q,.59,.5,0,true)
      }
      if(block&&e.r.w>12&&rand()<step*.72&&e.d-a.t>17){
        const to=1-Math.round(a.target)
        const q=lane(e,a.t+3,to)
        if(!pool.some(b=>b!==a&&b.active&&length(b.pt,q)<8)&&length(q,p)>7)a.target=to
      }
      if(e.light&&red(e.r,g.time)&&e.d-a.t>a.l*.5)limit=Math.min(limit,Math.max(0,e.d-a.t-a.l*.5-3.05))
      if(e.minor&&e.d-a.t<10&&pool.some(b=>b!==a&&b.active&&(b.e?.r.w||0)>e.r.w&&length(b.pt,e.b)<9))limit=0
      a.speed+=Math.max(-9.7*step,Math.min(2.47*step,limit-a.speed))
      a.wait=a.speed<.19?a.wait+step:0
      if(a.wait>1&&block&&d<55&&rand()<step*.35)g.sound?.horn(.035)
      a.t+=a.speed*step
      if(a.t>=e.d){
        if(!e.next.length){retire(a);continue}
        a.t-=e.d
        a.e=e=e.next.length>1&&rand()<.12?e.next[1]:e.next[0]
      }
      a.lateral+=(a.target-a.lateral)*Math.min(1,1.76*step)
      const q=lane(e,a.t,a.lateral)
      a.pt=between(a.pt,q,Math.min(1,step*12))
      const delta=Math.atan2(e.dx,e.dz)-a.yaw
      a.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,step*5.2)
      a.obj.position.set(a.pt[0],.069,a.pt[1]);a.obj.rotation.y=a.yaw
    }
  }
  return {pool,parked,update,edges}
}
