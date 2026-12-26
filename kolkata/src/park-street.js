import * as T from 'three'
import {masonry} from './stone.js'
import {fronts,doorway} from './district.js'
import {length} from './geo.js'

// Street-facing walls only, in building-edge order. Every opening is tied
// to the existing wall, so the frontage never moves a shop door.
const elevations=new Map([
  [254100409,[0,1,3,4,33]], // Park Mansions, including the short corner
  [226832447,[17,1,2]],     // Flurys and the return along the lane
  [226832448,[6]],          // Bar-B-Q
  [637079906,[16,17]],      // Oxford and Trincas
  [630623014,[2]], [254100407,[5]], [359293273,[0]]
])
const pearl=0xfff6df,warm=0xe8d9ba,grey=0xb7a68e,iron=0x283d40
export function parkElevation(id,edge,b,d,h,point,bar){
  if(!elevations.get(id)?.includes(edge))return
  const palace=id===254100409,hotel=id===637079906,flurys=id===226832447
  const top=3.92,n=Math.max(1,Math.round(h/3.35)-1),rise=(h-top)/n
  const bays=palace?Math.max(1,Math.round(d/6.63)):Math.round(d/(hotel?4.52:4.08))
  const width=d/bays,plaster=palace?0xfff9ee:hotel?0xddddcb:flurys?0xf3e1c3:0xe1c59d
  const trim=hotel?0x375353:palace?0x67333a:flurys?0x294741:0x4b4441
  const strip=(offset,y,w,t,depth,c)=>bar(.5,offset,y,w,t,depth,c)
  for(const [dy,t,depth,color] of [[.08,.16,.89,pearl],[-.135,.18,.72,plaster],[-.3,.09,.67,grey],[-.75,.75,.42,plaster]])
    strip(.21,h+dy,d,t,depth,color)
  for(let j=0;j<=bays;j++){
    const u=j/bays,wide=palace?.68:.39
    bar(u,.29,(h+top)/2,wide,h-top,.58,pearl)
    for(const [y,w,t] of [[top+.24,wide+.27,.46],[h-1.22,wide+.25,.18],[h-1.04,wide+.39,.14],[h+.24,wide+.16,.47]])
      bar(u,.37,y,w,t,.69,plaster)
    if(palace){
      for(let i=1;i<15;i++)bar(u,.586,top+i*.38,wide,.02,.024,grey)
      bar(u,.61,h-1.36,wide+.12,.12,.17,0xb18a50)
      bar(u,.25,h+.58,wide+.12,.22,.63,warm)
    }
    if(j===bays)continue
    const f=(j+.5)/bays
    if(palace||flurys&&j%3===0){
      bar(f,.17,h+.63,width,.11,.23,pearl)
      for(let k=-4;k<=4;k++)bar(f+width*k/10/d,.17,h+.37,.105,.51,.134,plaster)
    }
    for(let k=0;k<n;k++){
      const y=top+k*rise
      bar(f,.125,y+rise/2,width-.03,rise-.04,.24,plaster)
      bar(f,.29,y+.08,width,.176,.59,pearl)
      bar(f,.305,y+.21,width,.057,.39,grey)
      const arch=palace&&k!==1||!hotel&&k===n-1&&n>=3
      const count=palace?3:hotel?2:1,step=(width-.95)/count
      const w=palace?step*.73:hotel?step*.88:step*.7
      const r=w/2,winH=Math.min(2.23,rise*.69)-(k===n-1?.35:0),base=y+.57
      for(let u=0;u<count;u++){
        const mid=f+step*(u-(count-1)/2)/d
        const ledge=base+winH-(arch?r:0)
        const win=(dx,z,Y,width,height,depth,col)=>bar(mid+dx/d,z,Y,width,height,depth,col)
        const tint=(k*5+j*7+u*3)%7
        win(0,.272,(base+ledge)/2,w,ledge-base,.044,trim)
        win(0,.304,(base+ledge)/2,w-.14,ledge-base-.12,.018,[0x263c42,0x495b61,0x364c4e,0x202e35,0x584d43,0x5c625e,0x414a4a][tint])
        // Tinted panes pick up a lighter band of sky at their upper edges.
        const corner=(offset,Y)=>{
          const [x,z]=point(mid+offset/d,.319)
          return [x,Y,z]
        }
        const half=r-.105,cap=ledge-.095
        b.ink.quad(corner(-half,base+.093),corner(-half,cap),corner(half,cap),corner(half,base+.093),[0x607582,0x7d8881,0x718c98,0x3e565f,0x9e8c73,0x647775,0x485b69][tint])
        for(const h of [0,9])for(let k=0;k<3;k++)b.ink.rgb[b.ink.rgb.length-12+h+k]*=.26
        win(0,.361,(base+ledge)/2,.059,ledge-base,.073,trim)
        if(w>1.7)for(const side of [-1,1])win(side*w*.247,.346,(base+ledge)/2,.043,ledge-base,.055,trim)
        win(0,.331,ledge-.39,w,.064,.068,trim)
        win(0,.405,base,w+.39,.125,.391,pearl)
        for(const side of [-1,1])win(side*(r+.05),.34,(base+ledge)/2,.12,ledge-base,.193,pearl)
        if(arch){
          const pt=(angle,R,out)=>{
            const [x,z]=point(mid+R*Math.cos(angle)/d,out)
            return [x,ledge+R*Math.sin(angle),z]
          }
          for(let a=0;a<8;a++){
            const A= Math.PI*a/8,B=A+Math.PI/8
            b.ink.quad(pt(A,0,.3),pt(A,r,.3),pt(B,r,.3),pt(B,0,.3),trim)
            b.ink.quad(pt(A,r,.42),pt(A,r+.134,.42),pt(B,r+.134,.42),pt(B,r,.42),pearl)
            b.ink.quad(pt(A,r,.31),pt(A,r,.42),pt(B,r,.42),pt(B,r,.31),grey)
          }
          win(0,.383,ledge+r+.06,.164,.23,.205,warm)
        }else win(0,.375,ledge+.048,w+.34,.124,.365,pearl)
      }
      if(palace&&k===1||flurys&&k%2===0&&j%4!==3||!hotel&&!palace&&k===0&&n>1){
        const span=width-.62
        bar(f,.57,y+.394,span,.182,1.1,grey)
        bar(f,.6,y+.462,span,.124,1.13,pearl)
        bar(f,1.04,y+1.25,span,.08,.11,iron)
        bar(f,1.04,y+.985,span,.031,.05,iron)
        const bars=Math.floor(span/.23)
        for(let i=0;i<=bars;i++)bar(f+(i/bars-.5)*span/d,1.037,y+.85,.04,.76,.047,iron)
        for(const s of [-1,1])bar(f+s*span/2/d,.681,y+1.25,.083,.081,.78,iron)
      }
    }
  }
  strip(.31,3.99,d,.185,.91,pearl)
  if(palace){
    strip(.315,top+rise,d,.49,.24,0xb83b3b)
    strip(.327,top+2*rise,d,.24,.51,pearl)
  }
}

