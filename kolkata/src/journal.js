import {chart} from './chart.js'
import {places} from './places.js'
import {length} from './geo.js'
import {inBounds} from './player.js'

const jobs=[
  ['First fare',180,[0,7],'Take a passenger to Flurys in a yellow taxi.'],
  ['The book run',240,[8,4],'Collect an order at Oxford and deliver it to the college.'],
  ['Tea before the show',310,[7,9,12],'Pick up pastries at Flurys. Meet the band at Trincas and finish at Peter Cat.'],
  ['The missing sketchbook',460,[3,11,6],'Follow a trail of sketches from Allen Park to Maidan Metro and the Memorial.']
]
const ui=id=>document.getElementById(id)
const saveKey='kolkata-journey-1'
const safeRead=()=>{try{return JSON.parse(localStorage.getItem(saveKey))}catch{return null}}
export function journal(g){
  const p=g.player
  const small=ui('radar'),big=ui('chart'),panel=ui('journey')
  const pause=ui('open-map')
  let paused=false,goal=-1,job=-1,stage=0,money=500,done=0,prev=-1
  g.wallet={
    reward(amount){money+=amount},
    get balance(){return money},
    pay(amount){
      if(!Number.isFinite(amount)||amount<=0||amount>money)return false
      money-=amount
      return true
    }
  }
  let pin
  const target=()=>goal===places.length?pin:places[goal]
  const maps=chart(g,(id,pt)=>{
    if(job>=0){ui('itinerary').textContent='End the current job to set a different target.';return}
    if(id>=0)goal=id
    else {
      if(!inBounds(...pt))return
      const r=g.world.index.road(pt)
      pin={name:r?.r.name||'Map pin',at:r&&inBounds(...r.near)?r.near:pt};goal=places.length
    }
    draw()
  })
  ui('go-now').onclick=()=>{if(goal>=0&&goal<places.length&&job<0){g.jump(goal);toggle(false)}}
  function draw(){
    ui('balance').textContent='₹'+money+'   ·   '+done+' completed'
    ui('resume-save').disabled=!safeRead()
    ui('cancel-job').hidden=goal<0
    ui('cancel-job').textContent=job<0?'Clear destination':'End job'
    ui('go-now').hidden=goal<0||goal>=places.length||job>=0
    ui('itinerary').textContent=goal<0?'Click a landmark to travel or tap a street to set a route. Scroll to zoom and drag to move.':(job>=0?jobs[job][3]+' ':'')+'Target — '+target().name
    if(paused)maps.paint(big,target())
  }
  function toggle(value=!paused){
    paused=value;panel.hidden=!paused;pause.setAttribute('aria-expanded',String(paused))
    ui('nav').hidden=ui('right').hidden=paused;g.sound.pause(paused)
    if(paused){maps.reset();ui('resume').focus({preventScroll:true})}
    draw()
  }
  function cancel(){
    job=goal=-1;stage=0;draw()
  }
  function travel(){
    if(job>=0){cancel();g.notify('Fast travel ended the job')}
    else cancel()
  }
  function save(){
    if(g.place.room||g.fleet.driving||p.swimming||g.action.level||g.place.busy||p.y>0){
      ui('itinerary').textContent='Step onto a safe street on foot before saving.';return
    }
    try{
      localStorage.setItem(saveKey,JSON.stringify({x:p.x,z:p.z,yaw:p.yaw,ground:p.ground,money,job,stage,goal,done,pin,story:g.story?.state,gun:{owned:g.action.gun.owned,ammo:g.action.gun.ammo}}))
      draw();ui('itinerary').textContent='Saved on this browser.'
    }catch{ui('itinerary').textContent='This browser has disabled local saving.'}
  }
  function restore(){
    const data=safeRead()
    if(data&&!data.story&&data.goal===18&&data.pin)data.goal=places.length
    if(!data||!inBounds(data.x,data.z)||![data.x,data.z,data.yaw,data.money,data.done,data.ground].every(Number.isFinite)||
       !Number.isInteger(data.stage)||!Number.isInteger(data.goal)||!Number.isInteger(data.job)||
       (data.job!==-1&&jobs[data.job]?.[2][data.stage]!==data.goal)||
       (data.goal!==-1&&!places[data.goal]&&!(data.goal===places.length&&Array.isArray(data.pin?.at)&&inBounds(...data.pin.at)))){
      ui('itinerary').textContent='No valid save found in this browser.';return
    }
    g.jump(0)
    g.action.gun.restore(data.gun)
    g.story?.restore(data.story)
    p.boost=0
    ;({money,job,stage,goal,done,pin}=data)
    Object.assign(p,{x:data.x,z:data.z,ground:data.ground,yaw:data.yaw,facing:data.yaw})
    toggle(false);g.notify('Game restored')
  }
  function choose(i){
    if(g.place.room||g.action.level){ui('itinerary').textContent='Start on the street when the pursuit is over.';return}
    job=i;stage=0;goal=jobs[i][2][0];toggle(false)
    g.notify(jobs[i][3],4)
  }
  jobs.forEach(([name,amount],i)=>{
    const btn=document.createElement('button')
    btn.textContent=name+'   ·   ₹'+amount;btn.onclick=()=>choose(i);ui('jobs').append(btn)
  })
  ui('cancel-job').onclick=cancel;ui('save').onclick=save;ui('resume-save').onclick=restore;ui('resume').onclick=()=>toggle(false)
  function update(){
    if(g.time<prev+.09)return
    prev=g.time
    pause.hidden=!!g.place.room
    if(!pause.hidden)maps.paint(small,target())
    const tracker=ui('target')
    tracker.hidden=goal<0||!!g.place.room
    if(tracker.hidden)return
    const dist=length([p.x,p.z],target().at)
    const taxi=job===0&&g.ride?.kind!=='taxi'
    tracker.textContent=target().name+'   ·   '+Math.round(dist)+' m'+(taxi?'   ·   Take a taxi':'')
    if(dist>(job>=0?16:8)||taxi||g.action.level||p.swimming||p.speed>3)return
    if(job<0){g.notify('Arrived at '+target().name);cancel();return}
    const [name,pay,route]=jobs[job]
    if(++stage<route.length){goal=route[stage];g.notify('Next stop   ·   '+target().name)}
    else {money+=pay;done++;cancel();g.notify(name+' complete   ·   +₹'+pay,3.4)}
  }
  return {toggle,travel,update,get paused(){return paused}}
}
