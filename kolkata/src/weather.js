import * as T from 'three'
import {lanes} from './neighbourhoods.js'
import {clear,conditions,interval,daylight} from './climate.js'
import {length,randomSeed} from './geo.js'
import {optics} from './optics.js'

function cityLights(g,u){
  const {scene}=g.engine, {mats,index}=g.world
  const {tick,twilight}=u
  // Light the painted letters and a fraction of the window bays after dusk.
  for(const mat of [mats.wall,mats.estate,mats.detail,mats.shop]){
    mat.onBeforeCompile=s=>{
      s.uniforms.twilight=twilight
      s.vertexShader='varying vec3 bay;\n'+s.vertexShader.replace('#include <project_vertex>','bay=position;\n#include <project_vertex>')
      s.fragmentShader='uniform float twilight; varying vec3 bay;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float upper=step(3.96,bay.y);
        float seed=fract(sin(dot(floor(bay/vec3(4.,3.38,4.)),vec3(33.13,7.171,24.78)))*4172.);
        float glass=1.-smoothstep(.04,.27,diffuseColor.g);
        float lamp=step(.62,seed)*glass*upper;
        vec3 windowTint=mix(vec3(.95,.49,.17),vec3(.4,.67,.92),smoothstep(.73,.96,seed));
        outgoingLight+=twilight*(lamp*windowTint*.77+diffuseColor.rgb*(1.-upper)*vec3(1.32,.8,.57));
        #include <opaque_fragment>`)
    }
  }
  const tex=document.createElement('canvas');tex.width=tex.height=128
  const ctx=tex.getContext('2d'),rad=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [n,a] of [[0,1],[.07,.77],[.22,.24],[.52,.077],[1,0]])rad.addColorStop(n,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=rad;ctx.fillRect(0,0,128,128)
  const halo=new T.CanvasTexture(tex)
  const points=Array.from({length:3},()=>{const l=new T.PointLight(0xffba72,0,17,1.62);scene.add(l);return l})
  const headlight=new T.SpotLight(0xffefcb,0,37,.53,.65,1.36)
  scene.add(headlight,headlight.target)
  const d=new T.Object3D(),rgb=new T.Color()
  function inst(geo,material,n){
    const obj=new T.InstancedMesh(geo,material,n);obj.frustumCulled=false;scene.add(obj)
    obj.start=()=>{obj.count=0}
    obj.put=(x,y,z,w,h,b,col,yaw=0,rx=0)=>{
      if(obj.count>=n)return
      d.position.set(x,y,z);d.rotation.set(rx,yaw,0,'YXZ');d.scale.set(w,h,b);d.updateMatrix()
      obj.setMatrixAt(obj.count,d.matrix);obj.setColorAt(obj.count++,rgb.set(col))
    }
    obj.end=()=>{obj.instanceMatrix.needsUpdate=true;if(obj.instanceColor)obj.instanceColor.needsUpdate=true}
    return obj
  }
  const emit=inst(new T.BoxGeometry(),new T.MeshBasicMaterial(),400)
  const glows=inst(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),400)
  const facades=g.place.shops,colors=[0xff4795,0xff5432,0x60ffe9,0xff7962,0xff4322,0xe84479,0xffb250,0x42eec6]
  let lamps=[],local=[],last=[Infinity,Infinity],count=-1
  function update(){
    const pt=[g.player.x,g.player.z],night=twilight.value
    if(length(pt,last)>8||count!==index.shopDoors.length){
      last=pt;count=index.shopDoors.length
      lamps=index.lamps.filter(a=>length(a,pt)<137).sort((a,b)=>length(a,pt)-length(b,pt))
      local=[...facades,...index.shopDoors].filter(a=>length(a.at(0),pt)<122)
    }
    emit.start();glows.start()
    emit.material.color.setScalar(1+night*3.4)
    glows.material.opacity=.73*night
    const bulb=(x,y,z,size,col)=>{
      const a=Math.atan2(g.player.x-x,g.player.z-z)
      glows.put(x,y,z,size,size,1,col,a)
    }
    mats.sign.color.setScalar(1+night*1.47)
    mats.foliage.color.setRGB(1-night*.78,1-night*.72,1-night*.57)
    if(night>.025){
      for(const [x,z] of lamps){
        emit.put(x,8.2,z,.44,.13,.58,0xffe5ac)
        bulb(x,8.14,z,4.5,0xffd396)
        glows.put(x,.092,z,14,15,1,0xffb377,0,-Math.PI/2)
      }
      for(const [i,a] of local.entries()){
        const col=colors[(i+Math.abs(Math.floor(a.at()[0])))%8],yaw=-Math.atan2(a.dz,a.dx)
        const [x,z]=a.at(.84)
        emit.put(x,3.86,z,a.w*.96,.054,.078,col,yaw)
        glows.put(x,3.79,z,a.w*1.62,3.46,1,col,yaw)
        const [px,pz]=a.at(2.9)
        glows.put(px,.116,pz,a.w*1.54,7.8,1,col,yaw,-Math.PI/2)
        if(a.w>7){
          const sx=x+a.dx*(a.w*.465),sz=z+a.dz*(a.w*.465)
          emit.put(sx,2.32,sz,.043,2.99,.052,col,yaw)
          glows.put(sx,2.26,sz,1.11,4.5,1,col,yaw)
        }
      }
    }
    for(let i=0;i<points.length;i++){
      const near=lamps[i],shop=local[i]
      if(i===1&&shop){
        const [x,z]=shop.at(2.6)
        points[i].position.set(x,3.51,z);points[i].color.set(0xff886b)
      }else if(near)points[i].position.set(near[0],7.91,near[1])
      points[i].intensity=(i===1&&shop?17:near?77:0)*night
    }
    // Reuse the closest street lamps for the lanterns under the arcades.
    const lane=lanes.find(o=>o.contains(pt))
    if(lane){
      const velvet=lane.id===2
      const v=Math.round(lane.uv(pt)[1]/5)*5
      for(const [i,lamp] of points.entries()){
        const [x,z]=lane.pt(i%2?1.94:-1.94,v+5*(i-1))
        lamp.position.set(x,2.74,z)
        lamp.color.set(velvet?(i===1?0xffa484:0xff234a):0xffb97b)
        lamp.intensity=velvet?16+night*18:26*night
      }
      if(velvet)for(let j=-2;j<=2;j++)for(let i=-5;i<=5;i++){
        const [x,z]=lane.pt(i*.82,j*4.25)
        bulb(x,3.42+.036*i*i,z,1.75,0xff1838)
        if(i%2===0)glows.put(x,.113,z,3.8,9,1,0xe5153a,lane.yaw,-Math.PI/2)
      }
    }else for(let i=0;i<points.length;i++)if(i!==1||!local[i])points[i].color.set(0xffba72)
    const ride=g.ride
    headlight.intensity=0
    for(const a of [...g.traffic.pool,g.fleet.tram]){
      if((a!==ride&&!a.active&&a!==g.fleet.tram)||!a.obj.visible||length(pt,a.pt)>125)continue
      const bike=a.kind==='scooter'||a.kind==='sport',sn=Math.sin(a.yaw),cs=Math.cos(a.yaw)
      const h=a.obj.position.y+(a.l>6?.96:a.kind==='auto'?.61:bike?.91:.83)
      const front=a.l*.5+(bike?-.28:a.kind==='auto'?-.15:.045)
      const col=0xffefca
      for(const s of (bike?[0]:[-1,1])){
        const k=a.width*s*(a.kind==='taxi'?.36:.34)
        const x=a.pt[0]+sn*front+cs*k,z=a.pt[1]+cs*front-sn*k
        if(night>.025||u.rainfall.value>.36){
          emit.put(x,h,z,.195,.113,.057,col,a.yaw)
          bulb(x+sn*.16,h,z+cs*.16,2.52,col)
          const tx=x-sn*front*2,tz=z-cs*front*2
          emit.put(tx,h-.052,tz,.125,.153,.052,0xff2e1a,a.yaw)
          bulb(tx-sn*.12,h,tz-cs*.12,1.46,0xff2a18)
        }
      }
      const x=a.pt[0]+sn*front,z=a.pt[1]+cs*front
      if(night>.025)glows.put(x+sn*4,.105,z+cs*4,5.4,11,1,col,a.yaw,-Math.PI/2)
      if(a===ride){
        headlight.position.set(x,h,z);headlight.target.position.set(x+sn*12,.078,z+cs*12)
        headlight.intensity=night*143
      }
    }
    emit.end();glows.end()
  }
  return update
}
export function weather(g){
  const {scene,sky,sun,skyLight}=g.engine
  const u={twilight:{value:0},tick:{value:0},rainfall:{value:0},cloud:{value:.2},sunset:{value:0},solar:{value:new T.Vector3()}}
  Object.assign(sky.material.uniforms,u)
  g.engine.draw=optics(g,u)
  const lights=cityLights(g,u)
  const rng=randomSeed(721),buffer=new T.BufferAttribute(new Float32Array(1420*6),3)
  const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',buffer)
  const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xeaf6fc,transparent:true,opacity:.25,depthWrite:false}))
  scene.add(rain);rain.frustumCulled=false
  const seeds=Array.from({length:1420},()=>[rng()*30-15,rng()*30-15,rng()*14,10+rng()*6])
  const presets=[null,{...clear,cloud:.93,rain:1,wind:19,mist:.27,name:'Monsoon'},clear,
    {...clear,cloud:.85,mist:1,name:'Haze'}]
  let mode=0,live=null,due=0,prev=-1,prevMode=-1
  const ui=document.getElementById('weather')
  function display(){
    ui.textContent=mode?presets[mode].name:live?'Live · '+live.name:'Clear · offline'
  }
  function change(){
    mode=(mode+1)%presets.length;display()
    g.notify((mode?'Weather preview   ·   ':'Kolkata   ·   ')+ui.textContent)
  }
  ui.onclick=change
  function update(dt){
    if(Date.now()>=due&&!document.hidden){
      due=Date.now()+interval
      let store
      try{store=localStorage}catch{}
      conditions(Date.now(),store).then(result=>{live=result.value;due=result.t+interval;display()})
    }
    if(g.place.room)return
    const p=g.player,w=presets[mode]||live||clear,{day,sunset,altitude}=daylight(g.hour)
    const night=1-day,quality=scene.userData.quality
    if(g.world.park?.root.visible)g.world.park.update(g.hour,night)
    u.tick.value=g.time;u.twilight.value=night;u.sunset.value=sunset
    u.rainfall.value+=Math.min(1,dt*3.8)*(w.rain-u.rainfall.value)
    u.cloud.value+=Math.min(1,dt*2.4)*(w.cloud-u.cloud.value)
    const cloud=u.cloud.value
    const base=quality==='low'?234:quality==='high'?422:330
    scene.fog.density=(1.8+w.mist*2.74+night*.25)/base
    scene.fog.color.setRGB(.028+day*(.73+sunset*.19),.041+day*(.75-sunset*.39),.095+day*(.675-sunset*.49))
    skyLight.color.setRGB(.38+.47*day,.51+.40*day,1)
    skyLight.groundColor.setRGB(.35+.34*day,.29+.29*day,.43+.11*day)
    skyLight.intensity=.51+day*(.97+cloud*.89)
    sun.color.setRGB(.56+day*.44,.61+.22*day-sunset*.43,.99-day*.31-sunset*.46)
    sun.intensity=.31+day*(2.9-cloud*2.5)
    const dir=u.solar.value.set(Math.cos((g.hour-6)*Math.PI/12),Math.max(.26,Math.abs(altitude)*.96),.51).normalize()
    sun.position.copy(sun.target.position).addScaledVector(dir,142)
    if(Math.abs(prev-g.hour)>.045||prevMode!==g.mode){g.engine.renderer.shadowMap.needsUpdate=true;prev=g.hour;prevMode=g.mode}
    rain.visible=w.rain>.03&&!p.dive
    if(rain.visible){
      const n=Math.floor((quality==='low'?490:quality==='high'?1420:880)*w.rain)
      rainGeo.setDrawRange(0,n*2)
      if(!g.ride)p.wet=Math.min(1,(p.wet||0)+dt*.43)
      for(let i=0;i<n;i++){
        const [a,b,phase,speed]=seeds[i],y=14-((g.time*speed+phase)%14)
        const x=p.x+a-y*w.wind*.008,z=p.z+b
        buffer.setXYZ(i*2,x,p.ground+y,z);buffer.setXYZ(i*2+1,x-w.wind*.0025,p.ground+y+.31,z+.018)
      }
      buffer.needsUpdate=true
    }
    lights()
  }
  return {change,update}
}
