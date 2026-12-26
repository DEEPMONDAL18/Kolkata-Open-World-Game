import * as T from 'three'
import {masonry} from './stone.js'
import {roomLabel as label} from './props.js'

const white=0xfff4dd,gold=0xc8823a,steel=0xbcc5c9,green=0x6f953d
const drink=t=>/tea|coffee|chai$|cooler|lassi|chaas|soda|thandai|espresso|milk|brew|latte|cappuccino/i.test(t)
function dish(title){
  const m=masonry(),{box:B,drum:D,dome}=m
  D(0,.009,0,.165,.017,white,.18,18)
  if(drink(title)){
    D(0,.092,0,.059,.16,white,.082,16)
    D(0,.175,0,.075,.006,0x7f4729)
    m.place(new T.TorusGeometry(.04,.009,5,14),.075,.102,0,white)
  }else if(/pizza|waffle|pancake|toast/i.test(title)){
    D(0,.041,0,.156,.045,gold,.154)
    D(0,.065,0,.137,.009,0xffda80)
    for(let j=0;j<9;j++)D(Math.cos(7*j)*.108,.076,Math.sin(7*j)*.111,.019,.01,j%3?0xb43721:green)
  }else if(/burger|sandwich|sub$|croissant/.test(title)){
    ;[gold,0x754029,green,0xd93c23,0xffbe55].forEach((c,i)=>D(0,.036+.023*i,0,.108,.023,c,.118,16))
    dome(0,.136,0,.114,.066,gold)
  }else if(/chelo/i.test(title)){
    dome(-.05,.021,0,.093,.064,0xffedb0)
    D(-.046,.081,0,.069,.011,white)
    dome(-.049,.088,.009,.031,.019,0xffa21a)
    dome(-.046,.026,.121,.036,.047,0xcb3520)
    for(const x of [.051,.103]){
      B(x,.045,0,.006,.008,.24,steel)
      for(let j=-2;j<=2;j++)B(x,.053,j*.04,.047,.051,.037,j===1?green:0x854325,.15*j)
    }
  }else if(/roll|kebab|skewer|dosa|taco|burrito/i.test(title)){
    for(const s of [-1,1])m.place(new T.CylinderGeometry(.044,.044,.238,12),s*.052,.068,0,/kebab|skewer/i.test(title)?0x934b26:0xe9ae6d,0,Math.PI/2)
    D(0,.046,-.126,.039,.045,green)
  }else if(/scoop|sandesh|ball|rasgulla|momo|patty|patties|doi|sundae|custard|tukda/i.test(title)){
    for(let i=0;i<5;i++)dome(Math.cos(i*1.257)*.09,.023,Math.sin(i*1.257)*.09,.053,.071,
      /chocolate|rum/i.test(title)?0x61391e:/mango|patties/i.test(title)?gold:white)
  }else{
    dome(-.049,.023,0,.097,.064,0xffeba3)
    for(let j=0;j<9;j++)B(.068+Math.cos(j*3)*.042,.049+j*.004,.085*Math.sin(j*5),.058,.047,.068,j%3?0x9c4827:green,j)
    D(-.038,.042,.109,.036,.044,0xa85331)
  }
  const obj=m.finish();obj.material.userData.local=true
  return obj
}
export function diningDetails(scene,m,v,w,d,table,host,server){
  const {box:B,drum:D}=m,{kind:k,accent:a,items}=v
  const sign=label(scene,'YOUR TABLE',table.x,1.073,table.z,.48,.143,Math.PI,'#27392d')
  const t=table.z,serviceX=table.x-1.06
  const food=items.map(o=>dish(o.title))
  for(const f of food){scene.add(f);f.visible=false}
  for(const s of [-1,1]){
    const x=s*(w-1.04)
    for(const z of [-d+.48,d-2.5]){
      D(x,.327,z,.206,.639,a,.329)
      for(let j=-3;j<=3;j++)B(x+j*.078,.96,z+.073*(j%3),.128,.87,.088,j%2?0x386347:0x567735,0,.17*j,-.084*j)
    }
  }
  if(k==='stage'){
    const x=-w+2.12,z=d-3.13
    B(x,.214,z,3.644,.429,2.23,0x42251c)
    for(let j=-9;j<=9;j++)D(x+j*.188,2.13,z+.97,.126,3.399,j%2?0x682736:0x8b3850)
    m.place(new T.CylinderGeometry(.393,.394,.488,18),x,.864,z,0x296c68,0,Math.PI*.5)
    for(const s of [-1,1]){
      D(x+.61*s,.941,z,.036,1,steel);D(x+.61*s,1.462,z,.289,.022,gold)
      D(x+.319*s,1.225,z-.16,.204,.24,0x337e77)
    }
    B(x+1.09,1.192,z-.58,1.29,.11,.47,0x231c26)
    for(let i=0;i<16;i++)B(x+.5+i*.08,1.252,z-.662,.072,.024,.254,white)
    label(scene,'TRINCAS',x,2.691,z+.794,2.4,.471,Math.PI,'#641e34')
  }
  if(k==='pastry'){
    for(const y of [3.13,3.38,3.67])D(0,y,0,.46+(y-3),.036,gold)
    for(let j=0;j<18;j++)D(Math.cos(j*.349)*.767,3.38,Math.sin(j*.349)*.767,.047,.46,0xfff2bb,.041,6)
    D(0,4,0,.046,.923,gold)
  }
  if(['roll','snack','waffle','fried','taco','burger','momo','noodle','dhaba','pizza'].includes(k)){
    B(-1.48,1.259,d-1.499,1.76,.162,.689,0x2b2627)
    for(let j=-1;j<=1;j++){
      const x=-1.465+j*.53
      D(x,1.355,d-1.51,.217,.035,0x3c3939)
      if(k==='momo')for(let h=0;h<3;h++)D(x,1.445+h*.137,d-1.51,.193,.131,gold)
      else for(let h=-1;h<=1;h++)B(x+.096*h,1.399,d-1.51,.071,.062,.255,0xd68d3f,.217)
    }
    B(-1.495,2.492,d-1.46,1.933,.316,.838,steel)
  }
  if(['dairy','pastry','sweet','ice','sub'].includes(k)){
    for(let i=-4;i<=4;i++){
      const x=i*.47
      B(x,1.24,d-1.595,.434,.087,.651,steel)
      for(let h=0;h<6;h++)m.dome(x+.136*(h%3-1),1.281,d-1.71+Math.floor(h/3)*.204,.067,.086,[gold,white,0x793e32,0xe89398][(i+5)%4])
    }
    B(0,1.657,d-1.5,4.46,.042,.95,steel)
    for(const x of [-2.14,0,2.14])B(x,1.402,d-1.965,.044,.48,.044,steel)
    const pane=new T.Mesh(new T.BoxGeometry(4.34,.468,.019),new T.MeshPhongMaterial({color:0xbde6ff,opacity:.14,transparent:true,depthWrite:false}))
    pane.material.userData.local=true;pane.position.set(0,1.419,d-1.962);scene.add(pane)
  }else{
    D(1.574,1.49,d-1.488,.218,.553,steel,.251)
    for(let j=0;j<5;j++)D(.25+.218*j,1.272,d-1.586,.065,.14,white,.075,9)
    if(k==='coffee'){B(1.594,1.431,d-1.461,1.079,.467,.672,0x333633);B(1.594,1.566,d-1.817,1.081,.123,.07,steel)}
  }
  const start=[...server]
  let state='free',timer=0,index=-1,pre,selected,paid=false
  const panel=document.getElementById('meal')
  function set(next){
    state=next;timer=0;panel.hidden=next!=='menu'
    document.getElementById('hud').inert=next==='menu'
  }
  function reset(g){
    if(pre)Object.assign(g.player,pre)
    pre=null;g.player.boom=undefined;g.player.seat=0;g.player.bite=0;g.player.sipping=false
    server.splice(0,server.length,...start)
    sign.visible=true
    for(const f of food){f.visible=false;f.scale.setScalar(1)}
    paid=false;set('free')
  }
  function seat(g){
    const p=g.player
    if(p.y>0||p.strike>0)return
    pre={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,facing:p.facing,distance:p.distance,portrait:p.portrait}
    Object.assign(p,{speed:0,vx:0,vz:0,portrait:false})
    sign.visible=false;set('sitting')
  }
  function showMenu(g){
    set('menu')
    document.getElementById('menu-title').textContent=v.name
    document.getElementById('menu-credit').textContent='Wallet   ₹'+g.wallet.balance
    items.forEach(({title,price},i)=>{
      const btn=document.getElementById('dish-'+i)
      btn.textContent=(i+1)+'    '+title+'    ·    ₹'+price
      btn.disabled=price>g.wallet.balance
    })
  }
  function press(g,code){
    if(state==='free'||state==='welcomed')return false
    if(['Escape','KeyX'].includes(code)&&!['bill','eating'].includes(state)){reset(g);return true}
    if(state==='menu'&&/^Digit[123]$/.test(code)){
      const j=Number(code[5])-1
      if(g.wallet.balance<items[j].price)return true
      index=j;selected=food[j];selected.visible=true
      set('bringing');return true
    }
    return code!=='KeyF'
  }
  function interaction(g){
    const p=g.player
    if(state==='free'||state==='welcomed'){
      if(p.z< -d+2.05)return null
      if(state==='free')return {text:'Meet the host',run:()=>{set('welcomed');g.notify('Welcome to '+v.name+'  ·  Your table is on the left.',1.65)}}
      return {text:'Sit at your table',run:()=>seat(g)}
    }
    if(state==='served')return {text:(drink(items[index].title)?'Drink':'Eat')+'   ·   '+items[index].title,run:()=>set('eating')}
    if(state==='bill')return {text:'Pay ₹'+items[index].price,run:()=>{
      if(paid||!g.wallet.pay(items[index].price))return
      paid=true
      const message='Paid ₹'+items[index].price+'   ·   ₹'+g.wallet.balance+' remaining'
      reset(g);g.notify(message,2.5)
    }}
    return {text:state==='bringing'?'Your order is on its way':state==='eating'?'Enjoy your meal':''}
  }
  function update(g,dt){
    timer+=dt
    const p=g.player,u=Math.min(1,timer/.84)
    if(state==='sitting'){
      const f=u*u*(3-2*u)
      const aisle=Math.max(0,(f-.42)/.58)
      p.x=pre.x+(table.x-pre.x)*aisle;p.z=pre.z+(t-.893-pre.z)*Math.min(1,f/.44)
      p.yaw=pre.yaw+Math.atan2(Math.sin(1.184-pre.yaw),Math.cos(1.184-pre.yaw))*f
      p.pitch=pre.pitch+(.29-pre.pitch)*f;p.distance=2.34
      p.facing=pre.facing+Math.atan2(Math.sin(-pre.facing),Math.cos(-pre.facing))*f
      p.seat=aisle
      if(u===1)showMenu(g)
    }
    if(state==='bringing'){
      const f=Math.min(1,timer/2.7),reach=Math.min(1,Math.max(0,(timer-2.7)/.69))
      server[0]=start[0]+(serviceX-start[0])*f;server[1]=start[1]+(t-start[1])*f
      server[2]=Math.PI-Math.PI*.5*f**5;server[3]=f<1?.94:0
      selected.position.set(server[0]+.305+.755*reach,1.069-.181*reach,server[1]-.346)
      if(reach===1)set('served')
    }
    if(state==='eating'){
      p.sipping=drink(items[index].title)
      selected.visible=!p.sipping
      p.bite=Math.sin(Math.PI*Math.min(timer/3.6*3%1,1))
      selected.scale.setScalar(Math.max(.13,1-Math.floor(timer/1.2)*.287))
      if(timer>=3.6){selected.visible=false;selected.scale.setScalar(1);p.bite=0;p.sipping=false;set('bill')}
    }
  }
  return {interaction,update,press,reset,get state(){return state},get busy(){return !['free','welcomed'].includes(state)}}
}
