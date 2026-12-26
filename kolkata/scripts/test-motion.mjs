import {strict as assert} from 'node:assert'
import * as T from 'three'
import {avatar} from '../src/avatar.js'

const noop=()=>{}
const ctx=new Proxy({},{get:()=>noop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const actor=avatar(new T.Scene(),new T.Texture(),true)
for(const fps of [30,60]){
  for(const speed of [0,2.55,4.3,6.75]){
    const dt=1/fps, p={x:0,y:0,z:0,facing:0,ground:0,speed}
    let touch=0,low=1,high=-1,showing=0
    for(let i=0;i<3*fps;i++){
      p.z+=speed*dt
      actor.pose(p,dt,i*dt)
      if(i<fps)continue
      let sole=Infinity
      for(const {foot,thigh,restLeg} of actor.rig.limbs){
        // Check the rear waistband against the inside of the hoodie in torso coordinates.
        const matrix=actor.rig.body.matrixWorld.clone().invert().multiply(thigh.matrixWorld)
        const q=new T.Vector3(),leg=thigh.children[0].geometry.attributes.position
        for(let k=0;k<leg.count;k++){
          q.fromBufferAttribute(leg,k).applyMatrix4(matrix)
          if(restLeg[k*3+1]<-.16||q.y<-.096||q.z>=0)continue
          const t=Math.min(1,Math.max(0,(q.y+.059)/.071))
          const radius=Math.hypot(q.x/(.199-.019*t),(q.z+.006*(1-t))/(.151-.019*t))
          if(radius>1)showing++
        }
        for(const z of [-.077,.197]){
          const y=foot.localToWorld(new T.Vector3(0,-.078,z)).y-.071
          sole=Math.min(y,sole)
        }
        assert(foot.matrixWorld.elements.every(Number.isFinite))
      }
      low=Math.min(low,sole);high=Math.max(high,sole)
      if(Math.abs(sole)<.025)touch++
    }
    console.log(fps,speed,'sole min / max (cm)',(low*100).toFixed(1),(high*100).toFixed(1),'contact frames',touch,'/',fps*2)
    assert.equal(showing,0,'denim clips through back of hoodie')
    assert(low>-.02 && high<.28 && touch>.45*fps)
    p.swimming=true;actor.pose(p,dt,3.2)
    p.swimming=false;p.speed=0;p.y=.32;actor.pose(p,dt,3.3)
    p.y=0
    for(let i=0;i<fps;i++)actor.pose(p,dt,3.4+i*dt)
    for(const {arm,elbow} of actor.rig.limbs){
      assert.equal(arm.rotation.y,0);assert.equal(elbow.rotation.y,0)
    }
  }
}
