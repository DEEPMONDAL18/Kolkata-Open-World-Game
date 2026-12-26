import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {clubFloor} from '../src/club-floor.js'
import {encounters} from '../src/action.js'
const elements={}
globalThis.document={getElementById:id=>elements[id]??={style:{}}}
let balance=299,wall=false
const p={x:-.8,z:-4,y:0,yaw:0,ground:0,index:{blocked:()=>wall}}
const game={player:p,time:1,life:{routes:[]},place:{closed:()=>false},fleet:{blocks:()=>false},notify(){},
  wallet:{get balance(){return balance},pay(n){if(balance<n)return false;balance-=n;return true}}}
const action=game.action=encounters(game),gun=action.gun
const shop=clubFloor(game)
function trade(){
  shop.interaction().run()
  assert.equal(shop.state,'trade')
  shop.press('Enter')
}
trade()
assert.equal(balance,299)
assert(!gun.owned&&elements['deal-buy'].disabled)
shop.press('Escape')
balance=500
shop.interaction().run()
shop.press('KeyX')
assert.equal(balance,500)
trade()
assert(gun.owned&&gun.ammo===12&&balance===200)
assert.equal(shop.state,'free')
trade()
assert(gun.ammo===24&&balance===150)
trade();trade();trade()
assert(gun.ammo===48&&balance===50&&elements['deal-buy'].disabled)
shop.press('Escape')
p.x=p.z=0
const cam=new PerspectiveCamera(58,1,.1,200)
cam.position.set(0,1.5,-2)
cam.lookAt(0,1.25,0)
gun.toggle()
function frame(){
  game.time+=.5
  action.update(.05)
  action.actor('civilian','pedestrian',[0,8],0)
  action.actor('far','pedestrian',[0,38],0)
  action.actor('behind','pedestrian',[0,-3],0)
  gun.sight(cam)
}
wall=true
frame()
assert(!elements.aim.className)
wall=false
frame()
assert.equal(elements.aim.className,'locked')
action.attack();action.attack()
assert(action.dead.has('civilian')&&action.dead.size===1&&action.level===1&&gun.ammo===47)
frame()
assert(!elements.aim.className)
action.reset()
assert(!p.armed&&gun.ammo===47&&!action.dead.size)
gun.restore({owned:true,ammo:0})
gun.toggle()
frame()
action.attack()
assert(!action.dead.size&&gun.ammo===0)
gun.restore()
assert(!gun.owned&&!p.armed)
console.log('Raj purchases, funds, capacity, cancellation, aim, walls, hits, police and reset passed.')
