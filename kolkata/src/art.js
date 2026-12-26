import * as T from 'three'
import {randomSeed} from './geo.js'

function surface(w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  paint(canvas.getContext('2d'))
  const texture=new T.CanvasTexture(canvas)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

// Original photo-style texture sheets. The atlas has one floor per strip.
// The game samples them locally, with no calls to a tile or imagery service.
export async function loadArt(){
  const loader=new T.TextureLoader()
  const keys=['elevations','fronts','asphalt','foliage','pedestrian','shopfronts','mansions','detail','lead','rooms','faces','raj-face','raj-suit']
  const images=await Promise.all(keys.map(id=>loader.loadAsync('/textures/'+id+'.png')))
  for(const tex of images){
    tex.colorSpace=T.SRGBColorSpace
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=4
  }
  const [upper,shops,asphalt,foliage,pedestrian,shopfronts,mansions,detail,lead,rooms,faces,rajFace,rajSuit]=images
  foliage.wrapS=foliage.wrapT=T.ClampToEdgeWrapping
  foliage.anisotropy=1
  const wall=surface(1254,2508,c=>{
    c.drawImage(upper.image,0,0)
    c.drawImage(shops.image,0,1254)
  })
  return {wall,asphalt,foliage,pedestrian,shopfronts,mansions,detail,lead,rooms,faces,rajFace,rajSuit}
}
function paving(){
  return surface(512,512,c=>{
    const rand=randomSeed(384)
    c.fillStyle='#716960';c.fillRect(0,0,512,512)
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*64+(j%2)*32,y=j*32
      const n=Math.round(rand()*39+154)
      c.fillStyle='rgb('+n+','+(n-7)+','+(n-16)+')'
      c.fillRect(x,y,62.6,30.7)
      c.fillStyle='#f4eee274';c.fillRect(x,y,62,1)
    }
    for(let i=0;i<51000;i++){
      c.fillStyle=rand()>.55?'#ffffff30':'#24180e29'
      c.fillRect(rand()*512,rand()*512,rand()*2,rand()*2)
    }
  })
}
function grain(){
  return surface(512,512,c=>{
    const rand=randomSeed(714)
    const im=c.createImageData(512,512)
    for(let i=0;i<im.data.length;i+=4){
      const n=214+Math.floor(rand()*39)
      im.data[i]=im.data[i+1]=im.data[i+2]=n
      im.data[i+3]=255
    }
    c.putImageData(im,0,0)
    for(let i=0;i<480;i++){
      c.fillStyle=i%3?'#4a393209':'#f6f4dd0c'
      c.beginPath();c.arc(rand()*512,rand()*512,rand()*19,0,2*Math.PI);c.fill()
    }
  })
}
export function materials(art){
  const ink = new T.MeshLambertMaterial({vertexColors:true})
  const texture=map=>new T.MeshLambertMaterial({map,vertexColors:true})
  const foliage=new T.MeshBasicMaterial({map:art.foliage,side:T.DoubleSide,alphaTest:.48})
  return {ink,street:texture(grain()),pave:texture(paving()),road:texture(art.asphalt),
    wall:texture(art.wall),estate:texture(art.mansions),detail:texture(art.detail),shop:texture(art.shopfronts),water:texture(grain()),box:new T.MeshLambertMaterial(),foliage}
}

// Small, shared atlas of real map names. These are original typographic signs.
export function signAtlas(data){
  const names=['PARK STREET','ALLEN PARK','THE ASIATIC SOCIETY',"ST. XAVIER’S COLLEGE",'SOUTH PARK STREET CEMETERY','CHOWRINGHEE ROAD',
    ...new Set(data.shops.map(s=>s.name)), 'PARK STREET   •   পার্ক স্ট্রিট','MAIDAN   •   ময়দান','METRO   •   মেট্রো','ENTRY','INDIAN MUSEUM','THE PARK','VICTORIA MEMORIAL','চা    •    CHAI    •    चाय','পথচারী   •   CROSSING','RUSSELL STREET','FREE SCHOOL STREET','CAMAC STREET','RAFI AHMAD KIDWAI ROAD','LOUDON STREET']
  const ink=['#193d42','#a74329','#21374b','#623339','#206457','#173343','#783124','#344341']
  const cols=8, rows=Math.ceil(names.length/cols)
  const map=surface(cols*384,rows*72,c=>{
    c.scale(.75,.75)
    for(const [i,name] of names.entries()){
      c.save()
      c.translate((i%cols)*512,Math.floor(i/cols)*96)
      c.fillStyle=name==="Flury's"?'#bc2978':i<6?'#164741':ink[(i*11)%ink.length]
      c.fillRect(0,0,512,96)
      c.strokeStyle='#fff3cb';c.lineWidth=2;c.strokeRect(6,6,500,84)
      c.textAlign='center';c.textBaseline='middle'
      c.fillStyle='#fff6d9'
      c.font=i<6?'bold 39px Georgia':'bold 45px Georgia'
      c.fillText(name,256,i===0?32:50,461)
      if(i===0){
        c.font='bold 27px sans-serif'
        c.fillText('পার্ক স্ট্রীট     •     पार्क स्ट्रीट',256,70,460)
      }
      c.restore()
    }
  })
  return {material:new T.MeshBasicMaterial({map,vertexColors:true, side:T.DoubleSide}),names,
    uv(i){const u=(i%cols)/cols,v=1-Math.floor(i/cols)/rows
      return [u+.001,v-1/rows+.0003,u+1/cols-.001,v-.0003]}}
}
