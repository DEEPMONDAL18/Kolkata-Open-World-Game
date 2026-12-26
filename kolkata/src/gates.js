import * as T from 'three'
import {group,box,label,mesh} from './props.js'
import {inBounds} from './extent.js'
import {length} from './geo.js'
import {masonry} from './stone.js'

const ivory=0xf9f4eb,dark=0x262227,brass=0xd0a059
const pane=new T.MeshPhongMaterial({color:0x293f46,transparent:true,opacity:.51,shininess:88,specular:0xa0bdc7})
const shutters=new Map()
function shutter(width,color){
  const key=width+':'+color
  if(!shutters.has(key)){
    const m=masonry()
    m.box(0,1.24,0,width,2.41,.063,color)
    for(let i=0;i<31;i++)m.box(0,.099+i*.076,0,width,.019,.083,0x574e4b)
    m.box(0,.09,.05,width,.082,.05,dark)
    m.box(0,.21,.08,.27,.055,.079,brass)
    shutters.set(key,m.finish())
  }
  return shutters.get(key).clone()
}
function entry(root,x,span,trim,peter){
  const holder=group(root,x,.097,.41),m=masonry()
  for(const side of [-1,1]){
    m.box(side*(span/2+.055),1.27,0,.128,2.55,.27,trim)
    for(let i=0;i<4;i++)m.box(side*(span/2+.12+i*.036),1.21,.135,.018,2.4,.083,dark)
  }
  m.box(0,2.52,0,span+.49,.16,.31,trim)
  m.box(0,.023,.278,span+.48,.056,.89,0xb3a394)
  m.box(0,.058,.33,span*.85,.024,.54,peter?0x883825:0x493434)
  if(peter)m.box(0,1.24,-.19,span+.15,2.47,.086,0x231719)
  holder.add(m.finish())
  const wings=[-1,1].map(s=>{
    const leaf=group(holder,s*span*.5,0,.07),f=masonry(),x=-s*span*.25
    for(const z of [-span*.25+.027,span*.25-.027])f.box(x+z,1.23,0,.055,2.44,.096,trim)
    for(const y of [.127,1.003,2.357])f.box(x,y,0,span*.5,y===1.003?.063:.163,.1,trim)
    f.box(x,.37,0,span*.49,.36,.068,trim)
    f.drum(-s*(span*.5-.1),1.13,.13,.023,.59,brass)
    for(const y of [.91,1.37])f.box(-s*(span*.5-.1),y,.078,.04,.04,.12,brass)
    leaf.add(f.finish())
    box(leaf,pane,x,1.38,0,span*.5-.065,1.81,.026)
    return leaf
  })
  const blind=shutter(span+.19,peter?0x322f2f:0x807a71)
  blind.position.z=.24;holder.add(blind)
  return {wings,blind,x,span}
}
function store(s,scene){
  const [x,z]=s.at(),root=group(scene,x,0,z),pc=s.name==='Peter Cat',taco=s.name==='Taco Bell'
  root.rotation.y=Math.atan2(s.dz,-s.dx)
  const trim=s.name==='Flurys'?0x492c3d:s.name==='Oxford Bookstore'?0x6e231f:dark
  const portals=pc?[entry(root,1.49,2.21,dark,true),entry(root,-2.25,1.36,dark,true)]:[entry(root,0,Math.min(1.89,s.w*.46),trim,false)]
  const m=masonry(),{box:B}=m
  if(pc){
    B(0,1.42,.094,9,2.84,.14,0x514038)
    B(0,2.98,.75,9,.42,1.47,ivory)
    B(0,3.39,1.4,9.05,.59,.22,ivory)
    B(0,3.69,1.01,9.17,.115,1.12,0xb3735c)
    for(const t of [-4.21,-1.05,-.46,3.22,4.18]){
      m.column(t,.097,1.14,.215,2.72,ivory,0xe9e5da)
      B(t,.144,1.14,.683,.29,.67,ivory)
    }
    for(let i=0;i<35;i++){
      const x=-4.27+i*.25
      B(x,3.98,1.24,.033,.043,1.54,0xa03722,0,.31)
      B(x,4.64,.67,.032,.86,.04,ivory)
    }
    for(let j=0;j<9;j++)B(0,4.196-.054*j,.55+j*.168,8.81,.033,.055,0x9e3625)
    for(const y of [4.28,4.94,5.05])B(0,y,.68,8.94,.065,.069,ivory)
    label(root,'p e t e r   c a t',0,3.386,1.522,4.29,.548,0,'#eee9df','#635953')
    label(root,'CHELO KEBAB',-3.66,1.09,1.28,.79,.33,0,'#351521','#f4d79d')
  }else if(s.name==='After Hours'){
    B(0,1.97,.086,s.w,3.92,.142,0x331227)
    for(const side of [-1,1])for(let i=0;i<13;i++)B(side*(1.33+i*.128),1.31,.26,.033,2.62,.16,brass)
    label(root,'A F T E R    H O U R S',0,3.36,.45,6,.78,0,'#290d25','#ff9ccd')
    label(root,'24 / 7   •   CABARET   •   21+',0,2.814,.46,3.5,.302,0,'#260b21','#ffe0ae')
  }else if(taco||s.name==='Burger Singh'||s.name==='Kashmir Arts Gallery'){
    B(0,3.22,.54,s.w,1.26,.63,0x262529)
    const blue=s.name==='Burger Singh'?'#1867b4':'#222c78'
    label(root,s.name.toUpperCase(),0,3.38,.879,s.w-.06,.965,0,taco?'#211f29':blue,'#fff2da')
    label(root,taco?'টাকো বেল':s.name==='Burger Singh'?'BURGERS   •   FRIES':'SHAWLS    •    STOLES',0,2.768,.866,s.w-.068,.358,0,taco?'#784732':blue)
    if(taco)for(const a of [-1,1]){
      B(a*3.02,1.39,.35,2.9,2.6,.19,0x4e3b30)
      for(let i=0;i<27;i++)B(a*3.02,.18+i*.091,.46,2.88,.017,.047,0x85634b)
    }
  }else{
    B(0,2.776,.49,2.37,.244,.8,trim)
    for(const a of [-1,1])B(a*.726,2.653,.69,.24,.051,.099,0xffedbd)
  }
  // Keep the artwork on the four hand-finished shopfronts visible.
  // Frame each remaining display around its actual door width.
  if(inBounds(x,z)&&!s.sheet&&!pc&&!taco&&s.name!=='After Hours'){
    const edge=s.w*.5-.085, jamb=portals[0].span*.5+.28
    const width=edge-jamb, wood=s.name==='Mocambo'?0x69352a:0x392d29
    if(width>.28)for(const side of [-1,1]){
      const mid=side*(edge+jamb)*.5
      B(side*edge,1.36,.205,.112,2.61,.32,wood)
      B(mid,.265,.15,width,.31,.32,wood)
      B(mid,.439,.21,width,.051,.34,brass)
      B(mid,2.52,.2,width,.134,.29,trim)
      B(mid,2.092,.159,width,.068,.128,wood)
      if(width>1.65)B(mid,1.45,.149,.054,2.07,.126,wood)
    }
  }
  if(pc){
    // Recessed lobby with brass jambs, threshold and soffit lights.
    for(const {x,span} of portals){
      B(x,.096,.87,span+.1,.055,.91,0xc7ad90)
      B(x,.132,1.28,span+.08,.023,.052,brass)
      for(const s of [-1,1]){
        B(x+s*(span*.5+.083),1.42,.67,.06,2.47,.51,0x32211c)
        B(x+s*(span*.5+.083),1.42,.94,.027,2.41,.043,brass)
      }
      B(x,2.731,.86,span*.41,.041,.18,0xffe3a3)
    }
  }
  root.add(m.finish())
  return {root,portals}
}
export function gates(g,shops){
  const cache=new Map(),index=g.world.index
  let nearby=[],anchor=[1e6,0],n=-1
  function update(pt,closed,transition){
    if(length(anchor,pt)>9||n!==index.shopDoors.length){
      anchor=pt;n=index.shopDoors.length
      for(const obj of cache.values())obj.root.visible=false
      nearby=[...shops,...index.shopDoors].filter(a=>length(pt,a.at())<(a.id?87:45))
      for(const a of nearby){
        if(!cache.has(a))cache.set(a,store(a,g.engine.scene))
        cache.get(a).root.visible=true
      }
    }
    for(const a of nearby){
      const t=transition?.door===a?Math.min(1,transition.t/.52):0
      for(const {wings,blind} of cache.get(a).portals){
        blind.visible=closed&&a.name!=='After Hours'
        wings.forEach((w,i)=>w.rotation.y=(i?1:-1)*1.49*t*t*(3-2*t))
      }
    }
  }
  function blocked(pt){
    return nearby.some(a=>{
      const q=a.at(),px=pt[0]-q[0],pz=pt[1]-q[1],u=-px*a.dx-pz*a.dz,out=px*a.dz-pz*a.dx
      if(out<0||out>1.69)return false
      if(a.name==='Peter Cat'&&[-4.21,-1.05,-.46,3.22,4.18].some(x=>Math.hypot(u-x,out-1.14)<.52))return true
      return out<1.034&&Math.abs(u)<a.w*.5
    })
  }
  return {update,blocked}
}
