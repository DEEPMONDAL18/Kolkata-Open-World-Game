import {parkElevation} from './park-street.js'
import {between,segment,randomSeed,length,signedArea,inside,closest} from './geo.js'

import {inBounds,margin} from './extent.js'
import {fronts,sheetFace,drawShop} from './district.js'
const palette=[0xffe6ba,0xf9d293,0xeeba96,0xfff4de,0xcdddd4,0xf4e4c9,0xe4c2b3,0xd1dbd8,0xdab99c,0xe3c3a0,0xfde5cc]
const special={
  359096870:[0xffefda,0],637073209:[0xffedce,0],254100409:[0xfff9ef,3],226832447:[0xfffefb,1],
  630623014:[0xfffbeb,1],637079906:[0xe4ecea,2]
}
const awnings=[0xb9442c,0x155249,0xe6ae39,0x214461,0x306e61,0x913738]
// Keep the full tank stand on its own roof, clear of courtyards and notches.
function roomOnRoof(p,holes,q){
  if(!inside(q,p)||holes.some(r=>inside(q,r)))return false
  const space=1.72
  for(const ring of [p,...holes]){
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      if(length(q,closest(q,ring[i],ring[j]))<space)return false
    }
  }
  return true
}
export function building(batch,b,index,atlas,detail){
  const used=new Set(), {id,p,holes,h}=b,rand=randomSeed(id*113)
  const [tint,style]=special[id]||[palette[Math.floor(rand()*palette.length)],h>27?2:Math.floor(rand()*4)]
  const heritage=style<2
  const floors=Math.max(1,Math.round(h/3.35)), first=Math.min(h,floors===1?h:3.92)
  const trim=heritage?0xfff3da:0xddd7c7
  if(!detail)batch.ink.flat(p,holes,h,0xaba597)
  for(const ring of [p,...holes])for(let j=0,i=ring.length-1;j<ring.length;i=j++){
    const a=ring[i],z=ring[j]
    const {dx,dz,d}=segment(a,z)
    const centre=between(a,z,.5),yaw=-Math.atan2(dz,dx)
    const point=(f,out)=>[a[0]+dx*d*f+dz*out,a[1]+dz*d*f-dx*out]
    const bar=(f,out,y,w,thick,depth,c)=>{
      const [x,z]=point(f,out)
      batch.block(x,y,z,w,thick,depth,c,yaw)
    }
    const count=Math.max(1,Math.round(d/(heritage?3.55:3.85)))
    const rd=d>2.25 && index.road(centre)
    const front=rd && rd.dist<rd.r.w*.5+11 && (rd.near[0]-centre[0])*dz-(rd.near[1]-centre[1])*dx>0
    const features=ring===p?fronts.filter(s=>s.id===id&&s.edge===i):[]
    const stores=features.length||front && rd.r.w>=5 && ![637073209,359096870].includes(id)
    if(!detail){
      if(d<1.9){
        batch.ink.quad([a[0],-.1,a[1]],[a[0],h,a[1]],[z[0],h,z[1]],[z[0],-.1,z[1]],tint)
        continue
      }
      const retail=id===637079906?6:id===226832447?4:4+(id+j)%3
      const edu=id===637073209||id===359096870
      const historic=[254100409,226832447,630623014].includes(id)
      const floor=(y,fh,k)=>{
        if(edu)sheetFace(batch.detail,a,z,y,fh,...(id===637073209?[631,931]:[942,1252]),count/4)
        else if(historic){
          const bands=[3,316,637,943,1254],r=id===226832447?2:id===630623014?3:k%2
          sheetFace(batch.estate,a,z,y,fh,bands[r]+2,bands[r+1]-3,count/4)
        }else batch.face(a,z,y,fh,tint,style,count)
      }
      if(edu)floor(-.06,first+.06,0)
      else batch.face(a,z,-.06,first+.06,stores?0xfffaf0:tint,stores?retail:special[id]?style:7,count)
      const fh=(h-first)/Math.max(1,floors-1)
      for(let k=1;k<floors;k++)floor(first+(k-1)*fh,fh,k)
      continue
    }
    if(d<1.1)continue
    bar(.5,.04,h-.06,d+.18,.29,.54,trim)
    bar(.5,.08,.12,d,.24,.22,0x898277)
    const local=inBounds(...centre)
    // These narrow faces stay in the existing neighbourhood mesh, including
    // the raised bands on shutters and the slats on utility grilles.
    function panel(f,width,out,y,height,col){
      const l=point(f-width/(2*d),out),r=point(f+width/(2*d),out)
      batch.ink.quad([l[0],y,l[1]],[l[0],y+height,l[1]],
        [r[0],y+height,r[1]],[r[0],y,r[1]],col)
    }
    if(!front && !special[id]&&!features.length){
      // For a wall crossing the limit, cut the ledge back to the playable
      // side. Leave the rest of the background building unchanged.
      if(!local || margin(...a)<.42 || margin(...z)<.42){
        const clear=t=>margin(...point(t,0))>=.42
        const t=clear(0)?0:clear(1)?1:clear(.5) ? .5 : null
        if(t!==null){
          const edge=end=>{
            if(clear(end))return end
            let lo=t,hi=end
            for(let n=0;n<12;n++){
              const mid=(lo+hi)/2
              if(clear(mid))lo=mid
              else hi=mid
            }
            return lo
          }
          const lo=edge(0),hi=edge(1)
          if((hi-lo)*d>.18)bar((hi+lo)/2,.06,floors===1?first-.5:first-.04,(hi-lo)*d,.24,.65,trim)
        }
        continue
      }
      // Secondary elevations, rear lanes and internal courtyards.
      const y=floors===1?first-.5:first-.04
      bar(.5,.06,y,d,.24,.65,trim)
      if(d<4)continue
      panel(.5,d,.02,y-.22,.1,heritage?0x8f755d:0x797a74)
      for(let k=1;k<floors;k++){
        const floor=first+(k-1)*(h-first)/(floors-1)
        if(heritage||k%2===1)bar(.5,.06,floor+.55,d,.107,.28,trim)
      }
      if(d>=6 && !index.blocked(point(.5,.36),.1,true)){
        const f=(id+i)%2?.16:.84, metal=heritage?0x27524a:0x444b4c
        bar(f,.08,1.94,1.26,.82,.17,metal)
        panel(f,1.13,.18,1.64,.6,0x272b29)
        for(let n=0;n<5;n++)panel(f,1.11,.19,1.69+n*.113,.056,heritage?0x4e7362:0x747976)
        bar(f,.13,2.39,1.42,.106,.47,trim)
      }
      continue
    }
    if(local&&d>7&&margin(...a)>.5&&margin(...z)>.5){
      if(id===637073209){
        const radius=Math.min(1.24,d/count*.39)
        bar(.5,.18,3.71,d,.11,.22,0x477063)
        for(let n=0;n<count;n++){
          const f=(n+.5)/count
          const arch=j=>{
            const angle=Math.PI*j/8
            const [x,z]=point(f+Math.cos(angle)*radius/d,.142)
            return [x,2.21+Math.sin(angle)*radius,z]
          }
          for(let j=0;j<8;j++)batch.beam(arch(j),arch(j+1),.158,trim)
          for(const t of [-1,1]){
            const u=f+t*radius/d
            bar(u,.124,1.14,.206,2.2,.225,trim)
            bar(u,.141,2.204,.317,.155,.28,trim)
            bar(u,.141,.311,.35,.422,.31,trim)
          }
          if(floors>1){
            bar(f,.14,first+.79,2*radius,.084,.19,0x426354)
            for(let j=-4;j<=4;j++)panel(f+radius*j/(4*d),.091,.136,first,.75,trim)
          }
        }
      }else if(id===359096870){
        for(let n=0;n<count;n++){
          const f=(n+.5)/count
          bar(f,.09,1.22,1.68,.124,.33,trim)
          if(n)bar(n/count,.088,h/2,.31,h-.26,.182,0x9c4d3d)
        }
      }
    }
    // Projecting stone sills, drainpipes and separate air-conditioning boxes.
    for(let k=1;k<floors;k++){
      const y=first+(k-1)*(h-first)/(floors-1)
      bar(.5,.055,y,d,.139,.34,0xd9cfc0)
      if(d>6 && (id+k)%3===0){
        const f=(.5+(id+k*3)%count)/count
        bar(f,.23,y+.85,.91,.61,.49,0xbdbcb1)
        bar(f,.49,y+.85,.76,.45,.045,0x54544a)
        for(let n=0;n<5;n++){
          if(local)panel(f,.73,.531,y+.66+n*.082,.027,0xc7c4ba)
          else bar(f,.519,y+.675+n*.082,.73,.022,.03,0xc7c4ba)
        }
      }
    }
    if(d>9){
      const [x,z]=point(.03,.21)
      batch.beam([x,.22,z],[x,h,z],.063,0x82755f)
    }
    bar(.5,.1,first-.04,d+.18,.24,.65,trim)
    if(heritage || special[id]){
      bar(.5,.09,h-.62,d,.15,.47,trim)
      for(let k=0;k<=count;k+=2){
        bar(k/count,.035,(h+first)/2,.35,Math.max(.12,h-first),.36,trim)
        bar(k/count,.11,h-.59,.51,.36,.45,trim)
        if(!stores){
          bar(k/count,.21,first/2,.53,first,.68,trim)
          bar(k/count,.26,.4,.75,.8,.83,0xd8cbb4)
        }
      }
    }else if(d>4){
      for(let k=2;k<floors;k+=2)bar(.5,.18,first+(k-1)*(h-first)/(floors-1),d,.17,.58,trim)
    }
    if(ring===p)parkElevation(id,i,batch,d,h,point,bar)
    if(!stores)continue
    for(const shop of features)drawShop(batch,shop,point,bar,d,dx,dz,atlas)
    const allot=Math.max(1,Math.round(d/7.8))
    for(let k=0;k<allot;k++){
      // This entrance shares a narrow approach with a pavement fixture.
      const f=id===359096691&&i===1&&k===0?.23:(k+.5)/allot,pos=point(f,.6)
      if(features.some(s=>Math.abs(f-s.f)*d<(s.w+d/allot)/2))continue
      // The side wall here abuts 383590453. Keep the café on the same
      // building and use the street-facing bay next to the bookshop.
      const blue=id===656173033&&i===1&&k===allot-1
      const shop=index.points.at(pos)
        .filter(s=>id!==656173033||(blue?s.name==='Blue Tokai Coffee Roasters':
          !['Blue Tokai Coffee Roasters','Bahrisons Booksellers Kolkata'].includes(s.name)))
        .map(s=>({...s,dist:length(s.pt,pos)}))
        .filter(s=>s.dist<10&&s.name!=="Flury's"&&!fronts.some(q=>q.name===s.name)).sort((a,b)=>a.dist-b.dist)[0]
      const w=d/allot
      const c=shop?.name==="Flury's"?0xc32672:awnings[Math.floor(rand()*awnings.length)]
      const named=shop&&!used.has(shop.name)&&w>3
      if(named){
        batch.board(pos,[dx,dz],2.92,w-.21,.88,atlas.names.indexOf(shop.name),atlas)
        used.add(shop.name)
        if((blue||shop.dist<8)&&w>3.42&&index.shopDoors&&!index.shopDoors.some(e=>e.name===shop.name&&length(e.at(),pos)<12)){
          index.shopDoors.push({name:shop.name,at:(n=0)=>point(f,n),dx,dz,w})
        }
        bar(f,.3,3.39,w-.07,.94,.5,0x303939)
      }else if(local){
        // Unlabelled bays have roll-up sun blinds, not empty shop signs.
        // The fabric has a narrow brass hem and a recessed top track.
        const textile=c===0xe6ae39?0xad7636:c
        bar(f,.12,3.48,w-.035,.68,.32,heritage?0x534437:0x384144)
        panel(f,w-.14,.293,3.2,.55,textile)
        for(let n=0;n<4;n++)panel(f,w-.14,.302,3.265+n*.111,.023,0x48433d)
        bar(f,.22,3.14,w,.094,.39,heritage?0xc5ac7d:0x979a91)
        bar(f,.10,.245,w-.05,.19,.26,0x514844)
        for(const a of [-1,1])bar(f+a*(w-.15)/(2*d),.1,1.66,.109,2.85,.22,0x433c35)
      }else bar(f,.17,3.42,w,.86,.38,c)
      if(rd.dist>rd.r.w/2+1.7 && w>2.8 && (id+k)%3!==1){
        const striped=(k+id)%3===0
        if(local){
          // Continuous canopy with stripes on its skin. Keep the front
          // edge above the door swing and the back below the lettering.
          const start=named?2.857:3.103, outer=start-.316
          const [x,z]=point(f,.79)
          const width=w-.09
          batch.block(x,start-.158,z,1.42,.066,width,c,yaw+Math.PI/2,-.23)
          bar(f,1.464,outer-.081,width,.211,.085,c)
          if(striped){
            const n=2*Math.round(width/.94)+1
            for(let l=1;l<n;l+=2){
              const frac=f+width*((l+.5)/n-.5)/d
              const vertex=(s,r,y)=>{
                const [x,z]=point(frac+s*width/(2*n*d),r)
                return [x,y,z]
              }
              for(const sign of [1,-1]){
                const a=start+sign*.041,b=outer+sign*.041
                batch.ink.quad(vertex(sign,.104,a),vertex(sign,1.48,b),
                  vertex(-sign,1.48,b),vertex(-sign,.104,a),0xffe3b7)
              }
              panel(frac,width/n,1.515,outer-.188,.213,0xffe3b7)
            }
          }
          panel(f,width,1.522,outer-.174,.031,0xf2d3a6)
          continue
        }
        const n=striped?Math.round(w/.48):1
        for(let l=0;l<n;l++){
          const frac=(k+(l+.5)/n)/allot
          const [x,z]=point(frac,.79)
          const col=l%2?0xffe3b7:c
          // The canopy slopes out from the shop.
          batch.block(x,2.84,z,1.42,.105,w/n,col,yaw+Math.PI/2,-.23)
          bar(frac,1.46,2.56,w/n,.24,.1,col)
        }
      }
    }
  }
  if(detail&&signedArea(p)>150){
    const x=p.reduce((v,q)=>v+q[0],0)/p.length,z=p.reduce((v,q)=>v+q[1],0)/p.length
    const local=inBounds(x,z)
    if(!special[id] && (local?roomOnRoof(p,holes,[x,z]):index.solids.at([x,z]).includes(b)&&index.blocked([x,z],.01,true))){
      batch.block(x,h+.74,z,2.7,1.48,2.1,0xbab8ad)
      batch.beam([x,h+1.48,z],[x,h+2.78,z],.84,0x3c4849)
      batch.beam([x,h+2.74,z],[x,h+2.89,z],.88,0x273539)
      if(local){
        batch.block(x,h+1.44,z,2.85,.12,2.22,0xe0d7c4)
        batch.beam([x,h+1.63,z],[x,h+1.73,z],.89,0x273539)
        batch.beam([x,h+2.86,z],[x,h+2.99,z],.34,0x1e3032)
      }
    }
  }
}
