import {reserveLanes} from './neighbourhoods.js'
import {streetscapes} from './lanes.js'
import * as T from 'three'
import {worldIndex} from './spatial.js'
import {Batch,dispose} from './batch.js'
import {materials,signAtlas} from './art.js'
import {building} from './buildings.js'

import {parkStreet} from './park-street.js'
import {victoria,victoriaCentre} from './stone.js'
import {populate} from './streets.js'

const size=112
const settings={
  low:{distance:234,detail:108,cap:.9,shadow:0},
  medium:{distance:330,detail:152,cap:1.2,shadow:1536},
  high:{distance:422,detail:205,cap:1.5,shadow:2048}
}

export function city(engine,data,art){
  const {scene,renderer,sun}=engine
  const index=worldIndex(data)
  reserveLanes(index)
  const lanes=streetscapes(scene)
  const atlas=signAtlas(data)
  const mats={...materials(art),sign:atlas.material}
  engine.ground.material.map=mats.pave.map.clone()
  engine.ground.material.map.repeat.set(1400,1400)
  engine.ground.material.map.needsUpdate=true
  engine.ground.material.color.set(0xf2ede1)
  engine.ground.material.needsUpdate=true
  const chunks=new Map()

  let memorial
  let loading=false,quality,shadowX,shadowZ,prevX,prevZ
  function add([x,z],build,global=false){
    const i=Math.floor(x/size),j=Math.floor(z/size),key=global?'base':i+','+j
    if(!chunks.has(key))chunks.set(key,{x:(i+.5)*size,z:(j+.5)*size,global,items:[]})
    chunks.get(key).items.push(build)
  }
  for(const b of data.buildings){
    if(b.id===36165294)continue
    const [x,z]=b.p.reduce(([x,z],p)=>[x+p[0],z+p[1]],[0,0])
    add([x/b.p.length,z/b.p.length],(batch,detail)=>building(batch,b,index,atlas,detail))
  }
  populate(data,index,add,atlas)
  const park=parkStreet(data,index)
  scene.add(park.root)

  function configure(mode){
    quality=settings[mode]
    scene.userData.quality=mode
    engine.setPixelCap(quality.cap)
    scene.fog.density=1.80/quality.distance
    renderer.shadowMap.enabled=!!quality.shadow
    renderer.shadowMap.type=T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate=false
    sun.castShadow=!!quality.shadow
    if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
    sun.shadow.mapSize.set(quality.shadow||512,quality.shadow||512)
    sun.shadow.bias=-.00026
    sun.shadow.normalBias=.036
    Object.assign(sun.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:260})
    sun.shadow.camera.updateProjectionMatrix()
    shadowX=prevX=undefined
  }
  function update(x,z){
    if(loading||prevX===undefined||Math.hypot(x-prevX,z-prevZ)>8){
      const arriving=prevX===undefined||Math.hypot(x-prevX,z-prevZ)>55
      const start=performance.now()
      loading=false
      prevX=x;prevZ=z
      lanes(x,z)

      park.root.visible=Math.hypot(x-35,z+15)<quality.distance+110
      const nearby=Math.hypot(x-victoriaCentre[0],z-victoriaCentre[1])<quality.distance+72
      if(nearby&&!memorial){memorial=victoria(engine.sky?.material.uniforms.twilight);scene.add(memorial)}
      if(memorial)memorial.visible=nearby
      for(const chunk of chunks.values()){
        const dist=Math.hypot(x-chunk.x,z-chunk.z)-size*.715
        for(const detail of [false,true]){
          const key=detail?'near':'far',range=detail?quality.detail:quality.distance
          const visible=chunk.global?!detail:dist<range
          if(visible && !chunk[key]){
            if(!arriving&&!chunk.global&&dist>35&&performance.now()-start>2.2){loading=true;continue}
            const batch=new Batch()
            for(const item of chunk.items)item(batch,detail)
            chunk[key]=batch.finish(mats,detail)
            scene.add(chunk[key])
            if(dist<55)renderer.shadowMap.needsUpdate=true
          }
          if(chunk[key]){
            chunk[key].visible=visible
            if(!chunk.global&&dist>range+140){
              dispose(chunk[key])
              chunk[key]=null
            }
          }
        }
      }
    }
    if(shadowX===undefined||Math.hypot(x-shadowX,z-shadowZ)>13){
      shadowX=x;shadowZ=z
      sun.target.position.set(x,0,z)
      sun.position.set(x-68,132,z+14)
      renderer.shadowMap.needsUpdate=true
    }
  }
  configure('medium')
  return {index,configure,update,park,data,mats,atlas,art}
}
