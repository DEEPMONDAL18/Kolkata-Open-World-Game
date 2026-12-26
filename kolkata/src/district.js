import {between,segment,closest,length} from './geo.js'

// Ground floor cutouts on a surveyed building edge. All widths in metres.
// The source gives shop points inside buildings, not doorway coordinates.
export const fronts=[
  ["Flurys",226832447,17,.844,11.5,'shop',3,445],
  ['Oxford Bookstore',637079906,16,.635,11.3,'shop',451,858],
  ['Trincas',637079906,17,.73,13.2,'shop',866,1252],
  ['Peter Cat',226832447,2,.28,9],
  ['Bar-B-Q',226832448,6,.22,14.2,'detail',322,623],
  ['Mocambo',254100408,2,.766,9],
  ['Kusum Rolls',254100407,4,.60,5.5],
  ['One Step Up',226832447,17,.22,7.8],
  ['Burger Singh',226832447,2,.453,6.6],
  ['Kashmir Arts Gallery',226832447,2,.117,5.86],
  ['Taco Bell',359293273,0,.902,10.3],
  ['After Hours',226832447,2,.728,6.1]
].map(([name,id,edge,f,w,sheet,top,bottom])=>({name,id,edge,f,w,sheet,top,bottom}))
export const gate=[436,400], grave=[829,642]
export function doorway(data,entry){
  const ring=data.buildings.find(b=>b.id===entry.id).p
  const a=ring[entry.edge],b=ring[(entry.edge+1)%ring.length]
  const {dx,dz}=segment(a,b),[x,z]=between(a,b,entry.f)
  return {...entry,x,z,dx,dz,at:(out=0,offset=0)=>[x+dz*out+dx*offset,z-dx*out+dz*offset]}
}
export function sheetFace(s,a,b,y,h,top,bottom,reps=1,tint=0xffffff){
  s.quad([a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]],[b[0],y,b[1]],
    tint,[reps-.001,1-bottom/1254,.001,1-top/1254])
}
export function drawShop(b,shop,point,bar,d,dx,dz,atlas){
  const {w,f,sheet,name,top,bottom}=shop
  const ends=out=>[point(f-w/(2*d),out),point(f+w/(2*d),out)]
  if(['After Hours','Peter Cat','Taco Bell','Burger Singh','Kashmir Arts Gallery'].includes(name))return
  if(sheet)sheetFace(b[sheet],...ends(.262),.035,3.855,top,bottom)
  else {
    bar(f,.24,3.29,w,.97,.41,0x3a2923)
    b.board(point(f,.46),[dx,dz],2.86,w-.12,.85,atlas.names.indexOf(name),atlas)
  }
  const trim=name==='Oxford Bookstore'?0x951c1c:name==='Flurys'?0x322c2d:name==='Trincas'?0x497c7d:0x492620
  bar(f,.39,3.83,w+.06,.125,.77,trim)
  for(const s of [-1,1]){
    bar(f+s*(w-.11)/2/d,.24,1.95,.15,3.9,.59,trim)
    bar(f+s*.34*w/d,.604,3.75,.73,.056,.17,0xffecaa)
  }
  bar(f,.33,.093,w,.136,.62,0x9b9186)
  bar(f,.64,.092,w*.27,.134,.49,0xcdbca5)
  if(name==='Flurys'||name==='Trincas'){
    for(const pos of name==='Flurys'?[-.216,-.165,.165,.216]:[-.49,-.25,.25,.49]){
      const fl=name==='Flurys', lift=fl?.64:.08,top=fl?3.04:3.86
      const [x,z]=point(f+pos*w/d,fl?.295:.96)
      b.beam([x,lift,z],[x,top,z],fl?.172:.186,0xf5e6ce)
      for(const y of [lift,top-.1])b.beam([x,y,z],[x,y+.116,z],.228,0xe9d4b6)
    }
    if(name==='Trincas')bar(f,.72,3.94,w+.1,.27,1.57,0xf6f0e7)
  }
}

// Scale each end of the elevated way to street height at its shared OSM node.
export function deckHeight(r,p){
  if(r.name!=='Park Street Flyover')return 6.9
  const t=Math.min(1,length(p,r.p[0])/117,length(p,r.p.at(-1))/117)
  return .057+7.243*(t*t*(3-2*t))
}
export function bridgeSurface(data){
  const spans=data.roads.filter(r=>r.fly&&r.name==='Park Street Flyover')
    .flatMap(r=>r.p.slice(1).map((b,i)=>({r,a:r.p[i],b})))
  return (p,prev=0)=>{
    if(p[0]<-300||p[0]>-130||p[1]<-691||p[1]>123)return {y:0}
    let best=Infinity,surface={y:0}
    for(const {r,a,b} of spans){
      const q=closest(p,a,b),dist=length(p,q)
      if(dist>r.w*.5+.25||dist>=best)continue
      const y=deckHeight(r,q)-.057
      if(prev<.01&&y>.095)continue
      best=dist
      surface={y,room:r.w*.5-dist,way:r.id}
    }
    return surface
  }
}
