import {dealer} from './deal.js'
// The dance invitation is separate from the club's shop.
// No consent or prior invitation persists across visits.
export const guest={name:'Mira',age:26,x:-1.28,z:-.6}
export function clubFloor(g){
  const p=g.player,shop=dealer(g)
  const byId=id=>document.getElementById(id)
  const choice=byId('club-choice'),veil=byId('club-fade')
  let state='free',elapsed=0
  const nearby=()=>Math.hypot(p.x-guest.x,p.z-guest.z)<2.32
  const onFloor=()=>p.z>=-3.16&&p.z<1.72
  function change(next){
    elapsed=0
    state=next
    byId('hud').inert=state==='ask'||state==='private'||state==='trade'
    if(state==='trade')shop.show()
    else shop.hide()
    choice.hidden=state!=='ask'
    veil.hidden=state!=='private'
    if(veil.style)veil.style.opacity='0'
    if(next!=='free')p.vx=p.vz=p.speed=0
    p.dancing=next==='duet'||next==='solo'
  }
  function reset(){
    change('free')
    p.danceWeight=0
  }
  function stop(){
    change('free')
    g.notify('Dance finished',1.2)
  }
  function press(code){
    if(state==='free')return false
    if(code==='KeyX'||code==='Escape'){
      change('free')
      g.notify('Back on the dance floor',1.3)
      return true
    }
    if(state==='trade'){
      if(code==='KeyI'&&g.story?.finish())change('free')
      else if(code==='Enter'&&shop.buy())change('free')
      return true
    }
    if(state==='ask'){
      if(code==='Enter'&&nearby())change('private')
      else if(code==='KeyF')stop()
      return true
    }
    if(state==='private')return true
    if(code==='KeyI'&&state==='duet'&&elapsed>1.8&&nearby()){
      change('ask')
      return true
    }
    return false
  }
  function interaction(){
    if(state==='ask'||state==='private'||state==='trade')return {text:''}
    if(state==='solo')return {text:'Stop dancing',run:stop}
    if(state==='duet')return {text:elapsed>1.8?'Stop dancing    ·    I   Ask for private time':'Stop dancing',run:stop}
    if(shop.closeEnough())return {text:g.story?.ready?'Confront Raj':'Talk to Raj  ·  '+(g.action.gun.owned?'Ammo':'Pistol'),run:()=>{
      if(!p.y&&!p.strike)change('trade')
    }}
    if(!onFloor())return null
    const pair=nearby()
    return {text:pair?'Dance with Mira  ·  26':'Dance solo',run:()=>{
      if(!p.y&&!p.strike)change(nearby()?'duet':'solo')
    }}
  }
  function update(dt){
    elapsed+=dt
    if(state==='free'||state==='trade')return
    if(!onFloor()||state!=='solo'&&!nearby()){reset();return}
    if(state!=='solo'){
      const yaw=Math.atan2(guest.x-p.x,guest.z-p.z)-p.facing
      p.facing+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-dt*7))
    }
    if(state==='private'){
      const t=Math.min(1,elapsed/.9,(4.6-elapsed)/.9)
      if(veil.style)veil.style.opacity=String(Math.max(0,t*t*(3-2*t)))
      if(elapsed>=4.6){
        reset()
        g.notify('Mira  ·  “I’m glad we had that time together.”',3)
      }
    }
  }
  return {interaction,update,press,reset,tradeCamera:shop.camera,get state(){return state},
    get busy(){return state!=='free'},
    get paired(){return state==='duet'||state==='ask'||state==='private'}}
}
