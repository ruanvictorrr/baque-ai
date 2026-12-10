// Fonte única da estrutura dos 3 cortes: lida pelo filme (browser) e pela batida (tools/beat.cjs).
// Tudo em batidas de baque virado a 96 BPM.
(function (root) {
  const BPM = 96;
  const VERSIONS = {
    apresentacao: {
      orient: "land", audio: true,
      scenes: [
        ["pulse", 8], ["headline", 10], ["chat", 11], ["n8n", 10], ["dash", 10],
        ["site", 6], ["geo", 10], ["baque", 9], ["map", 8], ["end", 10, { cta: true }],
      ],
    },
    hero: {
      orient: "land", audio: false,
      scenes: [["pulse", 4], ["chat", 8, { short: true }], ["n8n", 10], ["end", 5]],
    },
    reels: {
      orient: "port", audio: true,
      scenes: [["chat", 11, { cold: true }], ["n8n", 10], ["geo", 10], ["end", 10, { cta: true }]],
    },
  };
  // Golpes de alfaia da cena de abertura (o ponto pulsa exatamente neles).
  const pulseHits = (n) => (n >= 8 ? [0, 2, 4, 5.5, 6, 7, 7.5] : [0, 1.5, 2, 3, 3.5]);
  const duration = (v) => VERSIONS[v].scenes.reduce((s, sc) => s + sc[1], 0) * (60 / BPM);
  const out = { BPM, BEAT: 60 / BPM, VERSIONS, pulseHits, duration };
  if (typeof module !== "undefined") module.exports = out;
  else root.BAQUE = out;
})(this);
