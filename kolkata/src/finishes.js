import * as T from 'three'
import {masonry} from './stone.js'
import {mesh,box,tube,label,group} from './props.js'
import {randomSeed} from './geo.js'

const textures=new Map()
function tile(kind,repeatX=1,repeatY=1){
  const key=[kind,repeatX,repeatY].join('-')
  if(textures.has(key))return textures.get(key)
  const c=document.createElement('canvas');c.width=c.height=512
  const ctx=c.getContext('2d'),rand=randomSeed(241)
  const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  if(kind==='mosaic'||kind==='column'){
    fill('#ded4b6',0,0,512,512)
    const colors=kind==='column'?['#273869','#12488a','#285faa','#282c4e','#698aa9','#e0c366','#d1dacf']:
      ['#f4d35e','#ffe771','#accdd9','#286cac','#a3d6ef','#3f85bb','#dcdabb','#0d4c96']
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      const radius=Math.hypot(x%16-7.5,y%16-7.5)
      const n=kind==='column'?Math.floor(rand()**1.5*colors.length):Math.floor(radius)%8
      fill(colors[n],x*16,y*16,15,15)
    }
  }else if(kind==='stripe'){
    for(let j=0;j<32;j++)for(let i=0;i<16;i++){
      fill(j<3||j>27||j%8<2?'#194985':'#dce2df',i*32,j*16,31,15)
    }
  }else if(kind==='carpet'){
    fill('#1e2530',0,0,512,512)
    for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++){
      ctx.save();ctx.translate(i*256+128*(j&1),j*256)
      for(let a=0;a<12;a++){
        ctx.rotate(Math.PI/6)
        for(const [w,h,color] of [[20,62,'#be9865'],[15,56,'#512d2b'],[9,46,'#c2ab7c'],[6,33,'#2a3441']]){
          ctx.beginPath();ctx.ellipse(0,53,w,h,.17,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
        }
      }
      ctx.restore()
    }
  }else if(kind==='mural'){
    fill('#cc934d',0,0,512,512)
    for(let i=0;i<18;i++){
      ctx.fillStyle=['#1f4256','#8a3c37','#ddbf78','#c46d3e','#445845'][i%5]
      ctx.beginPath();ctx.ellipse(rand()*512,rand()*512,54,194,rand()*Math.PI,0,2*Math.PI);ctx.fill()
    }
    for(let j=0;j<3;j++){
      ctx.save();ctx.translate(47+j*119,254-j*48);ctx.rotate(-.27)
      const figure=new Path2D('M0 80 L30 12 L12 -32 L110 -32 L142 -116 L166 -95 L186 -36 L169 -29 L153 -54 L131 14 L192 42 L201 105 L181 100 L164 56 L102 44 L66 19 L41 49 L31 102 L12 102 Z')
      ctx.fillStyle='#142f43';ctx.fill(figure);ctx.lineWidth=6;ctx.strokeStyle='#e1d2ab';ctx.stroke(figure);ctx.restore()
    }
  }else{
    fill('#939087',0,0,512,512)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const k=Math.round(185+rand()*35)
      fill('rgb('+k+','+k+','+(k-3)+')',i*64,j*64,63,63)
    }
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(repeatX,repeatY);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshPhongMaterial({map,shininess:kind==='carpet'?2:24,specular:0x303035})
  textures.set(key,mat);return mat
}
const bright=new T.MeshBasicMaterial({color:0xfffbeb})
const warm=new T.MeshBasicMaterial({color:0xffaf44})
const ruby=new T.MeshBasicMaterial({color:0xe42926})
const names=maidan=>maidan?['MAIDAN','ময়দান','मैदान']:['PARK STREET','পার্ক স্ট্রিট','पार्क स्ट्रीट']
export function portal(parent,stop){
  const maidan=stop.name.startsWith('Maidan'),[name,bn,hi]=names(maidan)
  const mosaic=tile('mosaic',1,5)
  const m=masonry(),{box:B}=m
  for(const s of [-1,1]){
    box(parent,mosaic,1.696*s,1.497,0,.38,2.99,2.87)
    box(parent,tile('mural'),1.903*s,1.52,0,.05,2.92,2.72)
    B(1.45*s,.48,0,.096,.95,2.87,0x283343)
    B(1.37*s,1.09,0,.052,.066,2.84,0xa8a3a0)
    box(parent,bright,s*1.48,2.61,0,.054,.114,2.7)
    label(parent,'GATE '+stop.name.slice(-1),1.683*s,2.08,1.448*s,.426,.32,s>0?0:Math.PI,'#19529b')
    const yaw=s>0?0:Math.PI
    label(parent,name,0,4.04,s*1.24,3.23,.51,yaw,'#134784')
    label(parent,hi+'      ◉       '+bn,0,3.65,s*1.24,3.23,.31,yaw,'#15609b')
    for(let j=-4;j<=4;j++)B(j*.463,3.283,s*1.16,.123,.492,.13,0x48779a)
  }
  box(parent,tile('ceramic',3,2),0,.027,0,9.41,.04,7.29)
  B(0,1.221,0,2.945,2.412,.065,0x182029)
  for(const s of [-1,1]){
    for(let k=0;k<4;k++)B(0,.141+k*.067,s*(1.41-k*.298),2.881,.127,.315,0x95979b)
    label(parent,'↓   METRO',0,1.979,s*.053,1.81,.31,s>0?0:Math.PI,'#1953a4')
  }
  for(const y of [2.927,3.49])box(parent,tile('mosaic',6,1),0,y,0,4.19,.272,3.34)
  B(0,3.841,0,3.21,.866,2.41,0x21436a)
  B(0,.1,0,3.18,.126,3.14,0x3d3d3f)
  for(let k=0;k<8;k++)B(0,.177,-1.365+.39*k,2.94,.019,.068,0xb7b5a7)
  if(maidan&&stop.name.endsWith('1')){
    for(const x of [-3.9,3.9]){
      B(x,.44,0,2.54,.103,.48,0x9a7552)
      for(const t of [-.91,.91])B(x+t,.219,0,.094,.41,.44,0x485456)
    }
    m.drum(-5.57,1.19,-1.46,.036,2.38,0x443b33)
    m.drum(-5.57,2.33,-1.46,1.16,.47,0xb33132,.067,10)
    B(-5.57,.627,-1.46,1.49,.93,.74,0xe9e0d3)
    for(let k=0;k<9;k++)m.drum(-6.13+.139*k,1.187,-1.39,.047,.23,0x2a8ab7)
  }
  parent.add(m.finish())
}
export function platform(scene,m,stop,destination){
  const {box:B}=m,maidan=stop.name.startsWith('Maidan')
  const [name,bn,hi]=names(maidan)
  const silver=0x858e97,black=0x253142
  const column=atMaidan=>atMaidan?tile('column',2,3):tile('stripe',2,1)
  const swap=[],other=names(!maidan)
  function board(words,arrival,...args){
    const sign=label(scene,words,...args)
    swap.push(()=>{
      const fresh=label(scene,arrival,...args)
      sign.material=fresh.material;scene.remove(fresh);fresh.geometry.dispose()
    })
  }
  board('BLUE LINE   •   '+destination,'BLUE LINE   •   '+name,0,3.92,10,4.96,.69)
  board('PLATFORM   ↑    '+destination.toUpperCase(),'PLATFORM   ↑    '+name,0,3.4,1.93,5.6,.65)
  label(scene,'↑    EXIT    •    প্রস্থান',0,3.4,2.09,5.6,.65,0,'#21524e')
  for(const s of [-1,1]){
    const x=8*s
    B(x,.49,5.85,3.12,.09,.51,silver)
    B(x,.789,5.575,3.12,.486,.075,silver)
    for(let i=-1;i<=1;i++){
      B(x+i,.545,5.86,.935,.064,.48,0x38669b)
      B(x+i,.806,5.624,.935,.414,.062,0x38669b)
    }
    for(const i of [-1.31,1.31]){
      B(x+i,.242,5.85,.09,.49,.42,black)
      B(x+i,.607,5.85,.065,.34,.073,silver)
      B(x+i,.77,5.85,.065,.048,.51,silver)
    }
  }
  for(const z of [11.36,11.5,11.64])B(0,.049,z,32,.019,.047,0xe1a327)
  for(let j=-62;j<=62;j++)B(j*.254,.048,11.5,.042,.02,.39,0xe4ac31)
  for(const x of [-11,-5,5,11]){
    const pillar=mesh(scene,new T.CylinderGeometry(.51,.51,4.52,24),column(maidan),x,2.36,7)
    swap.push(()=>pillar.material=column(!maidan))
    for(const y of [.145,4.511])m.drum(x,y,7,.54,.29,black)
    board(name,other[0],x,2.23,6.462,1.08,.42,Math.PI,'#244779')
    board(bn,other[1],x,2.23,7.538,1.08,.42,0,'#244779')
  }
  box(scene,tile('ceramic',9,4),0,.008,6.21,31.95,.012,12.37)
  for(let j=-30;j<=30;j++){
    B(j*.51,.029,10.857,.308,.032,.104,0xe6a51f)
    if(j%6===0)B(j*.51,.023,6.21,.19,.013,12.38,0x888984)
  }
  for(let j=0;j<123;j++)B(0,4.692,.11+j*.144,31.98,.039,.026,0x657078)
  for(let i=-15;i<=15;i+=3){
    B(i,2.167,17.76,2.91,4.74,.12,0xe2e3db)
    B(i-1.4,2.24,17.59,.108,4.68,.21,silver)
    for(let k=0;k<15;k++)B(i,2.82+k*.112,17.65,2.82,.023,.085,0xacafb0)
    board([name,bn,hi][(i+15)/3%3],other[(i+15)/3%3],i,1.88,17.621,2.63,.77,Math.PI,'#efefe5','#173e77')
    board('→   '+destination,'→   '+name,i,1.366,17.612,2.63,.255,Math.PI,'#15498a')
    for(const z of [5,10.8])box(scene,bright,i,4.56,z,2.915,.056,.323)
  }
  for(let j=0;j<5;j++)B(0,.265+j*.147,17.347,32,.073,.101,black)
  for(let j=-21;j<=21;j++)B(.74*j,-.916,14.54,.213,.09,2.71,0x413b36)
  B(0,-.45,14.88,32,.89,4.88,0x222127)
  for(const z of [13.799,15.31])B(0,.034,z,32,.072,.087,0x6b6e72)
  for(const x of [-2.851,2.851]){
    box(scene,tile('ceramic',5,4),x,3.395,-5.5,.034,7.04,10.82)
    for(let i=0;i<5;i++){
      const z=-7.47+i*1.52,y=6.02-.76*i
      box(scene,bright,x*.935,y,z,.154,.21,1.37).rotation.x=.464
      B(x*.92,y-1.67,z,.065,.1,1.74,0x9ca0a2,0,.464)
      B(x*.93,y-1.996,z,.063,.65,.06,silver)
    }
    label(scene,'BLUE LINE',x*.982,4.76,-5.243,1.01,.66,-Math.sign(x)*Math.PI/2,'#15589c')
  }
  box(scene,tile('mural'),0,5.839,-.25,4.58,2.463,.085)
  label(scene,'WELCOME TO KOLKATA METRO',0,6.34,-7.03,3.02,.362,Math.PI,'#110f0b','#ff9728')
  for(const x of [-1.21,1.21])B(x,6.813,-7.005,.034,.522,.037,black)
  const clock=label(scene,'00:00',-1.827,3.84,6,1.75,.588,Math.PI,'#100f16','#ff4129')
  B(-1.827,4.302,6,.064,.52,.064,black)
  let previous=''
  return (hour,changed)=>{
    if(changed&&swap.length)for(const update of swap.splice(0))update()
    const value=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')
    if(previous===value)return
    previous=value
    const ctx=clock.material.map.image.getContext('2d')
    ctx.fillStyle='#171114';ctx.fillRect(0,0,768,264)
    ctx.fillStyle='#ff4032';ctx.font='bold 194px monospace';ctx.fillText(value,384,137)
    clock.material.map.needsUpdate=true
  }
}
export function diningRoom(scene,m,wide,depth){
  const {box:B}=m
  box(scene,tile('carpet',5,8),0,.023,0,wide*2,.012,depth*2)
  for(const s of [-1,1]){
    B(s*(wide-.48),.465,-1,.83,.31,depth*1.51,0x9c4336)
    B(s*(wide-.19),.861,-1,.244,.944,depth*1.51,0xbc6d44)
    for(let z=-depth+1.8;z<depth-2.9;z+=3.1){
      const x=s*(wide-2.1)
      mesh(scene,new T.SphereGeometry(.396,16,8,0,Math.PI*2,0,1.545),ruby,x,2.755,z).scale.y=.79
      tube(scene,warm,x,2.738,z,.273,.068)
      for(const d of [-1,1]){
        B(x,.859,z+d*.35,.911,.01,.437,0x88b540)
        B(x-.219,.872,z+d*.35,.024,.014,.274,0xeee4cd)
      }
      B(s*(wide-.37),2.221,z,.134,.383,.362,0x452329)
      box(scene,warm,s*(wide-.455),2.241,z,.069,.286,.334)
    }
  }
  for(const x of [-2.6,2.6]){
    const lamp=new T.PointLight(0xff9934,18,6)
    lamp.position.set(x,2.4,-1.32);scene.add(lamp)
  }
}
