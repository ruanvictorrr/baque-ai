# Vídeos UGC no site — design

Data: 2026-12-08 · Tamanho: mudança pequena (só conteúdo e visual da landing page)

## Intenção

A baque passa a oferecer vídeos UGC para clientes: vídeos curtos, verticais, no estilo "pessoa comum
falando do produto pro celular", pra anúncio, Reels/TikTok e página de produto. No primeiro momento são
**feitos com IA (avatar e voz gerados)**. Criadores e atores reais virão depois. O site precisa mostrar o
serviço novo e explicar o que é, porque boa parte do público (pequeno negócio de Recife e RMR) não conhece
o termo.

## Objetivos

- O UGC aparece na lista de serviços ("O que a gente constrói"), junto dos outros.
- Uma seção própria explica o que é, pra que serve, quais formatos e como funciona.
- O texto fala em IA com honestidade e deixa espaço pra "gente de verdade" depois, sem prometer isso agora.

## Fora do escopo

- Vídeo de exemplo real (ainda não existe). O visual é uma animação em HTML/CSS que pode ser trocada por
  `<video>` depois.
- Preço, prazo em dias e página separada.
- Produzir os vídeos (ferramentas de geração ficam pra outra conversa).

## Anti-objetivos

- Parecer que os avatares são pessoas reais ou depoimentos de clientes reais. Isso seria enganoso, e Meta
  e TikTok exigem identificar conteúdo gerado por IA.
- Quebrar o ritmo visual do site: o UGC tem que parecer da mesma família que os outros cards e que a seção
  de SEO/GEO.

## Abordagens consideradas

| | Abordagem | Troca |
|---|---|---|
| A | Só um 6º card no carrossel | Barato e consistente, mas não tem espaço pra explicar um serviço novo |
| B | Só uma seção própria | Explica bem, mas o UGC some da lista de serviços |
| **C** | **Card + seção própria** (escolhida) | Um pouco mais de trabalho. Aparece na lista e tem espaço pra se explicar, e no futuro dá pra acrescentar "criadores reais" como um bloco novo na seção |

O Ruan escolheu a C.

## O que muda

1. **Card 06 no carrossel `#solucoes`** — "Vídeos UGC com IA". O visual é um celular na vertical com um
   "vídeo" animado: avatar, legenda surgindo palavra por palavra, barra de progresso e ícones de curtir e
   comentar. Tags: Anúncios, Reels & TikTok, Depoimentos, Página de produto. Tem um link "ver como
   funciona →" que aponta para `#ugc`. A numeração dos cards passa de "0X / 05" para "0X / 06".
2. **Seção `#ugc`**, logo depois de `#seo`, seguindo a mesma estrutura de blocos da seção de SEO:
   - cabeçalho: eyebrow "Vídeos UGC", título com acento serif, um parágrafo explicando o que é UGC;
   - "Por que funciona": 3 pontos (parece conteúdo de gente, não propaganda; formato nativo do feed;
     dá pra testar várias versões do mesmo anúncio);
   - "Formatos": depoimento, review, unboxing/demonstração, "3 motivos pra...";
   - "Como funciona": 4 passos (briefing e produto → roteiro → avatar e voz → ajustes e entrega);
   - uma linha honesta: feito com avatares e vozes de IA, sinalizado como tal; "em breve, também com
     criadores reais".
3. **Ticker**: entra "Vídeos UGC" nas duas linhas.
4. **Menu** (desktop e mobile): entra o link "Vídeos UGC" → `#ugc`, depois de "SEO & GEO". A numeração do
   menu mobile é ajustada.
5. **FAQ**: duas perguntas novas: "O que é vídeo UGC?" e "Os vídeos são com pessoas de verdade?" (a
   resposta é: por enquanto avatares e vozes de IA, identificados como tal, e criadores reais em breve).

## Restrições

- Site estático, sem build: HTML em `index.html`, estilos em `styles.css` com os tokens do `:root`,
  animações em `main.js` (GSAP/ScrollTrigger, classes `reveal` e `data-split` já existentes).
- Respeitar `prefers-reduced-motion` como o resto do site.
- Atualizar a versão dos arquivos CSS/JS (query string) por causa do cache, como no commit `d73f913`.
- Git: branch `feat/videos-ugc` saindo da `develop` **depois** que `feat/secao-seo-geo` for integrada,
  porque as duas mexem no menu, no FAQ e no mesmo trecho do `index.html`.

## Decisões minhas (podem ser corrigidas)

- A seção fica depois de SEO/GEO, agrupando os serviços explicados em detalhe antes do "Por que a baque".
- Não cito prazo em dias nem preço.
- O avatar do mockup é uma ilustração abstrata (silhueta/gradiente), não um rosto realista, pra não
  sugerir pessoa real.
- Os textos finais ficam a cargo de quem implementa, no tom do site ("a gente", português claro, toques
  de Recife), seguindo os pontos acima.
