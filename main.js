// ============================================================
// baque.ai — interações e coreografia
// ============================================================

// ---- Contatos (troque pelos dados reais) ----
const CONFIG = {
  whatsapp: '5581900000000', // DDI + DDD + número, só dígitos
  whatsappMsg: 'Oi, Baque! Vim pelo site e quero conversar sobre uma solução para o meu negócio.',
  email: 'contato@baque.ai',
  instagram: 'https://www.instagram.com/baque.ai',
  linkedin: 'https://linkedin.com/',
};

const { gsap, ScrollTrigger, Lenis } = window;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// ---- links de contato ----
const wa = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappMsg)}`;
$$('.js-whatsapp').forEach((a) => (a.href = wa));
$$('.js-email').forEach((a) => (a.href = `mailto:${CONFIG.email}`));
$$('.js-email-label').forEach((el) => (el.textContent = CONFIG.email));
$$('.js-insta').forEach((a) => (a.href = CONFIG.instagram));
$$('.js-linkedin').forEach((a) => (a.href = CONFIG.linkedin));
$$('.js-year').forEach((el) => (el.textContent = new Date().getFullYear()));

// ---- fallback sem GSAP (CDN fora) ----
if (!gsap || !ScrollTrigger) {
  document.body.classList.remove('is-loading');
  $('.loader')?.remove();
  $$('.reveal, .line__in, .msg').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
  throw new Error('GSAP indisponível — modo estático');
}

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'expo.out' });

// ---- Smooth scroll ----
// ---- Modo leve: navegador sem aceleração de GPU (ex.: Chrome com "aceleração de hardware" desligada).
// Nesse caso tudo é desenhado pelo processador, então cortamos os efeitos caros.
const gpu = (() => {
  try {
    const c = document.createElement('canvas').getContext('webgl2');
    if (!c) return { webgl2: false, software: true };
    const ext = c.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
    return { webgl2: true, software: /swiftshader|llvmpipe|software|basic render/i.test(name), name };
  } catch { return { webgl2: false, software: true }; }
})();
const lite = gpu.software || new URLSearchParams(location.search).has('lite');
if (lite) document.documentElement.classList.add('lite');

let lenis = null;
if (Lenis && !reduce && !lite) {
  lenis = new Lenis({ duration: 1.25, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

// ---- Split helpers ----
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          const inner = document.createElement('span');
          inner.textContent = p;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(el);
  return $$('.w > span', el);
}

function splitPlain(el, cls) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="${cls}">${w}</span>`).join(' ');
  return $$('.' + cls, el);
}

// ---- WebGL ----
// Carrega em paralelo (não trava o resto da página). Three.js exige WebGL2;
// sem ele (ex.: aceleração de hardware desligada no navegador), entra o orbe em CSS.
let gl = null;
let introDone = false;
const canvas = $('.webgl');
const hasWebGL2 = gpu.webgl2 && !lite;
const useFallback = () => { document.documentElement.classList.add('no-webgl'); canvas.style.display = 'none'; };
if (!hasWebGL2) useFallback();
else import('./webgl.js?v=2026120302')
  .then((mod) => { gl = mod.createScene(canvas); setupGL(); })
  .catch((e) => { console.warn('WebGL indisponível', e); useFallback(); });

