import {cityStory} from './racket.js'
import {landmarkView} from './landmark-view.js'
import {terrace} from './stone.js'
import {encounters} from './action.js'
import {weather} from './weather.js'
import {fleet} from './fleet.js'
import {wildlife} from './wildlife.js'
import {traffic} from './traffic.js'
import {inhabitants} from './people.js'
import {waterGame} from './water.js'
import {venues} from './interiors.js'
import {bridgeSurface} from './district.js'
import {inBounds} from './player.js'

export function gameplay(engine,world,player,hero){
  const g={engine,world,player,hero,time:0,mode:0,day:1,hour:12,deck:bridgeSurface(world.data),ride:null}
  const place=venues(g),p=player
  g.place=place;g.water=waterGame(g)
  g.traffic=traffic(g);g.life=inhabitants(g);g.fauna=wildlife(g);g.fleet=fleet(g);g.sky=weather(g);g.action=encounters(g)
  g.lookout=landmarkView(g)
  g.story=cityStory(g)
  const ui=id=>document.getElementById(id)
  let last=-1,message='',until=0
  g.notify=(text,seconds=2.4)=>{message=text;until=g.time+seconds}
  function readClock(){
    const now=new Date(Date.now()+19800000)
    g.day=now.getUTCDay()
    const [h,m]=[[now.getUTCHours(),now.getUTCMinutes()],[11,0],[17,35],[21,15],[23,30]][g.mode]
    g.hour=h+m/60
    ui('clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(g.mode?'':' IST')
  }
  readClock()
  function interaction(){
    if(g.fleet.driving)return
    if(p.swimming)return {text:p.dive?'Release Q to surface':'Swim   ·   Hold Q to dive'}
    return g.story.interaction()||place.interaction()||g.life?.interaction()
  }
  function press(code){
    if(g.story.busy)return g.story.answer(code)
    if(place.room?.social?.press(code)||place.room?.service?.press(g,code))return
    if(code==='KeyO'){g.lookout.toggle();return}
    if(g.lookout.active&&!['KeyT','KeyP'].includes(code))g.lookout.close()
    if(code==='KeyT'){g.mode=(g.mode+1)%5;readClock();g.notify(g.mode?'Time preview   ·   T to change':'Kolkata time')}
    if(code==='KeyF')interaction()?.run?.()
    if(code==='KeyM'&&!g.ride&&!place.room)g.jump(10)
    if(code==='KeyE')g.fleet?.interact()
    if(code==='KeyV')g.fleet?.next()
    if(code==='BracketLeft')g.jump(18)
    if(code==='BracketRight')g.jump(19)
    if(code==='KeyX'&&!place.room)g.jump(20)
    if(code==='KeyL')g.jump(17)
    if(code==='KeyY')g.jump(15)
    if(code==='KeyB')g.fleet?.horn()
    if(code==='KeyZ')g.action.gun.toggle()
    if(code==='KeyJ')g.action.attack()
    if(code==='KeyP')g.sky?.change()
    if(code==='Space'&&!g.ride&&!place.busy&&!player.swimming)p.jump()
  }
  function reset(){
    g.lookout.close();g.story.reset();g.action.reset();place.reset();g.fleet?.reset();g.water?.reset();p.entering=0;until=0
  }
  p.canMove=pt=>{
    if(place.room)return !place.room.blocked(pt,.33)
    const stairs=terrace(pt)
    if(stairs)return !stairs.blocked&&Math.abs(stairs.y-p.ground)<.32
    if(p.ground<=.161&&terrace([p.x,p.z]))return !world.index.blocked(pt,.33)
    const deck=g.deck(pt,p.ground)
    if(deck.y>0||p.ground>.09)return deck.room>.25
    if(place.closed(pt)||g.fleet?.blocks(pt,.32))return false
    return !world.index.blocked(pt,.33,false,false,!!g.water)
  }
  function step(keys,dt){
    if(g.fleet?.driving)return g.fleet.step(keys,dt)
    if(place.busy||g.lookout.active||g.story.busy)return
    p.step(keys,dt)
    if(!place.room)p.ground=terrace([p.x,p.z])?.y??g.deck([p.x,p.z],p.ground).y
  }
  function update(dt,time,keys){
    g.time+=dt
    if(g.time>last+1){last=g.time;readClock()}
    place.update(dt)
    if(!place.room)world.update(p.x,p.z)
    g.water?.update(dt,keys)
    g.fleet?.update(dt)
    g.traffic.update(dt)
    g.action.update(dt)
    g.story.update()
    g.life?.update(dt)
    g.fauna.update(dt)
    g.sky?.update(dt)
    g.sound.update()
    hero.pose(p,dt,time,g.ride)
    if(g.lookout.active)g.lookout.frame(engine.camera,dt)
    else if(g.story.busy){
      hero.model.visible=hero.shade.visible=false
      g.story.camera(engine.camera)
    }
    else if(place.room?.social?.state==='trade'){
      hero.model.visible=hero.shade.visible=false
      place.room.social.tradeCamera(engine.camera)
    }
    else if(place.rideCamera(engine.camera))hero.model.visible=true
    else if(g.fleet?.camera(engine.camera,dt))hero.model.visible=['scooter','sport','auto'].includes(g.ride?.kind)
    else hero.model.visible=p.camera(engine.camera,dt)
    g.water?.camera(engine.camera)
    g.action.gun.sight(engine.camera)
    engine.draw(place.room?.scene)
    const a=interaction()
    const tip=a?.text===''?'':until>g.time?message:a?(a.run?'F   ·   ':'')+a.text:g.fleet?.tip()||''
    if(ui('action').textContent!==tip)ui('action').textContent=tip
    ui('action').hidden=!tip
  }
  return Object.assign(g,{press,reset,step,update})
}
