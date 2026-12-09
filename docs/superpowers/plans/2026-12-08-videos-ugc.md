# Vídeos UGC — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** mostrar o serviço de vídeos UGC feitos com IA na landing page: card 06 no carrossel, seção `#ugc`, ticker, menus e FAQ.

**Arquitetura:** só HTML/CSS/JS estático. Reaproveitar as classes já existentes (`.svc`, `.section-head`, `.eyebrow`, `.shell/.core`, `.reveal`, `data-split`, `.qa`). A seção nova copia a estrutura de blocos de `.seo` com prefixo `ugc__`. O mockup do celular é HTML/CSS animado, pensado pra ser trocado por `<video>` depois.

**Stack:** HTML, CSS (tokens no `:root`), GSAP/ScrollTrigger e Lenis via CDN. Sem build e sem suíte de testes. A verificação é feita no navegador, servindo o site com `python3 -m http.server 5173` e checando com Playwright (DOM + screenshot).

**Spec:** `docs/superpowers/specs/2026-12-08-videos-ugc-design.md`

## Restrições globais

- O texto fala que os vídeos são feitos com avatares e vozes de IA e que eles vêm sinalizados como tal. "Criadores reais" aparece só como "em breve".
- Nada de prazo em dias, preço ou rosto realista no mockup.
- Tom do site: "a gente", português claro, frases curtas.
- `prefers-reduced-motion`: a regra global em `styles.css:687` já zera as animações. Não criar animação em JS fora do esquema de `reduce` (`main.js:15`).
- Cache: a versão `?v=` de `styles.css` e `main.js` vira `2026120802` (`index.html:18` e `:621`).
- Commits em português, no padrão Conventional Commits, na branch `feat/videos-ugc`.

## Pontos de atenção na revisão

1. Celular (≤900px): o card 06 e a seção `#ugc` não podem estourar a largura (`document.documentElement.scrollWidth === innerWidth`).
2. O carrossel pinado calcula a distância pelo número de cards. Com 6 cards, o último precisa ficar totalmente visível no fim do pin e a barra de progresso tem que chegar ao fim.
3. O link "ver como funciona →" dentro do card pinado precisa rolar até `#ugc` (com Lenis ativo).
4. Animações da seção nova pausam fora da tela: incluir `.ugc` no IntersectionObserver (`main.js:254`).
5. Com movimento reduzido, a legenda do mockup aparece inteira, não pela metade.

---

### Tarefa 1: Card 06 no carrossel + ticker

**Arquivos:**
- Modificar: `index.html` (ticker em ~119-128; cards em `.services__track`, depois do card 05 "Sistemas sob medida")
- Modificar: `styles.css` (bloco novo `.vis-ugc` depois dos outros `.vis-*`)

**Interfaces:**
- Produz: `<article class="svc">` com `.svc__num` "06 / 06", `h3` "Vídeos UGC com IA", 4 tags (Anúncios, Reels &amp; TikTok, Depoimentos, Página de produto) e o link `<a class="svc__more" href="#ugc">ver como funciona →</a>` dentro de `.svc__info`. Visual: `.svc__visual.vis-ugc` contendo `.phone` > (`.phone__avatar`, `.phone__caption` com palavras em `<span style="--d:N">`, `.phone__bar`, `.phone__actions`) e um `.float-badge` com o texto "Feito com IA".

- [ ] **Passo 1:** Renumerar `.svc__num` de "0X / 05" para "0X / 06" nos 5 cards e acrescentar o card 06 conforme a interface acima. O avatar é abstrato (círculo com gradiente nos tokens de acento).
- [ ] **Passo 2:** Acrescentar `<span>Vídeos UGC</span><b>✦</b>` depois de "Sistemas sob medida" nas duas `.ticker__row`.
- [ ] **Passo 3:** Fazer o CSS de `.vis-ugc`: celular com proporção 9:16 e altura até ~300px. As palavras da legenda acendem em sequência com `animation-delay: calc(var(--d) * .12s)` só quando `.svc.is-active` (mesmo padrão de `.cal__grid` em `styles.css:425`). A barra de progresso enche em loop. `.svc__more` usa a cor de acento e sublinha no hover.
- [ ] **Passo 4: Verificar.** Servir o site e, no Playwright, conferir: `document.querySelectorAll('.svc').length === 6`, o último `.svc__num` é "06 / 06" e `.ticker__row` contém "Vídeos UGC". Rolar até o fim do pin de `.services` e tirar screenshot em 1440×900 e em 390×844: o card 06 aparece inteiro e a barra de progresso está cheia.
- [ ] **Passo 5: Commit.** `git commit -m "feat: adiciona card de vídeos ugc nos serviços"`

