import {places} from './places.js'
import {length} from './geo.js'
import {west,east,north,south} from './extent.js'
import {streetGuide} from './guide.js'

const width=east-west,height=south-north,span=width+86
const home=[(west+east)/2,(north+south)/2]
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a))
const ui=id=>document.getElementById(id)

// North up, identical bounds for the minimap, full chart and world.
function district(data){
  const image=document.createElement('canvas'),ctx=image.getContext('2d')
  image.width=width;image.height=height
  ctx.translate(-west,-north)
  ctx.beginPath();ctx.arc(0,0,1100,0,Math.PI*2)
  ctx.moveTo(1116,715);ctx.arc(820,715,296,0,Math.PI*2);ctx.rect(-1210,345,740,865);ctx.clip()
  ctx.fillStyle='#45545a';ctx.fillRect(west,north,width,height)
  const trace=ps=>{ctx.moveTo(...ps[0]);for(const q of ps)ctx.lineTo(...q)}
  const polygon=b=>{ctx.beginPath();trace(b.p);b.holes.forEach(trace);ctx.fill('evenodd')}
  for(const a of data.areas){
    ctx.fillStyle=a.type==='water'?'#458ca4':a.type==='college'?'#8c7b64':'#3b7059'
    polygon(a)
  }
  ctx.fillStyle='#253a42'
  for(const b of data.buildings)polygon(b)
  ctx.lineJoin=ctx.lineCap='round'
  for(const r of [...data.roads].sort((a,b)=>a.w-b.w)){
    ctx.strokeStyle=r.foot?'#7b9289':r.w>=8?'#e6e2ce':'#9cacab'
    ctx.lineWidth=r.foot?1.6:Math.max(2.5,r.w*.74)
    ctx.beginPath();trace(r.p);ctx.stroke()
  }
  ctx.strokeStyle='#9cddff';ctx.lineWidth=4.2
  for(const line of data.tracks){ctx.beginPath();trace(line);ctx.stroke()}
  ctx.setLineDash([7,9]);ctx.strokeStyle='#ffc789';ctx.lineWidth=3
  for(const line of data.rails){ctx.beginPath();trace(line);ctx.stroke()}
  return image
}
export function chart(g,onPick){
  const p=g.player,bg=district(g.world.data),big=ui('chart')
  const guides=[],labels=[]
  let centre=home,zoom=1,drag,route=[],last,previous,vehicle
  const position=()=>g.place.room?g.place.outside.slice(0,2):[p.x,p.z]
  function paint(c,target){
    const wide=c===big,ctx=c.getContext('2d'),w=c.width,h=c.height
    const here=position(),[x,z]=wide?centre:here,scale=wide?w/span*zoom:g.ride ? .83 : 1.53
    const point=([a,b])=>[(a-x)*scale+w/2,(b-z)*scale+h/2]
    ctx.fillStyle='#142931';ctx.fillRect(0,0,w,h)
    ctx.drawImage(bg,...point([west,north]),width*scale,height*scale)
    const dot=(x,y,r,col)=>{
      ctx.fillStyle=col;ctx.strokeStyle='#14252b';ctx.lineWidth=wide?3:4
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke()
    }
    const [px,pz]=point(here)
    if(target){
      const driving=+!!g.ride
      if(target!==previous||vehicle!==driving||!last||length(last,here)>(driving?16:8)){
        previous=target;vehicle=driving;last=here
        guides[driving]??=streetGuide(g.world.data,driving)
        route=guides[driving](here,target.at,p.ground>.15&&!p.indoor)
      }
      ctx.beginPath();ctx.moveTo(px,pz)
      for(let i=1;i<route.length;i++)ctx.lineTo(...point(route[i]))
      if(route.length===2)ctx.setLineDash([9,8])
      ctx.lineWidth=10;ctx.strokeStyle='#683800';ctx.stroke()
      ctx.lineWidth=6;ctx.strokeStyle='#ffc241';ctx.stroke();ctx.setLineDash([])
    }else previous=null
    ctx.textAlign='center';ctx.textBaseline='middle'
    if(wide)labels.length=0
    function label(name,a,b,id){
      const text=name.replace('South Park Street Cemetery','Cemetery').replace('St. Xavier’s College','St. Xavier’s').replace(' · 24/7','')
      ctx.font='600 26px sans-serif'
      const dx=ctx.measureText(text).width/2+8
      for(const [u,v] of [[0,27],[0,-27],[dx+11,0],[-dx-11,0]]){
        const x=clamp(a+u,dx+8,w-dx-8),y=b+v
        if(y<18||y>h-18||Math.abs(px-x)<dx+16&&Math.abs(pz-y)<34)continue
        if(labels.some(l=>Math.abs(l.x-x)<l.dx+dx&&Math.abs(l.y-y)<34))continue
        ctx.strokeStyle='#13252c';ctx.lineWidth=8;ctx.lineJoin='round'
        ctx.fillStyle='#fffdf3';ctx.strokeText(text,x,y);ctx.fillText(text,x,y)
        labels.push({x,y,dx,id});break
      }
    }
    for(const [i,place] of places.entries()){
      const [a,b]=point(place.at)
      if(a<0||b<0||a>w||b>h||place===target)continue
      const key=[0,1,3,4,5,6,7,8,10,11,12,15,17,18,19,20].includes(i)
      if(wide&&!key&&zoom<1.5)continue
      dot(a,b,wide?8:6,place.name.endsWith('Metro')?'#6bcaff':i===17||i===20?'#ff78be':i>17?'#ffab4e':'#f6eacc')
      if(wide)label(place.name,a,b,i)
    }
    if(target){
      let [a,b]=point(target.at)
      if(!wide){
        const k=Math.max(1,Math.abs(a-px)/(w/2-16),Math.abs(b-pz)/(h/2-16))
        a=px+(a-px)/k;b=pz+(b-pz)/k
      }
      dot(a,b,12,'#ffbd38')
      if(wide&&a>=0&&a<w&&b>=0&&b<h)label(target.name,a,b,places.indexOf(target))
    }
    ctx.save();ctx.translate(px,pz);ctx.rotate(Math.PI-(p.indoor?g.place.outside[2]:p.yaw))
    ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(14,14);ctx.lineTo(0,7);ctx.lineTo(-14,14);ctx.closePath()
    ctx.fillStyle='#fff';ctx.strokeStyle='#09272d';ctx.lineWidth=4;ctx.fill();ctx.stroke();ctx.restore()
    ctx.font='bold '+(wide?28:20)+'px sans-serif';ctx.fillStyle='#fff';ctx.fillText('N',w-26,25)
  }
  function move(pt,z){
    zoom=clamp(z,1,12)
    centre=zoom===1?home:[clamp(pt[0],west,east),clamp(pt[1],north,south)]
    paint(big,previous)
  }
  ui('zoom-in').onclick=()=>move(zoom===1?position():centre,zoom*2)
  ui('zoom-out').onclick=()=>move(centre,zoom/2)
  ui('locate').onclick=()=>move(position(),5)
  ui('overview').onclick=()=>move(home,1)
  big.onwheel=e=>{
    e.preventDefault()
    const b=big.getBoundingClientRect(),z=clamp(zoom*(e.deltaY<0?1.36:1/1.36),1,12)
    const k=span*(1/zoom-1/z)
    move([centre[0]+k*((e.clientX-b.left)/b.width-.5),centre[1]+k*((e.clientY-b.top)/b.height-.5)],z)
  }
  big.onpointerdown=e=>{big.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,centre}}
  big.onpointermove=e=>{
    if(!drag)return
    const k=span/zoom/big.getBoundingClientRect().width
    move([drag.centre[0]-k*(e.clientX-drag.x),drag.centre[1]-k*(e.clientY-drag.y)],zoom)
  }
  big.onpointercancel=()=>drag=null
  big.onpointerup=e=>{
    if(!drag)return
    const old=drag;drag=null
    if(Math.hypot(e.clientX-old.x,e.clientY-old.y)>5)return
    const b=big.getBoundingClientRect(),u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height
    const pt=[centre[0]+(u-.5)*span/zoom,centre[1]+(v-.5)*span/zoom]
    const hit=labels.find(l=>Math.abs(l.x-u*big.width)<l.dx&&Math.abs(l.y-v*big.height)<17)
    const best=places.map((a,i)=>[i,length(pt,a.at)]).sort((a,b)=>a[1]-b[1])[0]
    onPick(hit?.id??(best[1]<85/zoom?best[0]:-1),pt)
  }
  return {paint,reset(){centre=home;zoom=1}}
}
