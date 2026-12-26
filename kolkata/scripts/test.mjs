import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {places} from '../src/places.js'
import {Player,inBounds} from '../src/player.js'
import {worldIndex} from '../src/spatial.js'
import {populate} from '../src/streets.js'
import {length, toDegrees, toLocal} from '../src/geo.js'

const map=JSON.parse(readFileSync('public/data/kolkata.json'))
const index=worldIndex(map)
populate(map,index,()=>{},null)
const p=new Player(index),cam=new PerspectiveCamera()
const steps=(seconds,...codes)=>{
  const keys=new Set(codes)
  for(let i=0;i<seconds*120;i++)p.step(keys,1/120)
}
for(const [i,{name,at}] of places.entries()){
  p.visit(i)
  assert(!index.blocked(at,.33),name+' start blocked')
  assert(inBounds(...at),name+' outside map')
  assert(p.camera(cam,.01),name+' camera blocked')
  assert(length(at,toLocal(toDegrees(...at)))<.02)
  steps(1,'KeyW')
  assert(length(at,[p.x,p.z])>2,name+' walking')
  assert(p.camera(cam,1/60))
  p.jump();steps(.33)
  assert(p.y>.9&&p.y<1.1)
  p.jump();steps(.5)
  assert(p.y===0)
  console.log('Walk, camera, jump and landing passed at',name)
}
p.visit(0)
steps(2,'KeyW','ShiftLeft')
assert(length(places[0].at,[p.x,p.z])>12)
steps(1,'ArrowRight')
assert(p.yaw<0)
p.visit(2)
steps(10,'KeyW','ShiftLeft')
assert(length(places[2].at,[p.x,p.z])<35)
assert(!index.blocked([p.x,p.z],.329))
assert(!inBounds(1101,0))
assert(map.areas.some(a=>a.type==='water'))
assert(map.buildings.some(b=>b.h===268))
console.log('Running, rotation, collision, map limits, water and recorded heights passed.')

// Run the frame limiter against a simulated 60 Hz display without a GPU.
const {animate}=await import('../src/scene.js')
let pending,frames=0,idle=false
globalThis.document={hidden:false}
globalThis.requestAnimationFrame=fn=>{pending=fn}
animate(()=>frames++,()=>idle)
for(let tick=1;tick<=60;tick++)pending(tick*1000/60)
assert.equal(frames,60)
idle=true
for(let tick=61;tick<=120;tick++)pending(tick*1000/60)
assert.equal(frames,90)
globalThis.document.hidden=true
for(let tick=121;tick<=180;tick++)pending(tick*1000/60)
assert.equal(frames,90)
console.log('Simulated display timing passed: 60 active, 30 idle and 0 hidden.')
