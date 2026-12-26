// Fictional infill. The same local frame drives buildings, counters, paths and guests.
function lane(id,name,key,x,z,k){
  const yaw=k*Math.PI/12,c=Math.cos(yaw),s=Math.sin(yaw)
  const pt=(u,v)=>[x+u*c+v*s,z+v*c-u*s]
  const uv=([a,b])=>[(a-x)*c-(b-z)*s,(b-z)*c+(a-x)*s]
  const contains=(q,pad=0)=>{
    if(Math.abs(q[0]-x)>22+pad||Math.abs(q[1]-z)>22+pad)return false
    const [u,v]=uv(q)
    return Math.abs(u)<11+pad&&Math.abs(v)<16+pad
  }
  return {id,name,key,x,z,yaw,pt,uv,contains,at:pt(0,-13.9),look:pt(0,0),pitch:-.072,distance:2.85}
}
export const lanes=[
  lane(0,'Park Street Colony','[',68,-59,3),
  lane(1,'Memorial Colony',']',-868,813,5),
  lane(2,'Velvet Lane · 21+','X',-96,-63,11)
]
export const inLane=(q,pad=0)=>lanes.some(o=>o.contains(q,pad))
const stock=[
 ['Bose Tea Cabin','Masala chai',12],['Dutta Sweets','Sandesh',22],['Alam Rolls','Egg roll',45],
 ['Mitra Bakery','Cream bun',23],['Sen & Sons','Jhal muri',20],['Fresh Lime','Nimbu pani',18],
 ['Das Fruits','Mango',32],['Basu Stores','Biscuits',15],['New Delhi Chaat','Papri chaat',40],
 ['Mitra Coffee','Filter coffee',30],['Garden Juice','Watermelon juice',32],['Howrah Bites','Singara',10],
 ['Roy’s Kitchen','Luchi',40],['Corner Cafe','Cold coffee',50],['Nandi Fruits','Guava',25],
 ['Kolkata Dairy','Sweet lassi',28],['Central Bakery','Butter toast',20],['Manna Tea','Black tea',10],
 ['Saha Snacks','Pakora',30],['Asha Sweets','Rasgulla',20],['Lebu Cha','Lemon tea',12],
 ['Park Provisions','Potato crisps',24],['Momo House','Veg momos',45],['Dey’s','Kulfi',25]
]
export const stalls=stock.map(([name,item,cost],i)=>{
  const lane=lanes[Math.floor(i/12)],s=i%12<6?-1:1,v=(i%6-2.5)*5
  return {i,lane,s,v,name,item,cost,pt:lane.pt(s*4.02,v),clue:i%12===0}
})
export const hosts=['Rina','Nisha','Tara','Pari','Ruby','Ira','Lata','Sana','Kiara','Riya','Nora','Leela','Mahi','Rose','Aditi','Zoya'].map((name,i)=>{
  const s=i%2?1:-1,v=-11.65+Math.floor(i/2)*3.5+(s>0?.84:0)
  return {name,age:26+i*7%12,s,pt:lanes[2].pt(s*(2.35+.54*Math.sin(5*i)),v),id:4+i%4+8*(Math.floor(i/4)%2)+16*i}
})
export function reserveLanes(index){
  for(const o of lanes)for(const s of [-1,1]){
    const front=o.id===2?4.65:3.76
    const p=[[front,-15],[10.9,-15],[10.9,15],[front,15]].map(([u,v])=>o.pt(u*s,v))
    index.solids.add({p,holes:[],type:'housing'},p,10)
  }
}
