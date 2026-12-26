import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {Scene,Texture} from 'three'
import {lanes,hosts,stalls,reserveLanes} from '../src/neighbourhoods.js'
import {worldIndex} from '../src/spatial.js'
import {populate} from '../src/streets.js'
import {Player} from '../src/player.js'
import {encounters} from '../src/action.js'
import {inhabitants} from '../src/people.js'
import {cityStory} from '../src/racket.js'
import {clubFloor} from '../src/club-floor.js'
import {length} from '../src/geo.js'
const hud={}
globalThis.document={getElementById:id=>hud[id]??={style:{}}}
const data=JSON.parse(readFileSync('public/data/kolkata.json')),index=worldIndex(data)
reserveLanes(index)
populate(data,index,()=>{},null)
for(const o of lanes){
  assert(!index.blocked(o.at,.35))
  for(let v=-16;v<=16;v+=.15){
    assert(!index.blocked(o.pt(0,v),.35),'Blocked '+o.name+' '+v)
    for(const s of [-1,1])if(Math.abs(v)<15)assert(index.blocked(o.pt(s*5.1,v),.35))
  }
}
for(const shop of stalls)assert(!index.blocked(shop.lane.pt(shop.s*3.14,shop.v),.35),shop.name)
console.log('All market counters reachable, through lanes clear and shop walls solid.')
const p=new Player(index),scene=new Scene()
let cries=0
const g={player:p,time:1,hour:12,engine:{scene},world:{data,index,art:{faces:new Texture()}},
  action:null,place:{stops:[],shops:[],closed:()=>false},fleet:{},lookout:{},traffic:{pool:[]},
  sound:{scream(n){cries+=n}},notify(t){this.last=t},
  wallet:{balance:500,pay(n){if(this.balance<n)return false;this.balance-=n;return true},reward(n){this.balance+=n}}}
g.action=encounters(g);g.life=inhabitants(g);g.story=cityStory(g)
function tick(n=1,...keys){
  for(let i=0;i<n;i++){
    g.time+=.06
    for(let j=0;j<6;j++)if(!g.story.busy)p.step(new Set(keys),.01)
    g.action.update(.06);g.story.update();g.life.update(.06)
  }
}
function visit(id){g.action.reset();g.story.reset();g.place.room=null;p.visit(id);tick()}
const sets=new Set(),positions=new Map()
const actor=g.action.actor
g.action.actor=(o,k,pt,y)=>{
  if(k==='pedestrian'){sets.add(o);positions.set(o,pt)}
  return actor(o,k,pt,y)
}
for(const id of [0,6,18,19,20]){
  sets.clear();visit(id)
  const near=[...sets].filter(o=>length(positions.get(o),[p.x,p.z])<30)
  console.log(id,sets.size,'pedestrians active,',near.length,'within 30 metres')
  assert(near.length>=(id===20?5:22))
  for(const mesh of scene.children){
    assert(mesh.count<=mesh.instanceMatrix.count)
    assert(mesh.instanceMatrix.array.subarray(0,16*mesh.count).every(Number.isFinite))
  }
}
for(const id of [18,19]){
  visit(id);tick(19,'KeyD')
  const prompt=g.story.interaction()
  assert.match(prompt.text,/evidence/);prompt.run();tick()
  assert.equal(g.story.state.records,id===18?1:3)
  const buy=g.story.interaction()
  assert.match(buy.text,/cut/);buy.run();assert(p.boost)
}
const saved=JSON.parse(JSON.stringify(g.story.state))
g.story.restore();assert(!g.story.ready)
g.story.restore(saved);assert(g.story.ready)
const cash=g.wallet.balance
const social=clubFloor(g)
g.place.room={social}
Object.assign(p,{x:-.8,z:-4,y:0})
social.interaction().run();assert.equal(social.state,'trade')
social.press('KeyI');assert(g.story.state.won);assert.equal(g.wallet.balance,cash+650)
assert(!g.story.finish());assert.equal(g.wallet.balance,cash+650)
visit(18);tick(19,'KeyD');assert(!g.story.interaction().text.includes('cut'))
console.log('Raj campaign, saved evidence, one reward, purchases and price change passed.')
assert(hosts.every(o=>o.age>=21))
visit(20);tick(22,'KeyW')
assert(g.story.busy);assert(g.story.guest)
g.story.answer('KeyX');tick();assert(!g.story.busy)
visit(20);tick(22,'KeyW');g.story.answer('Enter');tick(24)
assert(!hud.late.hidden);assert.equal(hud.late.style.opacity,'1')
g.story.answer('Escape');assert(hud.late.hidden)
visit(20);tick(22,'KeyW');g.story.answer('Enter');tick(80)
assert(!g.story.busy);assert(hud.late.hidden)
visit(20);p.armed=true;tick(25,'KeyW');assert(!g.story.busy)
console.log('Adult invitations, dismissal, fade, cancellation and armed suppression passed.')
visit(18)
for(let i=0;i<12&&!g.action.dead.size;i++){g.action.attack();if(!g.action.dead.size)tick(9,'KeyW')}
assert(g.action.dead.size===1)
assert(g.life.witnessCount>8&&cries>8)
assert(!hud.witness.hidden)
const previous=new Map(positions)
tick(18)
assert([...sets].some(o=>length(positions.get(o),previous.get(o)??positions.get(o))>1))
console.log('Hit triggered',cries,'witnesses, audible and visible response, and running.')
visit(0);assert.equal(g.life.witnessCount,0);assert(hud.witness.hidden)
g.place.room={people:[[0,1],[0,2],[1,1]],scene:new Scene()}
p.x=p.z=p.yaw=0;g.life.enterRoom(g.place.room);tick()
g.action.attack();assert.equal(g.life.witnessCount,2)
g.place.room=null;g.life.leaveRoom();tick()
assert(hud.witness.hidden)
console.log('Room isolation and travel resets passed.')

// Check that the synthesizer schedules multiple audible, bounded buffers.
// The live browser supplies the actual Web Audio mixing and filters.
const {sound}=await import('../src/audio.js')
const playing=[]
globalThis.window={AudioContext:class{
  sampleRate=22050
  currentTime=3
  createGain(){return {gain:{setTargetAtTime(){}},connect(){}}}
  createOscillator(){return {connect(){},start(){}}}
  createBufferSource(){return {connect(){},start(at){if(!this.loop)playing.push({buffer:this.buffer,at})}}}
  createBuffer(channels,n){
    const data=new Float32Array(n)
    return {getChannelData:()=>data}
  }
  createBiquadFilter(){return {frequency:{},Q:{},connect(){}}}
}}
const audio=sound(g)
audio.scream(12,4)
assert.equal(playing.length,4)
for(let i=0;i<4;i++){
  const {buffer,at}=playing[i]
  const data=buffer.getChannelData(0)
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1))
  assert(data.some(v=>Math.abs(v)>.25))
  if(i>0)assert(at>playing[i-1].at)
}
audio.scream(10,3)
assert.equal(playing.length,4)
audio.pause(true);audio.scream(1,1)
assert.equal(playing.length,4)
const quiet=sound(g)
quiet.change('KeyU');quiet.scream(2,1)
assert.equal(playing.length,4)
console.log('Scream buffers, staggered voices, volume bounds, cooldown and mute passed.')
