// No network. Convert the stored Overpass response into metre-scale polygons and lines.
import {readFileSync, writeFileSync} from 'node:fs'
import {toLocal, signedArea, inside, length, closest, randomSeed, centre} from '../src/geo.js'
const {elements,osm3s} = JSON.parse(readFileSync('data/park-street.osm.json'))
const buildings=[], roads=[], areas=[], trees=[], crossings=[], signals=[], shops=[], rails=[]
const metro=[], tracks=[]
const data={centre,source:osm3s, buildings,roads,areas,trees,crossings,signals,shops,rails,metro,tracks}
const widths={trunk:10,motorway:10,primary:10,secondary:9,tertiary:7.2,residential:5.4,
  service:3.7,living_street:4.2,footway:1.55,path:1.5,steps:1.7,track:2.4,busway:4,pedestrian:3}
const clean=g=>g.map(toLocal).filter((p,i,pts)=>!i||length(p,pts[i-1])>.04)
const bounds=([x,z])=>Math.abs(x)<1530 && Math.abs(z)<1450
const nameOf=t=>t['name:en']||t.name||''
function ring(points,outer=true){
  const p=points.slice()
  if (p.length<4 || length(p[0],p.at(-1))>.1) return null
  p.pop()
  if(Math.abs(signedArea(p))<.45) return null
  if((signedArea(p)>0)!==outer) p.reverse()
  return p
}
function polygon(id,t,p,holes=[]){
  if(!p || (!p.some(bounds) && !inside([0,0],p))) return
  const name=nameOf(t)
  if(t.building && t.building!=='no' && t.building!=='roof' && t.location!=='underground'){
    const size=signedArea(p)
    const rand=randomSeed(id)
    const levels=Number.parseInt(t['building:levels'])||0
    const height=Number.parseFloat(t.height)
    const estimate=size<50?1+Math.floor(rand()*2):size<170?2+Math.floor(rand()*3):3+Math.floor(rand()*4)
    const h=height>0?height:levels>0?levels*3.35:id===359096870?12:estimate*3.35
    buildings.push({id,p,holes,h:+h.toFixed(2),source:height>0?'height':levels>0?'levels':'estimate',name})
    return
  }
  const type=t.natural==='water'||t.water||t.leisure==='swimming_pool'?'water':
    t.landuse==='cemetery'?'cemetery':t.leisure==='pitch'?'pitch':
    ['park','garden','playground','golf_course'].includes(t.leisure)||['forest','grass','village_green','recreation_ground'].includes(t.landuse)||['wood','scrub','grassland'].includes(t.natural)?'park':
    id===177708288?'college':null
  if(type) areas.push({id,name,type,p,holes})
}
// Consecutive member ways may be reversed or split. Assemble closed rings first.
function join(members){
  const parts=members.filter(m=>m.geometry).map(m=>clean(m.geometry))
  const result=[]
  while(parts.length){
    const path=parts.pop()
    while(path.length && length(path[0],path.at(-1))>.04){
      const i=parts.findIndex(m=>length(m[0],path.at(-1))<.04 || length(m.at(-1),path.at(-1))<.04)
      if(i<0) break
      const next=parts.splice(i,1)[0]
      if(length(next[0],path.at(-1))>.04) next.reverse()
      path.push(...next.slice(1))
    }
    result.push(path)
  }
  return result
}
const members=new Set()
for(const f of elements.filter(e=>e.type==='relation')){
  const holes=join(f.members.filter(m=>m.role==='inner')).map(p=>ring(p,false)).filter(Boolean)
  for(const line of join(f.members.filter(m=>m.role==='outer'))){
    const p=ring(line)
    if(p)polygon(f.id,f.tags,p,holes.filter(h=>inside(h[0],p)))
  }
  if(f.tags.building) f.members.forEach(m=>members.add(m.ref))
}
for (const f of elements){
  const t=f.tags||{}
  const name=nameOf(t)
  if(f.type==='node'){
    const pt=toLocal(f)
    if(!bounds(pt))continue
    if(t.railway==='subway_entrance'||t.railway==='station')metro.push({id:f.id,name,pt,type:t.railway})
    if(t.natural==='tree')trees.push(pt)
    if(t.highway==='crossing')crossings.push(pt)
    if(t.highway==='traffic_signals')signals.push(pt)
    if(name && (t.shop||['cafe','restaurant','pharmacy','fast_food','bank','ice_cream','post_office','theatre','cinema'].includes(t.amenity))) shops.push({name,pt})
    continue
  }
  if(f.type!=='way' || !f.geometry)continue
  const p=clean(f.geometry)
  if(p.length<2)continue
  if(!members.has(f.id))polygon(f.id,t,ring(p))
  if(!p.some(bounds))continue
  if(t.railway==='subway'&&/North-South/.test(name))tracks.push(p)
  if(t.railway==='tram' && !t.tunnel)rails.push(p)
  if(!t.highway||t.area==='yes'||t.tunnel==='yes'||+t.layer<0) continue
  const kind=t.highway.replace('_link','')
  const foot=['footway','path','steps','pedestrian'].includes(kind)
  const fly=t.bridge==='yes' && !foot
  const lanes=Number.parseInt(t.lanes)
  const w=fly&&name==='Park Street Flyover'?7.9:parseFloat(t.width)||(lanes?lanes*3.05:widths[kind]||4)
  roads.push({id:f.id,p,name,w:Math.min(25,+w.toFixed(2)),kind,foot,fly,alias:t.alt_name||t.old_name||undefined,limit:parseInt(t.maxspeed)||undefined,oneway:['yes','-1'].includes(t.oneway),reverse:t.oneway==='-1'||undefined,lanes:lanes||null})
}
const park=roads.filter(r=>r.name==='Park Street'&&!r.fly)
const nearest=(p,roads)=>roads.flatMap(r=>r.p.slice(1).map((b,i)=>closest(p,r.p[i],b))).sort((a,b)=>length(a,p)-length(b,p))[0]
const near=nearest([0,0],park)
console.log('Park Street nearest centre:',near, 'distance',length([0,0],near))
const chow=roads.filter(r=>r.name==='Chowringhee Road')
console.log('Shared crossing points',park.flatMap(r=>r.p).filter(p=>length(p,nearest(p,chow))<.01))
for(const key of Object.keys(data))if(Array.isArray(data[key]))console.log(key,data[key].length)
console.log('Building height sources',Object.fromEntries(['height','levels','estimate'].map(k=>[k,buildings.filter(b=>b.source===k).length])))
console.log('Landmarks', [...areas,...buildings].filter(a=>[111547636,177708290,177708288,359096870,637073209,9102486].includes(a.id)).map(a=>a.name))
writeFileSync('public/data/kolkata.json',JSON.stringify(data))
