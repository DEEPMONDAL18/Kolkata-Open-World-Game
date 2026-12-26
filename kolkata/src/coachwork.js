import * as T from 'three'
import {label,mesh} from './props.js'
const dark=0x171920,steel=0xbcc2c5,rubber=0x17171a,blue=0x2653dc
export function motorcycle(m,slab,sport){
  const {place,box:B}=m,color=sport?blue:0xd98a13
  const cylinder=(x,y,z,r,h,c,rx=0,rz=0,n=12)=>place(new T.CylinderGeometry(r,r,h,n),x,y,z,c,0,rx,rz)
  const pipe=(x,y,z,r,h,c,a,b)=>cylinder(x,y,z,r,h,c,a,b,8)
  const disc=(x,y,z,r,h,c)=>cylinder(x,y,z,r,h,c,0,Math.PI/2,24)
  for(const z of [-.687,.687]){
    const y=.315,w=z<0?.079:.061
    place(new T.TorusGeometry(.315-w,w,10,32),0,y,z,rubber,Math.PI/2)
    place(new T.TorusGeometry(.202,.022,6,32),0,y,z,sport?blue:dark,Math.PI/2)
    for(let n=0;n<10;n++){
      const a=n*Math.PI/5
      B(0,y+.103*Math.cos(a),z+.103*Math.sin(a),.047,.191,.016,sport?blue:0x30343b,0,a+.14)
    }
    disc(0,y,z,.046,.232,steel)
    disc(.059,y,z,.139,.013,steel)
    disc(.069,y,z,.085,.014,dark)
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7
      disc(.069,y+Math.cos(a)*.118,z+Math.sin(a)*.118,.008,.008,dark)
    }
    place(new T.TorusGeometry(.345,.027,6,18,1.56),0,y,z,sport?color:dark,Math.PI/2,0,.79)
  }
  slab(dark,0,.49,.006,.354,.324,.539,.104)
  disc(0,.451,.042,.145,.412,0x41444d)
  for(let k=0;k<7;k++)B(0,.507+k*.03,.13,.378,.012,.232,steel)
  slab(0x202127,0,.738,-.314,.361,.122,.894,.056,.092)
  slab(color,0,.817,.154,.399,.315,.582,.144,.1)
  cylinder(0,.974,.125,.06,.01,steel)
  B(0,.79,-.718,.232,.077,.098,0xcc2920)
  B(0,.692,-.8,.194,.125,.025,0xf7f7df,0,-.218)
  for(const s of [-1,1]){
    pipe(s*.107,.64,.568,.028,.732,sport?0xe0ac46:0x46484a,-.349)
    pipe(s*.107,.43,.644,.031,.3,steel,-.349)
    pipe(s*.213,1,.411,.021,.328,dark,0,1.47)
    pipe(s*.25,1.084,.459,.009,.203,steel,0,-s*.38)
    slab(dark,s*.302,1.181,.498,.136,.076,.057,.024)
    B(s*.093,.374,-.393,.048,.069,.612,dark,0,-.203)
    pipe(s*.127,.536,-.516,.026,.397,steel,.349)
    B(s*.161,.627,-.3,.048,.052,.667,dark,0,.327)
    disc(s*.224,.342,-.105,.018,.148,steel)
    if(sport){
      slab(blue,s*.184,.519,.116,.094,.521,.523,.046,-.32)
      B(s*.235,.596,.157,.007,.038,.451,0xd0d4ee,0,-.218)
      B(s*.231,.446,.023,.014,.061,.25,dark,0,-.75)
    }
  }
  pipe(.211,.38,-.48,.07,.62,dark,1.82)
  pipe(.211,.458,-.77,.051,.037,steel,1.82)
  pipe(.21,.465,-.79,.036,.039,dark,1.82)
  if(sport){
    slab(blue,0,.881,.618,.469,.307,.37,.105,.315)
    slab(0x334452,0,1.064,.561,.306,.055,.387,.025,.778)
    slab(blue,0,.797,-.62,.321,.134,.447,.064,.218)
    for(const s of [-1,1])B(.139*s,.902,.806,.149,.045,.021,0xeafaff,0,0,.35*s)
  }else{
    cylinder(0,.882,.567,.125,.184,dark,1.57)
    cylinder(0,.882,.659,.121,.024,steel,1.57)
    cylinder(0,.882,.676,.105,.022,0xffefd7,1.57)
    for(const s of [-1,1])cylinder(s*.164,.852,.584,.031,.081,0xe88114,1.57)
  }
}

