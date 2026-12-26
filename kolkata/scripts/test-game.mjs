import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {conditions,interval,daylight,weatherURL} from '../src/climate.js'
import {worldIndex} from '../src/spatial.js'
import {Player} from '../src/player.js'
import {bridgeSurface} from '../src/district.js'
import {traffic} from '../src/traffic.js'
import {fleet} from '../src/fleet.js'
import {vehicle,specs} from '../src/motors.js'
import {encounters} from '../src/action.js'
import {accessible,venues} from '../src/interiors.js'
import {avatar} from '../src/avatar.js'
import {inhabitants} from '../src/people.js'
import {wildlife} from '../src/wildlife.js'
import {waterGame} from '../src/water.js'

const controls={},ctx=new Proxy({},{get:(_,name)=>name==='createImageData'?((w,h)=>({data:new Uint8ClampedArray(w*h*4)})):()=>{}})
globalThis.document={createElement:()=>({getContext:()=>ctx}),getElementById:id=>controls[id]??={}}
globalThis.window={}
globalThis.Path2D=class{}
const data=JSON.parse(readFileSync('public/data/kolkata.json')),index=worldIndex(data)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),art={rajFace:new T.Texture(),rajSuit:new T.Texture(),rooms:new T.Texture(),faces:new T.Texture()}
const player=new Player(index),hero=avatar(scene,new T.Texture(),true)
const g={player,engine:{scene,camera,ground:{}},hero,deck:bridgeSurface(data),world:{data,index,art,mats:{water:new T.MeshLambertMaterial()}},time:1,hour:12,day:2,notify(t){this.last=t}}
g.place=venues(g);g.traffic=traffic(g);g.fleet=fleet(g);g.water=waterGame(g);g.life=inhabitants(g);g.fauna=wildlife(g)
g.action=encounters(g)
function tick(count=1,key){
  const dt=1/60
  for(let i=0;i<count;i++){
    const keys=new Set(key?[key]:[])
    g.time+=dt
    if(g.fleet.driving)g.fleet.step(keys,dt)
    g.place.update(dt);g.water.update(dt,keys);g.fleet.update(dt)
    g.traffic.update(dt);g.action.update(dt);g.life.update(dt);g.fauna.update(dt)
    hero.pose(player,dt,g.time,g.ride);g.fleet.camera(camera,dt)
  }
}
for(const k in specs){
  const v=vehicle(k)
  const b=new T.Box3().setFromObject(v)
  assert.ok(Number.isFinite(b.max.z)&&b.max.y>1&&b.min.y>-.1,k)
}
tick()
g.fleet.interact();tick(35)
assert.equal(g.ride?.kind,'taxi')
tick(51,'KeyW');assert(g.ride.speed>0)
tick(50,'Space');assert.equal(g.ride.speed,0)
for(const type of ['car','scooter','sport','auto','bus','truck']){
  g.fleet.next();tick()
  assert.equal(g.ride?.kind,type,'Failed to switch to '+type)
}
g.fleet.interact();tick()
assert.equal(g.ride,null)
g.fleet.shuttle();g.fleet.interact();tick(110)
assert(g.ride?.kind==='tram'&&g.ride.speed>0)
g.fleet.interact();tick()
console.log('Vehicle geometry, entry, switching, braking, tram motion and exit passed.')
for(const [i,shop] of g.place.shops.entries()){
  const q=shop.at(2.1)
  player.x=q[0];player.z=q[1];g.hour=23;tick()
  assert.equal(!!g.place.interaction()?.run,shop.name==='After Hours',shop.name+' opening hours')
  g.hour=12;tick()
  assert(g.place.interaction()?.run,shop.name+' entry')
  g.place.interaction().run();tick(39)
  assert(g.place.room,shop.name+' room')
  if(shop.name==='After Hours'){
    const social=g.place.room.social
    assert.equal(social.state,'free')
    player.z=-1.25
    // A dance, repeated F and the passage of time never confirm private time.
    g.place.interaction().run()
    social.press('KeyI');social.press('Enter');tick(150)
    assert.equal(social.state,'duet')
    assert(controls['club-choice'].hidden&&controls['club-fade'].hidden)
    if(!social.press('KeyF'))g.place.interaction().run()
    assert.equal(social.state,'free')
    const dance=()=>{
      assert.match(g.place.interaction().text,/Dance with Mira/)
      g.place.interaction().run();tick(122)
      assert.equal(social.state,'duet')
      assert(player.dancing&&player.danceWeight>.99)
      social.press('KeyI');tick()
      assert(!controls['club-choice'].hidden&&controls['club-fade'].hidden)
    }
    dance()
    tick(320)
    assert.equal(social.state,'ask')
    assert(controls['club-fade'].hidden)
    social.press('KeyX')
    assert(!g.place.busy&&!player.dancing&&controls['club-fade'].hidden)
    dance();social.press('Enter');tick(68)
    assert(!controls['club-fade'].hidden&&controls['club-choice'].hidden)
    social.press('Escape')
    assert(!g.place.busy&&controls['club-fade'].hidden)
    dance();social.press('Enter');tick(290)
    assert(!g.place.busy&&controls['club-fade'].hidden&&!controls.hud.inert)
    player.x=1.6;g.place.interaction().run();tick(125)
    social.press('KeyI')
    assert.equal(social.state,'solo')
    g.place.interaction().run()
    player.x=0;player.z=-4.7
    console.log('Club duet, decline, cancel, consent, fade, return and solo dance passed.')
  }
  g.place.interaction().run();tick()
  assert(!g.place.room)
}
assert(!accessible(12,0,true)&&accessible(12,1,true)&&!accessible(19,5,true))
for(const stop of g.place.stops){
  ;[player.x,player.z]=stop.pt;tick()
  g.place.interaction().run();tick()
  const station=g.place.room
  assert(station.train)
  assert(station.blocked([8,6],.3)&&!station.blocked([0,6],.3))
  assert.equal(station.seated.length,4)
  const pillar=station.scene.children.find(o=>o.geometry?.type==='CylinderGeometry')
  const old=pillar.material
  station.elapsed=6;player.z=9
  g.place.interaction().run()
  station.clock=4;tick(2)
  assert(station.changed&&old!==pillar.material)
  station.clock=7.7;tick(2)
  assert(station.arrived)
  g.place.interaction().run();tick()
  assert(!g.place.room)
}
console.log('Opening hours, shop transitions and all station entrances passed.')
player.visit(0)
for(const kind of ['pedestrian','dog','cat','horse','crow']){
  g.action.reset();g.time++
  const id={},pt=[player.x+Math.sin(player.yaw),player.z+Math.cos(player.yaw)]
  g.action.actor(id,kind,pt,0);g.action.attack();g.action.update(.1)
  assert(g.action.dead.has(id)&&g.action.level>0&&g.action.patrol.length)
  g.time+=1;assert.equal(g.action.actor(id,kind,pt,0),1)
}
g.action.reset()
console.log('Fictional pedestrian and animal outcomes, patrol response and reset passed.')
const cache=new Map(),store={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
let calls=0
const req=async url=>{assert.equal(url,weatherURL);calls++;return {ok:true,json:async()=>({current:{temperature_2m:24,precipitation:3,weather_code:61,cloud_cover:89,wind_speed_10m:14}})}}
assert((await conditions(1,store,req)).value.rain>0)
await conditions(interval-10,store,req);assert.equal(calls,1)
assert.equal((await conditions(interval+50,store,async()=>{throw Error('Offline')})).value,null)
await conditions(interval+100,store,req);assert.equal(calls,1)
assert.equal(daylight(12).day,1);assert.equal(daylight(23).day,0)
console.log('Weather preview data, throttling, offline error and daylight passed.')