function setupGL() {
  if (introDone || reduce) gsap.to(gl.uniforms.uOpacity, { value: 1, duration: 2, ease: 'power2.out' });
  gsap.to(gl.state, {
    morph: 1, camY: -0.4, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', endTrigger: '.manifesto', end: 'center center', scrub: 1.2 },
  });
  // depois do manifesto as partículas seguem até o fim, mais discretas para não brigar com o texto
  gsap.fromTo(canvas, { opacity: 1 }, {
    opacity: 0.55, ease: 'none',
    scrollTrigger: { trigger: '.manifesto', start: '55% center', end: 'bottom top', scrub: true },
  });
  // do fim do manifesto até o rodapé: as partículas soltas sobem com o scroll (parallax)
  gsap.to(gl.state, {
    scroll: 1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto', start: 'bottom bottom', endTrigger: 'body', end: 'bottom bottom', scrub: 1.5 },
  });
  // seção final: as partículas se juntam num anel e voltam a brilhar
  gsap.to(gl.state, {
    end: 1, ease: 'none',
    scrollTrigger: { trigger: '.cta', start: 'top 85%', end: 'center center', scrub: 1.5 },
  });
  gsap.fromTo(canvas, { opacity: 0.55 }, {
    opacity: 0.8, ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: '.cta', start: 'top 85%', end: 'center center', scrub: true },
  });
  // depois da explosão, metade das partículas voa em bando pelos espaços livres de cada seção.
  // [seção, x, y, espalhamento] — x/y em coordenadas de tela (-1 a 1).
  const isMobile = window.matchMedia('(max-width: 900px)').matches;
  const stops = isMobile ? [
    ['.manifesto', 0, -0.65, 0.6], ['.services', 0, 0.55, 0.7], ['.ugc', 0, 0.6, 0.7], ['.why', 0, 0.6, 0.7], ['.process', 0, 0.6, 0.7],
    ['.segments', 0, 0.6, 0.7], ['.where', 0, 0.6, 0.6], ['.faq', 0, 0.6, 0.6],
  ] : [
    ['.manifesto', 0.72, -0.62, 0.7], ['.services', 0.62, 0.42, 0.9], ['.ugc', -0.62, 0.4, 0.9], ['.why', 0.62, 0.4, 1.0], ['.process', 0.6, 0.05, 1.1],
    ['.segments', -0.62, 0.38, 0.9], ['.where', -0.03, -0.6, 0.55], ['.faq', 0.8, 0.4, 0.75],
  ];
  let marks = [];
  const measure = () => {
    marks = stops.map(([sel, x, y, sp]) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { at: r.top + scrollY + Math.min(r.height, innerHeight) / 2 - innerHeight / 2, x, y, s: sp };
    }).filter(Boolean);
  };
  // caminho contínuo (Catmull-Rom) passando pelo espaço livre de cada seção: o bando passeia
  // sem parar entre elas; a inércia e a cauda ficam por conta do webgl.js
  const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  const follow = () => {
    if (!marks.length) return;
    const y = scrollY, n = marks.length;
    let i = 0, f = 0;
    if (y <= marks[0].at) { i = 0; f = 0; }
    else if (y >= marks[n - 1].at) { i = n - 1; f = 0; }
    else {
      while (i < n - 2 && y >= marks[i + 1].at) i++;
      f = (y - marks[i].at) / (marks[i + 1].at - marks[i].at);
      f -= Math.sin(f * Math.PI * 2) / (Math.PI * 2) * 0.6; // desacelera perto de cada espaço livre, sem parar
    }
    const m = (j) => marks[Math.max(0, Math.min(n - 1, j))];
    const p0 = m(i - 1), p1 = m(i), p2 = m(i + 1), p3 = m(i + 2);
    Object.assign(gl.state.flight, {
      x: cr(p0.x, p1.x, p2.x, p3.x, f),
      y: cr(p0.y, p1.y, p2.y, p3.y, f),
      s: p1.s + (p2.s - p1.s) * f,
    });
  };
  ScrollTrigger.addEventListener('refresh', () => { measure(); follow(); });
  ScrollTrigger.create({ onUpdate: follow });
  measure(); follow();
  gsap.to(gl.state, {
    flock: 1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'top 30%', scrub: 1.5 },
  });

  // scroll rápido deixa um rastro nas partículas soltas
  if (lenis) lenis.on('scroll', (l) => { gl.state.vel = l.velocity; });
  else ScrollTrigger.create({ onUpdate: (st) => { gl.state.vel = st.getVelocity() / 60; } });
  document.addEventListener('visibilitychange', () => gl.setRunning(!document.hidden));
  ScrollTrigger.refresh();
}

// ============================================================
// Preloader → intro
// ============================================================
function intro() {
  const tl = gsap.timeline();
  const count = $('.loader__count');
  const obj = { v: 0 };

  tl.to('.loader__word span', { y: 0, duration: 1.1, stagger: 0.05, ease: 'expo.out' })
    .to(obj, {
      v: 100, duration: 1.6, ease: 'power2.inOut',
      onUpdate: () => (count.textContent = String(Math.round(obj.v)).padStart(3, '0')),
    }, 0.2)
    .to('.loader__bar span', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0.2)
    .to('.loader__word span', { y: '-110%', duration: 0.8, stagger: 0.03, ease: 'expo.in' }, '+=0.1')
    .to('.loader__meta, .loader__bar', { opacity: 0, duration: 0.4 }, '<')
    .to('.loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.25')
    .add(() => {
      $('.loader')?.remove();
      document.body.classList.remove('is-loading');
      lenis?.start();
    })
    .to('.hero__title .line__in', {
      y: 0, duration: 1.5, stagger: 0.1, ease: 'expo.out',
      onComplete: () => $$('.hero__title .line').forEach((l) => l.classList.add('is-revealed')),
    }, '-=0.6')
    .from('.nav', { y: -80, opacity: 0, duration: 1.2, clearProps: 'transform,opacity' }, '<0.2')
    .from('.hero__top > *, .hero__lead, .hero__actions > *, .hero__scroll', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08 }, '<0.3');

  tl.add(() => {
    introDone = true;
    if (gl) gsap.to(gl.uniforms.uOpacity, { value: 1, duration: 2.4, ease: 'power2.out' });
  }, '-=1.6');
  return tl;
}

