import * as T from 'three'
import {inside} from './geo.js'
import {mesh} from './props.js'

export function wetArea(index,point){
  return index.solids.at(point).find(b=>b.type==='water'&&inside(point,b.p)&&!b.holes.some(h=>inside(point,h)))
}
export function waterGame(g){
  const {engine,player:p,world,hero}=g
  const mat=world.mats.water
  mat.side=T.DoubleSide;mat.transparent=true;mat.opacity=.85
  const seconds={value:0}
  mat.onBeforeCompile=s=>{
    s.uniforms.time=seconds
    s.fragmentShader='uniform float time;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 w=vMapUv*4.;
      float h=sin(w.x*5.+time*2.3+cos(w.y*6.+time))*.4+sin(w.y*17.-time+cos(w.x*4.))*.3+sin(w.y*30.+w.x*3.+time*2.)*.17;
      vec3 d=normalize(vViewPosition);
      float shine=pow(1.-abs(d.y),3.);
      diffuseColor.rgb=mix(vec3(.034,.18,.17),vec3(.54,.76,.83),.09+.71*shine+h*.16)+vec3(.93,.82,.54)*pow(max(0.,h*1.23),12.);
    `)
  }
  const halo=new T.RingGeometry(.974,1,36)
  const rings=Array.from({length:7},()=>{
    const plane=mesh(engine.scene,halo,new T.MeshBasicMaterial({color:0xf3f9ff,transparent:true,side:T.DoubleSide,depthWrite:false}),0,.082,0)
    plane.rotation.x=-Math.PI/2;plane.visible=false
    return {plane,t:2}
  })
  const drops=new T.BufferGeometry(),buffer=new T.BufferAttribute(new Float32Array(90),3)
  drops.setAttribute('position',buffer)
  const mist=new T.Points(drops,new T.PointsMaterial({color:0xd8faff,size:.031,transparent:true,opacity:.68}))
  mist.frustumCulled=false;engine.scene.add(mist)
  let next=0,timer=0,splash=0
  const overlay=document.getElementById('dive')
  const pool=pt=>wetArea(world.index,pt)
  function reset(){
    p.swimming=p.dive=false;p.immersion=0
    engine.ground.visible=true;overlay.hidden=true
  }
  function update(dt,keys){
    seconds.value=g.time
    const wet=!p.indoor&&!g.ride&&p.ground<.095&&!!pool([p.x,p.z])
    if(wet&&!p.swimming){splash=.7;timer=0;p.vy=0;p.y=0}
    p.swimming=wet;p.dive=wet&&(keys.has('KeyQ')||keys.has('ControlLeft'))
    const target=p.dive?2.78:wet?1.48:0
    p.immersion=(p.immersion||0)+(target-(p.immersion||0))*(1-Math.exp(-dt*6))
    if(wet)p.ground=-p.immersion+.052*Math.sin(g.time*3)
    p.wet=wet?1:Math.max(0,(p.wet||0)-dt/60)
    hero.surface.color.setScalar(1-p.wet*.43)
    hero.surface.shininess=6+p.wet*46
    hero.surface.specular.setScalar(.025+p.wet*.092)
    engine.ground.visible=!p.dive
    overlay.hidden=!p.dive
    timer-=dt;splash-=dt
    if(wet&&timer<0){
      const r=rings[next++%rings.length]
      r.plane.position.set(p.x,.093,p.z);r.t=0
      timer=p.speed>.4?.26:.73
    }
    for(const r of rings){
      r.t+=dt;r.plane.visible=r.t<1.73
      if(!r.plane.visible)continue
      r.plane.scale.setScalar(.24+r.t*1.37);r.plane.material.opacity=.51*(1-r.t/1.73)
    }
    mist.visible=!p.dive&&p.wet>.08&&!g.ride&&!p.indoor
    if(mist.visible){
      drops.setDrawRange(0,wet?30:Math.ceil(p.wet*10))
      for(let j=0;j<30;j++){
        const phase=(g.time*(wet?2.3:1.43)+j*.618)%1,a=j*2.4
        const radius=wet?.28+phase*(splash>0?1.03:.46):.19
        const y=wet?.03+phase*(1-phase)*(splash>0?3.5:.77)*(p.speed>0||splash>0?1:.14):1.23*(1-phase*phase)
        buffer.setXYZ(j,p.x+Math.cos(a)*radius,y,p.z+Math.sin(a)*radius)
      }
      buffer.needsUpdate=true
    }
  }
  function camera(cam){
    if(!p.swimming)return
    hero.shade.visible=false
    const y=p.dive?-1.08:.58
    cam.position.set(p.x-Math.sin(p.yaw)*3.1,y,p.z-Math.cos(p.yaw)*3.1)
    cam.lookAt(p.x,p.dive?-1.49:.08,p.z)
  }
  return {update,camera,pool,reset}
}
