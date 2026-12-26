import * as T from 'three'
import {segment} from './geo.js'

const color=new T.Color(), temp=new T.Object3D()
const cube=new T.BoxGeometry()
const bark=new T.CylinderGeometry(.65,1,1,7)
// Several overlapping leaf planes at different angles make a 3D crown.
const leaves=new T.PlaneGeometry(1,1,4,2)
const pos=leaves.attributes.position
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i)
  pos.setZ(i,.14*Math.sin((x+.5)*Math.PI)-y*.14)
}
// Merge surfaces per neighbourhood so hundreds of walls can be drawn in one call.
class Surfaces {
  xyz=[]; indices=[]; rgb=[]; uv=[]
  quad(a,b,c,d,tint,uv=[0,0,1,1]){
    const i=this.xyz.length/3
    this.xyz.push(...a,...b,...c,...d)
    this.indices.push(i,i+1,i+2,i+2,i+3,i)
    color.set(tint)
    for(let j=0;j<4;j++)this.rgb.push(color.r,color.g,color.b)
    const [u,v,s,t]=uv
    this.uv.push(u,v,u,t,s,t,s,v)
  }
  flat(p,holes,y,tint){
    const start=this.xyz.length/3
    const rings=[p,...holes].map(r=>r.map(pt=>new T.Vector2(...pt)))
    const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    color.set(tint)
    for(const r of rings)for(const {x,y:z} of r){
      this.xyz.push(x,y,z);this.uv.push(x/4,z/4)
      this.rgb.push(color.r,color.g,color.b)
    }
    for(const [a,b,c] of faces)this.indices.push(start+c,start+b,start+a)
  }
  mesh(material){
    const g=new T.BufferGeometry()
    g.setIndex(this.indices)
    for(const [name,values,n] of [['position',this.xyz,3],['uv',this.uv,2],['color',this.rgb,3]])
      g.setAttribute(name,new T.Float32BufferAttribute(values,n))
    g.computeVertexNormals()
    return new T.Mesh(g,material)
  }
}
export class Batch {
  road=new Surfaces();pave=new Surfaces();street=new Surfaces();wall=new Surfaces();ink=new Surfaces();sign=new Surfaces()
  shop=new Surfaces();estate=new Surfaces();detail=new Surfaces();water=new Surfaces()
  box=[];leaf=[];wood=[]
  shape(list,x,y,z,w,h,d,c,yaw=0,tilt=0){
    temp.position.set(x,y,z)
    temp.rotation.set(0,yaw,tilt,'YXZ')
    temp.scale.set(w,h,d);temp.updateMatrix()
    list.push({matrix:temp.matrix.clone(),c})
  }
  block(x,y,z,w,h,d,c,yaw=0,tilt=0){
    this.shape(this.box,x,y,z,w,h,d,c,yaw,tilt)
  }
  beam(a,b,r,c){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    temp.position.lerpVectors(start,end,.5)
    temp.scale.set(r,start.distanceTo(end),r)
    temp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    temp.updateMatrix()
    this.wood.push({matrix:temp.matrix.clone(),c})
  }
  strip(a,b,width,y,c,type='street',offset=0,ey=y){
    const {dx,dz,d}=segment(a,b)
    const q=(p,h,n)=>[p[0]-dz*n,h,p[1]+dx*n]
    const l=offset-width/2,r=offset+width/2
    // Reorder corners for an upward-facing surface.
    if(type==='road'||type==='pave'){
      // World-space UVs give the same grain across short sections and junctions.
      const points=[q(a,y,l),q(a,y,r),q(b,ey,r),q(b,ey,l)]
      const f=this[type],scale=type==='pave'?2.85:4
      f.quad(...points,c)
      f.uv.length-=8
      for(const [x,,z] of points)f.uv.push(x/scale,z/scale)
      return
    }
    this[type].quad(q(a,y,l),q(a,y,r),q(b,ey,r),q(b,ey,l),c,
      type==='wall'?[0,.001,d/3.2,.124]:[0,0,d/4,width/4])
  }
  face(a,b,y,h,c,row,repeat){
    const edges=[0,314,634,937,1254,1569,1881,2194,2508]
    const top=1-(edges[row]+3)/2508,base=1-(edges[row+1]-3)/2508
    const phase=((Math.round(y/3.4)+Math.floor(a[0]))%4)/4
    this.wall.quad([a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]],[b[0],y,b[1]],c,
      [phase+repeat/4,base,phase,top])
  }
  board(at,along,y,width,h,id,atlas) {
    const [x,z]=at,[dx,dz]=along
    const a=[x-dx*width/2,z-dz*width/2], b=[x+dx*width/2,z+dz*width/2]
    const [u,v,s,t]=atlas.uv(id)
    this.sign.quad([a[0],y,a[1]],[a[0],y+h,a[1]],[b[0],y+h,b[1]],[b[0],y,b[1]],0xffffff,[s,v,u,t])
  }
  finish(mats,detail=false){
    const group=new T.Group()
    for(const key of ['wall','street','ink','sign','pave','road','shop','estate','detail','water']){
      if(!this[key].xyz.length)continue
      const mesh=this[key].mesh(mats[key])
      mesh.castShadow=['wall','estate','detail'].includes(key)
      mesh.receiveShadow=key!=='sign'
      group.add(mesh)
    }
    for(const [list,g,m] of [[this.box,cube,mats.box],[this.wood,bark,mats.box],[this.leaf,leaves,mats.foliage]]){
      if(!list.length)continue
      const mesh=new T.InstancedMesh(g,m,list.length)
      list.forEach(({matrix,c},i)=>{
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))
      })
      mesh.castShadow=true
      mesh.receiveShadow=detail&&g===cube
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    return group
  }
}
export function dispose(group){
  for(const child of group.children){
    if(child.isInstancedMesh)child.dispose()
    else child.geometry.dispose()
  }
  group.removeFromParent()
}
