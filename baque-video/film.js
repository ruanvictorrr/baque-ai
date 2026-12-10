// baque.ai — filme institucional. Um ponto verde-água nunca sai de cena:
// ele pulsa na alfaia, vira cada produto e volta a ser ponto. Tudo no compasso de 96 BPM.
(function () {
  const { BEAT, VERSIONS, pulseHits, duration } = window.BAQUE;
  const B = (n) => n * BEAT;
  const TEAL = "#3aafa9", CARD = "#1c3035";
  const EDGE = "inset 0 0 0 1px rgba(254,255,255,0.12)", NOEDGE = "inset 0 0 0 0px rgba(254,255,255,0)";

  let root, dot, A, port, K; // K: escala dos cartões no vertical (celular pede cartão maior)

  function el(tag, cls, html, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    (parent || root).appendChild(e);
    return e;
  }
  // posiciona pelo centro, em coordenadas relativas ao centro do quadro
  const place = (e, x, y) => gsap.set(e, { xPercent: -50, yPercent: -50, x, y });

  // ---- tipografia em fenda --------------------------------------------------
  function lines(parent, arr) {
    return arr.map((h) => el("span", "", h, el("span", "line", null, parent)));
  }
  function rise(tl, spans, t, stagger = 0.07) {
    tl.fromTo(spans, { yPercent: 115 }, { yPercent: 0, duration: 0.95, ease: "expo.out", stagger }, t);
  }
  function sink(tl, spans, t) {
    tl.to(spans, { yPercent: -115, duration: 0.5, ease: "power3.in", stagger: 0.035 }, t);
  }
  function caption(tl, t, end, kicker, arr, at) {
    const c = el("div", "cap");
    const k = lines(el("div", "k", null, c), ["✦ " + kicker]);
    const h = lines(el("h2", "", null, c), arr);
    rise(tl, k, t);
    if (at) h.forEach((s, i) => rise(tl, [s], at[i])); // linhas que entram no tempo do conteúdo
    else rise(tl, h, t + 0.08);
    sink(tl, k.concat(h), end - 0.75);
    life(tl, c, Math.min(t, ...(at || [t])), end);
  }

  // elemento só existe durante a própria cena (texto escondido em fenda não conta como presente)
  function life(tl, e, t1, t2) {
    gsap.set(e, { visibility: "hidden" });
    tl.set(e, { visibility: "visible" }, t1).set(e, { visibility: "hidden" }, t2);
  }

  // ---- o ponto ------------------------------------------------------------------
  function morph(tl, t, w, h, r, x, y, dur = 0.9, k = K) {
    tl.to(dot, { width: w, height: h, borderRadius: r + "px", backgroundColor: CARD, boxShadow: EDGE,
      x, y, scale: k, duration: dur, ease: "expo.inOut" }, t);
  }
  function home(tl, t, dur = 0.8) {
    tl.to(dot, { width: 22, height: 22, borderRadius: "11px", backgroundColor: TEAL, boxShadow: NOEDGE,
      x: 0, y: 0, scale: 1, opacity: 1, duration: dur, ease: "expo.inOut" }, t);
  }
  function hit(tl, t, x = 0, y = 0, big = 1, gap = 1) {
    tl.to(dot, { scale: 1 + 0.9 * big, duration: 0.07, ease: "power3.out" }, t)
      .to(dot, { scale: 1, duration: Math.min(0.55, gap - 0.08), ease: "expo.out" }, t + 0.07);
    const r = el("div", "ring abs");
    place(r, x, y);
    tl.set(r, { opacity: 0.9, scale: 1 }, t).to(r, { scale: 7 + 5 * big, opacity: 0, duration: 1.2, ease: "expo.out" }, t);
  }
  function card(cls, x, y, k = K) {
    const c = el("div", "card abs " + cls);
    place(c, x, y);
    gsap.set(c, { scale: k });
    return c;
  }
  const show = (tl, c, t) => tl.set(c, { opacity: 1 }, t);
  function hideIn(tl, items, t) {
    tl.to(items, { opacity: 0, y: "-=14", duration: 0.28, ease: "power3.in", stagger: 0.02 }, t);
  }

  // ---- cenas (todas começam e terminam com o ponto no centro) ---------------------
  const S = {};

  S.pulse = (tl, t0, n) => {
    const hs = pulseHits(n);
    hs.forEach((h, i) => hit(tl, t0 + B(h), 0, 0, i === 0 ? 1.2 : 0.7, i + 1 < hs.length ? B(hs[i + 1] - h) : 1));
  };

  S.headline = (tl, t0, n, o, end) => {
    const box = el("div", "abs");
    Object.assign(box.style, port
      ? { left: "90px", top: "640px", right: "90px" }
      : { left: "150px", top: "300px", width: "1500px" });
    const kick = el("div", "", null, box);
    Object.assign(kick.style, { font: "500 var(--hud)/1 var(--f-mono)", letterSpacing: "0.16em",
      color: "var(--muted)", paddingLeft: "40px", marginBottom: "46px" });
    const k = lines(kick, ["ESTÚDIO DE TECNOLOGIA · RECIFE &amp; RMR"]);
    const h1 = el("h1", "", null, box);
    Object.assign(h1.style, { font: `500 ${port ? 96 : 150}px/0.96 var(--f-display)`, letterSpacing: "-0.045em" });
    const h = lines(h1, port
      ? ["Tecnologia", "de gente grande", "pro <em>seu negócio</em>", "local."]
      : ["Tecnologia de", "gente grande pro", "<em>seu negócio</em> local."]);
    const sub = el("p", "", null, box);
    Object.assign(sub.style, { font: `500 ${port ? 30 : 30}px/1.4 var(--f-body)`, color: "var(--muted)", marginTop: "44px", maxWidth: "760px" });
    const s = lines(sub, ["Sites, dashboards, automações e chatbots.", "Feito em Recife, pra quem faz Recife acontecer."]);

    // o ponto vira o marcador da linha de cima
    const dx = (port ? 90 : 150) + 11 - (port ? 540 : 960);
    const dy = (port ? 640 : 300) + 9 - (port ? 960 : 540);
    tl.to(dot, { x: dx, y: dy, scale: 0.55, duration: 0.8, ease: "expo.inOut" }, t0);
    rise(tl, k, t0 + 0.55);
    rise(tl, h, t0 + B(1), 0.11);
    rise(tl, s, t0 + B(4), 0.08);
    sink(tl, k.concat(h, s), end - 1.05);
    life(tl, box, t0, end);
    home(tl, end - 0.75, 0.75);
  };

  S.chat = (tl, t0, n, o, end) => {
    const cold = o.cold, short = o.short;
    const c = card("chat", A.x, A.y);
    const head = el("div", "head", '<div class="av">Z</div><div><div class="nm">Atendimento</div><div class="on">● ONLINE AGORA</div></div>', c);
    const script = [
      ["me", "Oi! Vocês abrem domingo?"],
      ["bot", "Abrimos sim! Das 10h às 22h. Quer que eu reserve uma mesa?"],
      ["me", "Quero, pra 4 pessoas às 20h"],
      ["bot", "Pronto! Mesa pra 4 reservada, domingo às 20h ✔"],
    ].slice(0, short ? 2 : 4);
    const beats = cold ? [0, 1, 2, 3.5, 4.5, 5.5] : short ? [1.8, 2.6, 3.4] : [1.75, 2.5, 3.25, 4.5, 5.25, 6];
    const items = [head];
    let bi = 0;
    script.forEach(([who, txt]) => {
      if (who === "bot") {
        const ty = el("div", "typing", "<i></i><i></i><i></i>", c);
        const tt = t0 + B(beats[bi++]);
        tl.set(ty, { display: "flex", height: 58, opacity: 1 }, tt)
          .to(ty.children, { y: -7, duration: 0.16, ease: "power3.out", stagger: 0.08, yoyo: true, repeat: 1 }, tt + 0.05)
          .set(ty, { display: "none", height: 0, opacity: 0 }, t0 + B(beats[bi]));
      }
      const m = el("div", "msg " + who, txt, c);
      items.push(m);
      const tm = t0 + B(beats[bi++]);
      if (cold && tm === t0) gsap.set(m, { opacity: 1 });
      else tl.fromTo(m, { opacity: 0, y: 18, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, tm);
    });

    if (cold) {
      // abre já no meio da conversa: o gancho é a própria pergunta do cliente
      gsap.set(dot, { width: 560, height: 680, borderRadius: "44px", backgroundColor: CARD, boxShadow: EDGE, x: A.x, y: A.y, scale: K });
      gsap.set(c, { opacity: 1 });
    } else {
      morph(tl, t0, 560, 680, 44, A.x, A.y);
      show(tl, c, t0 + 0.55);
      tl.from(head.children, { y: 16, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.06 }, t0 + 0.55);
    }
    caption(tl, t0 + (cold ? 0.35 : 0.3), end, "Chatbots &amp; IA", ["Atende enquanto", "<em>você trabalha.</em>"]);
    hideIn(tl, items, end - 1.05);
    tl.set(c, { opacity: 0 }, end - 0.75);
    home(tl, end - 0.85, 0.85);
  };

  S.n8n = (tl, t0, n, o, end) => {
    const offs = port ? [-420, -140, 140, 420] : [-345, -115, 115, 345];
    const P = offs.map((d) => (port ? { x: A.x - 120, y: A.y + d } : { x: A.x + d, y: A.y - 20 }));
    const spec = [["◆", "NOVO PEDIDO"], ["n8n", "N8N"], ["▦", "PLANILHA"], ["◉", "WHATSAPP"]];
    const half = port ? 75 : 65;
    const wires = [];
    for (let i = 0; i < 3; i++) {
      const w = el("div", "wire abs", "<i></i>");
      const len = (port ? P[i + 1].y - P[i].y : P[i + 1].x - P[i].x) - 2 * half;
      if (port) { w.style.width = "2px"; w.style.height = len + "px"; place(w, P[i].x, (P[i].y + P[i + 1].y) / 2); }
      else { w.style.height = "2px"; w.style.width = len + "px"; place(w, (P[i].x + P[i + 1].x) / 2, P[i].y); }
      wires.push(w);
    }
    const nodes = spec.map(([ic, lb], i) => {
      const nd = el("div", "node abs" + (i === 1 ? " core" : ""), `${ic}<span class="lb">${lb}</span>`);
      gsap.set(nd, { xPercent: -50, yPercent: -50, x: A.x, y: A.y, scale: 0.2 });
      return nd;
    });

    tl.to(dot, { x: A.x, y: A.y, duration: 0.6, ease: "power3.inOut" }, t0);
    hit(tl, t0 + B(1), A.x, A.y, 0.8);
    nodes.forEach((nd, i) =>
      tl.to(nd, { x: P[i].x, y: P[i].y, scale: 1, opacity: 1, duration: 0.9, ease: "expo.out" }, t0 + B(1) + i * 0.05));
    tl.to(dot, { x: P[0].x, y: P[0].y, duration: 0.7, ease: "expo.out" }, t0 + B(1));
    tl.from(wires, { opacity: 0, duration: 0.3, ease: "power3.out", stagger: 0.06 }, t0 + B(2));

    // o pedido viaja: o ponto anda pelo fio e acende cada nó na batida
    const steps = [3, 4, 5, 6];
    steps.forEach((b, i) => {
      const t = t0 + B(b);
      if (i > 0) {
        tl.to(dot, { x: P[i].x, y: P[i].y, duration: B(0.8), ease: "power3.inOut" }, t - B(0.8));
        tl.to(wires[i - 1].firstChild, { scaleX: 1, scaleY: 1, duration: B(0.8), ease: "power3.inOut" }, t - B(0.8));
      }
      tl.to(nodes[i], { borderColor: TEAL, duration: 0.3, ease: "power3.out" }, t);
      tl.to(nodes[i], { scale: 1.1, duration: 0.07, ease: "power3.out" }, t).to(nodes[i], { scale: 1, duration: 0.5, ease: "expo.out" }, t + 0.07);
    });
    caption(tl, t0 + B(3), end, "Automações N8N",
      ["Pedido chega.", "Planilha atualiza.", "<em>Cliente recebe.</em>"],
      [t0 + B(3), t0 + B(4.6), t0 + B(6)]);

    const out = end - 1.35;
    nodes.forEach((nd, i) =>
      tl.to(nd, { x: P[3].x, y: P[3].y, scale: 0.2, opacity: 0, duration: 0.5, ease: "power3.in" }, out + (3 - i) * 0.05));
    tl.to(wires, { opacity: 0, duration: 0.3, ease: "power3.in" }, out);
    home(tl, end - 0.8, 0.8);
  };

  S.dash = (tl, t0, n, o, end) => {
    const c = card("dash", A.x, A.y);
    c.innerHTML = `<div class="row">
        <div><div class="lbl">FATURAMENTO</div><div class="big" id="fat">R$ 0</div><span class="up">▲ 18%</span></div>
        <div><div class="lbl">PEDIDOS</div><div class="mid" id="ped">0</div><span class="up">▲ 9%</span></div>
      </div><div class="bars">${"<i></i>".repeat(7)}</div>`;
    const fat = c.querySelector("#fat"), ped = c.querySelector("#ped");
    const ups = c.querySelectorAll(".up"), bars = c.querySelectorAll(".bars i");
    const H = [0.34, 0.5, 0.42, 0.63, 0.56, 0.8, 1];

    morph(tl, t0, 660, 540, 36, A.x, A.y);
    show(tl, c, t0 + 0.55);
    tl.from(c.querySelectorAll(".lbl, .big, .mid"), { y: 16, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 }, t0 + 0.55);
    const num = { v: 0 };
    tl.to(num, { v: 1, duration: B(4), ease: "power3.out", onUpdate: () => {
      fat.textContent = "R$ " + Math.round(48920 * num.v).toLocaleString("pt-BR");
      ped.textContent = Math.round(312 * num.v);
    } }, t0 + B(1.5));
    bars.forEach((b, i) => tl.fromTo(b, { scaleY: 0 }, { scaleY: H[i], duration: 0.75, ease: "expo.out" }, t0 + B(2 + i * 0.5)));
    tl.from(ups, { y: 10, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.08 }, t0 + B(5.5));
    caption(tl, t0 + 0.3, end, "Dashboards de gestão", ["Abriu o painel,", "<em>sabe como está.</em>"]);

    tl.to(bars, { scaleY: 0, duration: 0.4, ease: "power3.in", stagger: 0.025 }, end - 1.2);
    hideIn(tl, c.querySelectorAll(".row > div"), end - 1.05);
    tl.set(c, { opacity: 0 }, end - 0.75);
    home(tl, end - 0.85, 0.85);
  };

  S.site = (tl, t0, n, o, end) => {
    const C = 2 * Math.PI * 74;
    const c = card("site", A.x, A.y);
    c.innerHTML = `<div class="bar"><i></i><i></i><i></i><div class="url"></div></div>
      <div class="body">
        <div class="sk" style="width:58%;height:40px;background:var(--mint)"></div>
        <div class="sk" style="width:46%;height:40px;background:var(--mint);margin-bottom:30px"></div>
        <div class="sk" style="width:52%"></div><div class="sk" style="width:40%"></div>
        <div class="sk" style="width:30%;height:52px;border-radius:26px;background:var(--teal);margin-top:28px"></div>
        <div class="lh"><svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="74" fill="none" stroke="rgba(254,255,255,.1)" stroke-width="8"/>
          <circle id="arc" cx="85" cy="85" r="74" fill="none" stroke="#3aafa9" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>
          <b id="lhn">0</b><small>LIGHTHOUSE</small></div>
      </div>`;
    const url = c.querySelector(".url"), arc = c.querySelector("#arc"), lhn = c.querySelector("#lhn");
    "seunegocio.com.br".split("").forEach((ch) => el("span", "", ch, url));

    morph(tl, t0, 660, 440, 28, A.x, A.y);
    show(tl, c, t0 + 0.55);
    [...url.children].forEach((s, i) => { gsap.set(s, { opacity: 0 }); tl.set(s, { opacity: 1 }, t0 + B(1) + i * 0.045); });
    tl.from(c.querySelectorAll(".sk"), { scaleX: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 }, t0 + B(1.3));
    tl.to(arc, { attr: { "stroke-dashoffset": C * 0.02 }, duration: B(2.5), ease: "power3.out" }, t0 + B(2));
    const lh = { v: 0 };
    tl.to(lh, { v: 98, duration: B(2.5), ease: "power3.out", onUpdate: () => (lhn.textContent = Math.round(lh.v)) }, t0 + B(2));
    caption(tl, t0 + 0.3, end, "Sites que vendem", ["Rápido, bonito", "<em>e achado no Google.</em>"]);

    hideIn(tl, c.querySelectorAll(".bar, .body"), end - 1.05);
    tl.set(c, { opacity: 0 }, end - 0.75);
    home(tl, end - 0.85, 0.85);
  };

  S.geo = (tl, t0, n, o, end) => {
    const sy = A.y + (port ? -260 : -150);
    const q = "clínica de fisioterapia em Olinda";
    const s = card("search", A.x, sy, 1);
    s.innerHTML = '<span class="g">⌕</span><span class="q"></span><i class="caret"></i>';
    const qs = s.querySelector(".q"), caret = s.querySelector(".caret");
    const chars = q.split("").map((ch) => el("span", "", ch === " " ? "&nbsp;" : ch, qs));
    const ans = el("div", "answer abs");
    gsap.set(ans, { xPercent: -50, x: A.x, y: sy + 80, clipPath: "inset(0% 0% 100% 0% round 32px)" });
    ans.style.top = "50%";
    ans.innerHTML = '<span class="spark">✦</span>Uma opção bem avaliada é a <mark>Sua Clínica</mark>, em Casa Caiada: atende pelo plano, abre aos sábados e tem nota 4,9.<br><span class="src">seunegocio.com.br</span>';
    life(tl, ans, t0, end);
    const mark = ans.querySelector("mark"), src = ans.querySelector(".src");

    morph(tl, t0, port ? 900 : 760, 96, 48, A.x, sy, 0.9, 1);
    show(tl, s, t0 + 0.6);
    chars.forEach((ch, i) => { gsap.set(ch, { opacity: 0 }); tl.set(ch, { opacity: 1 }, t0 + B(1.2) + i * ((B(4) - B(1.2)) / chars.length)); });
    for (let b = 1; b < 9; b++) tl.set(caret, { opacity: b % 2 }, t0 + B(b));
    tl.to(ans, { clipPath: "inset(0% 0% 0% 0% round 32px)", duration: 1, ease: "expo.out" }, t0 + B(5));
    tl.from(ans.querySelector(".spark"), { scale: 0, duration: 0.7, ease: "expo.out" }, t0 + B(5));
    tl.to(mark, { "--u": 1, duration: 0.7, ease: "expo.out" }, t0 + B(6.5));
    tl.from(src, { y: 10, opacity: 0, duration: 0.6, ease: "expo.out" }, t0 + B(7));
    caption(tl, t0 + 0.3, end, "SEO &amp; GEO", ["Ser a resposta", "<em>da IA.</em>"]);

    tl.to(ans, { clipPath: "inset(0% 0% 100% 0% round 32px)", duration: 0.55, ease: "power3.in" }, end - 1.3);
    hideIn(tl, s.children, end - 1.05);
    tl.set(s, { opacity: 0 }, end - 0.75);
    home(tl, end - 0.85, 0.85);
  };

  S.baque = (tl, t0, n, o, end) => {
    const d = el("div", "dict");
    const w = lines(el("div", "w", null, d), ["baque"]);
    const ph = lines(el("div", "ph", null, d), ["ba·que · substantivo masculino"]);
    const df = lines(el("div", "df", null, d), ["Impacto forte e repentino."]);
    const df2 = lines(el("div", "df2", null, d), ["O que a gente quer causar no seu negócio."]);
    // a batida mais forte do filme: o ponto inunda a tela
    tl.to(dot, { scale: 110, duration: 0.8, ease: "expo.out" }, t0);
    tl.to(".hud, .hud b", { color: "rgba(23,37,42,0.75)", duration: 0.3, ease: "power3.out" }, t0 + 0.1);
    tl.to(".hud", { color: "rgba(254,255,255,0.62)", duration: 0.4, ease: "power3.out" }, end - 0.6);
    tl.to(".hud b", { color: TEAL, duration: 0.4, ease: "power3.out" }, end - 0.6);
    rise(tl, w, t0 + B(0.6));
    rise(tl, ph, t0 + B(1.6));
    rise(tl, df, t0 + B(2.6));
    rise(tl, df2, t0 + B(3.6));
    sink(tl, w.concat(ph, df, df2), end - 1.4);
    life(tl, d, t0, end);
    tl.to(dot, { scale: 1, duration: 0.9, ease: "expo.inOut" }, end - 0.95);
  };

  S.map = (tl, t0, n, o, end) => {
    const RMR = [["Recife", -8.063, -34.871], ["Olinda", -8.009, -34.855], ["Jaboatão", -8.113, -35.015],
      ["Paulista", -7.94, -34.873], ["Camaragibe", -8.021, -34.981], ["Cabo", -8.287, -35.035],
      ["Abreu e Lima", -7.9, -34.898], ["Igarassu", -7.834, -34.906], ["S. Lourenço", -8.002, -35.018],
      ["Ipojuca", -8.398, -35.063], ["Moreno", -8.118, -35.092], ["Itamaracá", -7.746, -34.826],
      ["Itapissuma", -7.776, -34.892], ["Araçoiaba", -7.79, -35.09], ["Goiana", -7.56, -35.002]];
    const k = port ? 1250 : 1120, mLat = -7.979, mLon = -34.959;
    const pos = RMR.map(([nm, la, lo]) => ({ nm, x: A.x + (lo - mLon) * k, y: A.y - (la - mLat) * k }));
    const R = pos[0];
    const rest = pos.slice(1).sort((a, b) => Math.hypot(a.x - R.x, a.y - R.y) - Math.hypot(b.x - R.x, b.y - R.y));
    const mz = el("div", "mz", "MARCO ZERO · 8°03′S 34°52′O");
    gsap.set(mz, { left: "50%", top: "50%", x: R.x + 26, y: R.y - 10 });

    tl.to(dot, { x: R.x, y: R.y, duration: 0.8, ease: "expo.inOut" }, t0);
    tl.from(mz, { opacity: 0, x: "-=12", duration: 0.6, ease: "expo.out" }, t0 + B(1));
    const pts = [], sps = [];
    rest.forEach((p, i) => {
      const t = t0 + B(1.6 + i * 0.3);
      const sp = el("div", "spoke");
      const len = Math.hypot(p.x - R.x, p.y - R.y);
      gsap.set(sp, { left: "50%", top: "50%", x: R.x, y: R.y, width: len, rotation: Math.atan2(p.y - R.y, p.x - R.x) * 180 / Math.PI, scaleX: 0 });
      const c = el("div", "city", `<span>${p.nm}</span>`);
      gsap.set(c, { left: "50%", top: "50%", xPercent: -50, yPercent: -50, x: p.x, y: p.y, scale: 0 });
      tl.to(sp, { scaleX: 1, duration: 0.5, ease: "power3.out" }, t);
      tl.to(c, { scale: 1, duration: 0.55, ease: "expo.out" }, t + 0.22);
      pts.push(c); sps.push(sp);
    });
    caption(tl, t0 + 0.3, end, "Onde atuamos", ["Do Marco Zero", "<em>pra toda a RMR.</em>"]);

    const out = end - 1.25;
    tl.to(sps, { scaleX: 0, duration: 0.45, ease: "power3.in" }, out);
    tl.to(pts, { x: R.x, y: R.y, scale: 0, duration: 0.5, ease: "power3.in", stagger: 0.015 }, out);
    tl.to(mz, { opacity: 0, duration: 0.25, ease: "power3.in" }, out);
    life(tl, [mz, ...pts, ...sps], t0, end);
    home(tl, end - 0.8, 0.8);
  };

  S.end = (tl, t0, n, o, end) => {
    const L = el("div", "word l", "baque"), Rw = el("div", "word r", "ai");
    const fs = port ? 190 : 230, by = Math.round(fs * 0.25), sx = Math.round(fs * 1.04);
    L.style.right = `calc(50% + 22px + ${-sx}px)`;
    Rw.style.left = `calc(50% + 22px + ${sx}px)`;
    gsap.set(L, { clipPath: "inset(0% 0% 0% 100%)", x: 40 });
    gsap.set(Rw, { clipPath: "inset(0% 100% 0% 0%)", x: -40 });
    tl.to(dot, { x: sx, y: by, scale: 1.35, duration: 0.7, ease: "expo.inOut" }, t0);
    const tw = t0 + B(1);
    tl.to(dot, { scale: 2.4, duration: 0.07, ease: "power3.out" }, tw).to(dot, { scale: 1.35, duration: 0.6, ease: "expo.out" }, tw + 0.07);
    tl.to(L, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 1.1, ease: "expo.out" }, tw);
    tl.to(Rw, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 1.1, ease: "expo.out" }, tw);
    const parts = [];
    if (o.cta) {
      const tag = el("div", "tag");
      const q = lines(el("div", "q", null, tag), ["Bora colocar seu negócio no automático?"]);
      const cta = el("div", "cta", "Chamar no WhatsApp <i>↗</i>", tag);
      rise(tl, q, t0 + B(3));
      tl.fromTo(cta, { clipPath: "inset(0% 50% 0% 50% round 999px)" }, { clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 0.9, ease: "expo.out" }, t0 + B(4.5));
      tl.to(cta, { clipPath: "inset(0% 50% 0% 50% round 999px)", duration: 0.45, ease: "power3.in" }, end - 1.5);
      sink(tl, q, end - 1.55);
      life(tl, tag, t0, end);
    }
    // a assinatura se recolhe para dentro do ponto: o último quadro é igual ao primeiro
    const back = end - 1.1;
    tl.to(L, { clipPath: "inset(0% 0% 0% 100%)", x: 40, duration: 0.6, ease: "power3.in" }, back);
    tl.to(Rw, { clipPath: "inset(0% 100% 0% 0%)", x: -40, duration: 0.6, ease: "power3.in" }, back);
    home(tl, end - 0.6, 0.6);
    life(tl, [L, Rw], t0, end);
  };

  // ---- montagem ---------------------------------------------------------------------
  window.BAQUE.build = function (version) {
    const V = VERSIONS[version];
    const total = duration(version);
    root = document.getElementById("root");
    port = V.orient === "port";
    root.classList.add(V.orient);
    A = port ? { x: 0, y: 200 } : { x: 330, y: 0 };
    K = port ? 1.45 : 1;
    if (Math.abs(parseFloat(root.dataset.duration) - total) > 0.01)
      console.error(`data-duration deveria ser ${total}`);

    // HUD
    el("div", "hud tl", "<b>baque</b>.ai");
    const coords = el("div", "hud tr", "");
    el("div", "hud bl", "Recife · PE");
    const tc = el("div", "hud br", "00:00:00");
    const prog = el("div", "", "<i></i>");
    prog.id = "progress";

    dot = el("div", "abs");
    dot.id = "dot";
    gsap.set(dot, { xPercent: -50, yPercent: -50, x: 0, y: 0, borderRadius: "11px", boxShadow: NOEDGE });

    const tl = gsap.timeline({ paused: true });
    "8°03′S  34°52′O".split("").forEach((ch, i) => {
      const s = el("span", "", ch === " " ? "&nbsp;" : ch, coords);
      gsap.set(s, { opacity: 0 });
      tl.set(s, { opacity: 1 }, 0.3 + i * 0.04);
    });
    const clock = { t: 0 };
    tl.to(clock, { t: total, duration: total, ease: "none", onUpdate: () => {
      const f = Math.floor(clock.t * 30);
      tc.textContent = [Math.floor(f / 1800), Math.floor(f / 30) % 60, f % 30].map((x) => String(x).padStart(2, "0")).join(":");
    } }, 0);
    tl.fromTo(prog.firstChild, { scaleX: 0 }, { scaleX: 1, duration: total, ease: "none" }, 0);

    let t = 0;
    V.scenes.forEach(([name, n, o]) => {
      S[name](tl, t, n, o || {}, t + B(n));
      t += B(n);
    });
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = tl;
    tl.seek(0);
  };
})();