if (reduce) {
  $('.loader')?.remove();
  document.body.classList.remove('is-loading');
  gsap.set('.hero__title .line__in, .loader__word span', { y: 0 });
} else {
  // espera as fontes pra não haver "pulo" de layout
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1800))]).then(intro);
}

// ============================================================
// Scroll choreography
// ============================================================

// Hero: título sobe e desfoca ao rolar
gsap.to('.hero__title', {
  yPercent: -18, opacity: 0.15, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
});
gsap.to('.hero__bottom, .hero__top', {
  y: -60, opacity: 0, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: '20% top', end: '80% top', scrub: true },
});

// (WebGL: ver setupGL() acima)

// Pausa animações CSS infinitas de seções fora da tela
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting));
}, { rootMargin: '100px 0px' });
$$('.hero, .ticker, .services, .seo, .ugc, .why, .segments, .where').forEach((el) => io.observe(el));

// Manifesto: palavras acendem com o scroll
const mWords = splitPlain($('[data-words]'), 'mw');
gsap.to(mWords, {
  opacity: 1, stagger: 0.1, ease: 'none',
  scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
});

// Títulos com split por palavra
$$('[data-split]').forEach((el) => {
  const words = splitWords(el);
  gsap.set(words, { yPercent: 110 });
  gsap.to(words, {
    yPercent: 0, duration: 1.3, stagger: 0.06, ease: 'expo.out',
    onComplete: () => el.classList.add('is-revealed'),
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  });
});

// Reveals genéricos
ScrollTrigger.batch('.reveal', {
  start: 'top 88%', once: true,
  onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out' }),
});

