import {MathUtils} from 'three'
import {victoriaCentre,gardenPoint} from './stone.js'
import {length} from './geo.js'

// Change only the camera. The player's position, heading, inventory and
// current job survive leaving the view. All geometry is the live district.
export function landmarkView(g){
  const p=g.player,ui=document.getElementById('lookout')
  let landmark='',angle=0,rise=0,hold=0
  function close(){
    landmark=''
    ui.hidden=true
    document.body.classList.remove('overlook')
  }
  function toggle(){
    if(landmark)return close()
    const pt=[p.x,p.z]
    if(g.place.room||g.place.busy||g.ride||p.swimming||p.y>0||g.action.level)
      return g.notify('Landmark view is available on foot on a safe street.')
    if(length(pt,victoriaCentre)<162)landmark='Victoria Memorial'
    else if(length(pt,[27.8,-27.2])<115)landmark='Park Street'
    else return g.notify('Visit Park Street with 1 or Victoria Memorial with 7.')
    if(p.armed)g.action.gun.toggle()
    p.vx=p.vz=p.speed=0
    hold=g.time+1.8
    rise=0
    angle=landmark==='Victoria Memorial'?.41:0
    ui.hidden=false
    document.getElementById('view-name').textContent=landmark
    document.body.classList.add('overlook')
  }
  function drag(x,y){
    hold=g.time+4
    angle-=x*.005
    rise=MathUtils.clamp(rise+y*.07,-7,26)
  }
  function frame(cam,dt){
    if(!landmark)return false
    if(g.time>hold)angle+=dt*(landmark==='Victoria Memorial'?.087:.154)
    if(landmark==='Victoria Memorial'){
      const r=Math.max(101,111/Math.max(.86,cam.aspect))
      const [x,z]=gardenPoint(r*Math.sin(angle),-r*Math.cos(angle))
      cam.position.set(x,26+rise+8*Math.sin(angle*2),z)
      cam.lookAt(victoriaCentre[0],20,victoriaCentre[1])
    }else{
      // Glide along the road centreline. The lowest camera clears the cables.
      const t=Math.sin(angle),x=27+54*t,z=1.066*x-55
      const y=Math.max(10,15.6+rise+3*Math.cos(angle))
      cam.position.set(x,y,z)
      cam.lookAt(x+21-8*t,Math.max(4.9,y-12),z+22+7*t)
    }
    g.hero.model.visible=g.hero.shade.visible=false
    return true
  }
  return {frame,toggle,close,drag,get active(){return !!landmark}}
}
