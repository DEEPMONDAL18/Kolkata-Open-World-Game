import * as T from 'three'
import {hosts,lanes,stalls} from './neighbourhoods.js'
import {witnesses} from './witnesses.js'
import {form,features,shirtShape,pantsShape,clothMaterial} from './tailor.js'
import {length,randomSeed} from './geo.js'
import {gate,grave} from './district.js'
import {red} from './traffic.js'
import {gardenPoint,victoriaYaw} from './stone.js'
import {inBounds} from './extent.js'
const colors=[0x3e6e86,0xeaebdc,0xeea444,0x9a4740,0x238680,0xb74b64,0xdf9547,0x704577,0xe8dcc4,0xadcae0,0x809881,0x425275,0xcc7747,0xb4c7c3,0x31566b,0xe7b247]
const voices=['Try the rolls around the corner.','Heading to the Maidan? The Metro is quicker.','Watch for bikes at the crossing.','The cakes at Flurys are worth a stop.','Good afternoon!','The bookshop is just along Park Street.','Careful by the kerb.','Nomoshkar!']
// One instance buffer for the moving pieces, another for textured faces.
function crowd(scene,art,capacity){
  const ball=new T.SphereGeometry(1,9,7),block=new T.BoxGeometry()
  const skin=new T.MeshLambertMaterial()
  const make=(geo,m,n)=>{const obj=new T.InstancedMesh(geo,m,n);obj.frustumCulled=false;scene.add(obj);return obj}
  const cloth=clothMaterial(),torsos=make(shirtShape(),cloth,capacity),trousers=make(pantsShape(),cloth,capacity*4)
  const shapes=make(ball,skin,capacity*42),pieces=make(block,skin,capacity*17)
  const head=features()
  const tex=art.faces.clone();tex.needsUpdate=true
  const tiles=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2)
  head.setAttribute('tile',tiles)
  const faceMaterial=new T.MeshLambertMaterial({map:tex})
  faceMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 tile;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv=tile+vec2(.13+position.x*.99,.118+position.y*.89);
    `)
  }
  const faces=make(head,faceMaterial,capacity)
  const tapered=make(new T.CylinderGeometry(.92,.777,2,10),skin,capacity*10)
  const temp=new T.Object3D(),local=new T.Matrix4(),root=new T.Object3D(),color=new T.Color()
  const far=make(new T.CylinderGeometry(.96,.87,2,7),skin,capacity*11)
  const waist=make(form([[.012,.147,.099],[.09,.126,.089],[.17,.131,.092],[.27,.156,.109],[.4,.173,.109],[.455,.172,.091],[.49,.128,.074],[.512,.054,.062]]),skin,24)
  const top=make(form([[.226,.152,.112],[.246,.161,.122],[.3,.177,.143,.012],[.346,.18,.142,.009],[.389,.175,.119,.005],[.397,.172,.115]]),skin,24)
  const brief=make(form([[-.134,.047,.074],[-.113,.119,.108],[-.068,.172,.126],[.018,.166,.117],[.055,.151,.108]]),skin,24)
  const all=[shapes,pieces,faces,tapered,torsos,trousers,far,waist,top,brief]
  let drawn=0
  for(const m of all)m.receiveShadow=true
  function begin(){drawn=0;for(const obj of all)obj.count=0}
  function part(obj,c,x,y,z,w,h,d,rx=0,rz=0){
    temp.position.set(x,y,z);temp.rotation.set(rx,0,rz);temp.scale.set(w,h,d)
    temp.updateMatrix()
    local.multiplyMatrices(root.matrix,temp.matrix)
    obj.setMatrixAt(obj.count,local)
    if(c)obj.setColorAt(obj.count,color.set(c))
    obj.count++
  }
  const oval=(...a)=>part(shapes,...a),rect=(...a)=>part(pieces,...a)
  function person(id,x,y,z,yaw,walk,time,role='',seated=false,fall=0,fright=false,distant=false){
    if(drawn++>=capacity)return
    const swim=role==='hostess'
    const fabric=[0xed3757,0x15aac1,0xffb825,0x7547b1,0xd71b39,0x14a684,0xd03699,0x283e82][Math.floor(id/16)%8]
    const headId=role==='guard'?8:role==='rider'?11:id%16,female=headId%8>=4
    const staff=role==='server'||role==='waiter'||role==='clerk'||role==='host'
    const shirt=role==='host'?0x413343:role==='waiter'?0xfffbef:role==='clerk'?0x89b3ba:role==='guard'?0xe4d5ac:role==='server'?0xfbeada:role==='student'?0xdeeaf7:colors[(id+Math.floor(id/16)*7)%16]
    const pants=role&&role!=='customer'?0x27314a:[0x1d2c38,0x475665,0x503d36,0x313d59,0x993949][id%5]
    const tone=[0xb17b59,0x965635,0xbc8665,0xaf724c][id%4],hair=headId===9||headId===13?0x787778:0x201a19
    const phase=time*(5.53+.148*(id%8))+id, stride=Math.sin(phase)*walk
    const rest=fall||walk?0:Math.sin(id*9+time*(.93+.049*(id%9)))
    const shift=rest*.019
    root.position.set(x,y+.16*fall,z);root.rotation.set(-fall*1.56,yaw+.097*rest,0,'YXZ')
    root.scale.setScalar(seated?1:(female?.927:.975)+(id%5)*.018)
    root.updateMatrix()
    const lift=(seated?-.28:0)+.018*walk*Math.cos(phase*2)+.003*Math.sin(id+time*2.4)
    const hips=.902+lift
    if(distant&&!swim){
      part(far,shirt,0,hips+.2,0,.193,.292,.132)
      part(far,tone,0,hips+.613,-.017,.079,.127,.076)
      tiles.setXY(faces.count,headId%4*.25,(3-Math.floor(headId/4))*.25)
      part(faces,null,0,hips+.662,.015,1.08,1.06,1)
      part(far,hair,0,hips+.735,-.014,.107,.067,.114)
      if(female)part(far,hair,0,hips+.597,-.076,.107,.152,.065)
      for(const s of [-1,1]){
        part(far,pants,s*.091,.463,-s*.131*stride,.078,.422,.088,s*.317*stride)
        rect(0x242329,s*.091,.055,.036-s*.27*stride,.117,.085,.22)
        part(far,shirt,s*(fright?.249:.205),hips+.307,0,.062,.155,.067,-s*.36*stride,s*(fright?1.91:.07))
        part(far,tone,s*(fright?.356:.219),hips+(fright?.555:.004),s*.142*stride,.042,.181,.056,-s*.36*stride)
      }
      return
    }
    if(!swim)oval(pants,0,hips-.064,0,.156* (female?.93:1),.103,.105)
    const width=(female?.87:1)+.048*Math.sin(id*7),tilt=.027+.036*walk
    if(swim){
      part(waist,tone,0,hips,0,1,1,1)
      part(brief,fabric,0,hips,0,1,1,1)
      part(top,fabric,0,hips,0,1,1,1)
      for(const s of [-1,1]){
        for(const z of [-1,1])oval(fabric,s*.117,hips+.426,z*.073,.013,.067,.021,-z*.35)
        oval(fabric,s*.117,hips+.481,0,.014,.009,.067)
        oval(0xffca62,s*.156,hips+.034,.029,.015,.012,.016)
      }
      oval(0xffce7b,0,hips+.409,.109,.011,.015,.009)
    }else part(torsos,shirt,shift,hips,0,width,1,1,tilt,.027*walk*Math.cos(phase)-shift)
    if(staff){
      rect(0xf7e3c0,shift-.093,hips+.371,.137,.071,.035,.013)
      if(role==='waiter'||role==='server'){
        part(tapered,0x322b30,shift,hips+.012,0,.221*width,.046,.169)
        rect(0x392932,0,hips+.462,.113,.095,.045,.028)
      }
    }
    part(tapered,tone,0,hips+.541,.009,.066,.09,.072)
    if(!female){
      for(const s of [-1,1])rect(shirt,s*.059,hips+.483,.085,.071,.074,.025,.19,s*.63)
      for(let i=0;i<4;i++)oval(0xe0d7ba,0,hips+.207+i*.067,.146,.006,.006,.005)
    }
    const hy=hips+.674+.007*Math.sin(time*1.64+id)
    oval(hair,0,hy+.029,-.031,.089,.116,.094)
    oval(hair,0,hy+.104,-.008,.092,.057,.103)
    for(let i=0;i<6;i++)oval(hair,.056*Math.cos(i),hy+.126+Math.sin(i*9+id)*.009,.062*Math.sin(i),.039,.034,.053)
    for(const s of [-1,1]){
      oval(tone,.079*s,hy-.016,.004,.014,.024,.014)
      if(female)oval(0xd3a348,.085*s,hy-.044,.004,.008,.012,.009)
    }
    tiles.setXY(faces.count,headId%4*.25,(3-Math.floor(headId/4))*.25)
    part(faces,null,0,hy,.015,1,1,1,.023*Math.cos(time+id))
    if(female){
      oval(hair,0,hy-.051,-.089,.097,id%3?.163:.092,.068)
      if(swim&&id%3)oval(hair,0,hy-.144,-.11,.126,.166,.05)
      if(!swim&&!seated&&!staff){
        part(tapered,shirt,0,hips-.221,0,.19,.224,.134)
        oval(colors[(id+5)%16],.066,hips+.25,.112,.066,.31,.043,0,.42)
        oval(pants,.218,hips-.035,-.05,.057,.154,.122)
      }
    }else if((id%3===1&&!staff&&!seated)||role==='student'){
      rect(pants,0,hips+.246,-.153,.287,.365,.14)
      oval(0x292f30,0,hips+.253,-.22,.14,.171,.063)
    }
    if(role==='guard'){oval(pants,0,hy+.116,.02,.122,.056,.154);rect(pants,0,hips+.067,0,.346,.051,.256)}
    for(const s of [-1,1]){
      if(swim){
        const x=s*.092
        part(trousers,tone,x,.657,0,.082,.231,.094,0,s*.025)
        oval(tone,x,.458,.006,.064,.073,.073)
        part(trousers,tone,x,.282,-.006,.061,.208,.068)
        oval(tone,x,.083,.029,.049,.076,.097)
        rect(0x3c2628,x,.036,.029,.105,.031,.208)
        rect(fabric,x,.092,.075,.103,.032,.037)
        part(tapered,0xfde4aa,x,.133,0,.064,.015,.069)
      }else if(!seated){
        const dz=-.163*stride*s,kneeY=.488+.053*Math.max(0,s*Math.cos(phase))*walk
        part(trousers,pants,s*.087,(hips+kneeY)*.5-.041,dz*.5,.079,.222,.095,Math.atan2(-dz,hips-kneeY))
        part(trousers,pants,s*.097,(kneeY+.084)*.5,dz*1.62,.067,.253,.078,Math.atan2(-dz*1.23,kneeY-.084))
        oval(id%3?0x282426:0xe8e6d9,s*.097,.071+kneeY-.488,dz*2.23+.038,.069,.063,.14)
        rect(0x383432,s*.097,.021+kneeY-.488,dz*2.23+.038,.117,.029,.239)
      }else{
        oval(pants,s*.105,.56,.19,.105,.099,.26)
        oval(pants,s*.105,.324,.362,.071,.245,.079,-.12)
        oval(0x2d2424,s*.105,.076,.447,.069,.06,.148)
      }
      if(fright||swim){
        const up=fright||s===1&&role==='hostess'&&Math.sin(time*1.65+id)>.65
        if(up){
          const x=s*(.358+.021*Math.sin(id+time*11))
          oval(swim?tone:shirt,s*.244,hips+.379,0,.08,.134,.069,0,-s*1.33)
          oval(tone,s*.321,hips+.443,.021,.051,.113,.05,.24,-s*.29)
          part(tapered,tone,x,hips+.574,.071,.05,.136,.047,.26,-s*.05)
          oval(tone,x,hips+.746,.121,.041,.072,.032,.32)
        }else{
          oval(tone,s*.177,hips+.406,0,.051,.071,.062)
          part(tapered,tone,s*.205,hips+.294,0,.061,.151,.067,0,s*.159)
          oval(tone,s*.227,hips+.16,.001,.043,.05,.045)
          part(tapered,tone,s*.221,hips+.039,.034,.044,.131,.047,-.28,-s*.09)
          part(tapered,0xffc463,s*.21,hips-.059,.063,.046,.017,.046)
          oval(tone,s*.209,hips-.127,.074,.029,.062,.039,-.16)
        }
        continue
      }
      if(seated||role==='waiter'&&walk){
        const lift=seated&&s>0?.5+.5*Math.sin(time*1.94+id):0
        const depth=.431-.252*lift,y=hips+.269+.31*lift
        oval(shirt,s*.194,hips+.338,.057,.074,.154,.081,-.43)
        oval(tone,s*.213,hips+.217,.118,.046,.108,.053,-.47)
        const dz=depth-.155,dy=y-hips-.142
        part(tapered,tone,s*.208,(y+hips+.142)/2,(depth+.155)/2,.046,Math.hypot(dy,dz)/2+.011,.046,Math.atan2(dz,dy))
        oval(tone,s*.201,y,depth,.038,.043,.064)
        continue
      }
      const dz=.134*stride*s+.012*rest
      const ax=.194*width,hand=dz*1.93+.075
      oval(shirt,s*ax,hips+.396,.009,.071,.077,.081)
      part(tapered,shirt,s*(ax+.013),hips+.309,dz*.31,.073,.138,.079,-dz*2,s*.089)
      oval(tone,s*(ax+.027),hips+.124,dz*.86,.046,.089,.049,-dz*2)
      part(tapered,tone,s*(ax+.043),hips+.008,dz*1.51+.037,.044,.141,.048,-dz*2-.26)
      oval(tone,s*(ax+.043),hips-.167,hand,.032,.074,.042,-dz*2-.24)
      oval(tone,s*(ax+.024),hips-.157,hand+.035,.014,.043,.016,-.34)
      if(s===1&&id%3===0)part(tapered,0x3d3130,s*(ax+.043),hips-.09,hand-.006,.046,.016,.051)
      if(!female&&id%3===1)rect(pants,s*.134,hips+.32,.082,.042,.33,.029,-.23,s*.12)
    }
    if(!seated&&!fall)oval(0x554e44,.072,.009,-.015,.252,.016,.16)
  }
  // Limit GPU transfers to the active portion of each instanced mesh.
  function upload(buffer,count){
    if(!buffer||!count)return
    buffer.clearUpdateRanges()
    buffer.addUpdateRange(0,count*buffer.itemSize)
    buffer.needsUpdate=true
  }
  function end(){
    for(const obj of all){
      upload(obj.instanceMatrix,obj.count)
      upload(obj.instanceColor,obj.count)
    }
    upload(tiles,faces.count)
  }
  function attach(target){target.add(...all)}
  return {begin,person,end,attach}
}

export function inhabitants(g){
  const {world,engine,player:p}=g,{data,index}=world
  const batch=crowd(engine.scene,world.art,300),alarm=witnesses(g)
  const routes=[],crossers=[],rand=randomSeed(482)
  for(const r of data.roads){
    if(r.fly||r.foot||r.w<6||!r.name)continue
    const frequent=/Park Street|Chowringhee|Jawaharlal|Camac/.test(r.name)
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i],d=length(a,b)
      if(d<6)continue
      const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d
      for(const s of [-1,1])for(const offset of frequent?[.86,1.85]:[1.05])for(let k=1.5+offset;k<d;k+=frequent?2.15:5.2){
        const at=t=>[a[0]+t*dx+s*dz*(r.w/2+offset),a[1]+t*dz-s*dx*(r.w/2+offset)]
        const q=at(k)
        if(index.blocked(q,.26)||!index.roadside(q,.15))continue
        routes.push({q,at,limit:d,t:k,s:rand()>.5?1:-1,yaw:Math.atan2(dx,dz),id:rand()*93|0,pace:.9+rand()*.64})
      }
    }
  }
  // Each short walking circuit stays on its pavement, with the centre
  // line left open for the player and access to both entrances.
  function promenade(transform,yaw,rows,start,end,step,area){
    for(const x of rows){
      for(let v=start+rand()*step;v<end;v+=step){
        const u=x+.32*(rand()-.5)
        const at=t=>transform(u,t)
        const q=at(v)
        if(index.blocked(q,.32))continue
        routes.push({q,at,from:Math.max(v-7,start),to:Math.min(v+7,end),t:v,s:rand()>.5?1:-1,yaw,id:rand()*211|0,pace:.6+rand()*.71,area})
      }
    }
  }
  for(const o of lanes)promenade(o.pt,o.yaw,o.id===2?[-.91,.98]:[-3,-2.02,-1,1,2.02,3],o.id===2?-5.5:-14.7,14.7,o.id===2?3.1:1.74,o)
  promenade(gardenPoint,victoriaYaw,[-6.85,-5.74,-4.56,-3.43,-2.14,-1.02,1.02,2.14,3.43,4.56,5.74,6.85],-113,-54,2.9)
  promenade(gardenPoint,victoriaYaw,[-6.64,-4.42,-2.15,2.15,4.42,6.64],54,107,3.1)
  for(const q of data.crossings){
    const r=index.road(q)
    if(!r||r.r.w<5)continue
    const to=r.r.w*.5+.61
    routes.push({q,at:t=>[r.near[0]+r.dz*t,r.near[1]-r.dx*t],from:-to,to,t:-to,s:1,yaw:Math.atan2(r.dz,-r.dx),id:rand()*87|0,pace:1.55,cross:r.r})
  }
  let local=[],anchor=[Infinity,Infinity],talk,indoors
  // Keep bystanders off the carriageway and the player's arrival points.
  const gatherings=[]
  function cluster([x,z],n,r,seed){
    for(let i=0;i<n;i++)for(let attempt=0;attempt<5;attempt++){
      const a=i*2.4+attempt,rad=r*(.46+.47*Math.abs(Math.sin(i*2+attempt)))
      const q=[x+rad*Math.cos(a),z+rad*Math.sin(a)]
      if(!inBounds(...q)||world.index.blocked(q,.52)||!world.index.roadside(q,.26)||gatherings.some(o=>length(o.q,q)<1.09))continue
      gatherings.push({q,seed:i+seed,yaw:Math.atan2(x-q[0],z-q[1])});break
    }
  }
  cluster([250,293],8,5,3)
  cluster([260,282],5,4,14)
  cluster([-112,-183],4,4,8)
  cluster([-165,-220],5,6,4)
  cluster([-863,73],4,6,2)
  cluster(gardenPoint(0,-129),10,9,8)
  cluster(gardenPoint(2,-88),7,7,13)
  cluster([423,406],5,5,4)
  for(const shop of g.place.shops)cluster(shop.at(2.15),2,2.65,Math.floor(shop.w*7))
  // Reserve the full tiled portal and the stair landing for walking.
  for(const stop of g.place.stops){
    const r=index.road(stop.pt)
    if(!r)continue
    const [x,z]=stop.pt
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const u=s*(2.57+i*.85),v=1.94+i*.124
      const q=[x+u*r.dx-v*r.dz,z+u*r.dz+v*r.dx]
      if(inBounds(...q)&&!index.blocked(q,.44)&&index.roadside(q,.35)&&gatherings.every(o=>length(o.q,q)>1))
        gatherings.push({q,seed:4+i+(s>0?3:0),yaw:Math.atan2(x-q[0],z-q[1])})
    }
  }
  function enterRoom(room){indoors=room;batch.attach(room.scene)}
  function leaveRoom(){indoors=null;batch.attach(engine.scene)}
  function update(dt){
    const pt=[p.x,p.z],time=g.time,quality=engine.scene.userData.quality
    talk=null;crossers.length=0;batch.begin();alarm.begin()
    if(indoors){
      const shift=indoors.changed?29:0,seed=(indoors.profile?.seed||0)%16
      for(const [i,[x,z]] of indoors.people.entries()){
        if(indoors.riding&&!indoors.arrived)break
        const h=indoors.train?indoors.floor(z):indoors.social?0:.014
        const [,,angle,walk,role]=indoors.people[i]
        const fall=role==='waiter'||role==='host'?0:g.action.actor(indoors.people[i],'pedestrian',[x+shift,z],h)
        const fright=!fall&&alarm.watch(indoors.people[i],[x+shift,z])
        const yaw=role==='host'?Math.atan2(p.x-x,p.z-z):angle??(indoors.social?Math.atan2(-x,-1.8-z):.34*Math.sin(i+time*(1-fall)))
        batch.person(5*i+seed+3,x+shift,h,z,yaw,walk||0,time,role||(indoors.social&&!i?'server':''),false,fall,fright)
      }
      if(!indoors.riding||indoors.arrived)for(const [j,[x,z,a]] of (indoors.seated||[]).entries())batch.person(j*3+seed+2,x+shift,.014,z,a,0,time,'',true,0,alarm.watch(indoors.seated[j],[x+shift,z]))
      if(indoors.train)for(let j=0;j<6;j++)batch.person(j+2,indoors.train.position.x+(j-2.5)*3.65,.04,15.47,Math.PI,0,time,'',true)
    }else{
      const focus=lanes.find(o=>o.contains(pt,3))
      const lod=quality==='low'?8:quality==='high'?18:12
      if(length(anchor,pt)>6||focus!==anchor.area){
        anchor=pt;anchor.area=focus
        const rank=o=>length(pt,o.q)+(o.area&&o.area!==focus?40:0)
        local=routes.filter(o=>length(o.q,pt)<80).sort((a,b)=>rank(a)-rank(b))
      }
      let n=0
      const max=Math.ceil((quality==='low'?98:quality==='high'?182:144)*(!focus&&(g.hour<6||g.hour>22)?.74:1))
      const occupied=new Map()
      const cell=([x,z])=>Math.floor(x*1.6)*100000+Math.floor(z*1.6)
      function space(pos,o){
        const k=cell(pos)
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const bucket=occupied.get(k+i*100000+j)
          if(!bucket)continue
          for(const other of bucket)if(other!==o&&length(other.pos,pos)<.545)return false
        }
        return true
      }
      // Reserve bodies before advancing anyone. Walkers turn back from a
      // queue instead of disappearing when two paths converge.
      for(const o of local){
        if(n>=max)break
        o.pos=o.at(o.t)
        const k=cell(o.pos)
        if(!occupied.has(k))occupied.set(k,[])
        occupied.get(k).push(o)
        n++
      }
      n=0
      for(const shop of stalls){
        if(length(pt,shop.pt)>39)continue
        const [x,z]=shop.lane.pt(shop.s*4.55,shop.v)
        batch.person(33+shop.i*3,x,.06,z,shop.lane.yaw-shop.s*Math.PI/2,0,time,'server',false,0,alarm.watch(shop,[x,z]),length(pt,shop.pt)>lod)
      }
      if(length(pt,lanes[2].look)<45)for(const guest of hosts){
        const [x,z]=guest.pt,dist=length(pt,guest.pt)
        const fright=alarm.watch(guest,guest.pt)
        const yaw=g.story?.guest===guest?g.story.portraitYaw:dist<4.7?Math.atan2(p.x-x,p.z-z):lanes[2].yaw-guest.s*1.94
        const step=fright?Math.min(1,(time-fright.start)*3):0
        const pos=lanes[2].pt(...lanes[2].uv(guest.pt).map((v,i)=>i?v:v+guest.s*step))
        batch.person(guest.id,pos[0],.06,pos[1],yaw,0,time,'hostess',false,0,fright)
      }
      for(const o of local){
        if(n>=max)break
        n++
        let pos=o.pos,d=length(pt,pos)
        if(!g.ride&&d<.51&&!g.action.dead.has(o))continue
        const fallen=g.action.dead.get(o)
        if(fallen){
          const fall=g.action.actor(o,'pedestrian',fallen.pt,.065)
          batch.person(o.id,fallen.pt[0],.065,fallen.pt[1],o.yaw,0,0,'',false,fall)
          continue
        }
        if(o.limit){
          // Resolve the safe walking range only on the first visit to a road.
          o.from=o.to=o.t
          while(o.from>1&&o.from>o.t-8&&!index.blocked(o.at(o.from-.64),.3))o.from-=.64
          while(o.to<o.limit-1&&o.to<o.t+8&&!index.blocked(o.at(o.to+.64),.3))o.to+=.64
          o.limit=0
        }
        const fright=alarm.watch(o,pos)
        let pause=(o.cross?(o.t===o.from||o.t===o.to)&&!red(o.cross,time):
          Math.cos(time*.58+o.id)>.91||d<1.53)||o.to-o.from<1
        if(o.cross||g.ride){
          if(g.traffic.pool.some(a=>a.active&&length(pos,a.pt)<a.l/2+1.1))pause=true
          if(g.ride&&d<3.5){pause=false;o.s=(length(o.at(o.t+.1),pt)>d?1:-1)}
        }
        if(fright&&!o.cross){
          o.s=length(o.at(o.t+.1),fright.source)>length(pos,fright.source)?1:-1
          pause=time<fright.start+.26||o.t<=o.from&&o.s<0||o.t>=o.to&&o.s>0
        }
        if(!pause){
          const t=Math.max(o.from,Math.min(o.to,o.t+o.s*dt*o.pace*(fright?3.4:1)))
          const next=o.at(t)
          if(o.cross||space(next,o)){
            o.t=t;pos=next;o.pos=next
            if(o.t===o.from||o.t===o.to)o.s=-o.s
          }else{
            pause=true
            if(!fright)o.s=-o.s
          }
        }
        const fall=g.action.actor(o,'pedestrian',pos,.065)
        if(fall){batch.person(o.id,pos[0],.065,pos[1],o.yaw,0,0,'',false,fall);continue}
        if(o.cross)crossers.push(pos)
        const turn=fright?Math.atan2(pos[0]-fright.source[0],pos[1]-fright.source[1]):d<2.9?Math.atan2(p.x-pos[0],p.z-pos[1]):o.yaw+(o.s<0?Math.PI:0)
        if(!g.action.level&&!p.armed&&d<2.75&&!talk&&Math.abs(p.ground-.065)<1.5)talk=voices[o.id%voices.length]
        batch.person(o.id,pos[0],.065,pos[1],turn,pause?0:1,fright?time*1.79:time,'',false,0,fright,d>lod)
      }
      let extras=0
      for(const o of gatherings){
        const d=length(pt,o.q)
        if(d>49||d<.81||g.hour<6&&d>19)continue
        const [x,z]=o.q,fall=g.action.actor(o,'pedestrian',o.q,.056)
        const fright=!fall&&alarm.watch(o,o.q)
        const yaw=fright?Math.atan2(x-fright.source[0],z-fright.source[1]):d<2.4?Math.atan2(p.x-x,p.z-z):o.yaw
        batch.person(o.seed,x,.056,z,yaw,0,time,'',false,fall,fright,d>lod)
        if(++extras>=(quality==='low'?13:quality==='high'?29:24))break
      }
      for(const a of g.action.patrol)batch.person(8,a.pos[0],.07,a.pos[1],a.yaw,1,time*1.85,'guard')
      if(length(gate,pt)<90){
        batch.person(8,438.28,.07,400.14,Math.PI,0,time,'guard')
        if(g.hour>7&&g.hour<18&&g.day!==0)for(let i=0;i<10;i++){
          const v=3.1+((i*1.16+time*.56)%12)
          batch.person(4+i,436+.93*v,.07,398+.37*v+Math.sin(i*3),1.2,i%2?.72:0,time,'student')
        }
      }
      if(length(grave,pt)<80)for(let i=0;i<4;i++)batch.person(7*i+1,828-2.3*i,.07,645+i*5,.6*i,0,time)
      for(const a of g.traffic.pool){
        if(!a.active||!['auto','scooter','sport'].includes(a.kind)||length(a.pt,pt)>87||a.stopped)continue
        batch.person(11,a.pt[0],a.kind==='auto'?.22:.287,a.pt[1],a.yaw,0,time,'rider',true)
      }
    }
    batch.end()
  }
  const interaction=()=>talk&&!g.ride?{text:'Talk',run:()=>g.notify(talk,3.35)}:null
  return {enterRoom,leaveRoom,update,interaction,crossers,routes,panic:alarm.panic,calm:alarm.reset,get witnessCount(){return alarm.count}}
}
