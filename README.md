# baque.ai — landing page

Site estático (HTML + CSS + JS), sem build. Bibliotecas via CDN: GSAP + ScrollTrigger, Lenis e Three.js.

## Rodar localmente

```bash
python3 -m http.server 5173
```

Abra http://localhost:5173 (precisa de servidor por causa dos módulos ES; abrir o arquivo direto não funciona).

## Antes de publicar

Em `main.js`, no topo, troque os contatos em `CONFIG`: número do WhatsApp, e-mail, Instagram e LinkedIn.

## Identidade visual

| Papel | Valor |
|---|---|
| Fundo (Deep Dark) | `#17252a` |
| Texto (Pure White) | `#feffff` |
| Destaque (Fresh Teal) | `#3aafa9` |
| Apoio (Soft Mint) | `#def2f1` |
| Institucional (Deep Teal) | `#2b7a78` |
| Títulos | Clash Display |
| Texto | Satoshi |
| Acentos | Instrument Serif itálico |
| Dados | JetBrains Mono |

As cores ficam centralizadas como tokens no `:root` de `styles.css`.

Tudo está em variáveis CSS no topo de `styles.css`; trocar a identidade depois é mexer ali.

## Estrutura

- `index.html` — conteúdo e seções
- `styles.css` — visual e responsivo
- `main.js` — preloader, scroll suave, animações, cursor, menu
- `webgl.js` — esfera de partículas do hero que vira um "mar de dados" com o scroll

## Cache dos arquivos

O GitHub Pages deixa `styles.css` e `main.js` em cache por 10 minutos. Para o navegador não misturar HTML novo com CSS antigo, os links levam `?v=AAAAMMDDNN` em `index.html` (CSS e JS) e em `main.js` (import do `webgl.js`). Ao publicar uma mudança nesses arquivos, aumente esse número nos três lugares.
