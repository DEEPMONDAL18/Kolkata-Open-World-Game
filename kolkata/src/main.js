import './style.css'
import {margin} from './extent.js'
import {journal} from './journal.js'
import {gameplay} from './play.js'
import {createScene,animate} from './scene.js'
import {loadArt} from './art.js'
import {city} from './city.js'
import {places} from './places.js'
import {avatar} from './avatar.js'
import {Player} from './player.js'
import {length} from './geo.js'

const ui=id=>document.getElementById(id)
const keys=new Set()
function start(engine,world,art){
  const player=new Player(world.index)
  const hero=avatar(engine.scene,art.lead,true)
  const game=gameplay(engine,world,player,hero)
  game.jump=visit
  const book=journal(game)
  const tips=ui('tips'),walkTips=tips.innerHTML
  let transport=''
  function pause(){
    release()
    panel(null)
    book.toggle()
  }
  ui('open-map').onclick=pause
  ui('lookout').onclick=game.lookout.close
  for(const [id,code] of [['club-yes','Enter'],['club-no','KeyX'],['deal-buy','Enter'],['deal-leave','KeyX'],['expose','KeyI']]){
    ui(id).onclick=()=>{if(!book.paused&&!active)game.place.room?.social?.press(code)}
  }
  for(const [j,id] of ['dish-0','dish-1','dish-2','meal-cancel'].entries()){
    ui(id).onclick=()=>{if(!book.paused)game.press(j===3?'KeyX':'Digit'+(j+1))}
  }
  const canvas=engine.renderer.domElement
  const menu=[['gear','settings'],['places','destinations']]
  // Save power after a few quiet seconds. Restore full speed on the next input.
  let lastInput=performance.now()
  const wake=()=>{lastInput=performance.now()}
  for(const event of ['keydown','pointerdown','wheel','focus'])window.addEventListener(event,wake,{passive:true})
  let active=null, previous=0,frames=0, nextStreet=0,drag=null
  function panel(id){
    active=active===id?null:id
    game.menuOpen=!!active
    keys.clear()
    for(const [button,section] of menu){
      ui(section).hidden=active!==section
      ui(button).setAttribute('aria-expanded',String(active===section))
    }
  }
  for(const [button,section] of menu)ui(button).onclick=()=>panel(section)
  function visit(i){
    game.reset()
    book.travel()
    player.visit(i)
    if(i===15)game.fleet.shuttle()
    player.boom=undefined
    nextStreet=previous=0
    frames=0
    panel(null)
  }
  places.forEach(({name},i)=>{
    const button=document.createElement('button'),num=document.createElement('kbd')
    num.textContent=i<10?(i+1)%10:places[i].key||(i===17?"L":"•")
    button.append(num,name)
    button.onclick=()=>visit(i)
    ui('destinations').append(button)
  })
  const options=[...ui('quality').children]
  function quality(mode){
    if(!['low','medium','high'].includes(mode))mode='medium'
    world.configure(mode)
    options.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.toLowerCase()===mode)))
    try{localStorage.setItem('kolkata-quality',mode)}catch{}
  }
  let saved
  try{saved=localStorage.getItem('kolkata-quality')}catch{}
  quality(saved)
  for(const btn of options)btn.onclick=()=>quality(btn.textContent.toLowerCase())
  function release(){keys.clear();drag=null}
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',()=>{release();frames=previous=0;game.sound.pause(document.hidden||book.paused)})
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    const code=e.code
    if(game.story.busy&&code!=='KeyU'){
      e.preventDefault();release()
      if(!e.repeat)game.story.answer(code==='Enter'&&e.target===ui('decline')?'KeyX':code)
      return
    }
    if(!book.paused&&!active&&game.place.room?.service?.busy&&code!=='KeyU'){
      if(['Tab','Enter','Space'].includes(code)&&!e.repeat)return
      e.preventDefault()
      if(!e.repeat)game.press(code)
      return
    }
    if(!book.paused&&!active&&game.place.room?.social?.busy){
      if(code==='Escape'||code==='KeyX'||code==='Enter'||code==='KeyI'&&game.place.room.social.state==='trade'){
        e.preventDefault()
        if(!e.repeat)game.place.room.social.press(code==='Enter'&&[ui('club-no'),ui('deal-leave')].includes(e.target)?'KeyX':code==='Enter'&&e.target===ui('expose')?'KeyI':code)
        return
      }
      if(['ask','private','trade'].includes(game.place.room.social.state)&&code!=='KeyU')return
    }
    if(game.lookout.active&&(code==='Escape'||code==='KeyK')){
      e.preventDefault();game.lookout.close();return
    }
    if(code==='Escape'||code==='KeyK'){
      e.preventDefault()
      if(!e.repeat){
        if(code==='Escape'&&active)panel(null)
        else pause()
      }
      return
    }
    if(book.paused)return
    if(code==='KeyN'||code==='KeyU'){
      if(!e.repeat)game.sound.change(code)
      return
    }
    if(code==='KeyG'&&!e.repeat){panel('settings');return}
    if(code==='KeyH'&&!e.repeat){ui('tips').hidden=!ui('tips').hidden;return}
    if(/^Digit[0-9]$/.test(code)||code==='KeyR'){
      if(!e.repeat)visit(code==='KeyR'?0:(Number(code.slice(5))+9)%10)
      return
    }
    if(active)return
    if(code==='KeyW'||code==='KeyF'||code==='KeyJ')game.sound.activate()
    if(code==='KeyC'&&!e.repeat){player.portrait=!player.portrait;player.boom=undefined}
    if(code==='Space'||code.startsWith('Arrow'))e.preventDefault()
    if(!e.repeat)game.press(code)
    keys.add(code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  canvas.addEventListener('pointerdown',e=>{
    if(game.story.busy||game.place.room?.social?.state==='trade')return
    if(active)panel(null)
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return
    wake()
    if(game.lookout.active)game.lookout.drag(e.clientX-drag.x,e.clientY-drag.y)
    else {
      player.yaw-=(e.clientX-drag.x)*.005
      player.tilt((e.clientY-drag.y)*.004)
    }
    drag.x=e.clientX;drag.y=e.clientY
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    if(game.lookout.active)return game.lookout.drag(0,e.deltaY*.6)
    player.distance=Math.max(1.49,Math.min(6.75,player.distance+e.deltaY*.004))
  },{passive:false})

  function identify(){
    const p=[player.x,player.z]
    const place=places.filter(place=>length(p,place.at)<21).sort((a,b)=>length(a.at,p)-length(b.at,p))[0]
    const road=world.index.road(p,r=>!!r.name)
    ui('road').textContent=game.place.title || game.story.current?.name || place?.name || (road?.dist<23?road.r.name:'Kolkata')
  }
  const compass=['S','SE','E','NE','N','NW','W','SW']
  animate((dt,time)=>{
    if(book.paused){frames=previous=0;return}
    const steps=Math.ceil(dt*90)
    for(let j=0;j<steps;j++)game.step(keys,dt/steps)
    game.update(dt,game.time+dt,keys)
    if(game.story.busy)release()
    book.update()
    const kind=game.place.room?.social?'club':game.ride?.kind||''
    if(transport!==kind){
      transport=kind
      const driver=kind==='tram'?'': '<span><kbd>WASD</kbd> Drive</span><span><kbd>Space</kbd> Brake</span><span><kbd>B</kbd> Horn</span>'
      tips.innerHTML=kind==='club'?'<span><kbd>W+D</kbd> Raj · pistol</span><span><kbd>W</kbd> Dance floor</span><span><kbd>S</kbd> To the exit</span><span><kbd>U</kbd> Sound</span>':kind? driver+'<span><kbd>N</kbd> Radio</span><span><kbd>E</kbd> Exit</span>':walkTips
    }
    if(time>=nextStreet){
      identify()
      ui('edge').hidden=!!game.place.room||(!player.edge&&margin(player.x,player.z)>27)
      const dir=Math.round(player.yaw*4/Math.PI)
      ui('dir').textContent=compass[(dir%8+8)%8]
      nextStreet=time+.16
    }
    if(!previous)previous=time
    else frames++
    if(time-previous>=.75){
      const fps=Math.round(frames/(time-previous))
      ui('fps').textContent=fps
      document.querySelector('.stat i').style.background=fps<30?'#ffbc42':'#87e8ad'
      previous=time
      frames=0
    }
    if(!ui('load').hidden){
      ui('hud').hidden=false
      ui('load').hidden=true
    }
  },()=>!(player.speed>.02||player.strike||game.action.level) && !game.ride && !game.lookout.active && !game.place.busy && !drag && !keys.size && player.y===0 && performance.now()-lastInput>6000)
}
async function init(){
  const response=await fetch('/data/kolkata.json')
  if(!response.ok)throw Error('The local map is missing.')
  const engine=createScene()
  const [data,art]=await Promise.all([response.json(),loadArt()])
  const world=city(engine,data,art)
  start(engine,world,art)
}
init().catch(error=>{
  console.error(error)
  ui('load').querySelector('span').textContent='Could not open the 3D view. Check that the local server is running and reload in Chrome or Safari. '+error.message
})
