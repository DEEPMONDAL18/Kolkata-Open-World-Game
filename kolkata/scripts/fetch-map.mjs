// Manual, one-time import. Never called by Vite, the game or the build.
import {existsSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

const target='data/park-street.osm.json'
if (existsSync(target)) {
  console.log('Map already saved. No request made.')
  process.exit(0)
}
// Include a buffer beyond the playable radius and the southeast end of Park Street.
const query=`[out:json][timeout:90][bbox:22.539,88.340,22.5645,88.3695];
(
  way[~"^(highway|building|landuse|natural|water|waterway|leisure|amenity|railway|historic|tourism|shop|barrier|place)$"~"."];
  relation[type=multipolygon][~"^(building|landuse|natural|water|leisure|amenity|historic|tourism)$"~"."];
  node[~"^(name|name:en|highway|natural)$"~"."];
);
out body geom;`
const url='https://overpass-api.de/api/interpreter'
const raw=execFileSync('curl',['-sS','--fail-with-body','--compressed','--max-time','150','-A','ParkStreetLocalGame/0.1 (one-time Kolkata map extract)','--data-urlencode','data='+query,url],{maxBuffer:60e6})
const map=JSON.parse(raw)
if (map.remark || !(map.elements?.length>100)) throw Error(map.remark || 'Incomplete extract')
writeFileSync(target,raw,{flag:'wx'})
console.log(map.osm3s,map.elements.length,'map features saved.')
