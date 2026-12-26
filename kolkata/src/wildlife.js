import {gardenPoint,gardenLocal} from './stone.js'
import * as T from 'three'
import {randomSeed,length,inside} from './geo.js'
import {box,mesh,egg,tube,group} from './props.js'
const black=0x242126
function animal(scene,kind,id){
  const body=group(scene),head=group(body),legs=[],wings=[]
  const horse=kind==='horse',cat=kind==='cat',bird=['crow','pigeon'].includes(kind)
  const color=horse?0x75412b:bird?(id%2?0x52555f:0x1b1b22):[0xad693d,0xe2d1bc,0x56473a,0xe7b05b][id%4]
  const tail=group(body,0,.48,-.29)
  if(bird){
    egg(body,color,0,.149,0,.084,.096,.164).rotation.x=-.31
    head.position.set(0,.238,.105)
    egg(head,id%2?0x32525a:black,0,0,0,.061,.06,.065)
    egg(head,0x967a51,0,0,.075,.021,.013,.043)
    for(const s of [-1,1]){
      const pivot=group(body,s*.033,.18,0)
      egg(pivot,color,s*.142,0,-.025,.16,.032,.095)
      wings.push(pivot)
      tube(body,0xb27550,s*.029,.048,0,.008,.083)
    }
    egg(body,color,0,.114,-.161,.059,.023,.106)
  }else{
    const size=horse?2.4:cat?.64:1
    body.scale.setScalar(size)
    egg(body,color,0,.439,0,.139,horse?.182:.143,.356)
    egg(body,color,0,.46,.205,.135,.145,.152)
    egg(body,color,0,horse?.628:.526,.281,.109,horse?.266:.167,.127).rotation.x=.44
    head.position.set(0,horse?.797:.598,.367)
    egg(head,color,0,0,0,.113,.115,.117)
    egg(head,horse?0x543627:cat?0xe6bc96:0xd5aa7f,0,-.044,.098,.079,.065,horse?.144:cat?.046:.091).rotation.x=.31
    egg(head,black,0,-.066,horse?.203:cat?.136:.177,.039,.021,.025)
    egg(tail,horse?0x392a26:color,0,0,-.148,.034,.032,horse?.224:.179)
    for(const s of [-1,1]){
      egg(head,black,s*.056,.018,.101,.014,.016,.012)
      const ear=mesh(head,new T.ConeGeometry(.049,.122,6),color,s*.068,.112,-.032)
      ear.rotation.z=-s*(cat?.18:.41)
      for(const k of [-1,1]){
        const l=group(body,s*.076,.426,k*.223)
        egg(l,color,0,-.105,0,.047,.149,.064)
        tube(l,color,0,-.294,0,.024,.192)
        egg(l,horse?black:color,0,-.403,.017,.038,.031,.06)
        legs.push({l,s:k*s})
      }
    }
    if(horse){
      egg(body,black,0,.671,.19,.049,.196,.089).rotation.x=.414
      box(body,0x4a2015,0,.526,0,.322,.155,.28)
      const gold=0xcc9559
      for(const s of [-1,1]){
        box(body,gold,s*.176,.47,-.48,.018,.022,1.23)
        for(const z of [-.824,-1.33]){
          mesh(body,new T.TorusGeometry(.181,.019,6,16),black,s*.285,.192,z).rotation.y=1.571
          for(let n=0;n<6;n++)box(body,gold,s*.285,.192,z,.012,.361,.011).rotation.x=n*Math.PI/6
        }
        box(body,0x773023,s*.251,.475,-1.08,.052,.251,.72)
        for(const z of [-.793,-1.37])tube(body,gold,s*.239,.641,z,.019,.623)
      }
      box(body,0x3b2620,0,.334,-1.072,.544,.085,.812)
      box(body,0x732832,0,.526,-1.262,.52,.182,.234)
      box(body,0xe3c29c,0,.956,-1.07,.611,.068,.856)
    }
  }
  return {body,head,legs,wings,tail,kind}
}
export function wildlife(g){
  const rng=randomSeed(592),scene=g.engine.scene
  const list=['dog','cat','crow','pigeon','dog','pigeon','cat','crow','horse','horse'].map((k,id)=>
    ({...animal(scene,k,id),id,angle:id,anchor:null,seed:rng()*8}))
  let last=[Infinity,Infinity]
  function update(dt){
    const p=[g.player.x,g.player.z],t=g.time
    const [gx,gz]=gardenLocal(p)
    const garden=Math.abs(gx)<50&&gz< -29&&gz> -146
    const change=length(p,last)>55
    if(change)last=p
    const meadow=g.world.data.areas.some(a=>a.id===9102486&&inside(p,a.p))
    for(const a of list){
      const {kind,body,id,legs,head,wings,tail}=a,horse=kind==='horse',bird=wings.length>0
      body.visible=!g.place.room&&(!horse||meadow||p[0]<-260)
      if(!body.visible)continue
      if(g.action.dead.has(a)){
        const fall=g.action.actor(a,kind,[a.x,a.z],0)
        body.rotation.z=fall*1.54
        body.position.y=(horse?.39:bird?.14:.23)*fall+.05
        body.visible=length([a.x,a.z],p)<85
        continue
      }
      body.rotation.z=0
      if(!a.anchor||change){
        const routes=g.life.routes.filter(o=>length(o.q,p)<48&&!o.cross)
        const dest=routes[(rng()*routes.length)|0]?.q
        const q=horse&&garden?gardenPoint(id===8?6.1:-6.1,id===8?-88:-95):dest&&!horse?dest:[p[0]+Math.cos(id*4)*16,p[1]+Math.sin(id)*16]
        if(g.world.index.blocked(q,.42,false,false,true)){body.visible=false;continue}
        a.anchor=q;a.x=q[0];a.z=q[1]
      }
      const pt=[a.x,a.z],car=g.traffic.pool.find(c=>c.active&&length(pt,c.pt)<c.l*.56+3)
      g.action.actor(a,kind,pt,a.air||0)
      const danger=car?.pt||p,d=length(pt,danger),flee=d<(car?4.4:2.92)&&!horse
      const swim=!!g.water.pool(pt),rest=!horse&&!flee&&!swim&&Math.sin(t*.639+a.seed)<-.32
      if(flee)a.angle=Math.atan2(a.x-danger[0],a.z-danger[1])
      else a.angle+=dt*.65*Math.sin(t*.78+a.seed)
      const speed=rest?0:flee?3.6:horse?1.55:bird?.39:.82
      const q=[a.x+Math.sin(a.angle)*dt*speed,a.z+Math.cos(a.angle)*dt*speed]
      const lane=horse&&garden?gardenLocal(q):null
      const clear=!lane||Math.abs(lane[0])>5.49&&Math.abs(lane[0])<6.8&&lane[1]< -61&&lane[1]> -105
      if(clear&&!g.world.index.blocked(q,horse?.92:.19,false,false,true)&&length(q,a.anchor)<24){[a.x,a.z]=q}
      else a.angle+=2.31
      const cycle=(t+a.seed)*(flee?14:6)
      a.air=(a.air||0)+((bird&&flee?2.3:0)-(a.air||0))*dt*3
      body.position.set(a.x,.075+a.air+(swim?(horse?-1:bird?-.098:-.333):rest&&legs.length?-.168:0)+Math.sin(cycle)*speed*.011,a.z)
      body.rotation.y=a.angle;head.rotation.x=rest?.68+.48*Math.sin(t*4):.06*Math.cos(cycle)
      tail.rotation.x=horse?-1.18:kind==='cat'?1.1:.32*Math.sin(cycle)
      for(const {l,s} of legs)l.rotation.x=rest?s*1.04:s*Math.sin(cycle)*.38
      for(const [i,w] of wings.entries()){
        w.rotation.z=(i?1:-1)*(a.air>.18?Math.sin(t*19):0)
        w.rotation.y=a.air>.18?0:(i?1:-1)*1.14
      }
    }
  }
  return {update,list}
}
