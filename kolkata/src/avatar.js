import {combine,form} from './tailor.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

function joint(parent,x=0,y=0,z=0){
  const g=new T.Group()
  parent.add(g);g.position.set(x,y,z)
  return g
}
const small=new T.SphereGeometry(1,14,10)
const lockShape=new T.SphereGeometry(1,8,6)
const colors=new Map()
function piece(parent,geo,tint,x,y,z,w=1,h=1,d=1){
  if(!colors.has(tint))colors.set(tint,new T.MeshLambertMaterial({color:tint}))
  const obj=new T.Mesh(geo,colors.get(tint))
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  obj.receiveShadow=true
  parent.add(obj)
  return obj
}
const oval=(p,c,...values)=>piece(p,small,c,...values)

// The two halves of each elliptical section have independent front and rear
// coordinates on the original character sheet. Match normals across both seams.
// Rings: elevation, half width/depth, pixel row, front centre/radius, back
// centre/radius, optional displacement along Z and optional rear pixel row.
export function sculpt(parent,material,rings,face=false){
  const xyz=[],uv=[],indices=[],n=face?32:16
  for(let side=0;side<2;side++){
    for(const [i,[h,w,d,v,f,fw,b,bw,offset=0,bv=v]] of rings.entries()){
      for(let k=0;k<=n;k++){
        const a=Math.PI*(k/n-.5+side)
        const u=Math.sin(a),front=Math.cos(a)
        let x=u*w,z=offset+front*d,y=h
        if(face&&side===0){
          const bell=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((v-cy)/sy)**2))
          z+=front*(.029*bell(0,126,.014,13)+.014*bell(0,108,.011,23)
            +.008*bell(0,148,.034,12)-.006*bell(Math.abs(x)-.032+x,104,.018,8))
        }
        const j=xyz.length/3
        xyz.push(x,y,z)
        uv.push((side?b-bw*u:f+fw*u)/1254,1-(side?bv:v)/1254)
        if(k&&i)indices.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
      }
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(indices);geom.computeVertexNormals()
  const normals=geom.attributes.normal
  for(let i=0;i<rings.length;i++)for(const k of [0,n]){
    const a=i*(n+1)+k,b=(i+rings.length)*(n+1)+n-k
    const q=new T.Vector3().fromBufferAttribute(normals,a)
    q.add(new T.Vector3().fromBufferAttribute(normals,b)).normalize()
    normals.setXYZ(a,q.x,q.y,q.z);normals.setXYZ(b,q.x,q.y,q.z)
  }
  const mesh=new T.Mesh(geom,material)
  mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}

