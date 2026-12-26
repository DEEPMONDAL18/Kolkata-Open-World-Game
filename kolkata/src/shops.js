import * as T from 'three'
import {masonry} from './stone.js'
import {diningRoom} from './finishes.js'
import {profile} from './venue-data.js'
import {retail} from './displays.js'
import {diningDetails} from './table.js'
import {roomLabel as label,box} from './props.js'
import {combine} from './tailor.js'

const paper=0xffedcf,metal=0xc59b62
const css=color=>'#'+color.toString(16).padStart(6,'0')
export function makeShop(shop){
  const v=profile(shop),{kind:k,accent:a,name,seed,items}=v
  const scene=new T.Scene(),m=masonry(),{box:B,drum:D}=m,colliders=[]
  const peter=k==='peter',cake=k==='pastry',books=k==='books'
  const dark=['stage','peter','supper','lounge','awadh','china','kebab','grill','music'].includes(k)
  const kiosk=['roll','waffle','tea','ice','snack','momo','noodle','dairy'].includes(k)
  const w=peter?4.22:kiosk?4.12:k==='stage'?6.35:5.63+.16*(seed%5)
  const d=books||peter?8:kiosk?4.32:5.8+.29*(seed%4)
  const wood=dark?0x412521:books?0x8a4e2a:items?0x72523d:0x453732
  const tint=dark?0x975b4c:cake?0xf5dad2:[0xf0e2cd,0xe6eee9,0xe0d1bf,0xe5dbca][seed%4]
  const light=dark?0xffcd82:items?0xffedbc:0xeffaff
  const obstacle=(x,z,width,depth)=>colliders.push([x,z,width/2,depth/2])
  const neon=new T.MeshBasicMaterial({color:light});neon.userData.local=true
  scene.background=new T.Color(wood)
  const fill=new T.DirectionalLight(light,dark?1.14:1.61)
  fill.position.set(-3,6,-4)
  scene.add(new T.HemisphereLight(light,0xb18782,dark?1.41:2.18),fill)
  B(0,4.54,0,w*2,.16,d*2,dark?wood:paper)
  B(0,-.06,0,w*2,.12,2*d,wood)
  const cell=books?.54:cake?.67:1
  for(let j=0;j<2*d/cell;j++)for(let l=0;l<2*w/cell;l++){
    const u=Math.min(cell,2*w-l*cell),h=Math.min(cell,2*d-j*cell)
    const c=cake?(j+l)%2?0x28242a:paper:books?[0xa16d4e,0xb57858,0xac714d][(j+l)%3]:
      dark?(j+l)%2?0x764c37:0x684833:(j+l)%2?0xc8b6a6:0xdacebe
    B(-w+cell*l+u/2,.006,-d+cell*j+h/2,u*.994,.012,h*.994,c)
  }
  const people=[[.52,d-.68,Math.PI,0,items?'server':'clerk']],seated=[]
  const host=[peter?-.94:-1.26,-d+2.51,Math.PI*.714,0,'host'],server=[.586,d-2.51,Math.PI,0,'waiter']
  if(items)people.push(host,server)
  let table
  for(const s of [-1,1]){
    B(0,2.22,s*(d+.09),w*2+.28,4.5,.18,s>0?a:tint)
    B(s*(w+.09),2.22,0,.18,4.5,d*2,tint)
    B(s*(w-.067),.49,0,.134,.98,d*2,wood)
    B(s*(w-.106),1.016,0,.14,.074,d*2,metal)
    B(s*(w-.128),4.06,0,.27,.176,d*2,wood)
    box(scene,neon,s*(w-.16),4.162,0,.088,.03,d*2)
    if(!items){
      for(let j=0;j<4;j++)box(scene,neon,s*w*.5,4.422,(j-1.5)*d*.473,.451,.08,d*.36)
      if(k==='car'&&s>0)continue
      people.push([s*1.59,.204+(seed%4)*.412+s*1.38,s*1.44,0,'customer'])
      if((seed+s)%3)people.push([s*1.471,-d+2.051,s*.955,0,'customer'])
      continue
    }
    const n=peter?4:kiosk?2:3
    for(let j=0;j<n;j++){
      const x=s*(w-(kiosk?1.45:2.1)),z=peter?-6.2+j*3.1:kiosk?-2.55+j*2.682:-d+1.91+j*(d*2-5.51)/(n-1)
      const wall=s*(w-.097)
      B(wall,2.491,z,.136,2.309,2.294,wood)
      B(wall-s*.072,2.491,z,.048,2.128,2.123,k==='supper'?0x8a8783:dark?0x473231:0x7f9391)
      for(const t of [-1,1])B(wall-s*.128,2.49,z+t*.727,.059,2.129,.058,metal)
      if(k==='awadh'||k==='china')for(let b=-6;b<=6;b++)B(wall-s*.168,2.49,z+b*.148,.044,2.038,.021,metal)
      if(k==='stage'&&s===-1&&j===2){obstacle(x,d-3.13,3.7,2.24);continue}
      const mine=s===1&&j===1
      if(mine)table={x,z}
      const round=['pastry','coffee','tea','bistro','lounge'].includes(k)
      D(x,3.692,z,.015,1.526,metal)
      if(!peter){
        D(x,2.921,z,k==='china'?.294:.32,.344,dark?a:metal,k==='china'?.31:.107,16)
        box(scene,neon,x,2.738,z,.282,.047,.28)
      }
      if(round)D(x,.821,z,.684,.08,paper,.684,24)
      else B(x,.813,z,1.375,.095,1.208,wood)
      D(x,.417,z,.079,.803,metal);D(x,.071,z,.371,.094,wood)
      obstacle(x,z,1.485,2.358)
      for(const t of [-1,1]){
        B(x,.495,z+.902*t,.557,.109,.505,cake?0xbe8c58:a)
        B(x,.792,z+1.13*t,.551,.587,.079,a)
        for(const u of [-1,1]){
          B(x+.213*u,.229,z+.901*t,.046,.462,.405,wood)
          if(cake)for(let r=1;r<=3;r++)B(x+u*.064*r,.769,z+1.082*t,.027,.521,.031,metal)
        }
        D(x,.874,z+t*.356,.162,.017,0xfff8ef)
        D(x-.252,.93,z+t*.345,.044,.131,0xd8d3ae,.053,9)
        B(x+.205,.871,z+t*.377,.018,.011,.213,metal)
        if(mine||s===1&&j===0||t===1&&j%2===0)continue
        seated.push([x,z+.909*t,t<0?0:Math.PI])
        for(let l=0;l<4;l++)D(x+.062*Math.cos(l*1.571),.912,z+t*.355+.062*Math.sin(l*1.571),.05,.06,[0xa05628,0xeda94a,0x82923b,paper][l],.036,7)
      }
      if(k==='grill'||k==='thali'){
        B(x,.878,z,.677,.029,.279,0x423435)
        for(let f=-3;f<=3;f++)B(x+.081*f,.93,z,.011,.016,.302,metal)
      }else{
        D(x-.339,.959,z,.047,.194,metal)
        D(x-.339,1.082,z,.114,.137,a,.063)
      }
    }
  }
  if(peter)diningRoom(scene,m,w,d)
  const desk=1.47*w
  B(0,.55,d-1.507,desk,1.1,.91,a)
  B(0,1.143,d-1.507,desk+.066,.099,.993,wood)
  B(0,.241,d-1.978,desk,.111,.06,metal)
  for(let j=0;j<12;j++)B((j-5.5)*desk/12,.629,d-1.975,.036,.664,.038,wood)
  obstacle(0,d-1.507,desk+.088,1.1)
  B(-desk*.39,1.433,d-1.57,.494,.37,.093,0x1b212b,0,-.18)
  D(-desk*.39,1.275,d-1.511,.049,.247,metal)
  if(people.length<3)people.push([-.187,-d+2.74,-1.1,0,'customer'])
  const service=items?diningDetails(scene,m,v,w,d,table,host,server):null
  if(!items)retail(scene,m,v,w,d,wood,obstacle)
  label(scene,name.toUpperCase(),0,3.481,d-.104,Math.min(w*1.69,Math.max(3.85,name.length*.419)),.78,Math.PI,css(a),new T.Color(a).g>.38?'#251a18':'#fff6e8')
  if(items)label(scene,items.map(o=>o.title).join('   •   '),0,2.896,d-.17,w*1.27,.343,Math.PI,'#302624')
  label(scene,'EXIT   •   বাইরে',0,2.916,-d+.092,2.21,.419,0)
  B(0,1.31,-d+.034,2.212,2.62,.141,wood)
  for(const s of [-1,1]){
    B(s*.51,1.561,-d+.124,.87,1.929,.061,0x8d9998)
    B(s*.132,1.231,-d+.202,.036,.431,.073,metal)
  }
  const glow=new T.PointLight(light,dark?24:16,8);glow.position.set(0,3.53,d-2.651);scene.add(glow)
  combine(scene)
  const fixtures=m.finish();fixtures.material.userData.local=true;scene.add(fixtures)
  const blocked=([x,z],r,_,cam)=>Math.abs(x)>w-r||Math.abs(z)>d-r||
    (!cam&&colliders.some(([a,b,u,h])=>Math.abs(x-a)<u+r&&Math.abs(z-b)<h+r))
  return {scene,blocked,service,start:[0,-d+1.58],floor:()=>peter?-.041:-.058,depth:d,people,seated,profile:v}
}
