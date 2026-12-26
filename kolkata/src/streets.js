import {inLane} from './neighbourhoods.js'
import {memorialGardens} from './parterre.js'
import {length,segment,between,randomSeed,inside} from './geo.js'
import {gardenPoint,gardenLocal} from './stone.js'
import {fronts,doorway,deckHeight,gate,grave} from './district.js'
import {inBounds} from './extent.js'
import {Grid} from './spatial.js'

const pole=0x38494d, cream=0xfff2c9, blue=0x2271ac, tar=0xd3dce9
const side=(p,dx,dz,w)=>[p[0]-dz*w,p[1]+dx*w]
function cap(b,p,r,y,c){
  const ring=[]
  for(let i=0;i<16;i++)ring.push([p[0]+r*Math.cos(i*Math.PI/8),p[1]+r*Math.sin(i*Math.PI/8)])
  ;(c===tar?b.road:b.street).flat(ring,[],y,c)
}
function asphalt(b,r,a,z,detail,index,offset){
  const {dx,dz,d}=segment(a,z), yaw=-Math.atan2(dz,dx)
  const {w,foot}=r
  const wide=w>=6, park=r.name==='Park Street'
  const y=foot?.023:wide?.057:.043
  if(!detail){
    if(!foot&&w>=4){
      b.strip(a,z,w+(wide?5.5:2.8),.018,0xf2e9d8,'pave')
      cap(b,a,w/2+1.38,.017,0xd6cfc4)
    }
    b.strip(a,z,w,y,foot?0xb7b2a7:tar,foot?'street':'road')
    cap(b,a,w/2,y,foot?0xd3ccc1:tar)
    cap(b,z,w/2,y,foot?0xd3ccc1:tar)
    return
  }
  if(foot||w<4)return
  // Concrete edge channels on the smaller lanes, clear of junction mouths.
  if(!wide){
    if(d<1)return
    for(const s of [-1,1])for(let j=0;j<d;j+=3.2){
      const end=Math.min(j+3.2,d)
      if(end-j<.3)continue
      const p=side(between(a,z,(end+j)/(2*d)),dx,dz,s*(w*.5+.14))
      if(!inBounds(...p)||!index.roadside(p,.07))continue
      const u=between(a,z,(j+.018)/d),v=between(a,z,(end-.018)/d)
      b.strip(u,v,.24,y+.006,0xa59e92,'ink',s*(w*.5+.105))
      b.strip(u,v,.051,y+.009,0x615e55,'ink',s*(w*.5+.031))
    }
    return
  }
  const lanes=Math.max(2,Math.min(6,r.lanes||Math.round(w/3.35)))
  for(const s of [-1,1]){
    for(let j=0;j<d;j+=1.15){
      const size=Math.min(1.15,d-j)
      const p=between(a,z,(j+size*.5)/d)
      const q=side(p,dx,dz,s*(w*.5+.09))
      if(!index.roadside(q,-.025))continue
      b.block(q[0],.114,q[1],size+.01,.208,.245,Math.floor((offset+j)/1.15)%2===0?blue:0xfff8ed,yaw)
      if(size>.97&&Math.floor((offset+j)/1.15)%15===(s>0?3:10)&&inBounds(...q)){
        // Set the grate flush with the road and between the curb and edge line.
        const grate=(t,width,l,h,c)=>b.strip(between(a,z,(j+t-l/2)/d),
          between(a,z,(j+t+l/2)/d),width,y+h,c,'ink',s*(w/2-.192))
        grate(.5,.29,.82,.003,0x716e63)
        grate(.5,.224,.742,.006,0x282c2b)
        for(let i=0;i<7;i++)grate(.213+.096*i,.221,.032,.009,0x737069)
      }
      if(park && q[0]>-61 && q[0]<145 && Math.cos(q[0]*.245+s)>.05 && index.roadside(q,0)){
        // Low roadside railings in short lengths with open pedestrian gaps.
        const [x,z]=side(q,dx,dz,s*.16)
        b.block(x,.94,z,size+.02,.046,.05,0x397baa,yaw)
        b.block(x,.34,z,size+.02,.036,.045,0x236099,yaw)
        for(let k=-3;k<=3;k++){
          const t=k*size/7
          b.block(x+dx*t,.63,z+dz*t,.034,.76,.044,k===0?0xffffff:0x337eae,yaw)
        }
      }
      if(park||w>8){
        b.strip(between(a,z,j/d),between(a,z,(j+size)/d),.115,y+.009,0xeee4bb,'ink',s*(w/2-.42))
      }
    }
  }
  for(let lane=1;lane<lanes;lane++){
    const off=w*(lane/lanes-.5)
    const middle=lane*2===lanes && !r.oneway
    for(let j=-(offset%6);j<d;j+=6){
      const start=Math.max(0,j),end=Math.min(d,j+(middle?3.85:2.65))
      if(end<=start)continue
      const p=between(a,z,(start+end)*.5/d)
      if(index.streets.at(p).some(s=>s.r.name!==r.name&&s.r.w>=6&&
        (length(p,s.a)<s.r.w*.56||length(p,s.b)<s.r.w*.56)))continue
      b.strip(between(a,z,start/d),between(a,z,end/d),middle?.126:.105,y+.008,middle?0xe5e4de:0xd1d1c8,'street',off)
    }
  }
}
function flyover(b,r,a,z,detail,index){
  const {dx,dz,d}=segment(a,z)
  const height=p=>deckHeight(r,p)
  const h=height(a),end=height(z)
  const yaw=-Math.atan2(dz,dx),tilt=Math.atan2(end-h,d),span=Math.hypot(d,end-h)
  if(detail){
    for(const j of [-1,1]){
      const [x,v]=side(between(a,z,.5),dx,dz,j*(r.w/2-.15))
      b.block(x,(h+end)/2+.18,v,span+.04,.31,.365,0x4387b1,yaw,tilt)
      const [u,w]=side(between(a,z,.5),dx,dz,j*r.w*.29)
      b.block(u,(h+end)/2-.67,w,span+.14,.58,.46,0x5a6c73,yaw,tilt)
      b.strip(a,z,.12,h+.018,0xffefba,'ink',j*(r.w/2-.54),end+.018)
      if(r.name==='Park Street Flyover' && d>2.5){
        const [mx,mz]=side(between(a,z,.5),dx,dz,j*(r.w/2-.344))
        const y=(h+end)/2
        b.block(mx,y+.541,mz,.23,.153,.069,0x3a4446,yaw,tilt)
        b.block(mx+dz*j*.043,y+.541,mz-dx*j*.043,.149,.088,.026,0xffbc45,yaw,tilt)
        b.block(x,y+.771,v,span,.064,.374,0xc5c4b9,yaw,tilt)
      }
    }
    if(r.name==='Park Street Flyover'&&d>2.5&&Math.floor(length(a,r.p[0])/5)%6===0){
      const seam=(t,w,y,c)=>b.strip(side(between(a,z,t),dx,dz,-r.w/2+.35),
        side(between(a,z,t),dx,dz,r.w/2-.35),w,h+(end-h)*t+y,c,'ink')
      seam(.76,.148,.009,0x7d7d77)
      seam(.76,.057,.016,0x393e40)
    }
    b.strip(a,between(a,z,.53),.14,h+.025,0xfaf4e1,'ink',0,h+.025+(end-h)*.53)
    return
  }
  b.strip(a,z,r.w,h,tar,'road',0,end)
  b.block((a[0]+z[0])/2,(h+end)/2-.47,(a[1]+z[1])/2,Math.hypot(d,end-h)+.2,.87,r.w,0x7e8d90,-Math.atan2(dz,dx),Math.atan2(end-h,d))
  for(const s of [-1,1]){
    const [x,v]=side(between(a,z,.5),dx,dz,s*(r.w/2-.15))
    b.block(x,(h+end)/2+.35,v,Math.hypot(d,end-h)+.18,.82,.34,0xe8e4d9,-Math.atan2(dz,dx),Math.atan2(end-h,d))
  }
}
function lamp(b,p,dx,dz,s,signal=false){
  const [x,z]=p, yaw=-Math.atan2(dz,dx)
  const q=(n,h)=>[x+dz*s*n,h,z-dx*s*n]
  const h=signal?4.6:8.2
  b.beam(q(0,0),q(0,h),.098,pole)
  b.beam(q(0,0),q(0,.74),.19,0x33434a)
  if(signal){
    for(const m of [-1,1]){
      b.block(x+dx*.14*m,3.72,z+dz*.14*m,.24,1.46,.59,0x19282d,yaw)
      for(let j=0;j<3;j++)b.block(x+dx*.29*m,4.16-j*.45,z+dz*.29*m,.08,.29,.29,[0xd9492e,0x875a27,0x20564b][j],yaw)
    }
  }else{
    b.beam(q(0,h-.94),q(1.45,h+.18),.075,pole)
    b.beam(q(1.45,h+.18),q(2.42,h+.18),.067,pole)
    const [u,,v]=q(2.58,h)
    b.block(u,h+.16,v,.42,.2,1.06,pole,yaw)
    b.block(u,h+.065,v,.36,.085,.97,cream,yaw)
    for(let i=0;i<4;i++)b.beam(q(0,.74+i*.23),q(0,.96+i*.23),.107,i%2?blue:0xfff6dc)
  }
}
function tree(b,[x,z],seed,scale){
  const rand=randomSeed(seed),h=scale
  const trunk=0x574333, yaw=rand()*Math.PI
  const top=[x+.16*h,3.24*h,z-.12*h]
  b.beam([x,0,z],top,.257*h,trunk)
  b.beam([x,0,z],[x+.03*h,.6*h,z],.318*h,0x453830)
  const width=(7.7+rand()*2.65)*h
  for(let j=0;j<4;j++){
    const a=yaw+j*1.571+rand()*.25
    const tx=top[0]+Math.cos(a)*1.47*h,tz=top[2]+Math.sin(a)*1.47*h
    const base=[x+.09*h,(2.25+rand()*.76)*h,z-.07*h]
    const tip=[tx,(4.35+rand()*.68)*h,tz]
    b.beam(base,tip,.134*h,trunk)
    b.beam(tip,[tx+.58*h,5.54*h,tz-.62*h],.075*h,0x4e3c2d)
  }
  const tint=[0xf4fff6,0xe6e2d3,0xdbe6cc,0xc9d9c5,0xf4f0cc][seed%5]
  for(let j=0;j<3;j++){
    const a=yaw+j*1.047
    b.shape(b.leaf,x+.15*h,(5.87+.37*rand())*h,z,width,(4.3+rand()*.86)*h,h,tint,a,rand()*.24-.12)
  }
  b.shape(b.leaf,x-.26*h,7.24*h,z+.31*h,width*.71,3.74*h,h,tint,yaw+.42,-.074)
  b.shape(b.leaf,x+.16*h,7.3*h,z-.22*h,width*.65,3.45*h,h,tint,yaw+2.11,.083)
}
// Continuous three-sided cable, with no internal end caps at sag joints.
// The small section still reads as a wire from both street and deck height.
function cable(batch,a,b){
  const dx=b[0]-a[0],dz=b[2]-a[2],n=Math.hypot(dx,dz)
  if(n<.001)return
  const section=([x,y,z])=>[[x,y+.021,z],
    [x-.018*dz/n,y-.011,z+.018*dx/n],[x+.018*dz/n,y-.011,z-.018*dx/n]]
  const l=section(a),r=section(b)
  for(let i=0;i<3;i++)batch.ink.quad(l[i],l[(i+1)%3],r[(i+1)%3],r[i],0x29292c)
}
function wire(batch,a,b,index){
  // A wire can cross a ramp even when both of its posts are clear.
  const steps=Math.ceil(length(a,b)/2)
  for(let i=0;i<=steps;i++)if(!index.clearDeck(between(a,b,i/steps),1.1))return
  for(const h of [6.46,6.57,6.78,7.19,7.27]){
    let last=[a[0],h,a[1]]
    for(let i=1;i<=5;i++){
      const [x,z]=between(a,b,i/5)
      const next=[x,h-Math.sin(Math.PI*i/5)*(.72+.44*Math.sin(h*5)),z]
      if(inBounds(x,z))cable(batch,last,next)
      else batch.beam(last,next,.019,0x29292c)
      last=next
    }
  }
}
function memorial(b,p,seed){
  const [x,z]=p
  const v=seed%3, stone=seed%2?0xc7b799:0x9a9382
  b.block(x,.28,z,1.83,.56,2.42,stone)
  b.block(x,.65,z,1.52,.24,2.18,0xe4d5b5)
  if(v===0){
    for(const s of [-.58,.58])for(const t of [-.76,.76])b.block(x+s,1.62,z+t,.19,1.72,.19,stone)
    b.block(x,2.58,z,1.63,.27,2.12,stone)
    b.beam([x,2.7,z],[x,3.13,z],.75,stone)
  }else if(v===1)b.beam([x,.69,z],[x,3.4,z],.46,stone)
  else {
    b.block(x,1.17,z-.64,1.03,1.12,.28,stone)
    b.block(x,1.733,z-.64,1.13,.125,.375,0xd3c5a7)
    b.block(x,1.261,z-.491,.799,.679,.045,0x6b695c)
    for(let j=0;j<4;j++)b.block(x,1.405-.093*j,z-.465,.56-j*.052,.025,.017,0xcfc2a4)
  }
  b.block(x,.092,z,1.941,.184,2.524,0x736f60)
}
export function populate(data,index,add,atlas){
  index.lamps=[]
  index.signalPosts=[]
  const planted=new Grid(),parkPosts=new Grid()
  const signClearance=[[257,275],gate,grave,[-109,-196],...fronts.map(f=>doorway(data,f).at(1))]
  const inFront=p=>signClearance.some(q=>length(p,q)<5)
  function plant(p,seed,h,exact=false){
    if(inLane(p,1.3))return
    // Include the tilted leaf cards, trunk offset and the crown at full size.
    if(!index.clearDeck(p,6.1*h+.35))return
    const [east,south]=gardenLocal(p)
    if(Math.abs(east)<60&&Math.abs(south)<63||Math.abs(east)<22&&south<0&&south> -258)return
    if(!exact&&(inFront(p)||!index.roadside(p,.5)||index.blocked(p,.95)||planted.at(p).some(a=>length(p,a)<6)))return
    if(exact&&index.blocked(p,.29))return
    planted.add(p,[p],7)
    index.disk(p,.24*h)
    add(p,(b,detail)=>{if(!detail)tree(b,p,seed,h)})
  }
  data.trees.forEach((p,i)=>plant(p,i,1.1,true))
  for(const r of data.roads){
    const rand=randomSeed(r.id)
    let offset=0, prev=[]
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],z=r.p[i],{dx,dz,d}=segment(a,z),dist=offset
      offset+=d
      const piece=r.fly?5:65
      for(let k=0;k<d;k+=piece){
        const p=between(a,z,k/d),q=between(a,z,Math.min(1,(k+piece)/d))
        add(between(p,q,.5),(b,detail)=>r.fly?flyover(b,r,p,q,detail,index):asphalt(b,r,p,q,detail,index,dist+k))
      }
      if(r.fly){
        if(r.name==='Park Street Flyover'){
          if(r.id===219177865)for(let k=(14-dist%33+33)%33;k<d;k+=33){
            const [x,v]=side(between(a,z,k/d),dx,dz,3.82)
            if(v>9||v< -583||Math.abs(v+246)<16)continue
            const yaw=-Math.atan2(dz,dx)
            add([x,v],(b,det)=>{
              if(det){
                for(const s of [-1,1]){
                  const [u,w]=side([x,v],dx,dz,s*3.81)
                  b.block(u,6.429,w,2.19,.19,2.3,0x4a5050,yaw)
                  b.block(u,5.134,w,1.98,.4,2.04,0xa99d8a,yaw)
                }
                b.block(x,1.14,v,2.13,.16,1.99,0x30658e,yaw)
                b.block(x,4.74,v,2.18,.56,3.48,0x9d907e,yaw)
                b.block(x,5.02,v,2.31,.39,5.84,0xb5aa93,yaw)
                return
              }
              b.block(x,2.98,v,2.1,5.96,1.96,0xb5aa93,yaw)
              b.block(x,5.88,v,2.42,1.1,11.6,0xc1baac,yaw)
              b.block(x,.48,v,2.4,.96,2.24,0x3e78a1,yaw)
            })
            index.disk([x,v],1.33)
          }
          continue
        }
        for(let k=19;k<d;k+=36){
          const [x,v]=between(a,z,k/d)
          if(r.name==='Park Street Flyover'&&(v>11||v< -584))continue
          if(!index.roadside([x,v],1.2))continue
          add([x,v],(b,det)=>{if(!det)b.block(x,3.2,v,1.6,6.4,1.8,0xada89c)})
          index.disk([x,v],1.1)
        }
        continue
      }
      if(r.w<5.3||r.foot)continue
      for(const s of [-1,1]){
        const gap=r.w>7?31:49
        for(let k=(gap*(s>0?.3:.72)-dist%gap+gap)%gap;k<d;k+=gap){
          const p=side(between(a,z,k/d),dx,dz,s*(r.w/2+.53))
          if(inFront(p)||!index.roadside(p,.26)||index.blocked(p,.32)||!index.clearDeck(p,3.2))continue
          index.disk(p,.14)
          if(r.name==='Park Street')parkPosts.add({p,s},[p],36)
          index.lamps.push(side(p,dx,dz,-s*2.58))
          const old=prev[s]
          add(p,(b,detail)=>{
            if(!detail)return
            lamp(b,p,dx,dz,s)
            if(old&&length(old,p)<gap+5&&(s===1||r.name==='Park Street'))wire(b,old,p,index)
            if(r.name==='Park Street'&&s===1){
              const far=side(p,dx,dz,-r.w-1.06)
              // Anchor cross-road spans to a real pole on the opposite curb.
              if(inBounds(...p)){
                let best=18,end
                for(const a of parkPosts.at(far))if(a.s<0){
                  const d=length(a.p,far)
                  if(d<best){best=d;end=a.p}
                }
                if(end)wire(b,p,end,index)
              }else wire(b,p,far,index)
            }
          })
          prev[s]=p
        }
        const step=r.w>=8?15.5:21
        for(let k=(step*(s>0?.66:.2)-dist%step+step)%step;k<d;k+=step){
          if(rand()<(r.name==='Park Street'?.13:.32))continue
          const p=side(between(a,z,k/d),dx,dz,s*(r.w/2+1.05+rand()*.54))
          plant(p,Math.round(rand()*1e6),.67+rand()*.62)
        }
      }
    }
  }
  // Continue the existing utility run on the open side of this block.
  // The opposite pavement overlaps building footprints.
  for(const target of [[189,171],[174,151]]){
    const rd=index.road(target,r=>r.id===36920281)
    if(!rd)continue
    const {near,dx,dz,r}=rd
    const p=side(near,dx,dz,r.w/2+.85)
    if(!inBounds(...p)||inFront(p)||index.blocked(p,.34)||!index.roadside(p,.25)||!index.clearDeck(p,3.2))continue
    index.disk(p,.14)
    index.lamps.push(side(p,dx,dz,-2.58))
    add(p,(b,detail)=>{if(detail)lamp(b,p,dx,dz,1)})
  }
  for(const p of data.crossings){
    const road=index.road(p)
    if(!road||road.dist>3)continue
    const {dx,dz,near,r}=road
    add(p,(b,detail)=>{
      if(!detail)return
      for(let j=-r.w/2+.65;j<r.w/2-.26;j+=.86){
        b.strip([near[0]-dx*1.65,near[1]-dz*1.65],[near[0]+dx*1.65,near[1]+dz*1.65],.43,.079,0xfffae9,'ink',j)
      }
    })
  }
  for(const p of data.signals){
    const road=index.road(p)
    if(!road)continue
    const {dx,dz,r}=road
    // Prefer the mapped position. At junctions, find the nearest clear corner.
    for(const s of [-1,1]){
      const shifts=inBounds(...p)?[0,2,-2,4,-4,6,-6,8,-8,10,-10,12,-12]:[0]
      for(const shift of shifts){
        const anchor=shift?[road.near[0]+dx*shift,road.near[1]+dz*shift]:p
        const pt=side(anchor,dx,dz,s*(r.w/2+.6))
        const local=inBounds(...pt)
        if(shift&&!local)continue
        if(inFront(pt)||!index.roadside(pt,.13)||index.blocked(pt,local ? .35 : .28))continue
        if(local&&(!index.clearDeck(pt,.55)||index.signalPosts.some(other=>length(other.pt,pt)<3.5)))continue
        index.disk(pt,.17)
        index.signalPosts.push({r,pt,dx,dz,source:p})
        add(pt,(b,detail)=>{if(detail)lamp(b,pt,dx,dz,s,true)})
        break
      }
    }
  }
  for(const path of data.rails)for(let i=1;i<path.length;i++){
    const a=path[i-1],z=path[i]
    add(between(a,z,.5),(b,det)=>{
      if(det)for(const s of [-1,1])b.strip(a,z,.098,.071,0x8d908b,'ink',s*.72)
    })
  }
  for(const area of data.areas){
    const {type,p,holes,id}=area,water=type==='water'
    const colors={park:0x90b266,water:0x60abb1,
      cemetery:0x799455,pitch:0x9ebf6c,college:0xbdbc9f}
    const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
    const xmin=Math.max(-1420,Math.min(...xs)),xmax=Math.min(1420,Math.max(...xs))
    const zmin=Math.max(-1420,Math.min(...zs)),zmax=Math.min(1420,Math.max(...zs))
    add(p[0],(b,det)=>{if(!det)(water?b.water:b.street).flat(p,holes,water?.039:type==='pitch'?.009:.002,colors[type])},true)
    if(type!=='park'&&type!=='cemetery')continue
    const rand=randomSeed(id),step=id===9102486?34:type==='cemetery'?8:12
    for(let x=xmin;x<xmax;x+=step)for(let z=zmin;z<zmax;z+=step){
      const q=[x+rand()*step,z+rand()*step]
      if(!inside(q,p)||holes.some(h=>inside(q,h)))continue
      const seed=Math.round(rand()*1e6)
      if(id===111547636&&Math.abs((x-grave[0])*.932+(z-grave[1])*.362)<11)continue
      if(type==='cemetery'&&(!index.roadside(q,3)||index.blocked(q,1.8)))continue
      if(type==='cemetery'&&rand()<.8){
        index.disk(q,.98)
        add(q,(b,detail)=>{if(detail)memorial(b,q,seed)})
      }else plant(q,seed,.87+rand()*.66)
    }
    if(id===177708290||id===111547636)fence(area,add,index)
    if(id===177708290){
      for(const q of [[243,280],[252,302],[260,310],[234,305],[238,320],[272,325]]){
        if(!inBounds(...q)||!inside(q,p)||holes.some(h=>inside(q,h))||!index.roadside(q,1.7)||index.blocked(q,1.7))continue
        const [u,v]=q
        for(const s of [-1,0,1])index.disk([u+s*.763,v],.41)
        add(q,(b,near)=>{
          if(!near)return
          for(const s of [-1,1]){
            b.block(u+s*.731,.228,v,.101,.457,.526,pole)
            b.block(u+s*.731,.64,v-.26,.078,.793,.069,pole)
          }
          for(let k=0;k<4;k++){
            b.block(u,.462,v-.18+.12*k,1.984,.071,.106,0xa36b3f)
            b.block(u,.614+k*.119,v-.214,1.984,.104,.068,0x9b6037)
          }
          for(const s of [-1,1]){
            b.block(u+s*1.27,.191,v,.41,.381,.589,0xa45337)
            for(let j=-2;j<=2;j++){
              const a=[u+s*1.27,.334,v],z=[u+s*1.27+j*.073,.644+.09*Math.cos(j*3),v+.156*Math.sin(j)]
              b.beam(a,z,.051,0x35623c)
              b.block(...z,.124,.109,.11,j%2?0xffb931:0xe97267)
            }
          }
        })
      }
    }
  }
  // The kerb railing is a physical obstacle. Use the same generation pass as the street detail.
  for(const r of data.roads.filter(r=>r.name==='Park Street')){
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],z=r.p[i],{dx,dz,d}=segment(a,z)
      for(const s of [-1,1])for(let j=.25;j<d;j+=.52){
        const q=side(between(a,z,j/d),dx,dz,s*(r.w/2+.25))
        if(q[0]>-61&&q[0]<145&&Math.cos((q[0]+dz*s*.16)*.245+s)>.05&&index.roadside(q,.14))index.disk(q,.11)
      }
    }
  }
  memorialGardens(add,index)
  landmarks(add,index,atlas)
}

