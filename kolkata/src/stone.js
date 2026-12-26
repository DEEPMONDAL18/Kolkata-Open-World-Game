import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const unitBox=new T.BoxGeometry().toNonIndexed()
unitBox.deleteAttribute('uv')
// Bake the ornament into one mesh per landmark. Each piece is specified in metres.
export function masonry(){
  const pieces=[],boxes=[],c=new T.Color()
  function place(g,x,y,z,color,yaw=0,rx=0,rz=0){
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(yaw);g.translate(x,y,z)
    const rgb=new Float32Array(g.attributes.position.count*3)
    c.set(color)
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    g.deleteAttribute('uv')
    pieces.push(g.index?g.toNonIndexed():g)
  }
  const box=(x,y,z,w,h,d,col,yaw=0,rx=0,rz=0)=>boxes.push([x,y,z,w,h,d,col,yaw,rx,rz])
  function bakeBoxes(){
    if(!boxes.length)return
    const g=new T.BufferGeometry(),pos=unitBox.attributes.position.array,normal=unitBox.attributes.normal.array
    const points=new Float32Array(pos.length*boxes.length),norms=new Float32Array(points.length),tints=new Float32Array(points.length)
    const rotation=new T.Matrix4(),angles=new T.Euler()
    let i=0
    for(const [x,y,z,w,h,d,col,yaw,rx,rz] of boxes){
      const a=rotation.makeRotationFromEuler(angles.set(rx,yaw,rz,'YXZ')).elements
      c.set(col)
      for(let k=0;k<pos.length;k+=3,i+=3){
        const u=pos[k]*w,v=pos[k+1]*h,t=pos[k+2]*d
        for(let j=0;j<3;j++){
          points[i+j]=(j===0?x:j===1?y:z)+u*a[j]+v*a[4+j]+t*a[8+j]
          norms[i+j]=normal[k]*a[j]+normal[k+1]*a[4+j]+normal[k+2]*a[8+j]
        }
        c.toArray(tints,i)
      }
    }
    for(const [key,values] of [['position',points],['normal',norms],['color',tints]])g.setAttribute(key,new T.BufferAttribute(values,3))
    pieces.push(g);boxes.length=0
  }
  const drum=(x,y,z,r,h,col,top=r,sides=24)=>place(new T.CylinderGeometry(top,r,h,sides),x,y,z,col)
  function dome(x,y,z,r,h,col){
    const g=new T.SphereGeometry(r,36,16,0,Math.PI*2,0,Math.PI/2)
    g.scale(1,h/r,1)
    place(g,x,y,z,col)
  }
  function column(x,y,z,r,h,col,cap=col){
    drum(x,y+h/2,z,r,h,col,r*.87,12)
    for(const [lift,width,height] of [[.05,1.4,.1],[.13,1.17,.065],[.91,1.15,.066],[.98,1.4,.065]])
      drum(x,y+h*lift,z,width*r,height*h,cap,width*r,12)
  }
  function rotunda(x,y,z,r,h,col,cap){
    drum(x,y+.14*h,z,r*1.11,.28*h,col)
    drum(x,y+.29*h,z,r*1.16,.05*h,cap)
    drum(x,y+.54*h,z,r*.65,h*.48,0x5e574e)
    for(let k=0;k<10;k++){
      const theta=k*Math.PI/5
      column(x+r*.92*Math.sin(theta),y+.31*h,z+r*.92*Math.cos(theta),r*.094,h*.46,col,cap)
    }
    drum(x,y+.8*h,z,r*1.1,h*.12,col)
    drum(x,y+.89*h,z,r*1.16,h*.06,cap)
    dome(x,y+.91*h,z,r,.84*r,col)
    drum(x,y+.91*h+.97*r,z,.132*r,.52*r,cap,.026*r)
  }
  function finish(){
    bakeBoxes()
    const mesh=new T.Mesh(pieces.length===1?pieces[0]:mergeGeometries(pieces),new T.MeshLambertMaterial({
      vertexColors:true,side:T.DoubleSide
    }))
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
  return {place,box,drum,dome,column,rotunda,finish}
}

export const victoriaCentre=[-971,890]
export const victoriaYaw=-.184
export function gardenLocal([x,z]){
  const dx=x-victoriaCentre[0],dz=z-victoriaCentre[1],c=Math.cos(victoriaYaw),s=Math.sin(victoriaYaw)
  return [dx*c-dz*s,dx*s+dz*c]
}
export function gardenPoint(x,z){
  const c=Math.cos(victoriaYaw),s=Math.sin(victoriaYaw)
  return [victoriaCentre[0]+x*c+z*s,victoriaCentre[1]+z*c-x*s]
}

// A single local frame keeps the garden, entrance stairs and map in register.
// Museum walls stay solid. The central arch is open as far as the bronze doors.
export function terrace(pt){
  if(Math.abs(pt[0]-victoriaCentre[0])>35||Math.abs(pt[1]-victoriaCentre[1])>60)return
  const [x,z]=gardenLocal(pt),d=Math.abs(z),u=Math.abs(x)
  if(u>12.3||d>53.00001||d<30)return
  if(d<32.55||d<41.2&&u>5.15||u>11.5)return {blocked:true}
  return {y:Math.min(24,Math.ceil((53-d)*2-1e-7))*.16}
}

// Masonry joint colour, shallow veining, and warm grazing light after dusk.
// Coordinates are in metres before the landmark is rotated onto its footprint.
function finishMarble(mesh,twilight){
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.dusk=twilight
    shader.vertexShader='varying vec3 stoneP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstoneP=position;')
    shader.fragmentShader='uniform float dusk; varying vec3 stoneP;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 q=stoneP;
        float course=q.y*2.25;
        float along=(q.x+q.z)*.86+mod(floor(course),2.)*.5;
        vec2 cell=vec2(along,course);
        vec2 seam=abs(fract(cell+.5)-.5);
        vec2 width=max(fwidth(cell),vec2(.008));
        vec2 mortar=(1.-smoothstep(vec2(.005),width+.015,seam))*min(vec2(1.),.085/width);
        float grain=fract(sin(dot(floor(cell),vec2(13.13,93.87)))*321.4);
        float vein=sin(q.x*2.1+q.y*3.1+q.z+sin(q.x*3.6-q.z)*1.22);
        float wall=1.-smoothstep(23.,26.,q.y);
        diffuseColor.rgb*=1.-wall*(.12*mortar.y+.048*mortar.x+.058*grain+.022*vein);
        diffuseColor.rgb*=.87+.13*smoothstep(0.,4.,q.y);`)
      .replace('#include <opaque_fragment>',`
        float wash=.42+.26*pow(abs(cos(stoneP.x*.36)),4.)+.24*smoothstep(27.,44.,stoneP.y);
        outgoingLight+=dusk*diffuseColor.rgb*vec3(.98,.64,.33)*wash;
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>',`#ifdef USE_FOG
        float haze=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.3);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);
        #endif`)
  }
}

