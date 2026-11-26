/* RLCS 1v1 & 2v2 - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Main process: 1v1/2v2 titles (real game titles) and your picks. The events themselves come from "RLCS events (shared)".
   No copy, reuse or redistribution without Milan's written permission. */

module.exports = function (hub) {
  // 1v1/2v2 titles: this ran at the end of engine/titles.js in RLC Enhancer
  {
    const module = { exports: hub.titles };
    with (hub.scope("titles")) {
;/* ===== RLC ENHANCER (Claude) : titres 1v1/2v2 + titre cumule de champion du monde ===== */
(function () {
  const MULTI = "multi_worlds";
  // les titres 1v1/2v2 s'appuient sur les vrais titres de Rocket League (couleur et style du jeu)
  // tout titre de champion du monde passe devant un Major (13) ; entre eux : 1v1 < 2v2 < 3v3 (14)
  TIER.rlc1v1_worlds = 13.3;
  TIER.rlc2v2_worlds = 13.6;
  TIER.solo_champion = 13.3;
  TIER.rlc1v1_open = TIER.regional_champion || 4;
  TIER.rlc2v2_open = TIER.regional_champion || 4;
  KINDS.rlc1v1_worlds = { id: () => "RLCS_2026_1v1_World_Champion", text: tm("RLCS {year} 1v1 World Champion") };
  KINDS.rlc2v2_worlds = { id: () => "RLCS_2026_2v2_World_Champion", text: tm("RLCS {year} 2v2 World Champion") };
  KINDS.rlc1v1_open = { id: () => "RLCS_2026_Regional_Champion", text: tm("RLCS {year} 1v1 Regional Champion") };
  KINDS.rlc2v2_open = { id: () => "RLCS_2026_Regional_Champion", text: tm("RLCS {year} 2v2 Regional Champion") };
  // les vrais titres 1v1/2v2 (RLCS 2025/2026) sont tous rangés "solo" par le jeu : on separe 1v1 et 2v2
  function norm(p) {
    const ts = (p && p.titles) || [];
    if (!ts.some((t) => t && t.id && /_(1v1|2v2)_World_Champion$/.test(t.id))) return p;
    return Object.assign({}, p, { titles: ts.map((t) => {
      if (!t || !t.id) return t;
      if (/_2v2_World_Champion$/.test(t.id)) return Object.assign({}, t, { k: "rlc2v2_worlds" });
      if (/_1v1_World_Champion$/.test(t.id)) return Object.assign({}, t, { k: "rlc1v1_worlds" });
      return t;
    }) });
  }
  const prevBest = best;
  best = function (p) { return prevBest.call(this, norm(p)); };
  const prevChoices = choices;
  choices = function (p) { return prevChoices.call(this, norm(p)); };
  const prevChosen = chosen;
  chosen = function (p, sel) { return prevChosen.call(this, norm(p), sel); };
  module.exports.best = best;
  module.exports.choices = choices;
  module.exports.chosen = chosen;
  // titre 1v1/2v2 pour les vainqueurs du mod
  module.exports.giveRlc = function (state, player, kind) {
    if (!player || player.retired || !KINDS[kind]) return false;
    const y = seasonYear(state);
    if (!y) return false;
    return give(player, { k: kind, y });
  };
})();

    }
  }
  const engine = hub.engine;
  hub.action("picks", (picks, state) => ({ rlc: engine.rlcModes.setPicks(state, picks || {}) }));
};
