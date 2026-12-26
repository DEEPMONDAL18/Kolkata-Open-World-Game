import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Ring profiles in local metres, with a separate width and depth at each
// section. The nose and eye sockets are shaped in the mesh, before lighting.
export function form(rows,n=16,face=false){
  const vertices=[],idx=[],uv=[]
  for(const [j,[y,w,d,off=0]] of rows.entries()){
    for(let i=0;i<=n;i++){
      const angle=(i/n-.5)*(face?Math.PI:Math.PI*2),x=w*Math.sin(angle)
      const cos=Math.cos(angle)
      let z=d*cos+off
      if(face){
        const f=(u,v)=>Math.exp(-u*u-v*v)
        z+=cos*(.026*f(x/.013,(y+.023)/.023)+.009*f(x/.013,(y-.002)/.036)
          -.009*f((Math.abs(x)-.033)/.018,(y-.013)/.011)+.007*f(x/.029,(y+.061)/.019))
      }
      vertices.push(x,y,z)
      const k=j*(n+1)+i
      uv.push(i/n,j/(rows.length-1))
      if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();return g
}
export const features=()=>form([[-.121,.013,.021,.054],[-.112,.038,.057,.025],[-.086,.062,.077,.013],
  [-.065,.069,.087,.01],[-.052,.072,.088,.008],[-.034,.074,.091,.007],[-.025,.077,.092,.006],
  [-.016,.078,.093,.005],[0,.078,.096,.004],[.012,.079,.096,.002],[.026,.079,.099],
  [.047,.081,.103,-.002],[.078,.082,.1,-.002],[.104,.071,.081],[.123,.044,.057],[.131,.006,.008]],24,true)
export const shirtShape=()=>form([[-.082,.177,.122],[-.061,.185,.13],[-.03,.172,.116],[.023,.178,.126],[.071,.166,.122],
  [.094,.171,.121],[.131,.159,.112],[.164,.164,.119],[.205,.164,.112],[.294,.187,.131,.008],
  [.353,.194,.134,.006],[.405,.212,.121],[.441,.214,.104],[.477,.164,.092],[.514,.076,.078],[.53,.058,.061]])
export const pantsShape=()=>form([[-1,.78,.81],[-.925,.86,.88],[-.83,.79,.81],[-.68,.87,.86],[-.32,.92,.96],
  [.34,.98,.99],[.79,1,1],[.98,.83,.82],[1,.43,.57]],12)
export function clothMaterial(){
  const mat=new T.MeshLambertMaterial()
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float weave=fract(sin(dot(floor(gl_FragCoord.xy),vec2(13.7,71.55)))*15117.);
      diffuseColor.rgb*=.975+.052*weave;
    `)
  }
  return mat
}
// Bake rigid details only. Preserve the independent moving joints.
export function combine(parent){
  const sets=new Map()
  for(const o of parent.children){
    if(!o.isMesh||!o.geometry.attributes.uv||o.material.transparent)continue
    if(!sets.has(o.material))sets.set(o.material,[])
    sets.get(o.material).push(o)
  }
  for(const [mat,parts] of sets){
    if(parts.length<2)continue
    const geo=mergeGeometries(parts.map(o=>{
      o.updateMatrix()
      return (o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix)
    }))
    if(!geo)continue
    const merged=new T.Mesh(geo,mat);merged.receiveShadow=true
    parent.remove(...parts);parent.add(merged)
  }
}
