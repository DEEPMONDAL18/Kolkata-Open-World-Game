import {terrace} from './stone.js'
import {length} from './geo.js'
import {places} from './places.js'

import {inBounds} from './extent.js'
export {inBounds}
const direction=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])
export class Player {
  constructor(index){
    this.index=index
    this.visit(0)
  }
  visit(n){
    const {at,look}=places[n]
    this.x=at[0];this.z=at[1];this.y=0
    this.ground=0;this.dancing=false;this.danceWeight=0
    this.speed=this.vx=this.vy=this.vz=0
    this.entering=0;this.strike=0;this.lookRate=0;this.liftRate=0;this.camX=this.camZ=undefined
    this.yaw=this.facing=direction(at,look)
    this.pitch=places[n].pitch??.145
    this.distance=places[n].distance??2.56
    this.portrait=false
    this.edge=false
    this.place=n
    this.sinceVisit=0
  }
  jump(){
    if(this.y===0)this.vy=6.1
  }
  step(keys,dt){
    const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'))
    const right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
    this.lookRate+=((Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*1.88-this.lookRate)*(1-Math.exp(-dt*13))
    this.yaw+=this.lookRate*dt
    this.tilt((Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp')))*dt*1.1)
    this.boost=Math.max(0,(this.boost||0)-dt)
    const speed=this.swimming?2.08:(keys.has('ShiftLeft')||keys.has('ShiftRight'))?(this.boost?8.3:6.75):2.55
    const v=speed/(Math.hypot(forward,right)||1)
    const ax=(Math.sin(this.yaw)*forward-Math.cos(this.yaw)*right)*v
    const az=(Math.cos(this.yaw)*forward+Math.sin(this.yaw)*right)*v
    const ease=1-Math.exp(-dt*(this.y>0?4.7:forward||right?8.7:12))
    this.vx+=(ax-this.vx)*ease
    this.vz+=(az-this.vz)*ease
    if(forward||right){
      const angle=Math.atan2(ax,az)-this.facing
      this.facing+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*10.5))
    }
    this.vy-=17.9*dt
    this.y=Math.max(0,this.y+this.vy*dt)
    if(this.y===0)this.vy=0
    const dx=this.vx*dt,dz=this.vz*dt
    const before=[this.x,this.z]
    this.edge=false
    const can=(x,z)=>{
      if(!this.indoor&&!inBounds(x,z)){this.edge=true;return false}
      return this.canMove?this.canMove([x,z]):!this.index.blocked([x,z],.33)
    }
    if(Math.abs(dx)+Math.abs(dz)>.00001){
      if(can(this.x+dx,this.z+dz)){this.x+=dx;this.z+=dz}
      else if(can(this.x+dx,this.z))this.x+=dx
      else if(can(this.x,this.z+dz))this.z+=dz
    }
    this.speed=length(before,[this.x,this.z])/dt
    this.sinceVisit+=this.speed*dt
  }
  tilt(delta){this.pitch=Math.min(.98,Math.max(-.3,this.pitch+delta))}
  camera(camera,dt){
    const blocked=(pt,r)=>{
      const entry=!this.indoor&&terrace(pt)
      if(entry)return entry.blocked||entry.y>this.ground+1.02
      return this.index.blocked(pt,r,true,true)
    }
    if(this.portrait){
      const angle=this.facing+Math.PI+.18
      let r=1.04
      while(r>.26&&blocked([this.x-Math.sin(angle)*r,this.z-Math.cos(angle)*r],.13))r-=.08
      const h=this.y+1.48+this.ground
      camera.position.set(this.x-r*Math.sin(angle),h+.13,this.z-r*Math.cos(angle))
      camera.lookAt(this.x,h,this.z)
      return true
    }
    const sx=Math.sin(this.yaw),sz=Math.cos(this.yaw)
    const pitch=this.pitch
    const reach=(this.armed?1.31:this.distance)*Math.cos(pitch)
    // Keep the sights clear of the player's silhouette. Test the offset
    // camera path as well as the normal boom when aiming near a corner.
    let offset=this.armed?.63:0
    if(offset)for(let r=0;r<=reach+.18;r+=.18){
      if(blocked([this.x-sx*r-sz*offset,this.z-sz*r+sx*offset],.23)){
        offset=0
        break
      }
    }
    // Shorten the boom before a wall. Keep the focal point above the shoulders.
    let safe=reach
    for(let r=.29;r<=reach+.19;r+=.19){
      if(blocked([this.x-sx*r,this.z-sz*r],.22)){
        safe=Math.max(.14,r-.29)
        break
      }
    }
    this.boom=Math.min(safe,(this.boom??safe)+dt*6)
    const approach=this.indoor?0:Math.max(0,1-this.sinceVisit/9)
    const scenic=this.place===6?1.43:this.place===0?.72:.195
    const lift=(this.armed?1.45:1.25+approach*(this.place===6?.71:this.place===0?.38:0))+this.ground+this.y*.61+.55*Math.max(0,1-this.boom/1.4)
    const damp=Math.exp(-dt*18)
    if(!Number.isFinite(this.camX)||Math.hypot(this.x-this.camX,this.z-this.camZ)>1.1){this.camX=this.x;this.camZ=this.z}
    this.camX=this.x+(this.camX-this.x)*damp
    this.camZ=this.z+(this.camZ-this.z)*damp
    const shoulder=this.armed?offset:this.indoor||safe<1.4?0:.195+approach*(scenic-.195)
    const cx=this.camX-sz*shoulder,cz=this.camZ+sx*shoulder
    camera.position.set(cx-this.boom*sx,lift+this.boom*Math.tan(pitch),cz-this.boom*sz)
    camera.lookAt(cx,lift,cz)
    return this.boom>.46&&(!this.armed||offset>0)
  }
}