// ---- Serviços: scroll horizontal ----
const svcs = $$('.svc');
const played = new Set();
function activate(i) {
  svcs.forEach((s, k) => s.classList.toggle('is-active', k === i));
  if (played.has(i)) return;
  played.add(i);
  const s = svcs[i];
  if (s.querySelector('.vis-site')) {
    gsap.timeline()
      .from(s.querySelectorAll('.sk'), { scaleX: 0, opacity: 0, duration: 1, stagger: 0.08 })
      .to(s.querySelector('.browser__cursor'), { opacity: 1, duration: 0.3 }, 0.4)
      .fromTo(s.querySelector('.browser__cursor'), { x: 120, y: 60 }, { x: 0, y: -55, duration: 1.4, ease: 'power3.inOut' }, 0.4)
      .to(s.querySelector('.sk--btn'), { scale: 0.92, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' }, '>-0.1')
      .from(s.querySelector('.float-badge'), { y: 20, opacity: 0, duration: 1 }, 0.6);
  }
  if (s.querySelector('.vis-dash')) {
    // revela com clip-path: stroke-dasharray quebra no Safari com vector-effect non-scaling-stroke
    const chart = s.querySelector('.dash__chart svg');
    gsap.timeline()
      .fromTo(chart, { clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% 0% -10% 0)', duration: 2, ease: 'power3.inOut' })
      .from(s.querySelector('.dash__area'), { opacity: 0, duration: 1.5 }, 0.6)
      .to(s.querySelectorAll('.dash__bars i'), { scaleY: 1, duration: 1.2, stagger: 0.06 }, 0.2);
    s.querySelectorAll('[data-count]').forEach(countUp);
  }
  if (s.querySelector('.vis-flow')) {
    gsap.from(s.querySelectorAll('.node'), { scale: 0.4, opacity: 0, duration: 1, stagger: 0.1, ease: 'back.out(1.6)' });
  }
  if (s.querySelector('.vis-chat')) {
    gsap.to(s.querySelectorAll('.msg'), { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.9, ease: 'back.out(1.4)' });
  }
}

const mm = gsap.matchMedia();
mm.add('(min-width: 901px)', () => {
  const track = $('.services__track');
  const dist = () => track.scrollWidth - window.innerWidth;
  const tween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '.services', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
      onUpdate: (self) => {
        gsap.set('.services__progress span', { scaleX: self.progress });
        activate(Math.min(svcs.length - 1, Math.round(self.progress * (svcs.length - 1))));
      },
      onEnter: () => activate(0),
    },
  });
  // leve parallax no visual de cada card
  svcs.forEach((s) => {
    gsap.fromTo(s.querySelector('.svc__visual > *'), { xPercent: 12 }, {
      xPercent: -6, ease: 'none',
      scrollTrigger: { trigger: s, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
    });
  });
});
mm.add('(max-width: 900px)', () => {
  svcs.forEach((s, i) => {
    ScrollTrigger.create({ trigger: s, start: 'top 70%', once: true, onEnter: () => { played.delete(i); activate(i); s.classList.add('is-active'); } });
    gsap.from(s, { y: 60, opacity: 0, duration: 1.2, scrollTrigger: { trigger: s, start: 'top 90%', once: true } });
  });
});

// ---- Contadores ----
function countUp(el) {
  const end = +el.dataset.count;
  const prefix = el.dataset.prefix || '';
  const o = { v: 0 };
  gsap.to(o, {
    v: end, duration: 2.2, ease: 'power3.out',
    onUpdate: () => (el.textContent = prefix + Math.round(o.v).toLocaleString('pt-BR')),
  });
}
$$('.bento [data-count]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => countUp(el) }));

// Sparkline
const spark = $('.spark svg');
if (spark) {
  gsap.fromTo(spark, { clipPath: 'inset(-20% 100% -20% 0)' }, {
    clipPath: 'inset(-20% 0% -20% 0)', duration: 2.2, ease: 'power3.inOut', scrollTrigger: { trigger: '.spark', start: 'top 85%', once: true },
  });
}

// ---- Processo: linha desenha com o scroll ----
gsap.to('.process__line span', {
  scaleY: 1, ease: 'none',
  scrollTrigger: { trigger: '.process__list', start: 'top 65%', end: 'bottom 65%', scrub: true },
});
$$('.step').forEach((step) => {
  ScrollTrigger.create({
    trigger: step, start: 'top 65%', end: 'bottom 65%',
    onToggle: (self) => gsap.to(step.querySelector('.step__n'), {
      backgroundColor: self.isActive ? '#3aafa9' : '#17252a', color: self.isActive ? '#17252a' : '#3aafa9', duration: 0.6,
    }),
  });
});

// ---- Cidades acendem ----
$$('.cities li').forEach((li) => {
  ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 38%', toggleClass: 'is-lit' });
});
gsap.from('.where__map', { scale: 0.85, opacity: 0, duration: 1.6, scrollTrigger: { trigger: '.where__map', start: 'top 85%', once: true } });

// ---- CTA e rodapé ----
gsap.fromTo('.cta__glow', { scale: 0.6, opacity: 0 }, {
  scale: 1.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'center center', scrub: true },
});
gsap.from('.cta__lead, .cta__actions', { y: 40, opacity: 0, duration: 1.2, stagger: 0.12, scrollTrigger: { trigger: '.cta__lead', start: 'top 90%', once: true } });
gsap.fromTo('.footer__word', { yPercent: 40 }, {
  yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
});

// ============================================================
// Nav, menu, âncoras
// ============================================================
const nav = $('.nav');
let lastY = 0;
const onScroll = (y) => {
  if (document.body.classList.contains('menu-open')) return;
  nav.classList.toggle('is-hidden', y > lastY && y > 300);
  lastY = y;
};
if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });

const burger = $('.burger');
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  $('.menu').setAttribute('aria-hidden', !open);
  open ? lenis?.stop() : lenis?.start();
}
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));

$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 && id !== '#') return;
    const target = id === '#' ? null : $(id);
    if (!target && id !== '#top') return;
    e.preventDefault();
    setMenu(false);
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.6, offset: 0 });
    else (target || document.body).scrollIntoView({ behavior: 'smooth' });
  });
});

// ============================================================
// FAQ com altura animada
// ============================================================
$$('.qa').forEach((d) => {
  const sum = d.querySelector('summary');
  const body = d.querySelector('.qa__a');
  sum.addEventListener('click', (e) => {
    e.preventDefault();
    if (d.open) {
      gsap.to(body, { height: 0, duration: 0.6, ease: 'expo.inOut', onComplete: () => { d.open = false; ScrollTrigger.refresh(); } });
    } else {
      d.open = true;
      gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.8, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
    }
  });
});

// ============================================================
// Cursor + magnetismo (só desktop)
// ============================================================
if (finePointer && !reduce) {
  document.body.classList.add('has-cursor');
  const cur = $('.cursor');
  const label = $('.cursor__label');
  const dot = $('.cursor__dot'), ring = $('.cursor__ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, summary, [data-cursor], .chips__row span, .cities li');
    if (!t) return;
    if (t.dataset.cursor) { label.textContent = t.dataset.cursor; cur.classList.add('is-label'); }
    else cur.classList.add('is-hover');
  });
  document.addEventListener('pointerout', (e) => {
    const t = e.target.closest('a, button, summary, [data-cursor], .chips__row span, .cities li');
    if (!t || t.contains(e.relatedTarget)) return;
    cur.classList.remove('is-hover', 'is-label');
  });

  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