export function busDetails(g,m,slab,w,l){
  const {box:B}=m,amber=0xffb81c,cyan=0x1493c2,red=0xc64734
  for(const s of [-1,1]){
    B(s*(w+.024),1.272,0,.036,.452,2*l-.128,amber)
    for(const [y,c] of [[.417,steel],[1.023,red],[1.509,dark],[1.551,steel],[2.636,steel],[2.826,cyan]])
      B(s*(w+.042),y,0,.036,.031,2*l-.09,c)
    for(let k=0;k<9;k++){
      const z=-l+(k+.5)*l*2/9
      if(k===5&&s>0)continue
      for(const y of [1.719,1.947,2.181,2.583])B(s*(w+.052),y,z,.024,.021,.99,steel)
      B(s*(w+.052),2.398,z,.021,.35,.899,0x25292c)
      B(s*(w+.03),1.492,z-.514,.029,2.19,.023,0x3c6e7b)
      const tint=[0xffcd41,0x22a89f,0xfa6249][k%3]
      for(const a of [-.62,.62])B(s*(w+.078),2.39,z,.019,.148,.022,tint,0,a)
      B(s*(w+.078),2.337,z,.019,.021,.121,tint)
      // Passenger silhouettes behind the lower sliding windows.
      if(k%4!==0){
        const x=s*(w+.033)
        slab([0x973348,0xd3c295,0x426c85,0x448259][k%4],x,1.731,z,.044,.257,.405,.02)
        slab(0x915537,x,1.921,z,.033,.23,.183,.016)
        slab(dark,x,2.025,z-.023,.034,.118,.223,.01)
      }
    }
    label(g,'ধর্মতলা     •     পার্ক স্ট্রিট',s*(w+.071),1.288,-1.637,3.59,.336,s*Math.PI/2,'#fabb25','#292125')
    label(g,'17A   •   17B',s*(w+.071),1.288,3.05,2.06,.343,s*Math.PI/2,'#fabb25','#9c2318')
    B(0,1.269,l*s,2*w-.063,.425,.058,amber)
    B(0,.691,(l+.059)*s,2*w-.1,.067,.044,red)
    B(0,.48,(l+.048)*s,2*w-.227,.055,.038,steel)
    for(let i=0;i<6;i++)B(0,.811+i*.066,(l+.058)*s,1.384,.027,.047,i%2?dark:red)
    for(let side of [-1,1]){
      B(side*.99,2.059,(l+.058)*s,.046,.895,.07,steel)
      B(side*.538,1.76,(l+.056)*s,.663,.029,.028,dark,0,0,.29*side)
      B(side*.917,.942,(l+.028)*s,.457,.316,.047,red)
      for(const j of [-1,0,1])B(side*.917+j*.1,.942,(l+.092)*s,.014,.262,.03,steel)
    }
    for(const y of [1.59,2.477,2.855])B(0,y,(l+.032)*s,2*w-.159,.044,.044,steel)
  }
  const mid=1.072
  B(w+.083,1.483,mid,.057,2.37,1.024,dark)
  for(let k=0;k<3;k++)B(w+.129,.317+k*.174,mid,.055,.063,.947,steel)
  for(const s of [-1,1])B(w+.148,1.324,mid+s*.451,.035,1.97,.036,amber)
  label(g,'কলকাতা',0,1.332,l+.073,1.26,.326,0,'#f6ae17','#9e1923')
}

export function polish(group){
  group.traverse(obj=>{
    if(!obj.material?.vertexColors)return
    const mat=obj.material=new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.325})
    mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float rim=pow(1.-abs(dot(eye,normal)),3.);
        float horizon=smoothstep(.03,.18,ray.y);
        vec3 reflection=mix(vec3(.27,.24,.21),vec3(.74,.86,1.),horizon);
        float coating=smoothstep(.018,.19,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
        float stripe=smoothstep(.84,.995,cos(ray.x*11.+ray.z*4.));
        float luminance=clamp(length(reflectedLight.indirectDiffuse)*1.62,.17,1.);
        outgoingLight+=reflection*(.055*coating+.19*rim+.17*stripe*coating)*luminance;
        #include <opaque_fragment>`)
    }
  })
}
