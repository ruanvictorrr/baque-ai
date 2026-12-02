# zetta.ai — landing page

Site estático (HTML + CSS + JS), sem build. Bibliotecas via CDN: GSAP + ScrollTrigger, Lenis e Three.js.

## Rodar localmente

```bash
python3 -m http.server 5173
```

Abra http://localhost:5173 (precisa de servidor por causa dos módulos ES; abrir o arquivo direto não funciona).

## Antes de publicar

Em `main.js`, no topo, troque os contatos em `CONFIG`: número do WhatsApp, e-mail, Instagram e LinkedIn.

## Identidade provisória

| Papel | Valor |
|---|---|
| Fundo (tinta) | `#07080a` |
| Texto (areia) | `#ece8e1` |
| Destaque (coral, pôr do sol) | `#ff5b2e` |
| Apoio (água) | `#6ee7d8` |
| Títulos | Clash Display |
| Texto | Satoshi |
| Acentos | Instrument Serif itálico |
| Dados | JetBrains Mono |

Tudo está em variáveis CSS no topo de `styles.css`; trocar a identidade depois é mexer ali.

## Estrutura

- `index.html` — conteúdo e seções
- `styles.css` — visual e responsivo
- `main.js` — preloader, scroll suave, animações, cursor, menu
- `webgl.js` — esfera de partículas do hero que vira um "mar de dados" com o scroll
