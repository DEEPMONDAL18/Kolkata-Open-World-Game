// Taxi body shared by the player and moving traffic.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const yellow=0xffb509,chrome=0xc6cdc9, rubber=0x191b20, blue=0x1552a3
export function makeCab(){
  const car=new T.Group(),parts=[],v=new T.Color()
  function add(raw,tint,x,y,z,rx=0,ry=0,rz=0){
    const g=raw.index?raw.toNonIndexed():raw
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
    g.deleteAttribute('uv')
    const rgb=new Float32Array(g.attributes.position.count*3)
    v.set(tint)
    for(let i=0;i<rgb.length;i+=3)v.toArray(rgb,i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    parts.push(g)
  }
  function slab(c,x,y,z,w,h,d,r=.004,rx=0,ry=0,rz=0){
    add(r>.01?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
  }
  function disc(c,x,y,z,r,d,wheel=false){
    add(new T.CylinderGeometry(r,r,d,28),c,x,y,z,wheel?0:Math.PI/2,0,wheel?Math.PI/2:0)
  }
  // Broad curving shoulders, tapered glasshouse and a domed metal top.
  function shell(c,rings){
    const xyz=[],idx=[],n=36
    for(const [k,[y,w,start,end]] of rings.entries()){
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n
        const round=x=>Math.sign(x)*Math.pow(Math.abs(x),.34)
        xyz.push(round(Math.sin(a))*w,y,(start+end)*.5+round(Math.cos(a))*(end-start)*.5)
        if(k){
          const l=(k-1)*n+i,r=(k-1)*n+(i+1)%n
          idx.push(l,r,l+n,r,r+n,l+n)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,c,0,0,0)
  }
  shell(yellow,[[.21,.67,-2,2],[.33,.806,-2.09,2.08],[.71,.838,-2.1,2.07],
    [.89,.815,-2.06,2.04],[.984,.73,-1.93,1.98],[1.031,.58,-1.83,1.87],[1.048,0,-.04,.05]])
  shell(0x263b45,[[.978,.746,-1.55,1.035],[1.12,.728,-1.46,.965],[1.48,.645,-1.155,.665],[1.52,.61,-1.11,.63]])
  shell(yellow,[[1.469,.668,-1.194,.696],[1.53,.661,-1.168,.68],
    [1.6,.571,-1.04,.58],[1.641,.333,-.86,.42],[1.651,0,-.2,-.19]])
  slab(0x372614,0,.28,0,1.45,.21,3.85,.09)
  for(const s of [-1,1]){
    slab(yellow,s*.676,.778,1.43,.37,.52,1.32,.172)
    slab(yellow,s*.683,.739,-1.456,.337,.48,1.24,.148)
    slab(blue,s*.842,.75,0,.029,.092,3.845)
    slab(chrome,s*.847,.813,0,.022,.015,3.79)
    slab(chrome,s*.821,.35,0,.048,.036,3.6)
    slab(chrome,s*.75,1.012,-.246,.036,.037,2.28)
    slab(yellow,s*.696,1.256,-.23,.077,.517,.069,.005,0,0,s*.186)
    slab(yellow,s*.622,1.247,.802,.094,.638,.069,.005,-.642,0,s*.156)
    slab(yellow,s*.625,1.245,-1.271,.143,.632,.205,.005,.617,0,s*.164)
    slab(chrome,s*.719,1.251,.582,.021,.49,.024,.003,0,0,s*.18)
    for(const z of [-1.02,-.199,.875])slab(0x624b21,s*.834,.64,z,.013,.64,.011)
    for(const z of [-.93,-.119])slab(chrome,s*.85,.884,z,.056,.041,.163,.016)
    slab(rubber,s*.821,1.07,.666,.219,.033,.054)
    slab(chrome,s*.938,1.105,.68,.153,.118,.099,.042)
    for(const z of [-1.266,1.266]){
      disc(rubber,s*.784,.329,z,.337,.206,true)
      disc(0x383b3c,s*.891,.329,z,.235,.019,true)
      disc(chrome,s*.906,.329,z,.183,.026,true)
      disc(0x8e9ca2,s*.921,.329,z,.129,.031,true)
      for(let j=0;j<5;j++){
        const a=j*1.2566
        disc(0x3d4144,s*.94,.329+.082*Math.sin(a),z+.082*Math.cos(a),.013,.016,true)
      }
    }
    disc(chrome,s*.635,.823,2.064,.153,.121)
    disc(0xedeacd,s*.635,.823,2.13,.128,.02)
    disc(0xf48313,s*.625,.588,2.084,.057,.068)
    slab(chrome,s*.662,.754,-2.024,.15,.336,.136,.06)
    slab(0xc52c1a,s*.664,.721,-2.102,.125,.193,.046,.023)
    slab(0xff8c1b,s*.664,.856,-2.103,.12,.074,.045,.02)
    slab(chrome,0,.381,s*2.071,1.728,.132,.203,.063)
    for(const x of [-.5,.5])slab(rubber,x,.38,s*2.175,.064,.16,.049,.019)
    slab(0xe39312,0,.512,s*2.111,.445,.113,.018)
    for(let i=-4;i<=4;i++)slab(0x382919,i*.04,.51,s*2.122,.019,.066,.01)
  }
  slab(0x303232,0,.746,2.071,.82,.309,.08,.038)
  for(let i=0;i<7;i++)slab(chrome,0,.607+i*.044,2.118,.804,.016,.034)
  slab(chrome,0,.779,-2.089,.52,.038,.064)
  slab(0x242428,0,1.693,.19,.44,.144,.163,.03)
  slab(0xffc537,0,1.702,.19,.403,.106,.179,.01)
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshPhongMaterial({
    vertexColors:true,specular:0x625744,shininess:42
  }))
  mesh.receiveShadow=true
  car.add(mesh)
  const tile=document.createElement('canvas')
  tile.width=256;tile.height=64
  const c=tile.getContext('2d')
  c.fillStyle='#ffbf20';c.fillRect(0,0,256,64)
  c.textAlign='center';c.font='bold 60px Helvetica';c.fillStyle='#14171b';c.fillText('T A X I',128,54)
  const label=new T.CanvasTexture(tile);label.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map:label})
  for(const s of [-1,1]){
    const sign=new T.Mesh(new T.PlaneGeometry(.388,.101),mat)
    sign.position.set(0,1.702,.19+s*.094)
    sign.rotation.y=s<0?Math.PI:0
    car.add(sign)
  }
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.shadowColor='black';ctx.shadowBlur=14;ctx.fillRect(17,15,94,98)
  const shade=new T.Mesh(new T.PlaneGeometry(2.29,5.14),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(canvas),opacity:.59,transparent:true,depthWrite:false
  }))
  shade.rotation.x=-Math.PI/2;shade.position.y=.024
  car.add(shade)
  return car
}

