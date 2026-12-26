import * as T from 'three'
import {sculpt} from './avatar.js'
import {combine} from './tailor.js'
import {randomSeed} from './geo.js'

export const booth={x:-1.52,z:-3.4,yaw:2.24}

function group(parent,x=0,y=0,z=0){
  const node=new T.Group()
  node.position.set(x,y,z)
  parent.add(node)
  return node
}
function ellipsoid(parent,material,x,y,z,w,h,d){
  const mesh=new T.Mesh(new T.SphereGeometry(1,20,14),material)
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  parent.add(mesh)
  return mesh
}

// Front and profile projections meet gradually over the temples and jaw.
// Section data: photo row, radius in pixels, front and rear depth (mm).
function portrait(head,map){
  const rows=[
    [924,5,78,-75],[912,76,90,-62],[889,132,96,-41],[850,178,97,-11],
    [805,207,101,16],[770,226,104,43],[736,236,104,65],[690,245,103,80],
    [650,248,101,92],[607,250,100,101],[562,251,99,105],[513,250,98,108],
    [468,251,101,109],[430,253,104,110],[372,256,104,109],[321,265,98,106],
    [283,282,108,103],[235,289,113,97],[191,287,121,87],[139,274,116,70],
    [103,244,106,55],[77,197,94,31],[61,137,79,11],[54,62,59,-15],[52,0,38,-38]
  ]
  const pts=[],uv=[],profile=[],indices=[]
  const n=112
  function ring(v,w,f,b){
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*Math.PI*2,s=Math.sin(a),c=Math.cos(a)
      const front=Math.max(c,0)
      const x=s*w*.000303
      const bell=(cx,cy,dx,dy)=>Math.exp(-(((Math.abs(x)-cx)/dx)**2+((v-cy)/dy)**2))
      let z=((f+b)*c+f-b)*.0005
      z+=front*(.027*bell(0,618,.012,49)+.013*bell(0,551,.011,84)+.011*bell(.014,640,.007,27)
        -.006*bell(.034,502,.021,37)+.005*bell(.044,574,.024,55)
        +.006*bell(0,739,.031,34)+.005*bell(.031,431,.028,33)+.004*bell(0,847,.024,43))
      const wave=(Math.sin(a*13+v*.021)+.6*Math.sin(a*28-v*.047)+.3*Math.sin(a*55+v*.071))
        *T.MathUtils.smoothstep(326-v,0,180)*Math.min(1,w/145)
      const j=pts.length/3
      pts.push(x+s*wave*.003,(924-v)*.000302+wave*.003,z+c*wave*.004)
      uv.push((394+s*w*.99)/1536,1-v/1024)
      const back=T.MathUtils.smoothstep(-c,0,.92)
      const px=Math.min(1513,1240-z*3090)
      profile.push((px-back*45-75*bell(.07,591,.025,117))/1536,1-Math.min(v,660+150*(1-back))/1024,
        T.MathUtils.smoothstep(.8-c,0,.64))
      if(i&&j>n)indices.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
    }
  }
  rows.forEach((r,i)=>{
    const next=rows[i+1]
    const count=next?Math.ceil((r[0]-next[0])/8):1
    for(let j=0;j<count;j++)ring(...r.map((x,k)=>next?T.MathUtils.lerp(x,next[k],j/count):x))
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('profile',new T.Float32BufferAttribute(profile,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const skin=new T.MeshPhongMaterial({map,color:0xe4dad8,specular:0x101010,shininess:16})
  skin.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 profile; varying vec3 sideUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsideUV=profile;')
    shader.fragmentShader='varying vec3 sideUV;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor *= mix(texture2D(map,vMapUv),texture2D(map,sideUV.xy),sideUV.z);')
  }
  head.add(new T.Mesh(geo,skin))
  const ears=new T.MeshLambertMaterial({map,color:0xdaccc5})
  for(const s of [-1,1]){
    const ear=ellipsoid(head,ears,s*.077,.099,-.014,.014,.032,.021)
    ear.rotation.z=-s*.17
    const {uv,position}=ear.geometry.attributes
    for(let i=0;i<uv.count;i++)
      uv.setXY(i,(1316-position.getZ(i)*65)/1536,1-(590-position.getY(i)*92)/1024)
  }
  // Fine, swept strands break up the silhouette of the quiff.
  const rand=randomSeed(125),lines=[]
  for(let j=0;j<550;j++){
    const a=(rand()-.5)*3.65,h=rand()*.016
    let last
    for(let i=0;i<=7;i++){
      const t=i/7,b=a+t*.34,k=.068+.018*Math.sin(t*3.14)
      const point=[k*Math.sin(b),.209+.049*t+h+.009*Math.sin(t*3.7+a*2),.017+.09*Math.cos(b)-.055*t]
      if(last)lines.push(...last,...point)
      last=point
    }
  }
  const strands=new T.BufferGeometry()
  strands.setAttribute('position',new T.Float32BufferAttribute(lines,3))
  head.add(new T.LineSegments(strands,new T.LineBasicMaterial({color:0x201a1b,opacity:.43,transparent:true})))
}

// Rigid sections follow the front and back tailoring plates independently.
export function raj(scene,art,player,social){
  const root=group(scene,booth.x,.013,booth.z),torso=group(root,0,.865)
  const head=group(torso,0,.592,.012)
  head.scale.set(1.065,1,1)
  root.rotation.y=booth.yaw
  const suit=new T.MeshPhongMaterial({map:art.rajSuit,side:T.DoubleSide,specular:0x101015,shininess:10})
  const skin=new T.MeshLambertMaterial({color:0x935739})
  const shoe=new T.MeshPhongMaterial({color:0x17141b,shininess:49,specular:0x484242})
  const gold=new T.MeshPhongMaterial({color:0xd9a660,specular:0xffe2a9,shininess:16})
  portrait(head,art.rajFace)
  sculpt(torso,suit,[
    [.564,.068,.068,237,334,39,935,40],[.603,.066,.065,210,334,41,935,40,0,183],
    [.634,.062,.066,202,334,40,935,41,0,168],[.684,.061,.066,199,334,39,934,40,0,135]
  ])
  sculpt(torso,suit,[
    [-.056,.195,.139,670,337,141,931,138],[-.01,.189,.139,633,337,136,931,132],
    [.077,.176,.132,576,337,123,931,117],[.16,.161,.126,513,337,113,931,106],
    [.228,.164,.13,462,337,111,931,109],[.322,.183,.14,401,337,121,931,115,.005],
    [.405,.195,.139,341,337,130,931,124,.006],[.478,.208,.122,291,337,140,931,141],
    [.519,.207,.102,263,337,149,931,145],[.555,.137,.09,239,337,91,931,91],
    [.579,.085,.081,220,337,52,934,55],[.603,.07,.068,210,337,44,934,44]
  ])
  const arms=[]
  for(const s of [-1,1]){
    const shoulder=group(torso,s*.200,.471)
    arms.push(shoulder)
    sculpt(shoulder,suit,[
      [-.505,.04,.046,654,218,15],[-.49,.045,.049,645,215,22],
      [-.397,.049,.055,580,201,24],[-.31,.053,.057,516,184,28],
      [-.264,.058,.061,476,176,31],[-.231,.054,.064,457,167,30],
      [-.14,.061,.069,391,153,28],[-.04,.069,.078,320,141,20],
      [.019,.061,.069,284,140,13],[.049,.034,.045,269,144,7],[.053,0,0,267,144,5]
    ].map(([y,w,d,v,x,r])=>[y,w,d,v,334+s*x,r,932-s*x,r,Math.max(0,-y-.267)*.34]))
    const hand=group(shoulder,0,-.503,.082)
    hand.rotation.x=-.2;hand.rotation.y=-s*.65
    ellipsoid(hand,skin,0,-.038,0,.029,.067,.042)
    for(let i=0;i<4;i++){
      const h=[.037,.047,.051,.046][i]
      ellipsoid(hand,skin,-s*.007,-.075-h*.56,(i-1.5)*.019,.011,h,.011).rotation.z=-s*.19
    }
    ellipsoid(hand,skin,-s*.022,-.045,.041,.013,.042,.015).rotation.x=-.31
    if(s>0){
      const watch=new T.Mesh(new T.CylinderGeometry(.044,.043,.023,24),gold)
      watch.position.y=-.005;hand.add(watch)
      ellipsoid(hand,gold,.041,-.005,0,.009,.024,.024)
      ellipsoid(hand,shoe,.049,-.005,0,.003,.019,.019)
    }
    combine(hand)
    const leg=group(root,s*.098,.849)
    sculpt(leg,suit,[
      [-.758,.052,.064,1166,103,24],[-.72,.057,.067,1140,102,28],[-.696,.056,.065,1125,101,26],
      [-.653,.055,.066,1091,98,28],[-.545,.062,.074,1019,91,32],[-.474,.064,.073,967,87,34],
      [-.431,.06,.069,943,85,36],[-.397,.063,.077,918,86,36],[-.269,.079,.09,826,77,49],
      [-.102,.094,.108,717,70,60],[.01,.096,.116,647,73,60],[.049,.084,.109,628,71,58]
    ].map(([y,w,d,v,x,r])=>[y,w,d,v,336+s*x,r,932-s*x,r,0,Math.min(v+20,1190)]))
    leg.rotation.z=s*.037
    const foot=group(root,s*.126,0,0)
    foot.rotation.y=s*.12
    ellipsoid(foot,shoe,0,.056,.059,.061,.049,.136)
    ellipsoid(foot,shoe,0,.085,.015,.056,.074,.09)
    ellipsoid(foot,shoe,0,.021,.056,.062,.021,.142)
    ellipsoid(foot,gold,0,.104,.091,.029,.004,.006)
    combine(foot)
  }
  for(let i=0;i<7;i++){
    const mat=new T.MeshBasicMaterial({color:0x0c060c,transparent:true,opacity:.135,depthWrite:false})
    const shadow=new T.Mesh(new T.CircleGeometry(.19+i*.054,32),mat)
    shadow.rotation.x=-Math.PI/2;shadow.scale.y=.67;shadow.position.y=.002
    root.add(shadow)
  }
  const key=new T.PointLight(0xffdfbb,5.4,3.6)
  key.position.set(-.66,2.16,-4.32);scene.add(key)
  const rim=new T.PointLight(0xff8b66,3.1,2.3)
  rim.position.set(-2.26,2.02,-3.16);scene.add(rim)
  return (t,dt)=>{
    const talking=social.state==='trade'
    const yaw=Math.atan2(player.x-booth.x,player.z-booth.z)-booth.yaw
    const target=talking?.36:T.MathUtils.clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-.67,.67)
    head.rotation.y+=(target-head.rotation.y)*(1-Math.exp(-dt*5))
    head.rotation.x=.031*Math.sin(1.2*t)+.012*Math.cos(t*3.27)
    torso.rotation.y=.036*Math.sin(.75*t)
    torso.rotation.z=.012*Math.sin(t*.68)
    torso.scale.y=1+.006*Math.sin(1.86*t)
    arms.forEach((a,i)=>{
      a.rotation.z=(i?1:-1)*(.144+.012*Math.cos(1.86*t))
      a.rotation.x=.069+.024*Math.sin(1.2*t+i)
    })
  }
}
