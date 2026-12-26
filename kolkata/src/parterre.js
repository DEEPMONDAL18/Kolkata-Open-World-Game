import {gardenPoint,victoriaYaw} from './stone.js'
import {randomSeed} from './geo.js'

// Keep the central gravel walk clear from the ponds to the stair foot.
// The two lawns stop short of the surveyed water polygons.
export function memorialGardens(add,index){
  for(const end of [-1,1]){
    const at=(x,z)=>gardenPoint(x,end*z)
    for(const side of [-1,1]){
      for(const z of [61,78,95,110]){
        const q=at(side*7.5,z)
        if(index.blocked(q,.4))continue
        index.disk(q,.22)
        add(q,(b,detail)=>{
          if(!detail)return
          const [x,v]=q
          const metal=0x2f433d
          b.beam([x,.02,v],[x,3.7,v],.087,metal)
          for(const [h,r,l] of [[.4,.23,.73],[.8,.16,.14],[3.18,.19,.16],[3.31,.36,.16],[3.94,.46,.16],[4.08,.12,.19]])
            b.block(x,h,v,r,l,r,metal,victoriaYaw)
          b.block(x,3.62,v,.34,.45,.34,0xfff2c9,victoriaYaw)
          for(const s of [-1,1])for(const t of [-1,1]){
            const [u,w]=at(side*7.5+s*.177,z+t*.177)
            b.block(u,3.62,w,.023,.49,.023,metal,victoriaYaw)
          }
        })
      }
    }
    add(at(0,80),(b,fine)=>{
      const rand=randomSeed(549)
      function slab(x,y,z,w,h,d,t){const [u,v]=at(x,z);b.block(u,y,v,w,h,d,t,victoriaYaw)}
      function strip(x,z,len,width,col,y,mat='street'){
        b.strip(at(x,z),at(x,z+len),width,y,col,mat)
      }
      if(!fine){
        strip(0,53,11,31,0xded1b6,.052,'pave')
        for(const s of [-1,1]){
          strip(29*s,54,53,41,0x75a04f,.031)
          strip(29*s,77,4,41,0xe0ceb0,.046,'pave')
          strip(s*25,54,53,3,0xe0ceb0,.047,'pave')
          strip(s*6.4,61,46,3.5,0xcdbf9f,.043,'pave')
        }
        return
      }
      const colors=[0xce3644,0xffbe33,0xf98034,0xffede1]
      for(const s of [-1,1]){
        for(let z=61;z<108;z+=2.5){
          if(Math.abs(z-79)<2)continue
          // Layered clipped boxwood, with irregular flower heads above.
          for(const x of [8.6,23.1]){
            slab(s*x,.28,z,.8,.51,2.49,0x355725)
            slab(s*x,.56,z,.72,.12,2.49,0x588131)
          }
          if(z>63){
            const shade=colors[Math.floor(z/6)%4]
            for(let j=0;j<10;j++){
              const x=s*(9.25+rand()*.63),v=z+rand()*2.39-1.19
              slab(x,.57,v,.29,.48,.26,rand()>.5?0x548031:0x406c2a)
              slab(x,.78+rand()*.13,v,.18,.16,.19,shade)
            }
          }
        }
        for(const z of [68,87,100])for(const x of [12,20,29,37]){
          const q=at(x*s,z)
          if(index.blocked(q,.6))continue
          const [u,v]=q
          b.beam([u,.08,v],[u,1.3,v],.129,0x544439)
          for(let i=0;i<5;i++){
            const h=.74+i*.492,r=1.05-i*.151
            b.beam([u,h-.27,v],[u,h+.35,v],r,i%2?0x46713a:0x376039)
          }
        }
        for(const z of [69,91])for(const x of [15.8,32.8]){
          for(let j=0;j<36;j++){
            const a=j*Math.PI/18,u=x*s+3.95*Math.sin(a),v=z+3.95*Math.cos(a)
            const pt=at(u,v)
            b.block(pt[0],.234,pt[1],.62,.43,.79,0x437031,victoriaYaw+end*a)
            slab(u,.52,v,.25,.17,.27,colors[(j>>2)%4])
          }
        }
      }
    })
  }
}
