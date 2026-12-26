// The original walking and driving limits, including the two existing exceptions.
export const west=-1280,east=1280,north=-1280,south=1280
export function inBounds(x,z){
  return Math.hypot(x,z)<=1100 || Math.hypot(x-820,z-715)<296 ||
    (x>=-1210 && x<=-470 && z>=345 && z<=1210)
}
export function margin(x,z){
  return Math.max(1100-Math.hypot(x,z),296-Math.hypot(x-820,z-715),Math.min(x+1210,-470-x,z-345,1210-z))
}