### Tarefa 2: Seção `#ugc` + menus

**Arquivos:**
- Modificar: `index.html` (seção nova depois do `</section>` de `.seo`; menu desktop ~50, menu mobile ~66-76, rodapé ~607)
- Modificar: `styles.css` (bloco `.ugc` depois do bloco `.seo`)
- Modificar: `main.js:254` (incluir `.ugc` no observer) e `main.js:136-142` (parada das partículas)

**Interfaces:**
- Consome: o link `href="#ugc"` da Tarefa 1.
- Produz: `<section class="ugc" id="ugc">`.

- [ ] **Passo 1:** Escrever a seção, com os blocos na ordem do spec:
  - `.section-head`: eyebrow "Vídeos UGC"; título `Gente <em class="serif-accent">falando</em> do seu produto`, ou equivalente com acento serif; e `.ugc__lead` explicando que UGC é o vídeo no estilo de quem usa o produto e grava no celular.
  - `.ugc__why` com 3 pontos numerados: parece conteúdo, não propaganda; formato nativo do feed; várias versões pra testar no anúncio.
  - `.ugc__formats` com 4 cards `shell`: Depoimento, Review, Unboxing/demonstração, "3 motivos pra…".
  - `.ugc__how` com 4 passos: Briefing → Roteiro → Avatar e voz → Ajustes e entrega.
  - `.ugc__note`, uma linha: feito com avatares e vozes de IA, sinalizados como conteúdo gerado por IA; em breve, também com criadores reais.
- [ ] **Passo 2:** Fazer o CSS reaproveitando as medidas de `.seo` (padding, `h3`, grids). Em ≤900px, os grids viram 1 coluna, como `.seo__pair`.
- [ ] **Passo 3:** Menus. Desktop: `<a href="#ugc">Vídeos UGC</a>` depois de "SEO & GEO". Mobile: o novo item vira "03" e os seguintes passam a ir de 04 a 10. Rodapé: incluir o link depois de "SEO & GEO".
- [ ] **Passo 4:** Em `main.js`, acrescentar `.ugc` ao seletor da linha 254. Nos `stops`, acrescentar uma parada para `.ugc` depois de `.services`, nas duas listas: mobile `['.ugc', 0, 0.6, 0.7]` e desktop `['.ugc', -0.62, 0.4, 0.9]`, ficando do lado oposto ao do texto.
- [ ] **Passo 5: Verificar.** No Playwright: clicar em "ver como funciona →" no card 06 deixa `#ugc` no topo da janela. `#ugc .reveal` chega a opacidade 1 depois de rolar. Em 390×844 vale `scrollWidth === innerWidth` com a seção na tela. O console não tem erros. Tirar screenshot da seção nas duas larguras.
- [ ] **Passo 6: Commit.** `git commit -m "feat: adiciona seção de vídeos ugc com ia"`

### Tarefa 3: FAQ + cache + checagem final

**Arquivos:**
- Modificar: `index.html` (`.faq__list`, depois de "Qual a diferença entre SEO e GEO?"; `?v=` nas linhas 18 e 621)

- [ ] **Passo 1:** Acrescentar duas `<details class="qa reveal">`:
  - "O que é vídeo UGC?" — vídeo curto e vertical no estilo de quem usa o produto e grava no celular; funciona em anúncio, Reels/TikTok e página de produto.
  - "Os vídeos são com pessoas de verdade?" — por enquanto são avatares e vozes gerados por IA, sinalizados como conteúdo de IA nas plataformas; em breve, também com criadores reais.
- [ ] **Passo 2:** Trocar os dois `?v=2026120801` por `?v=2026120802`.
- [ ] **Passo 3: Verificar.** Abrir as duas perguntas novas (clicar no `summary`) e confirmar que o texto aparece. Recarregar com `emulateMedia({ reducedMotion: 'reduce' })` e conferir que a legenda do card 06 está inteira e que a seção `#ugc` está visível. O console não tem erros.
- [ ] **Passo 4: Commit.** `git commit -m "feat: adiciona perguntas sobre vídeos ugc no faq"`

### Tarefa 4: Integrar na develop

- [ ] `git checkout develop && git merge --no-ff feat/videos-ugc -m "Merge branch 'feat/videos-ugc' into develop" && git branch -d feat/videos-ugc`. Sem push (não foi pedido).
