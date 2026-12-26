import {booth,raj} from './raj.js'
import {combine,features,form,pantsShape,shirtShape} from './tailor.js'
import {guest} from './club-floor.js'
import * as T from 'three'
import {group,box,egg,tube,mesh,label} from './props.js'
import {masonry} from './stone.js'
import {randomSeed} from './geo.js'
export const club='After Hours'
const brass=0xc69253,wood=0x311e25,wine=0x781d42
// All four adult performers wear opaque trousers, shirts and shoes.
function performer(scene,x,z,i,art){
  const dj=i===3,guestOnFloor=i===2
  const base=group(scene,x,guestOnFloor ? .014 : dj ? .754 : .441,z)
  const pelvis=group(base,0,.92,0),torso=group(pelvis)
  egg(base,0x170d21,0,.008,0,.321,.007,.205)
  const skin=[0xc78862,0xaf644a,0xaf6547,0xb6714c][i],hair=i%2?0x21151c:0x311c1c
  const fabric=[0x186879,0x9b1f57,0xcb713f,0x181526][i]
  const cloth=new T.MeshStandardMaterial({color:fabric,roughness:.5,metalness:.16})
  cloth.userData.local=true
  const head=group(torso,0,.55,0)
  const face=art.faces.clone()
  face.repeat.set(.19,.232);face.offset.set(.026+.25*i,dj ? .76 : .51);face.needsUpdate=true
  const faceMat=new T.MeshLambertMaterial({map:face});faceMat.userData.local=true
  mesh(head,features(),faceMat,0,.113,.008)
  egg(head,hair,0,.147,-.029,.099,.131,.091)
  if(!dj){
    const l=[.135,.079,.208][i]
    egg(head,hair,0,.113-l*.51,-.093,.101,l,.061)
    for(const s of [-1,1]){
      egg(head,hair,s*.078,.118-l*.45,-.026,.03,l,.062).rotation.z=s*.093
      egg(head,hair,s*.038,.203,.031,.056,.06,.055).rotation.z=s*.42
    }
    if(i===1)egg(head,hair,0,.245,-.072,.081,.068,.077)
  }else{
    for(const s of [-1,1])egg(head,0x17121b,s*.096,.108,0,.029,.049,.045)
    mesh(head,new T.TorusGeometry(.111,.01,6,16,Math.PI),0x241e26,0,.12,0)
  }
  tube(torso,skin,0,.543,0,.052,.158)
  const width=dj?1.03:.87
  mesh(torso,shirtShape(),cloth,0,.041,0,width,.94,.91)
  egg(pelvis,0x232032,0,-.021,0,.169,.111,.118)
  // Let the hem overlap the hips through the weight shift.
  mesh(torso,form([[-.106,.191,.151],[-.095,.193,.153],[-.03,.183,.14],
    [.023,.175,.136],[.096,.149,.118],[.127,.146,.115]]),cloth,0,0,0)
  mesh(torso,form([[.056,.17,.133],[.076,.165,.129]]),0x312034,0,0,0)
  box(torso,brass,0,.066,.133,.036,.021,.005)
  for(let j=0;j<4;j++)egg(torso,brass,0,.165+j*.071,[.114,.109,.125,.134][j],.006,.006,.006)
  if(guestOnFloor){
    for(const s of [-1,1]){
      const lapel=box(torso,cloth,s*.041,.461,.093,.046,.121,.017)
      lapel.rotation.set(-.32,0,-s*.54)
    }
    egg(torso,brass,0,.395,.129,.01,.013,.005)
  }
  const limbs=[]
  for(const s of [-1,1]){
    const leg=group(pelvis,s*.086,-.02,0),shin=group(leg,0,-.412)
    mesh(leg,pantsShape(),0x232032,0,-.193,0,.096,.257,.1)
    mesh(shin,pantsShape(),0x232032,0,-.184,0,.079,.213,.09)
    const shoe=group(shin,0,-.399,0)
    egg(shoe,0x15131d,0,0,.043,.068,.06,.134)
    box(shoe,0x38253a,0,-.051,.035,.121,.021,.211)
    const arm=group(torso,s*.183*width,.431),elbow=group(arm,0,-.285)
    mesh(arm,form([[-.303,.042,.046],[-.268,.05,.055],[-.242,.052,.053],
      [-.221,.048,.052],[-.12,.057,.062],[-.031,.065,.074],[.014,.061,.061],
      [.048,.036,.038],[.057,.004,.005]],10),cloth,0,0,0)
    mesh(elbow,form([[-.254,.026,.029],[-.2,.03,.036],[-.092,.04,.045],
      [-.045,.045,.05],[0,.043,.046],[.03,.027,.034],[.041,.002,.003]],10),skin,0,0,0)
    tube(elbow,brass,0,-.207,0,.036,.012)
    egg(elbow,skin,0,-.266,.004,.021,.051,.034)
    for(let n=0;n<4;n++){
      const finger=mesh(elbow,new T.SphereGeometry(1,6,4),skin,-s*.008,-.322,.016*n-.021,.008,.031-(n===0?.007:0),.008)
      finger.rotation.z=-s*.29
    }
    egg(elbow,skin,-s*.016,-.277,.034,.01,.028,.011).rotation.x=-.25
    combine(elbow)
    if(!dj)egg(head,brass,s*.085,.074,.008,.011,.025,.012)
    limbs.push({arm,elbow,leg,shin,shoe,s})
  }
  combine(torso);combine(head)
  let turn=Math.PI
  return (t,dt,partner)=>{
    const phase=t*2*Math.PI+i*Math.PI*.5,k=Math.sin(phase),v=Math.cos(phase)
    const bounce=Math.sin(2*phase)
    const facing=partner?Math.atan2(partner.x-x,partner.z-z):Math.PI
    turn+=Math.atan2(Math.sin(facing-turn),Math.cos(facing-turn))*(1-Math.exp(-dt*5))
    base.rotation.y=turn+(dj ? .058 : .19)*k
    const sway=dj ? .018 : .074
    const high=.856-.017*bounce
    pelvis.position.set(sway*k,high,0)
    pelvis.rotation.set(0,.14*v,.025*v)
    torso.rotation.set(dj ? .18 : .046,-.22*v,-.086*v)
    head.rotation.set(.068*bounce,.23*Math.sin(phase*.5),.054*k)
    for(const {s,arm,elbow,leg,shin,shoe} of limbs){
      leg.rotation.z=-sway*k+s*.094
      const step=dj?0:Math.max(0,-s*k)
      const spread=leg.rotation.z+pelvis.rotation.z
      const reach=(high-.082-.055*step+s*.086*Math.sin(pelvis.rotation.z))/Math.cos(spread)
      const bend=Math.acos(Math.min(1,reach/.811))
      leg.rotation.x=-bend
      shin.rotation.x=2*bend
      shoe.rotation.x=-bend
      shoe.rotation.z=-spread
      arm.rotation.z=s*(dj ? .18 : .69+.51*Math.sin(phase*.5+s*.92))
      arm.rotation.x=dj?-.49+.14*v:-.31+.39*v*s
      elbow.rotation.x=dj?-.69-.18*k*s:-1.12-.43*Math.sin(phase*.5+s)
    }
  }
}
function stage(scene,m,hot){
  const {box:B,drum:D}=m
  const violet=new T.MeshBasicMaterial({color:0x9885ff})
  violet.userData.local=true
  B(0,.598,5.28,3.88,.31,1.96,0x1d1d28)
  B(0,1.275,4.68,3.31,1.12,.55,0x171322)
  B(0,1.854,4.68,3.42,.077,.7,0x362c46)
  for(const x of [-1.06,0,1.06])for(const y of [1.025,1.534]){
    box(scene,x===0?hot:violet,x,y,4.385,1,.468,.027)
    B(x,y,4.36,.923,.388,.034,0x53335f)
  }
  for(const x of [-.72,.72]){
    D(x,1.93,4.7,.22,.066,0x1c2026)
    D(x,1.969,4.7,.114,.011,brass)
    for(let j=0;j<5;j++)D(x-.19+j*.09,1.928,4.46,.023,.065,0xededeb,.018,8)
  }
  for(const s of [-1,1]){
    B(s*1.98,1.22,4.59,.58,1.54,.77,0x1e1929)
    for(const y of [.87,1.55]){
      const cone=new T.CylinderGeometry(.22,.22,.072,18)
      cone.rotateX(Math.PI/2)
      m.place(cone,s*1.98,y,4.188,0x393044)
    }
    // Paired floor strips, wall geometry and a suspended lighting truss.
    box(scene,violet,s*2.276,.025,-.62,.029,.022,5.19)
    for(let i=0;i<3;i++){
      const z=-4.4+i*3.93
      const frame=group(scene,s*6.176,2.84,z)
      frame.rotation.y=Math.PI*.5
      for(const side of [-1,1]){
        const bar=box(frame,i===1?hot:violet,side*.63,0,0,.047,2.66,.044)
        bar.rotation.z=side*.51
      }
      combine(frame)
    }
    for(let i=0;i<5;i++){
      const x=s*(.55+i*.991)
      B(x,4.39,1.78,.32,.34,.39,0x15131a)
      D(x,4.18,1.78,.15,.16,0x211d2a,.169,12)
      tube(scene,i%2?hot:violet,x,4.09,1.78,.126,.02)
    }
    if(s===1)for(let i=0;i<19;i++){
      const z=-5.12+i*.568
      B(5.064,1.067,z,.186,1.404,.539,i%2?0x8c254f:0x6c1b3c)
    }
  }
  B(0,4.63,1.78,11.54,.136,.205,0x302b36)
  for(let j=0;j<9;j++)B(0,4.93,-6+j*1.52,12.63,.198,.128,0x1b1928)
  for(let s=-2;s<=2;s++)B(s*2.22,4.899,0,.119,.183,13.78,0x1e1927)
  for(let j=0;j<9;j++)for(let k=0;k<10;k++)
    B((j-4)*.5,.006,k*.5-2.798,.493,.014,.493,(j+k)%2?0x44304b:0x3c304d)
  for(const z of [-3.079,1.886])box(scene,violet,0,.026,z,4.55,.019,.034)
  // Original looping linework on the two entrance walls.
  const panel=document.createElement('canvas');panel.width=panel.height=384
  const ctx=panel.getContext('2d')
  ctx.fillStyle='#17172f';ctx.fillRect(0,0,384,384)
  for(let k=-18;k<57;k++){
    ctx.strokeStyle=['#944969','#61469e','#a089ed','#293c9e'][Math.floor((k+18)/9)%4]
    ctx.lineWidth=k%9===0?5:2;ctx.beginPath()
    for(let x=0;x<388;x+=4)ctx.lineTo(x,9*k+68*Math.sin(x*.016+k*.09)+29*Math.sin(x*.035-k*.14))
    ctx.stroke()
  }
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace
  const mural=new T.MeshBasicMaterial({map,color:0xb6aaff});mural.userData.local=true
  for(const s of [-1,1]){
    mesh(scene,new T.PlaneGeometry(3.55,4.37),mural,s*4.18,2.34,-6.79)
    box(scene,violet,s*4.18,.18,-6.73,3.56,.051,.066)
  }
  return violet
}
export function lounge(art,social,player){
  const scene=new T.Scene(),m=masonry(),{box:B,drum:D}=m,rand=randomSeed(393)
  scene.background=new T.Color(0x110e17)
  const ambient=new T.HemisphereLight(0xffdae1,0x71406d,1.04)
  scene.add(ambient)
  const hot=new T.MeshBasicMaterial({color:0xff3382});hot.userData.local=true
  const gold=new T.MeshBasicMaterial({color:0xffb762});gold.userData.local=true
  for(const s of [-1,1]){
    B(0,2.5,s*7,13,5,.24,wood)
    B(s*6.36,2.4,0,.26,5,14,0x341d35)
    B(0,2.51+s*2.59,0,13,.15,14,s<0?0x251827:0x121226)
    box(scene,hot,s*6.15,4.46,0,.066,.052,13.9)
    for(let z=-5;z<6;z+=2){
      D(s*3.19,.81,z,.564,.071,wood);D(s*3.19,.42,z,.056,.78,brass)
      D(s*3.19,.935,z,.096,.158,brass)
      tube(scene,gold,s*3.19,1.094,z,.075,.196)
    }
    B(s*1.15,1.39,-6.79,2.26,2.78,.16,0x17131a)
    B(s*.14,1.31,-6.68,.043,.44,.064,brass)
    for(let z=-5;z<6;z+=2)D(s*3.12,.069,z,.26,.092,brass)
  }
  for(let j=0;j<40;j++){
    const x=(j-19.5)*.245
    D(x,2.47,6.62,.187,5,j%2?wine:0x461833,.187,8)
  }
  B(0,.217,4.19,4.64,.447,4.42,0x210e20)
  box(scene,hot,0,.386,1.967,4.63,.045,.034)
  for(const x of [-2.29,2.29])D(x,2.71,4.08,.028,4.58,brass)
  for(const y of [1.52,2.28,3.04]){
    B(-5.98,y,0,.46,.083,10,wood)
    box(scene,gold,-5.75,y,0,.028,.029,10)
    for(let i=0;i<34;i++){
      const z=i*.284-4.79,h=.22+.168*rand()
      D(-5.92,y+h/2,z,.071,h,[0x276352,0x82623e,0x315880,0xaf325a][i%4],.059,8)
      D(-5.92,y+h+.08,z,.029,.16,brass,.029,6)
    }
  }
  B(-4.44,.53,0,.86,1.065,10,wine);B(-4.44,1.1,0,1.06,.099,10,brass)
  B(4.71,.48,0,1.32,.89,11,wine);B(5.28,1.05,0,.35,1.65,11,wine)
  label(scene,'A F T E R    H O U R S',0,3.79,6.34,5.62,.82,Math.PI,'#38112d','#ffbbde')
  label(scene,'EXIT    •    বাইরে',0,3.1,-6.78,2.13,.4,0)
  const lights=[0xff5a87,0x697fff,0xffab51].map((c,i)=>{
    const l=new T.PointLight(c,34,9);l.position.set([2,-2,-4][i],3.22,i===2?-2:2.34);scene.add(l);return l
  })
  const violet=stage(scene,m,hot)
  const show=[performer(scene,-1.07,3.08,0,art),performer(scene,1.07,3.08,1,art),
    performer(scene,guest.x,guest.z,2,art),performer(scene,0,5.25,3,art)]
  combine(scene)
  scene.add(m.finish())
  const host=raj(scene,art,player,social)
  // Avatar origin is 71 mm above the outdoor reference plane. Tiles top out at 13 mm.
  return {scene,social,floor:()=>.013-.071,people:[[-5.38,0],[2.54,-1.91],[-2.49,1.86],[2.45,-3.33],[2.52,.45]],start:[0,-4.78],
    blocked:([x,z],r,_,camera)=>Math.abs(z)>6.8-r||Math.abs(x)>6.15-r||
      (!camera&&(Math.hypot(x-booth.x,z-booth.z)<.34+r||Math.abs(x)>2.44-r||z>1.94-r||Math.hypot(x-guest.x,z-guest.z)<r+.37)),
    animate(t,dt=1/60){
      host(t,dt)
      show.forEach((fn,i)=>fn(t,dt,i===2&&social.paired?player:null))
      const phase=t*Math.PI*2
      lights.forEach((l,i)=>{
        l.intensity=41+10*Math.cos(phase*2+i*2)
        if(i<2)l.position.x=(i?-1:1)*(1.73+.83*Math.sin(phase*.25))
      })
      violet.color.setHSL(.68+.045*Math.sin(phase*.25),.88,.719+.055*Math.sin(phase*2))
    }}
}
