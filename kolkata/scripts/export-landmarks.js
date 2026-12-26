// Optional asset export from the local dev server. In its browser console,
// await (await import('/scripts/export-landmarks.js')).download('memorial')
// or use 'street' for the central Park Street streetscape.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {victoria} from '../src/stone.js'
import {loadArt,materials,signAtlas} from '../src/art.js'
import {parkStreet} from '../src/park-street.js'
import {building} from '../src/buildings.js'
import {worldIndex} from '../src/spatial.js'
import {populate} from '../src/streets.js'
import {Batch} from '../src/batch.js'

async function street(){
  const data=await (await fetch('/data/kolkata.json')).json()
  const index=worldIndex(data),atlas=signAtlas(data),mats={...materials(await loadArt()),sign:atlas.material}
  const batch=new Batch(),models=[],group=new T.Group()
  group.name='Central Park Street, Kolkata'
  group.userData.credit='Map data © OpenStreetMap contributors, ODbL. https://www.openstreetmap.org/copyright'
  const close=(q,r)=>{
    if(q[0]<-59||q[0]>164||q[1]<-132||q[1]>129)return false
    return index.road(q,o=>o.name==='Park Street')?.dist<r
  }
  populate(data,index,(pt,create,global)=>{
    if(!global&&close(pt,17))models.push(create)
  },atlas)
  const park=parkStreet(data,index)
  park.update(11.1,0)
  group.add(park.root)
  for(const detail of [false,true]){
    for(const create of models)create(batch,detail)
    for(const b of data.buildings)if(b.p.some(pt=>close(pt,23)))building(batch,b,index,atlas,detail)
  }
  batch.ink.flat([[-95,-178],[5,-205],[235,70],[129,164]],[],-.025,0x9c998a)
  group.add(batch.finish(mats,true))
  return group
}
export async function download(name){
  const landmark=name==='street'?await street():victoria()
  if(name!=='street'){landmark.position.set(0,0,0);landmark.rotation.y=0}
  const bytes=await new GLTFExporter().parseAsync(landmark,{binary:true,maxTextureSize:1536})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
  a.download=name==='street'?'Park-Street.glb':'Victoria-Memorial.glb'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  return bytes.byteLength
}