// Exterior reconstruction of Victoria Memorial. Dimensions of the wings
// follow OSM way 36165294. Sculptures and mouldings are artistic studies.
export function victoria(twilight={value:0}){
  const m=masonry(),{place,box,drum,dome,column,rotunda}=m
  const chalk=0xfffbef,ivory=0xe9e5da,stone=0xd9d4c8,band=0xbfb8a8,shade=0x958e82
  const glass=0x283237,bronze=0x27322d,gold=0xa37e42
  const pi=Math.PI
  const ell=(x,y,z,a,b,c,t,roll=0)=>place(new T.SphereGeometry(1,10,7).scale(a,b,c),x,y,z,t,0,0,roll)
  function shell(x,z,w,h,d){
    box(x,h*.5,z,w,h,d,ivory)
    for(const [y,grow,rise,t] of [[.65,.36,1.3,band],[1.4,.78,.24,chalk],[2.1,.44,1.3,stone],
      [2.93,.76,.42,chalk],[9.64,.56,.29,band],[9.91,.84,.25,chalk],
      [h-1.63,.63,.24,shade],[h-1.28,1.04,.37,ivory],[h-.97,1.58,.27,chalk],[h+.04,.49,.2,chalk]])
      box(x,y,z,w+grow,rise,d+grow,t)
  }
  // Build the openings in a local facade frame. Positive depth points out.
  function frame(x,z,yaw){
    const s=Math.sin(yaw),c=Math.cos(yaw)
    return (u,y,v,w,h,d,t,tilt=0)=>box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,t,yaw,0,tilt)
  }
  function windowBay(x,z,yaw,y,w,h,balcony=false){
    const f=frame(x,z,yaw)
    f(0,y,.05,w+.48,h+.42,.17,band)
    f(0,y,.17,w,h,.12,glass)
    for(const s of [-1,1]){
      f(s*(w/2+.13),y,.27,.22,h+.52,.34,chalk)
      f(s*w*.245,y,.26,.043,h,.07,0x67685f)
      f(0,y+s*h*.252,.27,w,.046,.08,shade)
      f(0,y+s*(h/2+.2),.27,w+.85,.22,.57,chalk)
    }
    f(0,y,.285,.095,h,.12,stone)
    f(0,y+.12,.285,w,.091,.115,stone)
    f(0,y+h/2+.425,.31,w+1,.14,.63,stone)
    if(balcony){
      f(0,y-h/2+.48,.515,w+.64,.15,.25,chalk)
      for(let i=0;i<=10;i++)f((i/10-.5)*(w+.45),y-h/2+.1,.52,.095,.71,.115,ivory)
    }else for(const s of [-1,1])f(s*w*.32,y+h/2+.66,.29,w*.75,.18,.44,chalk,-s*.31)
  }
  function oculus(x,y,z,yaw,r){
    const s=Math.sin(yaw),c=Math.cos(yaw)
    place(new T.CircleGeometry(r,20),x+s*.15,y,z+c*.15,glass,yaw)
    place(new T.TorusGeometry(r,.14,5,20),x+s*.21,y,z+c*.21,chalk,yaw)
    place(new T.TorusGeometry(r+.22,.065,4,20),x+s*.21,y,z+c*.21,band,yaw)
  }
  function archTop(x,y,z,r,t,yaw=0,depth=.18){
    place(new T.TorusGeometry(r,depth,6,26,pi),x,y,z,t,yaw)
  }
  function finial(x,y,z,r){
    drum(x,y+.31*r,z,r*.58,r*.62,stone,r*.65,10)
    ell(x,y+r,z,.51*r,.56*r,.51*r,chalk)
    drum(x,y+1.87*r,z,r*.26,.99*r,ivory,.02,10)
  }
  function tower(x,z){
    shell(x,z,10.2,22.1,10.2)
    for(const s of [-1,1])for(const j of [-1,1]){
      const a=x+s*4.84,b=z+j*4.84
      box(a,11.53,b,.86,20.98,.86,chalk)
      box(a,21.9,b,1.15,1.28,1.15,ivory)
      finial(a,22.5,b,.82)
    }
    for(let i=0;i<4;i++){
      const a=i*pi*.5,s=Math.sin(a),c=Math.cos(a),f=frame(x,z,a)
      windowBay(x+5.1*s,z+5.1*c,a,13.29,1.59,3.5)
      windowBay(x+5.1*s,z+5.1*c,a,6.24,1.54,3.12,true)
      oculus(x+5.1*s,18.94,z+5.1*c,a,.75)
      f(0,16.57,5.24,10.75,.35,.61,chalk)
      for(const j of [-1,1])f(j*2.21,22.42,5.17,4.61,.33,.58,chalk,-j*.26)
    }
    // Open square chhatri, with a vaulted aperture on each face.
    box(x,22.38,z,7.29,1.15,7.29,stone)
    for(const s of [-1,1])for(const t of [-1,1]){
      column(x+s*2.85,22.95,z+t*2.85,.47,5.69,chalk)
      box(x+s*2.32,25.68,z+t*2.32,.89,5.58,.89,ivory)
    }
    for(let j=0;j<4;j++){
      const a=j*pi/2,s=Math.sin(a),c=Math.cos(a)
      archTop(x+s*2.86,25.37,z+c*2.86,2.38,chalk,a,.32)
      const f=frame(x,z,a)
      f(0,28.01,2.67,5.78,.72,.75,stone)
      for(const v of [-1,1])f(v*2.03,27.19,2.69,1.02,1.26,.75,ivory)
    }
    box(x,28.62,z,7.33,.65,7.33,chalk)
    drum(x,29.42,z,3.57,1.07,ivory)
    drum(x,29.91,z,3.76,.23,chalk)
    dome(x,30.02,z,3.46,3.72,ivory)
    for(let j=0;j<8;j++)place(new T.TorusGeometry(3.475,.069,4,14,pi/2).scale(1,1.076,1),x,30.02,z,chalk,j*pi/4)
    finial(x,33.64,z,1.1)
  }
  function relief(x,y,z,s){
    box(x,y+.34,z,3.3,.67,2.13,stone)
    for(let j=-1;j<=1;j++){
      const v=y+(j?1.34:1.98)
      ell(x+j,v,z,.53,j?.7:1.19,.51,ivory,-j*.68)
      ell(x+j*.73,v+(j?.73:1.26),z,.29,.37,.32,chalk)
      ell(x+j*.78,v-.2,z+s*.42,.73,.2,.19,chalk,j*.63)
    }
  }
  // Interior mass and matching north and south galleries.
  shell(0,0,30.4,24.2,42)
  for(const s of [-1,1]){
    const yaw=s<0?pi:0
    shell(0,19*s,89,17.93,18.7)
    for(const a of [-1,1]){
      tower(a*47,s*30)
      const f=frame(0,s*28.35,yaw)
      for(let j=0;j<6;j++){
        const x=a*(16.94+j*4.57)
        windowBay(x,s*28.35,yaw,13.13,1.55,2.96)
        if(j===2||j===5)windowBay(x,s*28.35,yaw,5.74,1.62,3.18)
        if(j%3===0)f(x,8.91,.245,1.1,16.8,.63,ivory)
        column(x+1.89*a,10.07,s*28.93,.32,6.18,chalk)
        f(x,17.17,.53,3.9,.26,.67,chalk)
      }
      for(let j=0;j<3;j++)windowBay(a*44.51,s*(12.7+j*4.76),a*pi/2,12.86,1.94,3.1)
      for(let j=0;j<4;j++)windowBay(a*15.21,-7.5+5*j,a*pi/2,13.27,2,5.34)
      rotunda(a*27,17.9,s*18,2.59,4.14,ivory,chalk)
      shell(a*10.46,s*31.4,9.1,20.08,10.83)
      for(const y of [6.52,13.94])windowBay(a*10.42,s*36.83,yaw,y,3.39,3.97,true)
      for(const t of [-1,1]){
        column(a*10.46+t*3.01,3.2,s*37.11,.4,6.36,chalk)
        column(a*10.46+t*3.01,10.12,s*37.11,.4,8.34,chalk)
      }
      rotunda(a*11.72,20.09,s*32.68,2.51,5.22,chalk,ivory)
    }
    // Deep portico. The barrel vault is built from separate stone courses.
    box(0,1.92,34*s,22.98,3.84,14,stone)
    box(0,11.93,29.86*s,13.1,16.16,4.15,shade)
    for(const a of [-1,1]){
      box(a*6.78,10.12,s*36.08,2.48,12.6,8.94,ivory)
      box(a*6.7,5.21,s*40.61,2.35,2.91,1.03,stone)
      column(a*6.92,6.62,s*40.71,.51,10.22,chalk)
      box(a*6.79,17.08,s*40.73,2.35,.51,.81,chalk)
      box(a*6.8,19.2,s*39.29,2.42,4.18,2.88,ivory)
      oculus(a*6.79,19.01,s*40.76,yaw,.66)
    }
    for(let j=0;j<3;j++){
      const x=(j-1)*3.56
      box(x,6.39,32.04*s,2.8,5.12,.18,0x312925)
      for(const t of [-1,1]){
        box(x+1.5*t,6.51,32.28*s,.27,5.49,.47,band)
        for(let u=0;u<3;u++)box(x+.65*t,4.73+1.52*u,32.19*s,1.13,1.28,.134,0x483629)
        box(x+t*.12,6.2,32.32*s,.061,.83,.14,gold)
      }
      archTop(x,9.02,32.18*s,1.45,band)
      place(new T.CircleGeometry(1.43,16,0,pi),x,9,32.07*s,glass)
    }
    box(0,11.18,32.07*s,10.98,.45,.46,band)
    place(new T.CircleGeometry(5.44,24,0,pi),0,11.95,32.04*s,glass)
    for(let j=-4;j<=4;j++){
      const h=Math.sqrt(5.44**2-(j*1.17)**2)
      box(j*1.17,11.94+h/2,32.16*s,.114,h,.23,shade)
    }
    for(let j=0;j<26;j++){
      const a=(j+.5)*pi/26
      box(5.84*Math.cos(a),11.93+5.84*Math.sin(a),36.25*s,.77,.68,8.84,j%2?band:stone,0,0,a-pi/2)
      const x=-5.6+(j+.5)*11.2/26,y=11.93+Math.sqrt(5.6**2-x*x)
      box(x,(y+18.5)/2,36.11*s,.445,18.5-y,8.65,ivory)
    }
    for(let i=0;i<4;i++)archTop(0,11.93,s*(33.21+i*2.49),5.55,i===3?chalk:shade,0,.16)
    archTop(0,11.93,s*40.63,6.1,chalk,0,.19)
    for(const [y,h,w,d,t] of [[18.6,.49,16.11,9.78,chalk],[19.97,2.35,16.07,9.03,stone],[21.26,.42,16.88,9.68,chalk],[22.19,1.45,15.21,9.18,ivory],[23.01,.28,15.74,9.57,chalk]])box(0,y,36*s,w,h,d,t)
    for(const j of [-1,0,1])relief(6*j,23.12,39*s,s)
    for(let i=0;i<24;i++){
      const h=.16*(i+1)
      box(0,h/2,s*(52.75-i*.5),23,h,.505,i%2?stone:ivory)
      box(0,h-.034,s*(52.97-i*.5),23.05,.07,.137,chalk)
      for(const a of [-1,1])box(a*11.91,h*.5+.26,s*(52.75-i*.5),.83,h+.54,.536,stone)
    }
  }
  // Drum, paired Ionic columns, a ribbed cupola and a bronze Angel of Victory.
  drum(0,25.6,0,16.38,3.5,ivory,15.75,48)
  drum(0,31.39,0,14.63,9.34,shade,14.63,56)
  for(const [y,r,h,t] of [[26.44,16.71,.81,stone],[27.21,17.04,.51,chalk],[27.75,16.51,.56,band],
    [34.41,16.35,.44,band],[34.86,16.7,.56,ivory],[35.44,17.03,.43,shade],
    [35.88,17.22,.48,chalk],[36.74,15.98,1.3,ivory],[37.57,16.34,.41,chalk]])
    drum(0,y,0,r,h,t,r,64)
  for(let j=0;j<20;j++){
    const t=j*pi*.1,s=Math.sin(t),c=Math.cos(t)
    for(const a of [-1,1]){
      const q=t+.043*a
      column(15.62*Math.sin(q),27.94,15.62*Math.cos(q),.396,6.42,chalk)
    }
    const q=t+pi/20
    box(Math.sin(q)*14.61,31.1,Math.cos(q)*14.61,1.66,4.56,.19,glass,q)
    box(s*16,37.18,c*16,1.31,2.08,1.22,stone,t)
    box(s*16,38.32,c*16,1.5,.26,1.45,chalk,t)
  }
  dome(0,37.76,0,15.45,14.46,ivory)
  for(let i=1;i<19;i++){
    const y=i*.737,r=15.45*Math.sqrt(1-(y/14.46)**2)
    drum(0,37.76+y,0,r+.105,.092,i%4?stone:chalk,r+.07,64)
  }
  rotunda(0,51.48,0,2.56,4.55,ivory,chalk)
  drum(0,58.05,0,.61,1.06,bronze,.24,12)
  ell(0,59.18,0,.37,.93,.27,bronze,.22)
  ell(-.24,60.22,0,.21,.25,.23,bronze)
  for(const s of [-1,1]){
    ell(s*.51,60.68,.15,.23,1.07,.171,bronze,-s*.53)
    for(let i=0;i<4;i++)ell(s*(.69+i*.12),60.27+i*.17,.28,.09,.65,.13,bronze,-s*.68)
  }
  box(-.81,59.87,0,1.28,.125,.15,bronze,0,0,-.15)
  box(-1.34,60.11,0,1.94,.085,.087,bronze,0,0,.16)
  place(new T.CylinderGeometry(.042,.22,.57,9),-2.23,59.96,0,bronze,0,0,-1.41)
  const mesh=m.finish()
  mesh.name='Victoria Memorial • marble galleries and Angel of Victory'
  finishMarble(mesh,twilight)
  mesh.position.set(victoriaCentre[0],0,victoriaCentre[1])
  mesh.rotation.y=victoriaYaw
  return mesh
}
