import {length} from './geo.js'
import {lanes,stalls,hosts} from './neighbourhoods.js'

const ui=id=>document.getElementById(id)
export function cityStory(g){
  const p=g.player,asked=new Set()
  let records=0,won=false,offer=null,fade=0,cool=0,stall=null,current=null,callUntil=0,receiptUntil=0
  const price=shop=>shop.cost+(won?0:15)
  const ready=()=>records===3&&!won
  const clue=o=>o.clue&&!(records&(1<<o.lane.id))
  function use(o){
    if(g.action.level||p.armed||p.strike||p.y||g.ride)return
    if(clue(o)){
      records|=1<<o.lane.id
      g.notify(o.name+'   ·   '+(o.lane.id?'Signed payment list':'Collection ledger')+' copied',3)
      ui('call').textContent=ready()?'Raj   /   “Bring both copies to my booth at After Hours. Come alone.”':
        'Raj   /   “I know you took a copy. Stay out of my other market.”'
      callUntil=g.time+6
    }else if(g.time>=receiptUntil){
      if(!g.wallet.pay(price(o)))return g.notify('Short on cash   ·   K for local jobs')
      p.boost=35;receiptUntil=g.time+1.25
      g.notify(o.item+'   ·   ₹'+g.wallet.balance+' left   ·   Faster sprint for 35 seconds',3)
    }
  }
  function interaction(){
    if(offer)return {text:''}
    if(!stall||g.place.room||g.ride||g.action.level||p.armed)return null
    const o=stall
    const text=clue(o)?'Get evidence against Raj at '+o.name:
      o.item+'   ₹'+price(o)+(won?'':'   (includes Raj’s ₹15 cut)')
    return {text,run:()=>use(o)}
  }
  function finish(){
    if(!ready()||g.place.room?.social?.state!=='trade')return false
    won=true
    g.wallet.reward(650)
    g.notify('Raj exposed   ·   ₹650 reward   ·   His ₹15 cut ends at all 24 stalls',6)
    return true
  }
  function restore(state){
    records=Number.isInteger(state?.records)?state.records&3:0
    won=records===3&&state?.won===true
  }
  function leave(){
    offer=null;fade=0;cool=g.time+6
    ui('invite').hidden=ui('late').hidden=true
    ui('hud').inert=false
  }
  function reset(){
    leave();asked.clear();cool=callUntil=receiptUntil=0
    stall=current=null
    ui('call').hidden=true
  }
  // Frame the speaker's face alongside the choice panel. Shoot from the
  // middle of the lane so the camera stays clear of curtains and counters.
  const portraitYaw=()=>lanes[2].yaw-offer.s*1.99
  function camera(cam){
    const direction=portraitYaw(),sn=Math.sin(direction),cs=Math.cos(direction)
    const narrow=window.innerWidth<785||cam.aspect<1.25
    const shift=narrow?0:Math.min(.66,.226*cam.aspect)
    const x=offer.pt[0]+cs*shift,z=offer.pt[1]-sn*shift
    cam.position.set(x+sn,1.64,z+cs)
    cam.lookAt(x,narrow?1.32:1.51,z)
  }
  function answer(code){
    if(!offer)return false
    if(code==='KeyX'||code==='Escape'){
      leave();g.notify('Back on Velvet Lane',1.3)
    }else if(code==='Enter'&&!fade){
      fade=g.time+.001
      ui('invite').hidden=true
      ui('late').style.opacity='0'
      ui('late').hidden=false
    }
    return true
  }
  ui('accept').onclick=()=>answer('Enter')
  ui('decline').onclick=()=>answer('KeyX')
  function invite(o){
    asked.add(o);offer=o
    p.vx=p.vz=p.speed=0
    p.facing=Math.atan2(o.pt[0]-p.x,o.pt[1]-p.z)
    ui('who').textContent='Velvet Lane   /   '+o.name+', '+o.age
    ui('question').textContent=[
      '“I’d like to spend the night with you. Would you like to be intimate?”',
      '“I’m attracted to you. Would you like to have sex with me?”',
      '“Would you like to go somewhere private and be intimate with me?”'
    ][o.age%3]
    ui('hud').inert=true
    ui('invite').hidden=false
  }
  function update(){
    const pt=[p.x,p.z],room=g.place.room,free=!room&&!g.ride&&!p.armed&&!p.y&&!p.strike&&!g.place.busy&&!g.action.level&&!g.lookout.active
    current=!room&&lanes.find(o=>o.contains(pt,2))
    stall=free&&current?stalls.find(o=>o.lane===current&&length(o.pt,pt)<2.35):null
    if(offer){
      if(!free||length(pt,offer.pt)>3.1){leave();return}
      if(fade){
        const elapsed=g.time-fade
        ui('late').style.opacity=String(Math.max(0,Math.min(1,elapsed/.65,(4-elapsed)/.65)))
        if(elapsed>4){const name=offer.name;leave();g.notify(name+'   ·   “See you around.”',2.7)}
      }
    }else if(free&&current===lanes[2]&&g.time>cool&&!g.menuOpen){
      const nearest=hosts.filter(o=>!asked.has(o)&&length(o.pt,pt)<2.8)
        .sort((a,b)=>length(pt,a.pt)-length(pt,b.pt))[0]
      if(nearest)invite(nearest)
    }
    const mission=ui('mission')
    mission.hidden=!!(won||offer||p.armed||g.action.level||room&&!room.social||g.place.busy||current===lanes[2]||g.ride)
    ui('call').hidden=g.time>callUntil||!callUntil||mission.hidden
    if(mission.hidden)return
    const next=records&1?1:0
    const local=current&&!(records&(1<<current.id))
    const goal=ready()?(room?'W + D to Raj’s booth   ·   F to confront':'L   After Hours   /   Confront Raj'):
      local?(stall&&clue(stall)?'F   '+stall.name+'   /   Collect evidence':'First gold sign on the right   /   '+stalls[current.id*12].name):
      lanes[next].key+'   '+lanes[next].name+'   /   Collect evidence'
    if(ui('objective').textContent!==goal)ui('objective').textContent=goal
    const title='End Raj’s racket    /    '+(records===3?2:records?1:0)+' of 2'
    if(ui('chapter').textContent!==title)ui('chapter').textContent=title
  }
  return {interaction,finish,update,answer,reset,restore,camera,get portraitYaw(){return portraitYaw()},get state(){return {records,won}},get ready(){return ready()},
    get busy(){return !!offer},get guest(){return offer},get current(){return current}}
}
