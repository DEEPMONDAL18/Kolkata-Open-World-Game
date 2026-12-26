import {motorcycle,busDetails,polish} from './coachwork.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {masonry} from './stone.js'
import {makeCab} from './parked.js'
import {label,mesh,group,box} from './props.js'

export const specs={
  taxi:['Ambassador taxi',4.35,1.77,24,5.2,2.56],
  car:['Hatchback',3.94,1.75,32,7.25,2.41],
  scooter:['Gold roadster',1.98,.69,26,7.9,1.38],
  sport:['Blue sport bike',2.02,.702,34,9,1.4],
  auto:['Auto-rickshaw',2.74,1.39,18,4.8,1.69],
  bus:['City bus',9.6,2.37,20,3.4,5.63],
  truck:['Goods truck',6.9,2.23,21,3.9,3.91],
  tram:['Maidan tram',13,2.43,12,2,7]
}
const cache=new Map()
const metal=0xb8b9ae,black=0x181e24,glass=0x263a49,gold=0xffbc20,white=0xe3e1d6
const colours=[0xd6d5d1,0x923533,0x346281,0xbdb9b4,0xf7f5ed,0x2d3644]
function construct(kind,paint){
  const g=new T.Group(),[name,L,W]=specs[kind]
  const m=masonry(),{place,box:B,drum:D}=m
  const slab=(c,x,y,z,w,h,d,r=.06,rx=0)=>place(new RoundedBoxGeometry(w,h,d,2,r),x,y,z,c,0,rx)
  function axle(y,z,x,r,side=1){
    const disc=(a,b,c,d)=>place(new T.CylinderGeometry(b,b,c,18),a,y,z,d,0,0,Math.PI/2)
    disc(x,r,.183,black);disc(x+side*.088,r*.615,.041,metal);disc(x+side*.11,r*.32,.023,0x545e64)
    for(let n=0;n<5;n++){
      const a=n*Math.PI*.4
      B(x+side*.131,y+Math.sin(a)*r*.43,z+Math.cos(a)*r*.43,.011,.043,.046,black)
    }
  }
  if(kind==='car'){
    slab(paint,0,.627,0,1.72,.71,3.88,.228)
    slab(glass,0,1.106,-.23,1.54,.65,2.68,.236)
    slab(paint,0,1.463,-.29,1.49,.104,2.16,.072)
    slab(glass,0,1.16,.984,1.39,.105,1.08,.049,.686)
    slab(paint,0,.939,1.455,1.63,.158,.966,.075,.072)
    for(const s of [-1,1]){
      slab(paint,s*.697,1.182,1,.087,.096,.95,.025,.718)
      B(s*.753,1.18,-.21,.061,.527,.123,black)
      B(s*.765,1.164,-1.231,.068,.57,.216,paint,0,-.355)
      for(const z of [-.94,.045])B(s*.86,.831,z,.028,.033,.195,metal)
      slab(paint,s*.862,1.076,.725,.24,.108,.164,.049)
      slab(0xfaead0,s*.578,.827,1.896,.49,.156,.104,.039)
      slab(0xb22117,s*.661,.852,-1.902,.256,.281,.11,.04)
      for(const z of [-1.236,1.236])axle(.307,z,s*.789,.312,s)
    }
    B(0,.584,1.944,1.08,.239,.033,black)
    B(0,.49,-1.931,1.52,.125,.05,black)
    for(let j=0;j<4;j++)B(0,.52+j*.05,1.978,1,.013,.02,metal)
  }else if(kind==='auto'){
    const green=0x008f58
    slab(green,0,.586,-.213,1.34,.536,2.08,.16)
    slab(green,0,.716,.811,1.27,.634,.594,.21)
    slab(gold,0,1.75,-.19,1.46,.266,2.18,.124)
    slab(gold,0,1.25,-1.13,1.41,1.171,.246,.121)
    slab(black,0,1.332,-1.252,.824,.34,.034,.035)
    for(const z of [-.71,.14]){slab(black,0,.784,z,1.16,.152,.56);slab(black,0,1.002,z-.209,1.13,.48,.13)}
    for(const s of [-1,1]){
      axle(.241,-.756,s*.614,.246,s)
      B(s*.571,1.332,.883,.057,.789,.056,black,0,-.22)
      B(s*.675,1.18,-.205,.067,.962,.067,gold)
      B(s*.476,.765,1.103,.184,.143,.043,white)
      B(s*.489,.63,-1.251,.119,.263,.086,0xaa2017)
      B(s*.652,.852,-.681,.076,.137,.94,gold)
      B(s*.677,1.15,.946,.18,.133,.073,black)
    }
    B(0,1.024,.945,1.18,.091,.16,gold)
    B(0,1.28,.913,.033,.65,.036,black,0,-.23)
    axle(.245,1.01,0,.254)
    slab(green,0,.492,1.103,.313,.155,.54)
    const windowMat=new T.MeshPhongMaterial({color:0x536469,transparent:true,opacity:.48,side:T.DoubleSide,shininess:68})
    mesh(g,new T.PlaneGeometry(1.13,.666),windowMat,0,1.327,.897).rotation.x=-.22
    for(const s of [-1,1]){
      B(s*.677,1.064,-.23,.04,.034,1.49,metal)
      B(s*.667,.613,-.54,.029,.084,1.18,white)
      B(s*.477,.798,1.136,.17,.096,.023,0xff7312)
      B(s*.166,1.222,.948,.306,.023,.027,black,0,0,.33)
    }
    B(0,.675,1.113,1.079,.076,.026,white)
    slab(black,0,.858,1.145,.195,.423,.121)
    place(new T.CylinderGeometry(.127,.127,.081,20),0,.602,1.226,metal,0,1.57)
    place(new T.CylinderGeometry(.106,.106,.09,20),0,.603,1.239,white,0,1.57)
  }else if(kind==='scooter'||kind==='sport'){
    motorcycle(m,slab,kind==='sport')
  }else{
    const tram=kind==='tram',truck=kind==='truck',c=tram?0x2e6751:truck?0x398b91:0x0b90bb
    const l=L*.5,w=W*.5
    slab(c,0,.783,0,W,.872,L,.13)
    if(truck){
      slab(c,0,1.69,l-1,W,2.2,2,.144)
      B(0,1.92,-1,W,2.08,L-2.14,0xb65e37)
      for(let j=0;j<15;j++)for(const s of [-1,1])B(s*w,2,-l+.3+j*.284,.056,2,.064,0xd57b46)
    }else{
      slab(tram?white:c,0,2.046,0,W-.02,1.91,L-.064,.116)
      slab(c,0,3.041,0,W+.025,.215,L,.097)
      for(const s of [-1,1]){
        B(s*w,1.33,0,.04,.33,L-.08,tram?creamTint():gold)
        B(s*w,2.63,0,.05,.11,L-.06,c)
        const n=tram?12:9
        for(let j=0;j<n;j++){
          const z=-l+(j+.5)*L/n
          B(w*s,2.091,z,.046,1.01,L/n-.114,glass)
          B(w*s,2.39,z,.067,.033,L/n-.085,metal)
          if(j%3!==1)B(w*s,1.69,z,.064,.053,L/n-.14,metal)
        }
        if(tram&&s===1)for(const z of [-l+1.44,l-2.61]){
          B(w*s,1.558,z,.09,2.19,.932,black)
          B(w*s,1.54,z,.1,2.01,.046,metal)
        }
      }
      if(!tram)busDetails(g,m,slab,w,l)
      if(tram){
        B(0,3.254,0,.84,.175,1.65,black)
        for(const s of [-1,1])B(0,4.27,s*.86,.061,2.86,.052,black,0,s*.724)
        B(0,5.33,0,.89,.056,3.67,black)
      }
    }
    for(const s of [-1,1]){
      if(!truck||s===1){
        B(0,2.017,l*s,W-.26,.885,.054,glass)
        B(0,2.017,(l+.04)*s,.059,.9,.066,metal)
        label(g,tram?'MAIDAN   •   ময়দান':truck?'GOODS':'PARK STREET   •   ধর্মতলা',0,2.666,(l+.053)*s,W-.24,.313,s===1?0:Math.PI,'#192128','#ffcd68')
      }
      for(const a of [-1,1]){
        B(a*(w-.268),.942,l*s,.291,.178,.073,s>0?white:0xc82415)
        axle(tram?.29:.411,s*specs[kind][5]*.5,a*(w-.035),tram?.29:.409,a)
      }
      B(0,.558,l*s,W,.16,.095,black)
    }
  }
  if(!['sport','scooter'].includes(kind))for(const s of [-1,1])label(g,'WB  04  '+(kind==='auto'?'2607':'7853'),0,kind==='auto'?.596:.687,(L*.5+(kind==='auto'?-.08:.056))*s,.453,.12,s>0?0:Math.PI,kind==='car'?'#f7f7eb':'#ffc124','#151717')
  const body=m.finish();body.castShadow=false
  body.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.398,metalness:.215})
  g.add(body)
  return g
}
function creamTint(){return 0xf3e3b2}
export function vehicle(kind,variant=0){
  const key=kind==='car'?kind+(variant%6):kind
  if(!cache.has(key)){
    const car=kind==='taxi'?makeCab():construct(kind,colours[variant%6])
    if(kind!=='taxi'){
      const [,l,w]=specs[kind]
      const c=document.createElement('canvas');c.width=c.height=64
      const ctx=c.getContext('2d');ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillRect(8,6,48,52)
      const shade=mesh(car,new T.PlaneGeometry(w*1.55,l*1.23),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.66,depthWrite:false}),0,.021,0)
      shade.rotation.x=-Math.PI/2
    }
    polish(car)
    cache.set(key,car)
  }
  return cache.get(key).clone()
}