// Hand-painted enamel and gilt lettering are rasterised once, locally.
function panel(text,w,h,bg,ink,sub='',italic=false){
  const c=document.createElement('canvas')
  c.width=1024;c.height=Math.round(1024*h/w)
  const g=c.getContext('2d'),H=c.height
  g.fillStyle=bg;g.fillRect(0,0,1024,H)
  g.strokeStyle=ink;g.lineWidth=3
  g.strokeRect(11,10,1002,H-20)
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink
  g.font=(italic?'italic ':'')+'bold '+Math.round(H*(sub?.49:.61))+'px Georgia,serif'
  g.fillText(text,512,sub?H*.42:H*.535,931)
  if(sub){
    g.font='600 '+Math.round(H*.173)+'px sans-serif'
    g.fillText(sub,512,H*.768,915)
    g.fillRect(84,H*.756,145,2);g.fillRect(795,H*.756,145,2)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
}

function festival(root,index,data){
  // A decorative Park Street festival span. Position its cast-iron posts
  // on clear pavement, independently of the traffic and door networks.
  const r=index.road([44,-9],r=>r.name==='Park Street')
  if(!r)return
  const {dx,dz}=r,a=Math.atan2(dx,dz)
  const at=(q,u,v)=>[q[0]+u*dz+v*dx,q[1]-u*dx+v*dz]
  const free=q=>index.roadside(q,.17)&&!index.blocked(q,.39)&&fronts.every(f=>length(q,doorway(data,f).at(.7))>2)
  const points=[],tint=0xffd57e,teal=0x123e3a
  const group=new T.Group()
  group.rotation.y=a;root.add(group)
  let anchor
  for(let i=0;i<=24;i++){
    const q=at(r.near,0,(i%2?1:-1)*Math.ceil(i/2)*.48)
    if([-1,1].every(s=>free(at(q,s*9.91,0)))){anchor=q;break}
  }
  if(!anchor)return
  group.position.set(anchor[0],0,anchor[1])
  const metal=masonry(),{box,drum}=metal
  for(const s of [-1,1]){
    const x=s*9.91
    index.disk(at(anchor,x,0),.21)
    drum(x,4,0,.11,8,teal,.095,10)
    drum(x,.67,0,.24,1.29,iron,.17,10)
    for(const y of [.18,1.31,6.24,7.68,8.09])drum(x,y,0,.199,.143,tint,.199,12)
    drum(x,8.42,0,.147,.64,teal,.02,10)
    if(s===1)for(const k of [0,1]){
      const name=panel('P A R K   S T R E E T',6.86,1.285,'#103732','#ffe7a9','K  O  L  K  A  T  A')
      name.position.set(0,7.41,k?.105:-.105);name.rotation.y=k?0:Math.PI
      group.add(name)
    }
  }
  box(0,7.41,0,6.99,1.403,.19,0xb89a62)
  // Each lantern sits on the same cable curve used to build its supporting rail.
  for(let row=0;row<2;row++){
    const y=x=>row?6.91+.012*x*x:5.94+.019*x*x
    for(let i=0;i<32;i++){
      const x=-9.91+19.82*i/32,z=x+19.82/32
      box((x+z)/2,(y(x)+y(z))/2,0,Math.hypot(z-x,y(z)-y(x))+.018,.053,.052,teal,0,0,Math.atan2(y(z)-y(x),z-x))
      if(row&&i%2===0)box(x,(y(x)+5.94+.019*x*x)*.5,0,.026,Math.abs(y(x)-5.94-.019*x*x),.035,teal)
      for(let j=0;j<3;j++){
        const u=x+j*(z-x)/3
        if(!row||Math.abs(u)>3.51)points.push(u,y(u)-.084,0)
      }
    }
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=s*(4.17+i*1.745),y=6.37+.019*x*x
    for(let j=0;j<8;j++){
      const th=j*Math.PI/4
      box(x+.194*Math.cos(th),y+.194*Math.sin(th),0,.39,.034,.049,tint,0,0,th)
      points.push(x+.34*Math.cos(th),y+.34*Math.sin(th),0)
    }
  }
  group.add(metal.finish())
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const bulbs=new T.Points(geo,new T.PointsMaterial({size:.094,color:0xffedab}))
  group.add(bulbs)
  return bulbs
}

export function parkStreet(data,index){
  const root=new T.Group()
  root.name='Park Street • façades, clocks and lights'
  const m=masonry(),{drum,box,dome,column}=m
  const gold=0xcc9b4e
  // Park Mansions corner rotunda, concentric clock case and octagonal base.
  const x=121.85,z=53
  drum(x,13.54,z,3.72,.48,pearl,3.58,8)
  drum(x,14.03,z,3.22,.73,warm,3.16,16)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    column(x+Math.sin(a)*2.75,14.38,z+Math.cos(a)*2.75,.226,3.72,pearl,warm)
  }
  drum(x,18.25,z,3.19,.36,pearl)
  drum(x,18.52,z,3.36,.17,gold)
  dome(x,18.61,z,2.89,2.49,pearl)
  drum(x,21.45,z,.41,.89,gold,.24)
  drum(x,22.27,z,.18,1.16,gold,.019)
  for(let i=0;i<12;i++)m.place(new T.TorusGeometry(2.918,.045,4,12,Math.PI*.5).scale(1,.866,1),x,18.6,z,gold,i*Math.PI/6)
  const angle=-1.97
  const clock=new T.Group()
  clock.position.set(x+3*Math.sin(angle),16.13,z+3*Math.cos(angle))
  clock.rotation.y=angle
  const casework=masonry()
  casework.place(new T.CircleGeometry(1.21,32),0,0,0,0xffecc6)
  casework.place(new T.TorusGeometry(1.25,.104,8,36),0,0,.012,gold)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    casework.box(Math.sin(a)*1.024,Math.cos(a)*1.024,.03,.06,.19,.055,iron,0,0,-a)
  }
  clock.add(casework.finish())
  const hands=[.57,.91].map(l=>{
    const h=new T.Mesh(new T.BoxGeometry(.064,l,.043).translate(0,l/2,0),new T.MeshBasicMaterial({color:0x20292d}))
    h.position.z=.101;clock.add(h);return h
  })
  root.add(clock)
  const labels={
    'Flurys':['Flurys','#99254e','#fff3d9','T E A   R O O M   •   1 9 2 7'],
    'Oxford Bookstore':['OXFORD','#8a231b','#ffead3','B O O K S T O R E'],
    'Trincas':['Trincas','#174944','#ffde9f','P A R K   S T R E E T'],
    'Bar-B-Q':['BAR-B-Q','#411c21','#f6c779','R E S T A U R A N T'],
    'After Hours':['AFTER HOURS','#36132d','#ffb2ce','C L U B']
  }
  for(const f of fronts){
    const words=labels[f.name]
    if(!words)continue
    const shop=doorway(data,f),a=Math.atan2(shop.dz,-shop.dx)
    const w=f.w*.726,h=f.name==='After Hours'?1.17:1.48
    const sign=panel(words[0],w,h,...words.slice(1),['Flurys','Trincas'].includes(f.name))
    const [u,v]=shop.at(.871)
    sign.position.set(u,4.966,v);sign.rotation.y=a;root.add(sign)
    const [px,pz]=shop.at(.684)
    box(px,4.966,pz,w+.14,h+.143,.345,gold,a)
    for(const s of [-1,1]){
      const [x,z]=shop.at(.389,s*w*.403)
      box(x,4.873,z,.18,.93,.82,iron,a)
    }
  }
  root.add(m.finish())
  const bulbs=festival(root,index,data)
  return {root,update(hour,night){
    hands[0].rotation.z=-hour*Math.PI/6;hands[1].rotation.z=-hour*Math.PI*2
    if(bulbs)bulbs.material.size=.092+.077*night
  }}
}