function fence(area,add,index){
  const cemetery=area.type==='cemetery'
  // Keep generated fence posts behind the kerb where the surveyed boundaries overlap.
  const p=area.p.map(q=>{
    const r=index.road(q,road=>road.name==='Park Street')
    return r&&r.dist<11.5?between(r.near,q,11.5/r.dist):q
  })
  for(let i=0;i<p.length;i++){
    const a=p[i],z=p[(i+1)%p.length],{dx,dz,d}=segment(a,z)
    const n=Math.ceil(d/2.75)
    for(let j=0;j<n;j++){
      if((cemetery&&i===0)||(!cemetery&&i===3))if(Math.abs((j+.5)/n-.5)<.1)continue
      const pos=between(a,z,(j+.5)/n),[x,v]=pos,yaw=-Math.atan2(dz,dx)
      add(pos,(b,det)=>{
        if(!det)return
        b.block(x,.23,v,d/n+.02,.46,.36,cemetery?0xa76e52:0xebdfa8,yaw)
        b.block(x,1.39,v,d/n+.02,.115,.12,0x204739,yaw)
        for(let k=-4;k<=4;k++){
          const t=d/n*k/9
          b.block(x+t*dx,.89,v+t*dz,.055,1.3,.055,0x244038,yaw)
        }
      })
      for(let k=0;k<5;k++)index.disk(between(a,z,(j+(k+.5)/5)/n),.24)
    }
  }
}
function landmarks(add,index,atlas){
  function post(q,along,id,w){
    const [dx,dz]=along
    for(const s of [-1,1])index.disk([q[0]+dx*w*s*.405,q[1]+dz*w*s*.405],.08)
    add(q,(b,det)=>{
      if(!det)return
      for(const s of [-1,1]){
        const x=q[0]+dx*w*s*.405,z=q[1]+dz*w*s*.405
        b.beam([x,.02,z],[x,2.20,z],.066,0x24413d)
      }
      const h=id===0?1.15:.99
      b.board(q,along,2.18,w,h,id,atlas)
      b.board([q[0]-dz*.04,q[1]+dx*.04],[-dx,-dz],2.18,w,h,id,atlas)
    })
  }
  post([257,275],[.66,.75],1,4.9)
  post([-109,-196],[.97,.24],2,5.1)
  portals(add,index,atlas)
  for(const p of [[-153,-215],[-29,-86],[36,-18],[129,97],[217,209],[349,341],[512,415],[736,553]]){
    const s=index.road(p,r=>r.name==='Park Street')
    if(!s)continue
    let {near,dx,dz,r}=s
    if(dx<0){dx=-dx;dz=-dz}
    for(const sign of [1,-1]){
      const q=side(near,dx,dz,sign*(r.w/2+1.29))
      if(index.roadside(q,.6)&&!index.blocked(q,.65)){
        post(q,[dx,dz],0,4.65)
        break
      }
    }
  }
  post([-177,-254],[.2,-.98],5,5.1)
}

