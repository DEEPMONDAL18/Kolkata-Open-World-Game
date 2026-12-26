// Phase 0. Read-only audit of the saved OSM extract and its game-facing copy.
// Run from the project root. This script never fetches or modifies either map.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {length,toLocal,toDegrees,inside} from '../src/geo.js'
import {inBounds} from '../src/player.js'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const data=read('public/data/kolkata.json')
const {elements,osm3s}=read('data/park-street.osm.json')
assert.equal(osm3s.timestamp_osm_base,data.source.timestamp_osm_base)
const ways=new Map(elements.filter(e=>e.type==='way').map(e=>[e.id,e]))
const node=id=>elements.find(e=>e.type==='node'&&e.id===id)
const same=(a,b)=>length(a,b)<.02
const shared=(road,points)=>road.p.filter(p=>points.some(q=>same(p,q)))
const park=data.roads.filter(r=>r.name==='Park Street').flatMap(r=>r.p)
const rows=[]
for(const [label,id] of [
  ['Chowringhee',1453839264],['Russell Street',27553217],
  ['Free School Street',1393837459],['Camac Street',755135224],
  ['Rafi Ahmad Kidwai Road',27553226],['Loudon Street',27553160]
]){
  const way=ways.get(id), road=data.roads.find(r=>r.id===id)
  assert(way&&road,label+' is missing')
  const junction=shared(road,park)[0]
  assert(junction&&inBounds(...junction),label+' disconnected from Park Street')
  assert(way.geometry.some(pt=>same(toLocal(pt),junction)),label+' moved during import')
  assert([way.tags.name,way.tags.old_name,way.tags.alt_name].some(n=>n?.startsWith(label)))
  const {lat,lon}=toDegrees(...junction)
  rows.push([label,road.name,lat.toFixed(6),lon.toFixed(6)].join('  '))
}
console.log('Shared points with Park Street in game and source')
console.log(rows.join('\n'))
const waysOnRoute=data.roads.filter(r=>r.name==='Park Street Flyover')
const decks=waysOnRoute.filter(r=>r.fly)
assert.equal(decks.length,2)
for(const road of decks){
  const ref=ways.get(road.id)
  assert(road.p.every(p=>ref.geometry.some(g=>same(toLocal(g),p))))
  for(const pt of [road.p[0],road.p.at(-1)]){
    const continuation=waysOnRoute.find(r=>!r.fly&&shared(r,[pt]).length)
    assert(continuation,'Missing flyover approach at '+pt)
    console.log('Deck',road.id,'meets approach',continuation.id,'at',pt.join(', '),'m in plan view')
  }
}
for(const name of ["Flury's",'Peter Cat','Trincas','Oxford Bookstore']){
  const shop=data.shops.find(s=>s.name===name)
  assert(shop&&inBounds(...shop.pt),name+' is missing')
  const source=elements.find(e=>e.type==='node'&&[e.tags?.name,e.tags?.['name:en']].includes(name)&&same(toLocal(e),shop.pt))
  assert(source,'Unmatched shop point for '+name)
  const block=data.buildings.find(b=>inside(shop.pt,b.p)&&!b.holes.some(h=>inside(shop.pt,h)))
  console.log(name,'node',source.id,'footprint',block?.id??'outside recorded footprints')
}
for(const id of [2283710600,2283710601,6135363276,5421528503,5421543288]){
  const stop=node(id)
  assert(stop?.tags.railway&&inBounds(...toLocal(stop)),'Missing transit point '+id)
  console.log(stop.tags.name,stop.id,toLocal(stop))
}
for(const id of [36165294,359096870,111547636,177708288,9102486,728977814,36311853,943967722]){
  const place=[...data.areas,...data.buildings].find(a=>a.id===id)
  assert(place,'Missing landmark '+id)
  console.log(place.name,id,place.p.some(p=>inBounds(...p))?'reaches playable area':'outside current play boundary')
}
console.log('Passed. These checks verify map data and junctions, not visible elevations or entrance placement.')
