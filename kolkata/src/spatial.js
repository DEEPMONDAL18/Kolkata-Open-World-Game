import {closest, length, inside, segment} from './geo.js'

export class Grid {
  cells=new Map()
  add(item,points,margin=0){
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    for(let x=Math.floor((Math.min(...xs)-margin)/32);x<=Math.floor((Math.max(...xs)+margin)/32);x++){
      for(let z=Math.floor((Math.min(...zs)-margin)/32);z<=Math.floor((Math.max(...zs)+margin)/32);z++){
        const id=x*10000+z
        if(!this.cells.has(id))this.cells.set(id,[])
        this.cells.get(id).push(item)
      }
    }
  }
  at([x,z]){return this.cells.get(Math.floor(x/32)*10000+Math.floor(z/32))||[]}
}
export function worldIndex(data){
  const decks=new Grid(), streets=new Grid(), solids=new Grid(), objects=new Grid(), points=new Grid()
  for(const r of data.roads){
    if(r.fly&&r.name==='Park Street Flyover'){
      for(let i=1;i<r.p.length;i++){
        const a=r.p[i-1],b=r.p[i]
        decks.add({a,b,w:r.w},[a,b],r.w*.5+12)
      }
    }
    if(r.fly || r.foot)continue
    r.p.slice(1).forEach((b,i)=>{
      const a=r.p[i]
      streets.add({a,b,r,...segment(a,b)},[a,b],34)
    })
  }
  for(const block of [...data.buildings,...data.areas.filter(a=>a.type==='water')]) {
    solids.add(block,block.p,10)
  }
  for(const shop of data.shops)points.add(shop,[shop.pt],14)
  function road(p,filter=()=>true){
    let best=Infinity, result
    for(const s of streets.at(p)){
      if(!filter(s.r))continue
      const near=closest(p,s.a,s.b), dist=length(near,p)
      if(dist<best){best=dist; result={...s,near,dist}}
    }
    return result
  }
  function disk(p,radius){
    objects.add({p,radius},[p],radius+10)
  }
  function blocked(p,radius=.36,ignoreProps=false,forCamera=false,allowWater=false){
    for(const b of solids.at(p)){
      if((forCamera||allowWater) && b.type==='water')continue
      const hole=b.holes.find(h=>inside(p,h))
      if(!hole && inside(p,b.p))return true
      for(const ring of [b.p,...b.holes]){
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          if(length(closest(p,ring[j],ring[i]),p)<radius)return true
        }
      }
    }
    return !ignoreProps && objects.at(p).some(o=>length(o.p,p)<radius+o.radius)
  }
  function roadside(p,clearance=.35){
    return !streets.at(p).some(s=>length(closest(p,s.a,s.b),p)<s.r.w/2+clearance)
  }
  // Props need the elevated envelope as well as the ground road.
  // Keep the two indexes separate so walking underneath still works.
  function clearDeck(p,reach=0){
    for(const {a,b,w} of decks.at(p)){
      if(length(p,closest(p,a,b))<=w*.5+reach)return false
    }
    return true
  }
  return {shopDoors:[],clearDeck,road,disk,blocked,roadside,points,streets,solids,objects}
}