function portals(add,index,atlas){
  for(const [pt,id] of [[gate,3],[grave,4]]){
    const school=id===3,dx=.932,dz=.362,yaw=-Math.atan2(dz,dx)
    const at=(u,n=0)=>[pt[0]+dx*u+dz*n,pt[1]+dz*u-dx*n]
    const wall=school?0xf8e4bc:0xe0ad90,metal=0x23332e
    add(pt,(b,detail)=>{
      if(!detail)return
      function box(t,y,w,h,d,color,n=0){
        const [x,z]=at(t,n)
        b.block(x,y,z,w,h,d,color,yaw)
      }
      for(const s of [-1,1]){
        for(const v of [3.45,8.5,13.5]){
          box(s*v,1.87,.69,3.74,.87,wall)
          box(s*v,3.74,.88,.16,1.01,0xffefd8)
          box(s*v,3.9,.76,.2,.9,wall)
          box(s*v,.24,.82,.48,.93,0x8a765f)
        }
        for(let j=0;j<2;j++){
          const m=s*(6+j*5)
          box(m,.42,5,.84,.42,wall)
          for(const y of [1,1.73,2.49,2.81])box(m,y,5,.044,.057,metal)
          for(let k=0;k<20;k++){
            const u=m-2.38+.25*k
            box(u,2,.031,2.3,.04,metal)
            box(u,2.94,.071,.095,.074,metal)
          }
        }
      }
      box(0,3.89,7.72,.92,.95,wall)
      box(0,4.44,8,.19,1.1,0xffedd5)
      b.board(at(0,.608),[dx,dz],3.5,6.05,.79,id,atlas)
      if(school)b.board(at(3.45,.46),[dx,dz],1.6,.68,.34,atlas.names.indexOf('ENTRY'),atlas)
      else for(let j=0;j<17;j++){
        const a=at(0,-5*j),q=at(0,-5*j-5)
        b.strip(a,q,3.95,.034,0xd2b898,'pave')
        for(const s of [-1,1])b.strip(a,q,.19,.122,0xd1bca3,'ink',2*s)
      }
    })
    for(let u=3.24;u<13.6;u+=.44)for(const s of [-1,1])index.disk(at(u*s),.25)
  }
  for(let j=0;j<39;j++){
    const a=gardenPoint(0,-53-j*5),q=gardenPoint(0,-58-j*5)
    add(a,(b,det)=>{
      if(!det){b.strip(a,q,6,.04,0xead8b5,'pave');return}
      for(const s of [-1,1]){
        b.strip(a,q,.25,.125,0xf5eee1,'ink',s*3.02)
        const [x,z]=gardenPoint(4.5*s,-56-j*5)
        b.block(x,.39,z,1.22,.78,5.02,0x476d3a,-.184)
        // Continuous planting bed with separate leaves, blooms and centres.
        const bloom=randomSeed(150+j*2+s),petals=[0xfaaa20,0xee573a,0xffd54b,0xd63f52]
        b.block(x-.15*s,.756,z,1.02,.117,5.014,0x52792d,-.184)
        for(let k=0;k<15;k++){
          const [u,v]=gardenPoint(s*(3.62+bloom()*.18),-58.39-j*5+k*.332)
          const h=.26+.39*bloom(),c=petals[(j+Math.floor(k/6))%4]
          b.beam([u,.05,v],[u,h,v],.033,0x40651f)
          b.block(u,h*.57,v,.125,h*.73,.14,0x56822b,-.184,s*.45)
          b.block(u,h,v,.171,.09,.145,c,bloom()*3,bloom()-.5)
          b.block(u,h+.053,v,.081,.042,.077,0xffc638)
        }
        if(j%3===0&&j>12){
          const [u,v]=gardenPoint(7*s,-56-j*5)
          b.beam([u,0,v],[u,3,v],.092,0x35483a)
          b.block(u,3.17,v,.39,.6,.39,0xfff0cb)
          b.block(u,3.52,v,.51,.1,.51,0x364437)
        }
      }
    })
  }
  for(const [x,z,tag] of [[-65,-118,'RUSSELL STREET'],[103,45,'FREE SCHOOL STREET'],[230,227,'CAMAC STREET'],[318,310,'RAFI AHMAD KIDWAI ROAD'],[659,470,'LOUDON STREET']]){
    add([x,z],(b,det)=>{
      if(!det)return
      b.beam([x,0,z],[x,3.65,z],.067,0x374147)
      for(const s of [-1,1])b.board([x+s*.021,z+s*.021],[.67*s,-.742*s],3.16,3.19,.58,atlas.names.indexOf(tag),atlas)
    })
  }
}
