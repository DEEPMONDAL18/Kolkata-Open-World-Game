import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {Box3,PerspectiveCamera,Vector3} from 'three'
import {gardenPoint,terrace,victoria} from '../src/stone.js'
import {worldIndex} from '../src/spatial.js'
import {populate} from '../src/streets.js'
import {parkStreet} from '../src/park-street.js'
import {Player} from '../src/player.js'
import {landmarkView} from '../src/landmark-view.js'

const ui={}
globalThis.document={getElementById:id=>ui[id]??={},body:{classList:{add(){},remove(){}}},
  createElement:()=>({getContext:()=>({fillText(){},fillRect(){},strokeRect(){}})})}
const map=JSON.parse(readFileSync('public/data/kolkata.json'))
const index=worldIndex(map)
populate(map,index,()=>{},null)
const park=parkStreet(map,index)
park.update(15.5,1)
assert(park.root.children.some(c=>c.children.some(child=>child.isPoints)))
for(const obj of [park.root,victoria()]){
  const extent=new Box3().setFromObject(obj).getSize(new Vector3())
  assert(extent.x>90&&extent.y>18&&extent.z>60&&Number.isFinite(extent.length()))
  console.log(obj.name,extent.toArray().map(Math.round))
}
const player=new Player(index),cam=new PerspectiveCamera(58,1.6,.09,1100)
const view=landmarkView({player,hero:{model:{},shade:{}},time:0,action:{},place:{}})
for(const id of [0,6]){
  player.visit(id)
  assert(!index.blocked([player.x,player.z],.33))
  view.toggle()
  assert(view.active)
  for(let i=0;i<40;i++){
    view.drag(35,3)
    assert(view.frame(cam,.016))
    assert(cam.position.toArray().every(Number.isFinite))
  }
  view.close()
}
for(const s of [-1,1]){
  let prev=0
  for(let i=0;i<=320;i++){
    const stair=terrace(gardenPoint(0,s*(53-i/16)))
    assert(!stair.blocked&&stair.y>=prev&&stair.y-prev<.161)
    prev=stair.y
  }
  assert.equal(prev,3.84)
  assert(terrace(gardenPoint(0,s*32.1)).blocked)
  assert(terrace(gardenPoint(6,s*35)).blocked)
  assert(!terrace(gardenPoint(0,s*54)))
}
console.log('Two landmarks, both approaches, elevation changes and camera controls passed.')
