// Campo de partículas: uma esfera "viva" no hero que, com o scroll, explode.
// Depois da explosão as partículas ficam soltas e navegam pelo site junto com o conteúdo:
// parte flutua pela tela toda (com parallax do scroll) e parte voa em bando
// para os espaços livres de cada seção. No final, se juntam num anel.
import * as THREE from 'three';

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;    // 0 = esfera, 1 = explodida
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2  uMouse;
  uniform vec2  uOffset;   // posição da esfera no hero
  uniform float uScroll;   // 0→1 do fim do manifesto até o rodapé
  uniform float uVel;      // velocidade do scroll (suavizada)
  uniform float uEnd;      // 0→1 na seção final: as partículas viram um anel
  uniform float uAspect;
  uniform float uCamY;     // altura para onde a câmera olha (partículas soltas acompanham a tela)
  uniform vec2  uPos;      // centro do bando (mundo), já suavizado
  uniform vec2  uFlow;     // velocidade do centro (mundo/s): estica a cauda
  uniform float uSpread;
  uniform float uFlock;    // 0→1 quando o bando começa a seguir o conteúdo
  attribute vec3 aFree;    // posição solta na tela (x,y em -1..1, z = profundidade)
  attribute vec3 aCloud;   // posição dentro do bando
  attribute vec3 aRing;
  attribute float aRand;
  varying vec3 vColor;
  varying float vAlpha;

  mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
  mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
  mat2 rot2(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

  void main(){
    float r1 = fract(aRand*7.31), r2 = fract(aRand*13.7), r3 = fract(aRand*3.97);

    // ---- esfera respirando (hero)
    vec3 s = position;
    float n = sin(s.x*2.2 + uTime*.7) * sin(s.y*2.5 + uTime*.55) * sin(s.z*2.1 + uTime*.8);
    s *= 1. + n*.16 + sin(uTime*.9 + aRand*6.28)*.012;
    s = rotY(uTime*.08 + uMouse.x*.5) * rotX(.35 + uMouse.y*.3) * s;
    vec3 dir = normalize(s + vec3(.0001));
    s.xy += uOffset;

    // ---- partículas soltas: espalhadas pela tela, sobem com o scroll (as mais perto, mais rápido)
    vec3 f = aFree;
    float near = (f.z + 6.) / 7.;                 // 0 = fundo, 1 = perto
    float speed = .35 + near*.75;
    float fy = mod(f.y + 1.25 + uScroll*20.*speed + uTime*.006*speed, 2.5) - 1.25;
    vec2 fxy = vec2(f.x, fy);
    fxy += vec2(sin(uTime*.13 + r1*40.), cos(uTime*.11 + r2*40.)) * .05;   // correnteza lenta
    fxy.y -= uVel * .04 * speed;                                          // rastro quando o scroll é rápido
    float halfH = (6. - f.z) * .4142;                                     // meia altura visível nessa profundidade
    vec3 free = vec3(fxy.x * halfH * uAspect, fxy.y * halfH + uCamY, f.z);
    float freeFade = smoothstep(1.25, 1.02, abs(fy));

    // forma do bando: 3 anéis inclinados que se cruzam (tipo átomo), cada um girando no seu sentido,
    // com um núcleo difuso no meio; o conjunto inteiro gira devagar e oscila
    // sorteios independentes (os r1..r3 vêm todos do mesmo aRand e alinhariam as partículas numa linha)
    float q1 = aFree.x/2.2 + .5, q2 = (aFree.y + 1.25)/2.5, q3 = (aFree.z + 6.)/7.;
    float fam = floor(q3*2.999);
    float orbR = .95 + fam*.12 + (q1 - .5)*.22*(.4 + fract(q1*11.));
    float dirS = mod(fam, 2.)*2. - 1.;
    float th = q2*6.2832 + uTime*(.22 + fract(q1*17.)*.1)*dirS;
    vec3 c = vec3(cos(th)*orbR*1.15, sin(th)*orbR, (fract(q2*23.) - .5)*.14);
    c = rotX(1.05 + sin(uTime*.25 + fam*2.)*.15) * c;
    c.xy = rot2(fam*1.0472 + uTime*.06) * c.xy;
    c = rotY(sin(uTime*.18)*.35) * c;
    float halo = step(.85, fract(q3*31.7));
    vec3 h = aCloud * .5; h.xy = rot2(uTime*.1) * h.xy;
    c = mix(c, h, halo);
    // ondulação orgânica (o bando "dobra" como revoada) e respiração do conjunto
    c += vec3(sin(c.y*1.6 + uTime*.55), sin(c.z*1.8 + uTime*.47), sin(c.x*1.4 + uTime*.39)) * .07;
    c *= 1. + sin(uTime*.6)*.06;
    // brilho que corre ao longo de cada fita
    float glint = pow(.5 + .5*sin(th*3. - uTime*1.8 + fam*2.), 10.) * (1. - halo);
    // passeio: o centro (uPos) desliza suave pelo site; cada partícula vem com um atraso próprio,
    // então quando o bando anda ele se estica numa cauda que ondula, e quando para ele se recolhe
    float lag = fract(q1*7.13 + q2*3.71 + q3*1.37);
    float sp = length(uFlow);
    vec2 side = vec2(-uFlow.y, uFlow.x) / (sp + .0001);
    vec2 path = uPos - uFlow * lag * .7;
    path += side * sin(lag*7. - uTime*2.4) * min(sp, 2.5) * .08;
    float spread = uSpread * (1. - lag*min(sp, 2.5)*.18);
    vec3 flock = vec3(path, 0.) + c * spread;

    // cerca de um terço das partículas forma o bando; o resto fica solto
    float inFlock = step(.68, aRand) * smoothstep(0., 1., clamp(uFlock*1.6 - r3*.6, 0., 1.));
    vec3 swarm = mix(free, flock, inFlock);

    // ---- explosão: a esfera estoura para fora antes de as partículas se espalharem
    float t = smoothstep(0., 1., clamp(uMorph*1.5 - r1*.5, 0., 1.));
    vec3 p = mix(s, swarm, t);
    p += dir * sin(t*3.14159) * (1.2 + r2*2.2);

    // ---- final: tudo se recolhe num anel que gira
    vec3 r = rotY(uTime*.15) * rotX(1.15 + sin(uTime*.3)*.1) * aRing;
    r += normalize(aRing + vec3(.0001)) * sin(uTime*1.3 + aRand*12.) * .06;
    r.y += uCamY;
    float e = smoothstep(0., 1., clamp(uEnd*1.6 - aRand*.6, 0., 1.));
    p = mix(p, r, e);
    p += vec3(cos(aRand*33. + uTime), sin(aRand*27. + uTime), cos(aRand*19.)) * sin(e*3.14159) * .4;

    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    float loose = t * (1. - inFlock) * (1. - e);   // 1 = partícula solta (fica mais discreta, é só ambiente)
    gl_PointSize = uSize * (.55 + r2*.9) * mix(1., .6, loose) * mix(1., .75, inFlock*(1.-e)) * uPixelRatio * (1. / -mv.z);

    vec3 teal  = vec3(.227, .686, .663); // Fresh Teal #3AAFA9
    vec3 mint  = vec3(.871, .949, .945); // Soft Mint #DEF2F1
    vec3 white = vec3(.996, 1., 1.);     // Pure White #FEFFFF
    vColor = mix(teal, mint, smoothstep(.15, 1., r3));
    vColor = mix(vColor, white, step(.94, r2) * .8);
    float g = glint * inFlock * (1. - e);
    vColor = mix(vColor, mint, g*.8);
    float a = .25 + r2*.75;
    // soltas somem de leve nas bordas de cima/baixo (é onde elas dão a volta)
    a *= mix(1., freeFade * .3, loose);
    a *= mix(1., .5 + g*.8 - halo*.15, inFlock * (1. - e));
    a *= 1. - e*.5;
    vAlpha = a;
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

  const COUNT = isMobile ? 5000 : 11000;
  const sphere = new Float32Array(COUNT * 3);
  const free = new Float32Array(COUNT * 3);
  const cloud = new Float32Array(COUNT * 3);
  const ring = new Float32Array(COUNT * 3);
  const rand = new Float32Array(COUNT);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const R = isMobile ? 1.25 : 1.6;

  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.05;
    sphere[i * 3] = Math.cos(th) * r * R * jitter;
    sphere[i * 3 + 1] = y * R * jitter;
    sphere[i * 3 + 2] = Math.sin(th) * r * R * jitter;

    // solta: espalhada pela tela, em várias profundidades
    free[i * 3] = (Math.random() * 2 - 1) * 1.1;
    free[i * 3 + 1] = Math.random() * 2.5 - 1.25;
    free[i * 3 + 2] = -6 + Math.random() * 7;

    // bando: nuvem solta, mais densa no meio e achatada na profundidade
    const u = Math.random() * Math.PI * 2, v = Math.acos(Math.random() * 2 - 1);
    const d = 0.25 + Math.pow(Math.random(), 0.8) * 1.6;
    cloud[i * 3] = Math.sin(v) * Math.cos(u) * d * 1.35;
    cloud[i * 3 + 1] = Math.sin(v) * Math.sin(u) * d;
    cloud[i * 3 + 2] = Math.cos(v) * d * 0.6;

    // anel (toro fino) para o fim da página
    const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI * 2;
    const RR = isMobile ? 1.7 : 2.7, rr = 0.08 + Math.random() ** 3 * 0.35;
    ring[i * 3] = (RR + rr * Math.cos(b)) * Math.cos(a);
    ring[i * 3 + 1] = rr * Math.sin(b);
    ring[i * 3 + 2] = (RR + rr * Math.cos(b)) * Math.sin(a);

    rand[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(sphere, 3));
  geo.setAttribute('aFree', new THREE.BufferAttribute(free, 3));
  geo.setAttribute('aCloud', new THREE.BufferAttribute(cloud, 3));
  geo.setAttribute('aRing', new THREE.BufferAttribute(ring, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uSize: { value: isMobile ? 40 : 50 },
    uPixelRatio: { value: pr },
    uMouse: { value: new THREE.Vector2() },
    uOffset: { value: new THREE.Vector2(isMobile ? 0 : 2.0, isMobile ? 0.9 : 0.25) },
    uOpacity: { value: 0 },
    uScroll: { value: 0 },
    uVel: { value: 0 },
    uEnd: { value: 0 },
    uAspect: { value: camera.aspect },
    uCamY: { value: 0 },
    uPos: { value: new THREE.Vector2() },
    uFlow: { value: new THREE.Vector2() },
    uSpread: { value: 1 },
    uFlock: { value: 0 },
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

  // flight: para onde o bando quer ir agora, em coordenadas de tela (-1..1), e o espalhamento
  const state = {
    morph: 0, camY: 0, scroll: 0, end: 0, vel: 0, flock: 0,
    flight: { x: 0.6, y: 0.3, s: 1 },
  };
  const HALF_H = 6 * Math.tan((45 / 2) * Math.PI / 180);
  let vel = 0;
  // centro do bando com inércia (tela) e sua velocidade (mundo)
  const cur = { x: 0.6, y: 0.3, s: 1, init: false };
  const prevW = new THREE.Vector2(), flow = new THREE.Vector2();
  let prevT = 0;

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  const clock = new THREE.Clock();
  // qualidade adaptativa: se os primeiros quadros forem lentos, baixa resolução e partículas
  // (aRand é aleatório, então desenhar menos pontos afina tudo por igual, sem abrir buraco)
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
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    vel += (Math.min(Math.abs(state.vel) / 40, 1) - vel) * 0.06;
    state.vel *= 0.92; // decai sozinho quando o scroll para

    const en = state.end;
    const lookY = (state.camY * 0.6 - 0.2 * state.morph) * (1 - en);
    const fl = state.flight;
    const w = HALF_H * camera.aspect;

    uniforms.uTime.value = t;
    uniforms.uMouse.value.set(mouse.x, mouse.y);
    uniforms.uMorph.value = state.morph;
    uniforms.uVel.value = vel;
    uniforms.uScroll.value = state.scroll;
    uniforms.uEnd.value = en;
    uniforms.uAspect.value = camera.aspect;
    uniforms.uCamY.value = lookY;
    // segue o alvo com inércia (independe do fps) e ainda vagueia um pouco sozinho
    const dt = Math.min(t - prevT, 0.1); prevT = t;
    const k = 1 - Math.exp(-dt * 1.8);
    if (!cur.init) { Object.assign(cur, fl); cur.init = true; }
    cur.x += (fl.x - cur.x) * k;
    cur.y += (fl.y - cur.y) * k;
    cur.s += (fl.s - cur.s) * k;
    const wx = (cur.x + Math.sin(t * 0.21) * 0.05 + Math.sin(t * 0.13 + 2) * 0.03) * w;
    const wy = lookY + (cur.y + Math.sin(t * 0.17 + 1) * 0.05) * HALF_H;
    if (dt > 0) {
      // velocidade em relação à tela (sem o movimento da câmera), suavizada
      const vx = (wx - prevW.x) / dt, vy = (wy - lookY - prevW.y) / dt;
      flow.x += (vx - flow.x) * Math.min(dt * 6, 1);
      flow.y += (vy - flow.y) * Math.min(dt * 6, 1);
    }
    prevW.set(wx, wy - lookY);
    uniforms.uPos.value.set(wx, wy);
    uniforms.uFlow.value.copy(flow);
    uniforms.uSpread.value = cur.s;
    uniforms.uFlock.value = state.flock;

    camera.position.set(mouse.x * 0.25, state.camY * (1 - en) + mouse.y * -0.15, 6);
    camera.lookAt(0, lookY, 0);
    renderer.render(scene, camera);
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
