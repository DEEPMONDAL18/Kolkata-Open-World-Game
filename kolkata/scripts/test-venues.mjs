import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {building} from '../src/buildings.js'
import {worldIndex} from '../src/spatial.js'
import {inBounds} from '../src/extent.js'
import {fronts,doorway} from '../src/district.js'
import {makeShop} from '../src/shops.js'
import {clearGroup} from '../src/props.js'

const data=JSON.parse(readFileSync('public/data/kolkata.json')),index=worldIndex(data)
const nothing=()=>{},wall={rgb:new Float32Array(12),quad(){this.rgb.fill(1)},flat:nothing}
const batch=new Proxy({},{get:(_,k)=>['road','shop','street','ink','detail','estate','leaf'].includes(k)?wall:nothing})
const atlas={names:data.shops.map(x=>x.name)}
for(const b of data.buildings)if(b.id!==36165294)building(batch,b,index,atlas,true)
const shops=fronts.map(f=>doorway(data,f)).concat(index.shopDoors.filter(s=>inBounds(...s.at(.65))))
const controls={},ctx=new Proxy({},{get:()=>nothing})
globalThis.document={createElement:()=>({getContext:()=>ctx}),getElementById:id=>controls[id]??={}}
let food=0,npcs=0
const styles=new Set()
for(const shop of shops){
  if(shop.name==='After Hours')continue
  const room=makeShop(shop),[x,z]=room.start,s=room.service
  assert(!room.blocked([x,z],.33),shop.name+' spawn')
  assert(room.people.length>=3)
  for(const [px,pz,,,role] of room.people)assert(!room.blocked([px,pz],.185),shop.name+' '+role+' overlaps fixtures')
  npcs+=room.people.length+room.seated.length
  room.scene.updateMatrixWorld()
  room.scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),shop.name))
  styles.add(room.profile.kind)
  for(let j=z;j<room.depth-2.45;j+=.2)assert(!room.blocked([0,j],.33),shop.name+' aisle')
  if(s){
    food++
    const g={player:{x,z,y:0,yaw:0,pitch:.1,distance:2,facing:0},wallet:{balance:500,pay(a){this.balance-=a;return true}},notify:nothing}
    const tick=n=>{for(let i=0;i<n;i++)s.update(g,1/60)}
    assert(!s.interaction(g));g.player.z+=1
    s.interaction(g).run();s.interaction(g).run();tick(60)
    assert.equal(s.state,'menu');s.press(g,'KeyX')
    assert(!s.busy&&!g.player.seat&&controls.meal.hidden)
    g.wallet.balance=0
    s.interaction(g).run();s.interaction(g).run();tick(60)
    s.press(g,'Digit1');assert.equal(s.state,'menu')
    s.press(g,'Escape');assert(!s.busy&&!controls.hud.inert)
    for(let i=0;i<3;i++){
      const price=room.profile.items[i].price
      g.wallet.balance=500
      s.interaction(g).run();s.interaction(g).run();tick(60)
      s.press(g,'Digit'+(i+1));tick(210)
      assert.equal(s.state,'served')
      s.interaction(g).run();tick(30)
      assert(g.player.bite>.5)
      tick(190);assert.equal(s.state,'bill')
      const pay=s.interaction(g).run
      pay();assert.equal(g.wallet.balance,500-price)
      assert(!s.busy&&!g.player.seat&&controls.meal.hidden)
    }
  }
  clearGroup(room.scene)
}
assert.equal(shops.length,115)
console.log(shops.length,'entries including club,',styles.size,'other styles,',food,'menus,',food*3,'meal cycles,',npcs,'interior NPC positions')
