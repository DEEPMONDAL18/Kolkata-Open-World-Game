import * as T from 'three'

export function createScene() {
  const renderer = new T.WebGLRenderer({antialias: true, powerPreference: 'low-power'})
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(58, 1, 0.09, 1100)
  document.querySelector('#game').appendChild(renderer.domElement)
  let pixelCap = 1.25
  function resize() {
    renderer.setPixelRatio(Math.min(pixelCap, devicePixelRatio, Math.sqrt(2700000 / (innerWidth*innerHeight))))
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  scene.fog = new T.FogExp2(0xf7e7cc, 0.005)
  scene.background = new T.Color(0xcbe2e9)
  const sky = new T.Mesh(new T.SphereGeometry(920, 48, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite:false,
    vertexShader: `
      varying vec3 dir;
      void main() {
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 dir;
      uniform float twilight, sunset, cloud, tick;
      uniform vec3 solar;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * .1031);
        p3 += dot(p3,p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
            mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main() {
        vec3 d=normalize(dir);
        float h=max(d.y,0.);
        float light=max(dot(d, solar),0.);
        vec3 sky=mix(vec3(.96,.81,.63),vec3(.34,.66,.87),smoothstep(0.,.32,h));
        sky=mix(sky,vec3(.085,.36,.76),smoothstep(.22,.94,h));
        vec2 uv=d.xz/(h+.05)*2.1+vec2(tick*.004,0.);
        float n=noise(uv)*.55+noise(uv*2.2)*.28+noise(uv*5.)*.12+noise(uv*11.)*.05;
        sky=mix(sky,vec3(1.,.967,.906),smoothstep(.48,.78,n)*smoothstep(.04,.28,h)*.81);
        sky+=vec3(1.,.79,.48)*(.48*pow(light,8.)+.7*pow(light,260.)+smoothstep(.9995,.9997,light));
        sky=mix(sky,vec3(.57,.595,.62)*(.61+n*.51),smoothstep(.42,1.,cloud));
        sky=mix(sky,mix(vec3(1.32,.46,.16),vec3(.19,.14,.39),smoothstep(.04,.54,h)),sunset*.89);
        vec3 nightSky=mix(vec3(.042,.052,.125),vec3(.004,.009,.041),smoothstep(.0,.38,h));
        nightSky+=vec3(.027,.034,.061)*smoothstep(.36,.73,n);
        nightSky+=step(.9988,hash(floor(d.xz*520.)))*smoothstep(.17,.48,h)*.28*(1.-cloud);
        sky=mix(sky,nightSky,twilight);
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder = -1
  scene.add(sky)
  const sun = new T.DirectionalLight(0xffe4c2, 2.05)
  sun.position.set(-65, 75, 48)
  const skyLight = new T.HemisphereLight(0xfff8f0,0xd2ced0,2.05)
  scene.add(sun, skyLight, sun.target)
  const ground = new T.Mesh(new T.PlaneGeometry(6000,6000), new T.MeshLambertMaterial({color:0xb5b49b}))
  ground.rotation.x = -Math.PI/2
  ground.position.y = -0.03
  ground.receiveShadow = true
  scene.add(ground)
  function draw(room) {
    sky.position.copy(camera.position)
    renderer.render(room||scene, camera)
  }
  return {renderer, scene, camera, sky, skyLight, ground, sun, draw, setPixelCap(n) { pixelCap=n; resize() }}
}

export function animate(frame, conserve=()=>false) {
  let last=0
  function loop(now) {
    requestAnimationFrame(loop)
    if (document.hidden || now-last < (conserve()?30.5:13.9)) return
    const delta = Math.min((now-last)/1000,0.06)
    last=now
    frame(delta, now/1000)
  }
  requestAnimationFrame(loop)
}
