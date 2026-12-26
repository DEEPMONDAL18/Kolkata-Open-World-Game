// Local metres. +X points east, +Z points south, +Y is height.
export const centre = {lat:22.553, lon:88.352}
const east = 111320 * Math.cos(centre.lat * Math.PI / 180)
const south = 110738
export function toLocal({lat,lon}) {
  return [Math.round((lon-centre.lon)*east*100)/100, Math.round((centre.lat-lat)*south*100)/100]
}
export function toDegrees(x,z) {
  return {lat:centre.lat-z/south, lon:centre.lon+x/east}
}
export const length = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1])
export const between = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
export function closest(p,a,b) {
  const x=b[0]-a[0], z=b[1]-a[1]
  const t=((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z || 1)
  return between(a,b,Math.min(1,Math.max(0,t)))
}
export function inside([x,z], ring) {
  let result=false
  for (let i=0,j=ring.length-1; i<ring.length; j=i++) {
    const [ax,az]=ring[i], [bx,bz]=ring[j]
    if ((az>z)!=(bz>z) && x < ax+(z-az)*(bx-ax)/(bz-az)) result=!result
  }
  return result
}
export function segment(a,b) {
  const d=length(a,b)||1
  return {dx:(b[0]-a[0])/d, dz:(b[1]-a[1])/d, d}
}
export function signedArea(ring) {
  let area=0
  for(let i=0,j=ring.length-1;i<ring.length;j=i++)
    area+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1]
  return area/2
}
export function randomSeed(seed) {
  let s=seed>>>0
  return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
}
