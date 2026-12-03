// Campo de partículas do hero: uma esfera "viva" que, com o scroll,
// se desfaz e vira um mar de dados (aceno à orla de Recife).
import * as THREE from 'three';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2  uMouse;
  uniform vec2  uOffset;
  attribute vec3 aWave;
  attribute float aRand;
  varying vec3 vColor;
  varying float vAlpha;

  mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
  mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }

  void main(){
    // esfera respirando
    vec3 s = position;
    float n = sin(s.x*2.2 + uTime*.7) * sin(s.y*2.5 + uTime*.55) * sin(s.z*2.1 + uTime*.8);
    s *= 1. + n*.16 + sin(uTime*.9 + aRand*6.28)*.012;
    s = rotY(uTime*.08 + uMouse.x*.5) * rotX(.35 + uMouse.y*.3) * s;
    s.xy += uOffset;

    // mar de dados
    vec3 w = aWave;
    w.y += sin(w.x*.8 + uTime*.9)*.28 + cos(w.z*1.2 + uTime*.7)*.22 + sin((w.x+w.z)*.5 + uTime*.4)*.18;

    float t = smoothstep(0., 1., clamp(uMorph*1.5 - aRand*.5, 0., 1.));
    vec3 p = mix(s, w, t);
    // turbulência no meio da transição
    p += vec3(sin(aRand*40. + uTime), cos(aRand*30. + uTime), sin(aRand*20.)) * sin(t*3.14159) * .35;

    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.55 + aRand*.9) * uPixelRatio * (1. / -mv.z);

    vec3 coral = vec3(.227, .686, .663); // Fresh Teal #3AAFA9
    vec3 aqua  = vec3(.871, .949, .945); // Soft Mint #DEF2F1
    vec3 sand  = vec3(.996, 1., 1.); // Pure White #FEFFFF
    float k = smoothstep(-1.6, 1.8, p.y + p.x*.35);
    vColor = mix(coral, aqua, k);
    vColor = mix(vColor, sand, step(.94, aRand) * .8);
    vAlpha = .25 + aRand*.75;
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .0, d);
    a = pow(a, 1.6);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`;

export function createScene(canvas) {
  const isMobile = window.matchMedia('(max-width: 900px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false, depth: false });
  // resolução limitada: partículas com blending aditivo custam caro em telas retina
  let pr = Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.5);
  renderer.setPixelRatio(pr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  const COUNT = isMobile ? 4500 : 10000;
  const sphere = new Float32Array(COUNT * 3);
  const wave = new Float32Array(COUNT * 3);
  const rand = new Float32Array(COUNT);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const R = isMobile ? 1.25 : 1.6;
  const cols = Math.ceil(Math.sqrt(COUNT * 2.2));
  const rows = Math.ceil(COUNT / cols);

  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.05;
    sphere[i * 3] = Math.cos(th) * r * R * jitter;
    sphere[i * 3 + 1] = y * R * jitter;
    sphere[i * 3 + 2] = Math.sin(th) * r * R * jitter;

    const cx = i % cols, cz = Math.floor(i / cols);
    wave[i * 3] = (cx / cols - 0.5) * 16;
    wave[i * 3 + 1] = -1.4;
    wave[i * 3 + 2] = (cz / rows - 0.5) * 9 - 1.5;

    rand[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(sphere, 3));
  geo.setAttribute('aWave', new THREE.BufferAttribute(wave, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uSize: { value: isMobile ? 40 : 50 },
    uPixelRatio: { value: pr },
    uMouse: { value: new THREE.Vector2() },
    uOffset: { value: new THREE.Vector2(isMobile ? 0 : 2.0, isMobile ? 0.9 : 0.25) },
    uOpacity: { value: 0 },
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!isMobile) window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  const state = { morph: 0, camY: 0 };

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  const clock = new THREE.Clock();
  // qualidade adaptativa: se os primeiros quadros forem lentos, baixa resolução e partículas
  let frames = 0, acc = 0, last = performance.now(), degraded = false;
  function adapt() {
    const now = performance.now();
    const dt = now - last; last = now;
    if (degraded || frames > 90) return;
    frames++;
    if (frames > 20) acc += dt; // ignora os quadros de aquecimento
    if (frames === 90 && acc / 70 > 22) {
      degraded = true;
      pr = 1;
      renderer.setPixelRatio(pr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      uniforms.uPixelRatio.value = pr;
      geo.setDrawRange(0, Math.floor(COUNT * 0.6));
    }
  }

  function tick() {
    const t = clock.getElapsedTime();
    adapt();
    {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      uniforms.uTime.value = t;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      uniforms.uMorph.value = state.morph;
      camera.position.y = state.camY + mouse.y * -0.15;
      camera.position.x = mouse.x * 0.25;
      camera.lookAt(0, state.camY * 0.6 - 0.2 * state.morph, 0);
      renderer.render(scene, camera);
    }
  }

  // só desenha enquanto está visível
  let running = false;
  function setRunning(on) {
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); renderer.setAnimationLoop(tick); }
    else renderer.setAnimationLoop(null);
  }
  setRunning(true);

  return { uniforms, state, setRunning };
}
