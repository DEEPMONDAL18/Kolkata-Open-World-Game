import {closest,length} from './geo.js'
import {inBounds} from './extent.js'

// OSM ways meet ONLY at shared nodes. Crossing under a deck does not
// create a turn. Project start and finish onto edges, including long ways.
export function streetGuide(data,driving){
  const nodes=new Map(),segments=[]
  function node(p){
    const k=p.join()
    if(!nodes.has(k))nodes.set(k,{p,next:[]})
    return nodes.get(k)
  }
  for(const r of data.roads){
    if(driving&&(r.foot||r.w<2.8))continue
    const forward=!driving||!r.reverse,backward=!driving||!r.oneway||r.reverse
    for(let j=1;j<r.p.length;j++){
      const a=node(r.p[j-1]),b=node(r.p[j])
      if(!inBounds(...a.p)||!inBounds(...b.p))continue
      const w=length(a.p,b.p)
      if(forward)a.next.push({b,w})
      if(backward)b.next.push({b:a,w})
      segments.push({a,b,forward,backward,fly:r.fly})
    }
  }
  function snap(p,onDeck){
    let min=Infinity,best
    for(const e of segments){
      const q=closest(p,e.a.p,e.b.p),d=length(q,p)+(e.fly!==onDeck?14:0)
      if(d<min){min=d;best={...e,q}}
    }
    return best
  }
  // A* with a small sorted frontier. Re-run only after a turn or a move.
  return (from,to,onDeck=false)=>{
    const start=snap(from,onDeck),end=snap(to,false)
    if(!start||!end||start.a===end.a&&start.b===end.b)return [from,to]
    const queue=[],dist=new Map(),previous=new Map(),finish={p:end.q,next:[]}
    function push(n,cost,parent){
      if(cost>=(dist.get(n)??Infinity))return
      dist.set(n,cost);previous.set(n,parent)
      const score=cost+length(n.p,end.q)
      let lo=0,hi=queue.length
      while(lo<hi){
        const j=(lo+hi)>>1
        if(queue[j].score>score)lo=j+1
        else hi=j
      }
      queue.splice(lo,0,{n,cost,score})
    }
    if(start.forward)push(start.b,length(start.q,start.b.p),null)
    if(start.backward)push(start.a,length(start.q,start.a.p),null)
    while(queue.length){
      const {n,cost}=queue.pop()
      if(cost!==dist.get(n))continue
      if(n===finish){
        const route=[to]
        for(let q=n;q;q=previous.get(q))route.push(q.p)
        route.push(start.q,from)
        return route.reverse()
      }
      if((n===end.a&&end.forward)||(n===end.b&&end.backward))push(finish,cost+length(n.p,end.q),n)
      for(const {b,w} of n.next)push(b,cost+w,n)
    }
    // An isolated driveway may not have a connection in the source.
    return [from,to]
  }
}
