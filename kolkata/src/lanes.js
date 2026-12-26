import * as T from 'three'
import {masonry} from './stone.js'
import {label} from './props.js'
import {lanes,stalls} from './neighbourhoods.js'

const walls=[0xf5c993,0x88bfbf,0xe38b76,0xedcd68,0xb1c990,0xe6c0a2,0xb3c4d9]
const dyes=[0xb12f2a,0x007f79,0x2479a1,0xea8824,0x9c4269,0x428763]
const ebony=0x252327,cream=0xffe8bf,iron=0x362c2a,gold=0xffc573
function build(o){
  const root=new T.Group(),m=masonry(),light=masonry(),{box:b,drum:d}=m
  const velvet=o.id===2
  root.name=o.name;root.position.set(o.x,0,o.z);root.rotation.y=o.yaw
  b(0,.008,0,10.6,.094,30,velvet?0x402031:0x968774)
  for(let j=-15;j<15;j++){
    b(0,.056,j,9.6,.002,.018,0x524446)
    for(let i=-4;i<=4;i++)b(i+(j%2?.5:0),.056,j+.5,.016,.002,.98,0x524446)
  }
  for(const s of [-1,1]){
    const side=-s*Math.PI/2
    b(s*3.51,.06,0,.16,.012,30,velvet?0xc3885c:0x655042)
    for(let k=0;k<6;k++){
      const v=(k-2.5)*5,index=o.id*12+k+(s===1?6:0),shade=dyes[index%6]
      const wall=velvet?[0x502139,0x382238,0x741f35][k%3]:walls[(index*4)%7]
      const floors=1+((index*7+(s<0?1:0))%3),h=3.5+floors*2.85
      const box=(u,y,z,w,t,depth,color,rz=0)=>b(u*s,y,v+z,w,t,depth,color,0,0,rz*s)
      box(8.1,h*.5,0,5.6,h,4.97,wall)
      box(8.1,h+.06,0,5.86,.2,5,cream)
      box(5.3,h+.32,0,.16,.45,5,wall)
      if(index%3!==1){
        d(s*6.86,h+.87,v,.86,1.46,0x343940,.86,14)
        for(let n=0;n<5;n++)d(s*6.86,h+.32+n*.31,v,.88,.042,0x20262e,.88,14)
        d(s*6.86,h+1.64,v,.45,.11,iron)
      }
      box(5.15,h*.5,2.31,.12,h,.11,0x574c46)
      for(let f=0;f<floors;f++){
        const y=3.46+f*2.85
        box(4.84,y,0,1.44,.17,5,cream)
        for(const j of [-1,1]){
          box(5.22,y+1.24,j,.13,1.99,1.45,iron)
          const windowTint=velvet?0x9b2546:0xffc574
          if((index+f+j)%3===0)light.box(s*5.13,y+1.23,v+j,.04,1.78,1.22,windowTint)
          else box(5.13,y+1.23,j,.04,1.78,1.22,0x2f454a)
          for(const k of [-1,0,1])box(5.09,y+1.24,j+k*.51,.06,1.84,.05,ebony)
          for(const t of [1,1.7])box(5.06,y+t,j,.04,.047,1.35,ebony)
          box(5.02,y+2.27,j,.58,.11,1.69,wall)
        }
        for(const t of [.26,.93])box(4.16,y+t,0,.063,.066,4.97,iron)
        for(let r=-9;r<=9;r++)box(4.16,y+.52,r*.255,.033,.93,.033,iron)
        if(!velvet){
          box(4.35,y+1.67,0,.026,.023,5,ebony)
          for(let j=0;j<3;j++)box(4.31,y+1.24+.1*Math.cos(j),-1.83+j*.78,.034,.78-.2*Math.cos(j),.64,j===0?cream:dyes[(index+f+j)%6],.04)
          for(let j=0;j<3;j++){
            d(s*4.53,y+.23,v+1.11+j*.4,.115,.3,0xa74c2c,.17,8)
            for(let t=-1;t<=1;t++)box(4.53+t*.074,y+.49,1.11+j*.4,.1,.43,.19,0x38632c,t*.58)
          }
        }
      }
      box(5.27,1.64,0,.19,3.28,4.61,velvet?0x290c20:0x342522)
      for(let j of [-1,1])box(4.95,1.7,j*2.35,.8,3.45,.25,wall)
      if(velvet){
        box(4.91,.15,0,.68,.28,4.66,0x83223c)
        for(let j of [-1,1]){
          for(let i=0;i<10;i++)box(5-.07*(i%2),1.56,j*(1+i*.13),.23,2.82,.14,i%2?0x8b1036:0xbc2545)
          light.box(s*4.65,1.65,v+j*2.16,.082,2.98,.051,0xff1a4a)
          light.drum(s*4.38,2.54,v+j*1.63,.23,.55,0xff3958,.23,12)
          d(s*4.38,2.21,v+j*1.63,.17,.11,gold)
          d(s*4.38,2.99,v+j*1.63,.022,.43,iron)
        }
        const names=['ROSE','AZURE','OPAL','RUBY','LOTUS','VELVET']
        label(root,names[(k+(s>0?2:0))%6],s*4.7,2.87,v,2.12,.5,side,'#420925','#ff9bad')
        light.box(s*4.22,3.41,v,.05,.031,4.95,0xff1646)
        continue
      }
      const shop=stalls[index]
      // Shelves and tins, striped canvas, a tiled counter and a brass kettle.
      for(let row=0;row<4;row++){
        box(5.03,.67+row*.44,0,.36,.067,4.35,0xaf724b)
        for(let j=-6;j<=6;j++){
          const ht=.2+.136*Math.abs(Math.sin(j+row))
          box(4.97,.71+row*.44+ht/2,j*.315,.216,ht,.237,j%4===0?cream:dyes[(j+index+row+6)%6])
          box(4.855,.82+row*.44,j*.315,.022,.049,.21,cream)
        }
      }
      for(let j=-7;j<=7;j++){
        const tint=j%2?shade:cream
        box(4.31,2.86,j*.307,2.04,.081,.31,tint,.224)
        box(3.33,2.56,j*.307,.056,.21,.308,tint)
      }
      box(4,.49,0,.48,.93,4.48,shade)
      box(4,.96,0,.58,.094,4.55,cream)
      for(let t of [.13,.75])box(3.75,t,0,.022,.045,4.47,cream)
      for(let j=0;j<3;j++){
        const z=v-.9-.46*j
        d(s*3.99,1.059,z,.18,.13,0xae7843,.22,10)
        for(let k=0;k<5;k++)d(s*(3.99+.107*Math.cos(1.26*k)),1.16,z+.107*Math.sin(1.26*k),.072,.132,[0xf4b437,0xb44827,0x74a43a][(j+index)%3],.047,7)
      }
      for(let j=0;j<5;j++)d(s*3.98,1.085,v+.62+j*.183,.041,.152,cream,.072,8)
      d(s*3.98,1.19,v+1.86,.22,.38,0xd4ac6f,.141,12)
      d(s*3.98,1.39,v+1.86,.114,.06,ebony)
      light.box(s*4.1,2.45,v,.05,.057,1.92,0xffdf9f)
      const bg=shop.clue?'#ffcc65':['#852f27','#214648','#154369'][k%3]
      label(root,shop.name,s*3.28,2.86,v,4.42,.68,side,bg,shop.clue?'#381d13':'#ffebc3')
      label(root,shop.item+'   •   ₹'+shop.cost,s*3.728,.47,v,2.8,.39,side,'#1a3236','#ffe6ab')
    }
  }
  if(velvet){
    b(0,6.66,0,10,.2,30,0x270f25)
    for(let i=-9;i<=9;i++)light.box(i*.45,6.54,0,.022,.039,30,i%2?0xff163c:0xb1255e)
    for(let s of [-1,1])light.box(s*3.63,.071,0,.057,.022,30,0xff2649)
  }
  for(let j=-2;j<=2;j++){
    const v=velvet?j*4.25:j*6+1.85
    for(let i=-10;i<=10;i++){
      const u=i*.41,h=3.69+.009*i*i
      b(u,h,v,.43,.032,.035,ebony,0,0,i*.044)
      if(i%2)continue
      if(velvet){
        light.drum(u,h-.27,v,.162,.36,i%4?0xff2844:0xff776c,.155,12)
        d(u,h-.068,v,.12,.1,gold)
        d(u,h-.502,v,.112,.11,gold)
        d(u,h-.64,v,.025,.19,0xce1b36)
      }else{
        d(u,h-.063,v,.05,.138,iron,.05,6)
        light.drum(u,h-.18,v,.073,.124,i%4?0xffb638:0xffefc7,.077,8)
      }
    }
  }
  for(const s of [-1,1]){
    b(0,3.35,s*10.15,8.62,.14,.12,iron)
    const text=velvet?'V E L V E T   L A N E    •    21+':o.id?'MEMORIAL  COLONY':'PARK  STREET  COLONY'
    b(0,3.19,s*10.15,4.97,.84,.17,velvet?0xe5274a:gold)
    label(root,text,0,3.19,s*10.25,4.83,.72,s<0?Math.PI:0,velvet?'#560d2a':'#153b41',velvet?'#ffa99a':'#ffe7ac')
  }
  const lights=light.finish()
  lights.material.dispose()
  lights.material=new T.MeshBasicMaterial({vertexColors:true})
  lights.castShadow=false
  root.add(m.finish(),lights)
  return root
}
export function streetscapes(scene){
  const rows=[]
  return (x,z)=>{
    for(const o of lanes){
      const visible=Math.hypot(x-o.x,z-o.z)<162
      if(visible&&!rows[o.id])scene.add(rows[o.id]=build(o))
      if(rows[o.id])rows[o.id].visible=visible
    }
  }
}
