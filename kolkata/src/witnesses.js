import {length} from './geo.js'

// Take a snapshot at impact, so a player running away doesn't carry the alarm
// into a different street. Only living bystanders in the same scene respond.
export function witnesses(g){
  const caption=document.getElementById('witness')
  let people=new Map(),previous=new Map(),start=-Infinity,room,shocks=new WeakMap(),count=0
  function watch(actor,pt){
    people.set(actor,pt)
    const reaction=shocks.get(actor)
    if(reaction&&g.time>=reaction.start&&g.time<reaction.until)return reaction
  }
  function panic(a){
    if(a.room!==room)return
    let n=0
    // A collision can occur halfway through registering a frame's actors.
    // Carry over the remaining witnesses from the last completed frame.
    const nearby=g.ride?new Map([...previous,...people]):people
    for(const [actor,pt] of nearby){
      if(actor===a.id||g.action.dead.has(actor))continue
      const dist=length(pt,a.pt)
      if(dist>21)continue
      const at=g.time+.045+dist*.018
      shocks.set(actor,{start:at,until:at+3.7+(n%7)*.29,source:[...a.pt]})
      n++
    }
    if(!n)return
    count=n
    if(g.time-start>.78)g.sound?.scream?.(n,length(a.pt,[g.player.x,g.player.z]))
    start=g.time
    caption.textContent=n>1?'[Crowd screaming]   “Run! Call the police!”':'[Scream]   “Help!”'
    caption.hidden=false
  }
  function reset(){
    people.clear();previous.clear();shocks=new WeakMap();start=-Infinity;count=0;caption.hidden=true
  }
  function begin(){
    if(room!==g.place.room)reset()
    room=g.place.room
    const old=previous;previous=people;people=old;people.clear()
    caption.hidden=g.time>start+3.2
  }
  return {watch,begin,panic,reset,get count(){return count}}
}
