// Original sound design. No recording, stream or external sample.
export function sound(g){
  let ctx,rev,vol,bus,air,filter,muted=false,paused=false,radio=false,next=0,beat=0
  function volume(){
    if(!ctx)return
    bus.gain.setTargetAtTime(muted||paused?0:.65,ctx.currentTime,.025)
  }
  function activate(){
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
    if(!window.AudioContext)return
    try{ctx=new window.AudioContext()}catch{return}
    bus=ctx.createGain();bus.connect(ctx.destination);volume()
    rev=ctx.createOscillator();vol=ctx.createGain()
    rev.type='triangle';rev.connect(vol);vol.connect(bus);vol.gain.value=0;rev.start()
    const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    const noise=ctx.createBufferSource()
    noise.buffer=buffer;noise.loop=true
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=410
    air=ctx.createGain();air.gain.value=.038
    noise.connect(filter);filter.connect(air);air.connect(bus);noise.start()
  }
  function note(f,amp,duration,t,type='sine'){
    const o=ctx.createOscillator(),v=ctx.createGain()
    o.type=type;o.frequency.value=f;o.connect(v);v.connect(bus)
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(amp,t+.017)
    v.gain.exponentialRampToValueAtTime(.0001,t+duration);o.start(t);o.stop(t+duration+.01)
  }
  function shot(){
    activate()
    if(!ctx||muted||paused)return
    const t=ctx.currentTime,noise=ctx.createBufferSource(),gain=ctx.createGain()
    noise.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.24),ctx.sampleRate)
    const data=noise.buffer.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    noise.connect(gain);gain.connect(bus)
    gain.gain.setValueAtTime(.45,t)
    gain.gain.exponentialRampToValueAtTime(.001,t+.23)
    noise.start(t)
    note(91,.32,.21,t,'triangle')
    note(154,.084,.16,t+.076,'triangle')
  }
  // Overlapping vowel sounds. Pitch breaks, breath noise and two vocal
  // resonances give each witness a different voice without network audio.
  let nextCry=0
  function scream(n,distance){
    activate()
    if(!ctx||muted||paused||ctx.currentTime<nextCry)return
    nextCry=ctx.currentTime+.82
    const level=.18/(1+distance*.046)
    for(let j=0;j<Math.min(n,4);j++){
      const at=ctx.currentTime+.09+j*.153+Math.random()*.085
      const base=[478,302,587,376][j]*(.95+Math.random()*.1)
      const duration=.74+Math.random()*.56
      const src=ctx.createBufferSource()
      src.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
      const data=src.buffer.getChannelData(0)
      let phase=0,rough=0
      for(let i=0;i<data.length;i++){
        const t=i/ctx.sampleRate,u=t/duration
        rough=.976*rough+.024*(Math.random()*2-1)
        const pitch=base*(.72+.48*Math.min(u*6,1)-.54*u*u+.036*Math.sin(47*t)+.044*Math.sin(16*t)+.17*rough)
        phase+=pitch/ctx.sampleRate
        const wave=phase%1
        const amp=Math.min(1,t*22)*(1-u**2)*(.92+.08*Math.sin(t*63))
        data[i]=amp*(Math.tanh(4*Math.sin(6.283*wave))*.49+.37*Math.sin(12.566*wave)+.14*(Math.random()*2-1))
      }
      for(const [hz,q,gain] of [[825,3.3,1],[1380,4,.64],[2920,5,.36]]){
        const f=ctx.createBiquadFilter(),v=ctx.createGain()
        f.type='bandpass';f.frequency.value=hz*(j%2?.92:1.11);f.Q.value=q
        v.gain.value=level*gain/(1+j*.26)
        src.connect(f);f.connect(v);v.connect(bus)
      }
      src.start(at)
    }
  }
  function horn(v=.075){
    if(!ctx||muted||paused)return
    for(const f of [370,466])note(f,v,.39,ctx.currentTime,'triangle')
  }
  // A 120 BPM original loop shares the dance clock. Schedule slightly
  // ahead on the audio clock so a missed video frame never doubles a hit.
  let lastClubStep=-1
  function danceTrack(t){
    const step=Math.floor(g.time*8)
    if(lastClubStep>step+2||lastClubStep<step-2)lastClubStep=step-1
    while(lastClubStep<step+1){
      const i=++lastClubStep, at=t+Math.max(.004,i/8-g.time)
      const root=[55,65.4064,49,73.416][Math.floor(i/16)%4]
      if(i%4===0){
        note(53,.137,.235,at)
        note(118,.062,.063,at)
      }
      if(i%4===2){
        note(root,.095,.24,at,'triangle')
        note(5630,.008,.051,at,'triangle')
      }
      if(i%8===4){
        note(207,.029,.118,at,'triangle')
        note(1287,.012,.082,at)
      }
      if([0,3,7,10,14].includes(i%16)){
        const n=[12,19,22,27,19][[0,3,7,10,14].indexOf(i%16)]
        note(root*2**(n/12),.045,.34,at,'triangle')
        note(root*2**((n+12)/12),.017,.44,at+.035)
      }
    }
  }
  function update(){
    if(!ctx||muted||paused)return
    const t=ctx.currentTime,a=g.ride
    vol.gain.setTargetAtTime(a?.sink||!a?0:.05,t,.09)
    rev.frequency.setTargetAtTime((['scooter','sport'].includes(a?.kind)?86:44)+Math.abs(a?.speed||0)*4.7,t,.06)
    const rain=g.engine.sky.material.uniforms.rainfall.value
    air.gain.setTargetAtTime(g.place.room?.011:.042+.041*rain,t,.25)
    filter.frequency.setTargetAtTime(g.player.dive?96:340+1250*rain+Math.abs(a?.speed||0)*14,t,.15)
    if(g.place.room?.social){
      if(g.place.room.social.state!=='private')danceTrack(t)
      return
    }
    lastClubStep=-1
    if(!radio)return
    next=Math.max(next,t)
    while(next<t+.09){
      const root=[110,130.8128,98,82.4069][(beat>>3)%4]
      const ratio=[12,19,15,22,19,24,15,19,24,19,22,15,19,12,15,22][beat%16]
      if(!(beat%2))note(root,.085,.41,next,'triangle')
      if(beat%4!==2)note(root*2**(ratio/12),.056,.57,next)
      if(beat%8===0)note(root*3,.022,1.7,next)
      beat++;next+=.233
    }
  }
  function change(code){
    activate()
    if(!ctx)return g.notify('Audio unavailable')
    if(code==='KeyU')muted=!muted
    else {radio=!radio;muted=false}
    volume()
    g.notify(muted?'Sound off':radio?'Radio on   ·   Night Tram':'City sound on   ·   Radio off')
  }
  function pause(value){paused=value;volume()}
  return {activate,scream,shot,horn,update,change,pause}
}
