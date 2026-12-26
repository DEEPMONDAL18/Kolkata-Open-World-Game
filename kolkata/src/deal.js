import {booth} from './raj.js'

export const pistolPrice=300,ammoPrice=50,pack=12,capacity=48
const ui=id=>document.getElementById(id)
export function dealer(g){
  const p=g.player,dialog=ui('deal')
  const closeEnough=()=>Math.hypot(p.x-booth.x,p.z-booth.z)<1.67
  const offer=()=>g.action.gun.owned?ammoPrice:pistolPrice
  function show(){
    const {owned,ammo}=g.action.gun,price=offer(),credit=g.wallet.balance
    const full=ammo>capacity-pack
    ui('deal-line').textContent=owned?'“Back already? I’ve got another box.”':'“You came for the music? Or the pistol?”'
    ui('expose').hidden=!g.story?.ready
    if(g.story?.ready)ui('deal-line').textContent='“Those shopkeepers pay me for protection. Give me the records and I’ll pay you double.”'
    else if(g.story?.state.won)ui('deal-line').textContent='“The papers printed everything. My collectors are out. You win.”'
    else if(g.story)ui('deal-line').textContent='“Every shop in those colonies pays me. You’re here to buy something, I hope.”'
    ui('deal-item').textContent=owned?'Ammunition':'Pistol'
    ui('deal-count').textContent=owned?'12 rounds  ·  '+ammo+' carried':'Includes 12 rounds'
    ui('deal-cost').textContent='₹'+price
    ui('deal-funds').textContent=full?'No room for another box':credit<price?'Short by ₹'+(price-credit)+'  ·  Take a job with K':'Wallet  ₹'+credit+'   /   After purchase  ₹'+(credit-price)
    ui('deal-buy').disabled=full||credit<price
    dialog.hidden=false
  }
  function buy(){
    if(!closeEnough()||g.action.gun.ammo>capacity-pack)return false
    const price=offer()
    if(!g.wallet.pay(price))return false
    g.action.gun.supply()
    g.notify('Pistol   ·   '+g.action.gun.ammo+' rounds   ·   ₹'+g.wallet.balance+' left   ·   Z to draw outside',3.8)
    return true
  }
  function camera(cam){
    const a=booth.yaw+.21,s=Math.sin(a),c=Math.cos(a)
    const compact=window.innerWidth<=760||cam.aspect<1.08
    const d=compact?1.17:.91,offset=compact?0:.19*d*cam.aspect
    const x=booth.x+c*offset,z=booth.z-s*offset
    cam.position.set(x+s*d,1.605,z+c*d)
    cam.lookAt(x,compact?1.247:1.358,z)
  }
  return {show,buy,camera,closeEnough,hide(){dialog.hidden=true}}
}
