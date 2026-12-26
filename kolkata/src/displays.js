import * as T from 'three'
import {vehicle} from './motors.js'
import {roomLabel as label} from './props.js'
const gold=0xc4924e,ink=0x242932,cream=0xf6ecd4,metal=0xadbac0
const dyes=[0x906b52,0x246c7b,0xaa433c,0x659589,0xf2d29f,0x73526e,0xd08a48,0x223148]
export function retail(scene,m,v,w,d,wood,obstacle){
  const {box:B,drum:D,place}=m,{kind:k,accent:a,seed:n}=v
  const dye=i=>dyes[Math.abs(i+n)%8]
  const cabinet=(x,z,b,h,c=wood)=>{
    B(x,h/2,z,b,h,.6,c)
    B(x,h,z,b+.08,.065,.66,cream)
    obstacle(x,z,b,.64)
  }
  const service=['bank','post'].includes(k),wear=['fashion','sports','fabric'].includes(k)
  const casework=['watch','jewel'].includes(k)
  const stock=(x,y,z,i,s)=>{
    const c=dye(i),t=-s
    switch(k){
      case 'books':{
        for(let j=0;j<6;j++){
          const h=.215+((i*5+j*3+n)%7)*.019,zz=z+(j-2.5)*.072
          B(x,y+h/2,zz,.227,h,.068,dye(i*3+j))
          B(x+t*.116,y+.054,zz,.009,.014,.056,gold)
        }
        break
      }
      case 'shoes': case 'sports':
        B(x,y+.022,z,.174,.04,.338,cream)
        B(x,y+.072,z,.168,.084,.32,c)
        B(x,y+.129,z-.08,.164,.071,.144,c)
        B(x+t*.087,y+.079,z,.01,.035,.1,cream,0,.32)
        break
      case 'pharmacy': case 'hardware': case 'post':
        for(let j=0;j<4;j++){
          const zz=z+(j-1.5)*.107,h=.158+.042*((i+j)%4)
          B(x,y+h/2,zz,.224,h,.097,k==='pharmacy'?0xfbfaf0:k==='post'?0xc09a66:c)
          B(x+t*.114,y+h*.68,zz,.008,.052,.097,k==='post'?cream:dye(j+i))
          B(x+t*.115,y+h*.4,zz,.008,.012,.072,ink)
        }
        break
      case 'phone':
        B(x,y+.028,z,.214,.056,.185,cream)
        B(x,y+.16,z,.049,.235,.132,ink)
        B(x+t*.026,y+.163,z,.006,.199,.119,c)
        break
      case 'bottle':
        for(let j=-1;j<2;j++){
          const zz=z+j*.136
          D(x,y+.126,zz,.06,.246,i%2?0x194437:0x603420,.052,7)
          D(x,y+.289,zz,.023,.103,0x44342b,.022,7)
          D(x,y+.13,zz,.062,.101,cream,.062,7)
        }
        break
      case 'bag':
        B(x,y+.301,z,.29,.54,.427,c)
        B(x,y+.615,z,.04,.08,.16,ink)
        for(const j of [-1,1])B(x+t*.147,y+.3,z+j*.077,.016,.42,.026,metal)
        break
      case 'watch': case 'jewel':
        D(x,y+.125,z,.089,.251,ink,.166,9)
        if(k==='jewel')place(new T.TorusGeometry(.117,.009,4,12),x+t*.131,y+.23,z,gold,Math.PI/2)
        else {B(x+t*.135,y+.172,z,.055,.204,.039,c);B(x+t*.146,y+.172,z,.063,.084,.08,gold)}
        break
      case 'audio': case 'music':
        B(x,y+.195,z,.23,.386,.267,ink)
        for(const h of [.125,.287])place(new T.CylinderGeometry(.071,.078,.034,10),x+t*.12,y+h,z,metal,0,0,Math.PI/2)
        break
      default:
        for(let j=0;j<3;j++)B(x,y+.052+j*.102,z,.334,.092,.393,dye(i+j))
    }
  }
  if(service){
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const z=(j-1)*1.04-d*.32
        B(s*3,.484,z,.696,.119,.967,a)
        B(s*3.316,.787,z,.11,.58,.945,a)
        for(const t of [-1,1])B(s*3,.228,z+t*.357,.56,.45,.053,metal)
      }
      obstacle(s*3,-d*.32,.8,3.1)
      for(const j of [0,1]){
        const x=s*(.96+j*1.88)
        B(x,1.56,d-1.46,.056,1.01,.47,metal)
        B(x-.46,1.43,d-1.6,.623,.412,.104,ink)
        B(x-.46,1.45,d-1.662,.55,.302,.02,0x658994)
        label(scene,String(j+(s>0?3:1)),x-.47,2.57,d-1.4,.44,.451,Math.PI,'#254365')
      }
      B(s*(w-.54),1.07,.6,.702,2.14,1.19,a)
      B(s*(w-.92),1.38,.6,.085,.524,.674,ink)
      obstacle(s*(w-.54),.6,.88,1.19)
    }
  }else if(k==='car'){
    const car=vehicle('car',n%3)
    car.position.set(2.27,.113,-.6);car.rotation.y=.32;scene.add(car)
    B(2.27,.057,-.6,3.4,.11,5.2,metal)
    obstacle(2.27,-.6,3.4,5.2)
    for(let i=-1;i<=1;i++)B(-4.5,1.64,i*2.33,.17,2,1.81,dye(i))
    if(k==='post'){
      for(let j=-5;j<=5;j++)for(let row=0;row<3;row++){
        const h=.184+.026*((j+row+9)%3)
        B(j*.49,.16+.27*row,d-.23,.451,h,.331,0xbd854c)
        B(j*.49,.16+.27*row,d-.4,.081,h,.014,cream)
      }
    }
  }else if(k==='home'){
    for(const s of [-1,1]){
      const x=s*(w-1.14)
      for(const j of [-1,1]){
        const z=-.61+j*2.74
        B(x,.32,z,1.17,.51,3.146,wood)
        B(x+s*.423,.84,z,.332,.768,3.07,dye(j+3))
        for(const t of [-1,0,1]){
          B(x-.117*s,.609,z+.894*t,.864,.227,.871,dye(j+3))
          B(x+.18*s,.938,z+.893*t,.274,.521,.602,dye(t+j*s),0,0,s*.152)
        }
        for(const t of [-1,1])B(x,.715,z+1.443*t,1.184,.47,.265,dye(j+3))
        obstacle(x,z,1.3,3.23)
        const u=x-s*1.64
        D(u,.431,z,.586,.072,wood,.586,20)
        D(u,.219,z,.083,.434,metal)
        D(u,.653,z,.11,.387,dye(j),.064,16)
        obstacle(u,z,1.19,1.19)
      }
    }
  }else if(k==='spa'){
    for(const s of [-1,1])for(let j=-1;j<=1;j++){
      const z=j*2.21-.7
      B(s*(w-.32),2,z,.204,2.28,1.683,gold)
      B(s*(w-.457),2,z,.108,2.12,1.524,0x89a4aa)
      cabinet(s*(w-1),z,1.19,.84)
      D(s*(w-1),.96,z,.245,.225,cream,.375)
      D(s*(w-2.44),.277,z,.071,.55,metal)
      D(s*(w-2.44),.573,z,.345,.148,a)
      B(s*(w-2.81),.888,z,.125,.731,.692,a)
      obstacle(s*(w-2.44),z,.94,.89)
    }
  }else{
    for(const s of [-1,1]){
      const rows=k==='bag'||k==='tyre'?3:k==='books'||k==='pharmacy'?5:4
      const step=k==='bag'||k==='tyre'?.835:.505
      for(let j=0;j<3;j++){
        const z=(j-1)*2.56-.58,x=s*(w-.367)
        B(x,.12+rows*step/2,z,.61,rows*step+.21,2.45,wood)
        for(let r=0;r<rows;r++){
          const y=.225+step*r
          B(x-s*.338,y-.031,z,.53,.062,2.42,cream)
          for(let l=-2;l<=2;l++){
            if(k==='tyre'){
              if(l%2)continue
              place(new T.TorusGeometry(.263,.094,6,16),x-s*.386,y+.376,z+l*.398,ink,Math.PI/2)
            }else stock(x-s*.406,y,z+l*.464,r*5+l+j*3+(s>0?3:0),s)
          }
        }
        obstacle(x-s*.19,z,1.12,2.47)
      }
      const x=s*(2.46+(n%3)*.31)
      if(wear){
        for(const j of [-1,1]){
          B(x,.83,-1+1.79*j,.063,1.66,.063,gold)
          B(x,.054,-1+1.79*j,.83,.103,.33,ink)
        }
        B(x,1.67,-1,.065,.072,3.75,gold)
        for(let j=-7;j<8;j++){
          B(x,1.544,-1+j*.235,.061,.245,.049,gold)
          B(x,1.071,-1+j*.235,.591,.855,.141,dye(j*s))
          for(const t of [-1,1])B(x+.306*t,1.315,-1+j*.235,.186,.324,.148,dye(j*s),0,0,.42*t)
        }
        obstacle(x,-1,.92,3.8)
      }else if(k==='music'){
        for(let j=-1;j<=1;j++){
          const z=1.57*j-.37
          const disc=(dx,y,r,h,c)=>place(new T.CylinderGeometry(r,r,h,16),x-s*dx,y,z,c,0,0,Math.PI/2)
          B(x,.066,z,.37,.092,.583,ink)
          B(x+s*.132,.71,z,.043,1.33,.047,ink)
          disc(0,.52,.252,.178,dye(j))
          disc(.002,.813,.196,.17,dye(j))
          disc(.096,.738,.076,.014,ink)
          B(x,1.302,z,.091,1.039,.089,wood)
          B(x,1.829,z,.093,.202,.117,gold)
          B(x-s*.099,.457,z,.035,.037,.149,wood)
          for(const t of [-1,0,1]){
            B(x-s*.116,1.129,z+t*.021,.006,1.365,.005,cream)
            B(x,1.829+t*.063,z,.031,.037,.181,metal)
          }
        }
        obstacle(x,-.37,.72,4.56)
      }else for(const z of [-2.57,.625]){
        const bench=k==='shoes'
        cabinet(x,z,1.546,.92-(bench?.45:0),bench?a:wood)
        if(!bench)for(let j=-1;j<2;j++)stock(x+j*.469,.954,z,j+s,s)
        if(casework){
          B(x,1.447,z,1.537,.041,.65,metal)
          for(const i of [-1,1])for(const j of [-1,1])B(x+i*.753,1.19,z+j*.312,.037,.491,.028,gold)
          const lid=new T.Mesh(new T.BoxGeometry(1.506,.46,.618),new T.MeshPhongMaterial({color:0xc0eafd,transparent:true,opacity:.126,depthWrite:false}))
          lid.position.set(x,1.191,z);lid.material.userData.local=true;scene.add(lid)
        }
      }
    }
  }
  const header={bank:'CUSTOMER SERVICE',post:'PARCELS   •   STAMPS',books:'FICTION    /    BENGAL    /    ART',pharmacy:'PRESCRIPTIONS',music:'MUSIC',spa:'RECEPTION',car:'SALES DESK'}
  label(scene,header[k]||'SERVICE   •   CHECKOUT',0,2.35,d-.227,3.74,.42,Math.PI,'#282931')
}