export function avatar(scene,map,lead=false){
  const surface=new T.MeshPhongMaterial({map,side:T.DoubleSide,shininess:6,specular:0x222222})
  const model=joint(scene),hips=joint(model,0,.904),body=joint(hips)
  const skin=lead?0xb67555:0xac704f
  const torso=[
    [-.05,.169,.125,600,359,89,890,96],[-.025,.182,.132,572,359,112,890,113],
    [.051,.17,.122,515,359,104,890,102],[.126,.154,.113,462,359,94,891,90],
    [.192,.151,.117,421,359,89,891,88],[.29,.159,.124,356,358,91,893,100],
    [.381,.179,.129,299,357,108,894,112,.009],[.458,.191,.111,242,357,108,894,116,.003],
    [.501,.155,.093,216,357,87,894,88],[.538,.082,.08,201,357,48,894,48],[.548,.059,.069,192,357,39,894,39]
  ]
  if(lead){
    sculpt(body,surface,[
      [-.098,.205,.158,657,354,119,897,120,-.006],[-.083,.206,.161,652,354,120,897,120,-.006],
      [-.077,.202,.159,647,354,120,897,120,-.006],[-.059,.199,.151,633,354,118,897,121,-.006],
      [.012,.18,.132,590,354,116,897,118],[.108,.162,.114,518,354,104,897,105],
      [.179,.16,.115,472,354,102,897,107],[.281,.175,.127,405,354,107,897,107],
      [.363,.199,.133,342,354,118,897,120,.011],[.43,.219,.118,291,354,135,898,136],
      [.468,.22,.098,273,354,139,897,140],[.501,.166,.083,249,354,97,897,89],
      [.53,.094,.077,225,355,60,897,58],[.54,.063,.069,214,356,37,897,38]
    ])
    // Draped hood, turned out lip and a pair of hanging drawstrings.
    sculpt(body,surface,[
      [.32,.018,.016,348,899,11,899,11,-.127],[.35,.068,.03,331,899,34,899,34,-.137],
      [.409,.113,.038,292,899,67,899,67,-.127],[.477,.143,.05,252,899,85,899,85,-.104],
      [.512,.142,.053,225,899,66,899,66,-.073],[.543,.088,.04,212,899,43,899,43,-.055]
    ])
    for(const s of [-1,1]){
      piece(body,new T.CylinderGeometry(.003,.003,.135,6),0x211f22,s*.055,.414,.134).rotation.x=-.22
      piece(body,new T.CylinderGeometry(.0035,.0035,.021,6),0x564c45,s*.055,.344,.149)
    }
  }else{
  sculpt(body,surface,torso)
  // Distinct arched shoulder straps and the pouch extend beyond the shirt.
  const pack=joint(body,0,0,-.119)
  sculpt(pack,surface,[
    [.085,.09,.012,507,894,54,894,54],[.104,.131,.053,494,894,82,894,82],
    [.2,.138,.085,421,894,85,894,85,-.023],[.308,.128,.087,346,894,78,894,78,-.015],
    [.385,.108,.057,294,894,63,894,63],[.426,.071,.026,279,894,41,894,41],[.43,.01,.002,276,894,8,894,8]
  ])
  for(const s of [-1,1]){
    const strap=oval(body,0x302d30,.136*s,.433,-.006,.032,.079,.132)
    strap.rotation.z=s*.215
  }
  const loop=piece(pack,new T.TorusGeometry(.038,.006,6,16,Math.PI),0x4e3229,0,.418,.008)
  loop.scale.y=.85
  }
  if(lead)sculpt(body,surface,[
    [.515,.061,.062,232,357,33,897,33,0,202],[.535,.062,.066,215,357,37,897,35,0,193],
    [.571,.061,.066,200,357,39,897,40,-.004,174],[.618,.07,.067,187,357,38,897,42,-.006,160]
  ])
  else oval(body,skin,0,.552,.004,.062,.083,.067)
  const head=joint(body,0,.557,.002)
  if(lead){
    sculpt(head,surface,[
      [.003,.012,.018,195,359,10,898,13,.061,179],
      [.012,.039,.049,190,359,23,898,33,.038,176],
      [.029,.057,.077,177,359,38,898,41,.021,165],
      [.055,.068,.089,157,359,43,898,46,.013,148],
      [.072,.073,.096,145,359,47,898,50,.006],
      [.085,.073,.097,136,359,47,898,51,.002],
      [.098,.074,.098,126,359,47,898,52,.001],
      [.115,.077,.101,113,359,47,898,55,-.002],
      [.129,.077,.103,103,359,47,898,55,-.002],
      [.145,.079,.103,91,358,51,898,56,-.004],
      [.164,.089,.112,77,355,60,898,60,-.006],
      [.193,.098,.119,59,354,60,899,60,-.008],
      [.216,.091,.104,43,354,54,899,52,-.006],
      [.24,.072,.091,25,354,39,899,38],
      [.252,.042,.058,17,354,19,899,19],[.258,.001,.002,14,354,1,899,1]
    ],true)
    // Curly silhouette, shaped from small textured locks around the hairline.
    for(let j=0;j<54;j++){
      const a=j*2.39996,v=j/54,r=Math.sqrt(1-v*v)
      const curl=new T.Mesh(lockShape.clone(),surface)
      const uv=curl.geometry.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,(319+((j*29)%49)+uv.getX(i)*22)/1254,1-(32+(j%4)*3+uv.getY(i)*22)/1254)
      curl.position.set(Math.cos(a)*r*.084,.183+.062*v,Math.sin(a)*r*.102-.006)
      curl.scale.set(.017,.018+.004*Math.sin(a),.021)
      curl.rotation.z=a;head.add(curl)
    }
    for(const s of [-1,1]){
      piece(head,new T.BoxGeometry(.003,.004,.107),0x856748,s*.074,.116,.047)
      const rim=new T.Mesh(new T.TorusGeometry(.031,.00125,5,24),new T.MeshStandardMaterial({color:0x967f6c,metalness:.32}))
      rim.scale.y=.69;rim.position.set(s*.036,.115,.098);rim.rotation.y=s*.21;head.add(rim)
    }
    piece(head,new T.BoxGeometry(.027,.002,.003),0x8a7963,0,.125,.113)
  }else sculpt(head,surface,[
    [.015,.009,.016,179,357,7,894,10,.061,175],
    [.028,.044,.051,171,357,28,894,33,.036,166],
    [.046,.059,.073,158,356,36,894,38,.02,155],
    [.063,.067,.088,147,356,42,894,41,.011,146],
    [.08,.072,.093,137,356,44,894,45,.006,135],
    [.095,.074,.098,128,356,46,894,46,.002],
    [.101,.074,.097,123,356,46,894,48,.002],
    [.115,.076,.1,115,356,46,894,49],
    [.128,.077,.101,104,356,48,894,51,-.002],
    [.144,.079,.103,94,356,49,894,54,-.002],
    [.168,.088,.11,77,356,56,894,59,-.005],
    [.195,.091,.104,58,356,52,894,57,-.006],
    [.218,.076,.09,42,356,43,894,44,-.003],
    [.235,.044,.061,30,356,24,894,26],
    [.246,.001,.001,23,356,1,894,1]
  ],true)
  for(const s of [-1,1]){
    oval(head,0xa56747,s*.076,.1,-.002,.014,.027,.018)
    oval(head,0x75422f,s*.082,.104,.008,.007,.016,.009)
  }
  const limbs=[]
  for(const s of [-1,1]){
    const thigh=joint(hips,s*(lead?.085:.091),0)
    const tFront=lead?355+s*65:s>0?420:301,tBack=lead?897-s*66:s>0?829:952
    const leg=(p,rows)=>sculpt(p,surface,rows.map(([y,w,d,v,adj=0,off=0])=>
      [y,w,d,lead?676+(v-610)*.88:v,tFront+adj*s,w*(lead?410:510),tBack-(lead?adj*1.89:adj)*s,w*(lead?355:523),off,lead?681+(v-610)*.904:v+9]))
    const denim=leg(thigh,[[-.426,.067,.072,872,6],[-.395,.066,.071,846,6],[-.342,.07,.075,810,5],
      [-.241,.077,.087,745,3],[-.129,.086,.099,663,0,-.004],[-.041,.09,.108,615,0,-.005],
      [.006,.086,.102,610,0,-.005],[.039,.066,.064,610]])
    const knee=joint(thigh,0,-.413,0)
    leg(knee,[[-.415,.058,.063,1149,7],[-.375,.067,.074,1127,6],
      [-.339,.064,.067,1093,6],[-.303,.069,.066,1075,6],[-.198,.064,.067,1006,6,-.014],
      [-.102,.066,.076,935,6,-.011],[-.03,.061,.07,891,6],[.004,.066,.069,863,6],[.025,.061,.06,850,6]])
    const foot=joint(knee,0,-.406)
    piece(foot,new RoundedBoxGeometry(.123,.038,.278,2,.017),0xd6cdb9,0,-.059,.06)
    if(!lead){
      oval(foot,0xf0e3cd,0,-.025,.066,.062,.046,.134)
      oval(foot,0xeee4d2,0,.006,-.002,.058,.06,.078)
    }else{
      // Continuous leather upper from the welt to the padded ankle.
      piece(foot,form([[-.051,.059,.136,.06],[-.038,.062,.137,.06],
        [-.014,.06,.134,.059],[.003,.058,.122,.049],[.018,.056,.093,.019],
        [.042,.057,.075,.001],[.048,.055,.071],[.043,.041,.053]]),0xf0e3cd,0,0,0)
      piece(foot,new RoundedBoxGeometry(.124,.015,.276,1,.007),0x938a79,0,-.071,.06)
      piece(foot,new RoundedBoxGeometry(.056,.048,.012,1,.005),0xd0c2ae,0,-.006,-.073)
      piece(foot,new RoundedBoxGeometry(.076,.045,.112,1,.018),0xf0e3cd,0,.021,.064).rotation.x=.42
    }
    for(let i=0;i<4;i++)piece(foot,new T.BoxGeometry(.072,.008,.009),0xd0c2ae,0,.053-.01*i,.049+i*.017).rotation.y=i%2?.16:-.16
    const arm=joint(body,s*.19,.445)
    const sleeve=(p,rows)=>sculpt(p,surface,rows.map(([y,w,d,v,x,xb,rx])=>
        [y,w,d,v,s>0?x:717-x,rx,s>0?xb:1784-xb,rx]))
    if(lead)sculpt(arm,surface,[
      [-.31,.045,.05,495,354+s*159,24,897-s*158,21],[-.237,.047,.051,445,354+s*151,26,897-s*150,26],
      [-.165,.053,.065,398,354+s*148,28,897-s*145,27],[-.12,.052,.063,367,354+s*145,25,897-s*142,23],
      [-.062,.062,.073,332,354+s*143,18,897-s*140,17],[-.015,.067,.076,312,354+s*143,11,897-s*143,11],
      [.023,.053,.057,305,354+s*145,7,897-s*143,7],[.041,.025,.023,296,354+s*146,3,897-s*145,3]
    ])
    else sleeve(arm,[[-.306,.05,.057,441,501,749,23],[-.284,.057,.061,429,500,750,29],
      [-.244,.059,.065,395,499,752,29],[-.213,.052,.059,377,494,752,25],[-.09,.061,.067,300,486,758,23],
      [-.015,.07,.081,256,472,774,17],[.032,.062,.064,232,456,790,18],[.049,.022,.025,222,443,802,8]])
    const elbow=joint(arm,0,-.3)
    if(lead)sculpt(elbow,surface,[
      [-.245,.027,.029,665,354+s*173,13,897-s*174,13],[-.19,.03,.034,628,354+s*172,14,897-s*173,14],
      [-.128,.038,.043,579,354+s*168,20,897-s*171,18],[-.069,.046,.048,536,354+s*164,24,897-s*166,22],
      [-.018,.046,.049,502,354+s*159,25,897-s*161,22],[.019,.041,.045,474,354+s*156,23,897-s*155,22]
    ])
    else sleeve(elbow,[[-.239,.028,.03,600,520,724,13],[-.186,.031,.036,564,517,728,14],
      [-.11,.04,.043,516,511,734,18],[-.058,.044,.047,481,506,740,21],[0,.043,.047,451,503,744,21],
      [.018,.044,.05,448,503,744,21]])
    const palm=joint(elbow,0,-.26)
    oval(palm,skin,0,-.014,.003,.027,.057,.038)
    for(let k=0;k<4;k++){
      const z=-.024+k*.017, reach=[.018,.024,.026,.023][k]
      const f=piece(palm,lockShape,skin,-s*.004,-.066,z,.009,reach,.009)
      f.rotation.z=-s*(.18+.07*(3-k))
      const tip=piece(palm,lockShape,skin,-s*.019,-.073-reach*.79,z,.008,.016,.008)
      tip.rotation.z=-s*(.74+.09*(3-k))
    }
    oval(palm,skin,-s*.017,-.018,.038,.012,.033,.012).rotation.x=-.37
    if(lead&&s<0)piece(elbow,new T.CylinderGeometry(.031,.031,.006,14),0xd6a487,0,-.221,0)
    if(s>0&&!lead){
      piece(elbow,new T.CylinderGeometry(.033,.032,.03,14),0x251f1c,0,-.222,0)
      oval(elbow,0x878483,.03,-.222,0,.01,.022,.021)
    }
    const positions=denim.geometry.attributes.position
    if(lead)positions.setUsage(T.DynamicDrawUsage)
    limbs.push({s,thigh,knee,arm,elbow,foot,palm,positions,restLeg:lead?positions.array.slice():null})
  }
  if(lead){
    for(const s of [-1,1]){
      const glass=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshPhongMaterial({
        color:0xd5ecff,transparent:true,opacity:.103,depthWrite:false,shininess:97}))
      glass.position.set(s*.036,.115,.1);glass.scale.set(.031,.021,.0027);glass.rotation.y=s*.21;head.add(glass)
    }
    combine(head);combine(body)
    for(const {palm,foot,arm,elbow,s} of limbs){
      oval(elbow,skin,0,-.012,0,.044,.048,.048)
      if(s===1){
        piece(elbow,new T.CylinderGeometry(.033,.033,.029,16),0x29191b,0,-.218,0)
        oval(elbow,0xbf9772,.031,-.216,0,.01,.024,.021)
        oval(elbow,0x22242a,.037,-.216,0,.009,.021,.019)
      }
      combine(palm);combine(foot);combine(elbow)
    }
  }
  // Keep the waistband under the loose hem. Fade the correction out below
  // the shirt so the knee continues to follow the original walking rig.
  const waist=new T.Matrix4(),inverse=new T.Matrix4(),vertex=new T.Vector3()
  function fitDenim({thigh,positions,restLeg}){
    waist.copy(body.matrixWorld).invert().multiply(thigh.matrixWorld)
    inverse.copy(waist).invert()
    const a=positions.array
    for(let i=0;i<a.length;i+=3){
      if(restLeg[i+1]<-.16)continue
      vertex.fromArray(restLeg,i).applyMatrix4(waist)
      const t=T.MathUtils.clamp((vertex.y+.059)/.071,0,1)
      const offset=.006*(1-t)
      const radius=Math.hypot(vertex.x/(.199-.019*t),(vertex.z+offset)/(.151-.019*t))
      if(radius>.954&&vertex.y>-.185){
        // A lifted leg is outside the open front of the hem.
        const cover=vertex.z>0?1-T.MathUtils.smoothstep(vertex.z,.132,.19):1
        const scale=1+(.954/radius-1)*cover*T.MathUtils.smoothstep(vertex.y,-.185,-.097)
        vertex.x*=scale;vertex.z=(vertex.z+offset)*scale-offset
        vertex.applyMatrix4(inverse).toArray(a,i)
      }else{a[i]=restLeg[i];a[i+1]=restLeg[i+1];a[i+2]=restLeg[i+2]}
    }
    positions.needsUpdate=true
  }
  const gun=joint(limbs.find(l=>l.s<0).palm,0,-.048,.014)
  gun.rotation.x=Math.PI/2
  piece(gun,new RoundedBoxGeometry(.04,.112,.054,2,.007),0x211d1e,0,-.005,.004).rotation.x=.18
  piece(gun,new RoundedBoxGeometry(.045,.049,.21,2,.006),0x252934,0,.058,.057)
  piece(gun,new T.BoxGeometry(.043,.016,.14),0x13151a,0,.031,.075)
  piece(gun,new T.BoxGeometry(.01,.012,.014),0x141720,0,.087,.143)
  const flash=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffdf82}))
  flash.scale.set(.055,.056,.125);flash.position.set(0,.056,.26);gun.add(flash)
  gun.visible=false
  const utensil=joint(limbs[1].palm)
  piece(utensil,new T.BoxGeometry(.009,.009,.136),0xcac8bc,0,-.043,.032)
  oval(utensil,0xd5be92,0,-.043,.111,.026,.008,.032)
  const cup=joint(limbs[1].palm)
  piece(cup,new T.CylinderGeometry(.067,.053,.143,16),0xf1dfc9,0,-.034,.072)
  piece(cup,new T.CylinderGeometry(.058,.058,.004,16),0x804627,0,.038,.072)
  utensil.visible=cup.visible=false
  // A projected silhouette avoids regenerating the whole city's shadows each frame.
  const decal=document.createElement('canvas')
  decal.width=decal.height=128
  const ctx=decal.getContext('2d')
  const texture=new T.CanvasTexture(decal)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
  const shade=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,opacity:.5
  }))
  shade.rotation.x=-Math.PI/2
  scene.add(shade)
  const v=new T.Vector3()
  function shadow(){
    shade.position.set(model.position.x,.087+(model.userData.floor||0),model.position.z)
    ctx.clearRect(0,0,128,128)
    ctx.strokeStyle='#06070a'
    ctx.lineCap='round'
    function stroke(width,...joints){
      ctx.lineWidth=width*43
      ctx.beginPath()
      for(const joint of joints){
        v.setFromMatrixPosition(joint.matrixWorld)
        ctx.lineTo(64+43*(v.x-model.position.x+(v.y-model.userData.floor)*.52),64+43*(v.z-model.position.z-(v.y-model.userData.floor)*.106))
      }
      ctx.stroke()
    }
    stroke(.4,hips,head)
    for(const l of limbs){
      stroke(.162,l.thigh,l.knee,l.foot)
      stroke(.113,l.arm,l.elbow,l.palm)
    }
    texture.needsUpdate=true
  }

  // Two-link leg solver. During stance the shoe moves back at the same
  // rate as the ground, then travels in a lifted arc to the next heel strike.
  const clamp=t=>Math.min(1,Math.max(0,t))
  const mix=(a,b,t)=>a+(b-a)*t
  let cycle=.25,move=0,air=0,run=0,wasAir=false,landing=0,lean=0,prevAngle
  let pace=0,brake=0,glance=0
  const smooth=T.MathUtils.smoothstep
  function pose(player,dt,time,ride=null){
    const {x,y,z,facing,speed}=player
    const ease=1-Math.exp(-dt*13),ground=!player.swimming&&!ride
    if(ground&&wasAir&&y===0)landing=1
    wasAir=y>0;landing=Math.max(0,landing-dt*3.7)
    const impact=Math.sin(Math.PI*landing)
    const delta=prevAngle===undefined?0:facing-prevAngle
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
    lean=mix(lean,Math.max(-1,Math.min(1,turn/Math.max(.001,dt)/5.5)),ease)
    prevAngle=facing
    // Separate the distance clock from the smoother pose envelope. A stop
    // should settle the hips and arms without taking an extra step.
    const walking=ground?speed:0
    brake=mix(brake,T.MathUtils.clamp((pace-walking)*.32,-.65,1),ease)
    pace=mix(pace,walking,1-Math.exp(-dt*18))
    move=mix(move,clamp(walking/1.35),ease)
    run=mix(run,smooth(pace,2.52,6.25),ease)
    air=mix(air,y>0?1:0,1-Math.exp(-dt*18))
    const gait=move*(1-air),stride=mix(1.56,3.48,run)
    const contact=mix(.468,.218,run)
    if(ground)cycle=(cycle+dt*walking/stride*(1-air))%1
    const phase=cycle*Math.PI*2,mid=phase-contact*Math.PI
    const swing=-Math.sin(mid)*gait,side=Math.cos(mid)*gait
    const rest=ground?(1-move)*(1-air):0
    const breath=Math.sin(time*1.88+.15*Math.sin(time*.31))*rest
    const shift=Math.sin(time*.87)*.018*rest
    const gaze=Math.sin(time*.71)*.19*smooth(Math.sin(time*1.231),-.45,.66)
    glance=mix(glance,gaze*rest+lean*.33,1-Math.exp(-dt*7))
    model.userData.floor=player.ground||0
    model.position.set(x,.071+y+model.userData.floor,z)
    model.rotation.set(0,facing,0,'YXZ')
    hips.position.x=ground?(.031-.013*run)*side+shift:0
    hips.position.y=.887-.004*breath-.08*impact-.027*brake*brake
      +gait*mix(-.036+.034*Math.cos(2*mid),-.056-.051*Math.cos(2*mid),run)
    hips.rotation.set(0,ground?-.106*swing:0,ground?.028*side+shift:0)
    body.rotation.x=.025+.056*gait+run*.159+.092*impact+.011*breath-.071*brake
    body.rotation.y=ground?swing*.24+.077*lean+.76*shift:0
    body.rotation.z=ground?-.064*side-.102*lean*gait-shift*1.45:0
    head.rotation.x=-body.rotation.x*.77+.012*Math.sin(time*1.6)+.006*gait*Math.cos(2*mid)
    head.rotation.y=-(body.rotation.y+hips.rotation.y)*.73+glance
    head.rotation.z=-body.rotation.z*.64
    for(const {s,thigh,knee,arm,elbow,foot,palm} of limbs){
      const t=(cycle+(s<0?.5:0))%1
      const toe=clamp((t-contact)/(1-contact)),lift=Math.sin(Math.PI*toe)
      const reach=stride*contact*.5
      // Linear stance, then a Hermite recovery with the same ground
      // velocity at both ends. Lift from the toe, land on the heel.
      const recovery=reach*(2*toe*toe*(3-2*toe)-1)
        -Math.min(1.03,stride*(1-contact))*toe*(1-toe)*(1-2*toe)
      const zFoot=gait*(t<contact?reach-stride*t:recovery)+s*.033*rest
        +s*.085*Math.sin(hips.rotation.y)
      const heel=-.17*(1-smooth(t,0,contact*.3))
      const roll=(.36+.23*run)*smooth(t,.69*contact,contact)
      const pitch=gait*(t<contact?heel+roll:mix(.36+.23*run,-.17,smooth(toe,.16,.87))+lift*(.19+.52*run))
      const sole=.078*Math.cos(pitch)+(pitch>0?.192:-.077)*Math.sin(pitch)
      const up=gait*lift*lift*(.067+.221*run)
      const down=hips.position.y+s*.085*Math.sin(hips.rotation.z)-sole-up
      const k=Math.acos(Math.min(1,Math.max(-1,(down*down+zFoot*zFoot-.413**2-.406**2)/(2*.413*.406))))
      const angle=Math.atan2(-zFoot,down)-Math.atan2(.406*Math.sin(k),.413+.406*Math.cos(k))
      thigh.rotation.z=-hips.rotation.z-hips.position.x*1.1+s*.024*rest
      knee.rotation.z=0
      thigh.rotation.x=mix(angle,s>0?-.95:-.32,air)
      knee.rotation.x=mix(k,s>0?.86:1.29,air)
      foot.rotation.x=-thigh.rotation.x-knee.rotation.x+pitch+.26*air
      foot.rotation.y=s*(.055+rest*.062)-hips.rotation.y
      foot.rotation.z=-thigh.rotation.z-hips.rotation.z
      const armSwing=-s*Math.sin(mid-.18)*gait
      arm.rotation.y=0
      elbow.rotation.y=0
      arm.position.y=.445+.014*breath+.009*armSwing+s*.004*rest
      arm.position.z=-.024*armSwing
      arm.rotation.x=.13+armSwing*(.35+.44*run)+run*.19-.23*air+.018*breath
      arm.rotation.z=s*(.102+.043*gait+.39*air+.012*breath)
      elbow.rotation.x=-.22-.14*gait-.17*Math.max(0,-armSwing)-.79*run-.24*air
      palm.rotation.x=.12*armSwing+.059*rest*Math.sin(time*1.36+s)
      palm.rotation.y=s*(.26-.09*gait)
      palm.rotation.z=s*(.068+.025*breath)
      if(player.strike>0&&s>0){
        const k=Math.sin(player.strike/.42*Math.PI)
        arm.rotation.x=-1.63*k;elbow.rotation.x=-.18-.53*(1-k)
        body.rotation.y-=.39*k;body.rotation.x+=.14*k
      }
      if(ride){
        const scooter=['sport','scooter'].includes(ride.kind)
        hips.position.y=scooter?.857:.764
        body.rotation.set(ride.kind==='sport'?.54:scooter?.19:.088,0,0)
        head.rotation.set(-.09,0,0)
        thigh.rotation.x=scooter?-1.12:-1.31;knee.rotation.x=scooter?1.79:1.63;foot.rotation.x=scooter?-.58:-.31
        if(scooter){thigh.rotation.z=s*.48;knee.rotation.z=-s*.59}
        arm.rotation.set(scooter?-.76:-.85,0,s*.13);elbow.rotation.x=ride.kind==='sport'?-1.63:scooter?-1.04:-.84
        model.position.copy(ride.driver)
        model.rotation.set(ride.pitch,ride.yaw,ride.lean,'YXZ')
      }
    }
    gun.visible=!!player.armed&&ground
    if(gun.visible){
      const kick=Math.sin((player.recoil||0)*Math.PI/.2)
      flash.visible=player.recoil>.105
      const {arm,elbow,palm}=limbs.find(l=>l.s<0)
      body.rotation.y=-hips.rotation.y+.07
      arm.rotation.set(-1.28-.26*kick,-.02,.095)
      elbow.rotation.set(-.3-.08*kick,0,-.015)
      palm.rotation.set(.05,0,0)
      head.rotation.y=-.07
    }
    const dance=player.danceWeight=mix(player.danceWeight||0,player.dancing?1:0,1-Math.exp(-dt*9))
    if(ground&&dance>.001){
      const beat=time*Math.PI*2, sway=Math.sin(beat),pulse=Math.cos(beat*2)
      const height=.855+.025*pulse
      hips.position.x=mix(hips.position.x,.068*sway,dance)
      hips.position.y=mix(hips.position.y,height,dance)
      hips.rotation.y=mix(hips.rotation.y,.162*Math.cos(beat),dance)
      body.rotation.y=mix(body.rotation.y,-.31*Math.cos(beat),dance)
      body.rotation.z=mix(body.rotation.z,-.117*sway,dance)
      head.rotation.x=mix(head.rotation.x,.098*Math.sin(2*beat),dance)
      head.rotation.y=mix(head.rotation.y,.104*Math.cos(beat),dance)
      for(const {s,thigh,knee,foot,arm,elbow,palm} of limbs){
        const step=Math.max(0,-s*sway)
        const spread=s*.121-.083*sway
        const reach=height+s*.085*Math.sin(hips.rotation.z)-.078-step*.059
        const bend=Math.acos(clamp(reach/(.819*Math.cos(spread+hips.rotation.z))))
        thigh.rotation.z=mix(thigh.rotation.z,spread,dance)
        thigh.rotation.x=mix(thigh.rotation.x,-bend-.075*step,dance)
        knee.rotation.x=mix(knee.rotation.x,2*bend,dance)
        foot.rotation.x=mix(foot.rotation.x,-bend+.13*step,dance)
        foot.rotation.z=-thigh.rotation.z-hips.rotation.z
        arm.rotation.z=mix(arm.rotation.z,s*(.63+.36*Math.sin(beat*.5+s)),dance)
        arm.rotation.x=mix(arm.rotation.x,-.55+.54*s*sway,dance)
        elbow.rotation.x=mix(elbow.rotation.x,-1.28-.47*Math.cos(beat+s),dance)
        palm.rotation.z=mix(palm.rotation.z,s*.16*Math.cos(2*beat),dance)
      }
    }
    const seat=player.seat||0
    utensil.visible=seat>0&&player.bite>0&&!player.sipping
    cup.visible=seat>0&&player.sipping===true
    cup.rotation.x=1.31+.54*(player.bite||0)
    if(seat){
      const reach=player.bite||0
      hips.position.y=mix(hips.position.y,.621,seat)
      hips.position.x*=1-seat
      hips.rotation.set(0,0,0)
      body.rotation.set(.081+.172*reach,-.08*reach,0)
      head.rotation.set(.132+.114*reach,0,0)
      for(const {s,thigh,knee,foot,arm,elbow,palm} of limbs){
        thigh.rotation.set(-1.482*seat,0,.094*s)
        knee.rotation.set(1.596*seat,0,0)
        foot.rotation.set(-.114*seat,0,.011*s)
        const b=s===1?reach:0
        arm.rotation.set(-.67-.23*b,0,s*(.116-.32*b))
        elbow.rotation.set(-.99-1.56*b,0,-.24*b)
        palm.rotation.set(.27+.73*b,-.34*b,0)
      }
    }
    if(player.swimming){
      hips.position.y=1.17
      hips.rotation.x=1.06+.08*Math.sin(time*3.5)
      body.rotation.x=-.11
      head.rotation.x=-.78
      for(const {s,thigh,knee,arm,elbow} of limbs){
        const a=time*(player.speed>.1?4.7:2.13)+(s<0?Math.PI:0)
        arm.rotation.set(-a,.24*s,s*(.48+.33*Math.cos(a)))
        elbow.rotation.x=-.48-.33*Math.sin(a)
        thigh.rotation.x=Math.sin(2*a+s)*.35;knee.rotation.x=.45+.31*Math.cos(2*a+s)
      }
    }else hips.rotation.x=0
    if(player.entering){body.rotation.x+=player.entering*.48;hips.position.y-=.23*player.entering}
    model.updateMatrixWorld(true)
    if(lead&&!ride&&!seat&&!player.swimming)for(const limb of limbs)fitDenim(limb)
    else if(lead)for(const limb of limbs){limb.positions.array.set(limb.restLeg);limb.positions.needsUpdate=true}
    shade.visible=!ride && model.visible
    if(shade.visible)shadow()
  }
  return {pose,model,shade,surface,rig:{hips,body,head,limbs}}
}
