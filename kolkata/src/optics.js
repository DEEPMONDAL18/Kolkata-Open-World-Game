import * as T from 'three'

// Reflect the camera across street level. Project with the actual matrix
// used for that frame so reflections stay attached as the camera moves.
export function optics(g,u){
  const {renderer,scene,camera,ground,sky}=g.engine,{mats}=g.world
  const reflection=new T.WebGLRenderTarget(512,384)
  const mirror=new T.PerspectiveCamera(),forward=new T.Vector3(),last=new T.Vector3(1e5,0,0)
  const transform=new T.Matrix4()
  const view={value:transform},amount={value:0},screen={value:reflection.texture}
  let frame=0,previous=-1
  function patch(mat,water,brick=false){
    const original=mat.onBeforeCompile
    mat.onBeforeCompile=(s,r)=>{
      original.call(mat,s,r)
      Object.assign(s.uniforms,u,{reflectVP:view,reflectAmount:amount,cityReflection:screen})
      s.vertexShader='varying vec3 cityPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
        cityPos=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>`)
      s.fragmentShader=`
        varying vec3 cityPos;
        uniform mat4 reflectVP;
        uniform sampler2D cityReflection;
        uniform float reflectAmount, rainfall, twilight, tick;
        float grit(vec2 p){
          vec3 a=fract(vec3(p.xyx)*.1031);
          a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
        }
        float patchNoise(vec2 p){
          vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(grit(i),grit(i+vec2(1,0)),f.x),mix(grit(i+vec2(0,1)),grit(i+1.),f.x),f.y);
        }
        `+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 at=cityPos.xz;
        float gritValue=patchNoise(at*9.5);
        float rough=patchNoise(at*.62)*.62+patchNoise(at*1.5)*.28+.1*gritValue;
        float border=abs(sin(at.x*.7+at.y*.47+rough*.49));
        float wet=${water?'1.0':'rainfall'};
        float poolDepth=${water?'1.0':'smoothstep(.45,.65,rough)*wet'};
        vec3 eyeDir=normalize(cameraPosition-cityPos);
        float edgeLight=pow(1.-min(1.,abs(eyeDir.y)),2.2);
        ${water?'':`
          outgoingLight*=.83+.28*rough+.14*gritValue+.09*border;
          outgoingLight*=1.-wet*.30;
          outgoingLight+=twilight*vec3(.025,.018,.03)*rough;
        `}
        if(reflectAmount*wet>.001&&cityPos.y<.24){
          vec4 v=reflectVP*vec4(cityPos,1.);
          vec2 uv=v.xy/v.w*.5+.5;
          float wave=sin(at.y*34.+sin(at.x*9.+tick)+tick*2.);
          float dx=(gritValue-.5)*.017+sin(at.x*4.+tick)*.002;
          uv+=${water?'vec2(dx*.36,dx*.8+wave*.003)':'vec2(dx*.32,dx+wave*.003)*(1.3-poolDepth)'};
          vec2 edge=smoothstep(vec2(0.),vec2(.045),min(uv,1.-uv));
          vec3 ref=texture2D(cityReflection,clamp(uv,.001,.999)).rgb;
          float fresnel=${water?'.46+.40*edgeLight':brick?'(.04+.24*edgeLight)*wet':'(.11+.28*edgeLight)*wet+.43*poolDepth'};
          outgoingLight=mix(outgoingLight,ref*vec3(.96,.98,1.05),fresnel*reflectAmount*edge.x*edge.y);
        }
        #include <opaque_fragment>`)
    }
    mat.customProgramCacheKey=()=>water?'reservoir':brick?'paver':'bitumen'
    mat.needsUpdate=true
  }
  patch(mats.road,false);patch(mats.pave,false,true);patch(mats.water,true)
  const hidden=[mats.road,mats.pave,mats.street,mats.water,ground]
  function reflect(high){
    const w=high?864:520,h=Math.max(180,Math.round(w/camera.aspect))
    reflection.setSize(w,h)
    mirror.copy(camera);mirror.position.y=.11-camera.position.y
    camera.getWorldDirection(forward);forward.y*=-1
    mirror.up.set(0,-1,0);mirror.lookAt(forward.add(mirror.position))
    mirror.updateMatrixWorld()
    transform.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const restore=hidden.map(a=>a.visible)
    hidden.forEach(a=>a.visible=false)
    sky.position.copy(mirror.position)
    renderer.setRenderTarget(reflection)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    hidden.forEach((a,i)=>a.visible=restore[i])
    sky.position.copy(camera.position)
    last.copy(camera.position)
  }
  const size=new T.Vector2()
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const film=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,
    generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter,samples:2})
  const lens=new T.OrthographicCamera(-1,1,1,-1,0,2),screenScene=new T.Scene()
  const motion={value:new T.Vector2()},focus={value:0}
  const grade=new T.ShaderMaterial({
    uniforms:{frameTex:{value:film.texture},motion,focus,twilight:u.twilight},
    vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 st;
    uniform sampler2D frameTex;
    uniform vec2 motion;
    uniform float twilight,focus;
    void main(){
      vec2 p=st-.5;
      vec2 blur=motion*p;
      vec3 base=texture2D(frameTex,st).rgb;
      base=mix(base,(texture2D(frameTex,st+blur).rgb+texture2D(frameTex,st-blur).rgb)*.5,clamp(length(blur)*45.,0.,.38));
      vec3 small=textureLod(frameTex,st,2.).rgb;
      vec3 wide=textureLod(frameTex,st,4.).rgb;
      vec3 haze=textureLod(frameTex,st,5.).rgb;
      base=mix(base,small,focus*smoothstep(.11,.32,dot(p,p))*.64);
      vec3 glow=max(small-.46,0.)*.45+max(wide-.16,0.)*.54+haze*.21;
      base+=glow*(.11+twilight*.85);
      base*=1.065-.39*dot(p,p);
      base=mix(base,vec3(dot(base,vec3(.2126,.7152,.0722))),.052);
      base*=vec3(1.035,1.007,.982);
      vec3 excess=max(vec3(0.),base-.61);
      base=min(base,.61)+.39*excess/(excess+.39);
      gl_FragColor=vec4(base,1.);
      #include <colorspace_fragment>
    }`
  })
  screenScene.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
  function draw(room){
    if(room){renderer.render(room,camera);return}
    const mode=scene.userData.quality,high=mode==='high',low=mode==='low'
    const wet=u.rainfall.value>.01||g.player.swimming||g.world.index.solids.at([g.player.x,g.player.z]).some(b=>b.type==='water')||g.player.place===6||g.player.place===14
    amount.value=wet&&!low&&!g.player.dive&&camera.position.y>.17?1:0
    sky.position.copy(camera.position)
    if(amount.value&&(frame++%(high?2:4)===0||last.distanceTo(camera.position)>1.7||previous!==g.mode)){
      reflect(high);previous=g.mode
    }
    if(low||(!high&&u.twilight.value<.12)){renderer.render(scene,camera);return}
    renderer.getDrawingBufferSize(size)
    film.setSize(size.x,size.y)
    motion.value.setScalar(high&&g.ride?Math.min(.008,g.player.speed*.00031):0)
    focus.value=g.player.portrait?1:0
    renderer.setRenderTarget(film)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(screenScene,lens)
  }
  return draw
}
