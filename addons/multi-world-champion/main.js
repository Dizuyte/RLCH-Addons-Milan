/* Multiple World Champion title - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Main process: the "Nx RLCS World Champion" title (this ran at the end of engine/titles.js).
   No copy, reuse or redistribution without Milan's written permission. */

module.exports = function (hub) {
  const module = { exports: hub.titles };
  with (hub.scope("titles")) {
(function () {
  const MULTI = "multi_worlds";
  TIER[MULTI] = 15; // above a single World Champion title
  // nombre de titres de champion du monde 3v3 (vrais titres de la carriere des pros compris)
  function worldTitles(p) {
    const seen = new Map();
    for (const t of (p && p.titles) || []) {
      if (!t || t.k !== "worlds_champion") continue;
      const key = t.id ? "id:" + t.id : "y:" + t.y;
      if (!seen.has(key)) seen.set(key, t);
    }
    return Array.from(seen.values());
  }
  function multiOf(p) {
    const w = worldTitles(p);
    if (w.length < 2) return null;
    const last = w.slice().sort((a, b) => (b.y || 0) - (a.y || 0))[0];
    const d = describe(last);
    const n = w.length;
    return { key: "k:" + MULTI + ":" + n, id: (d && d.id) || "RLCS_2026_World_Champion", text: n + "x RLCS World Champion",
      display: tl("{n}x RLCS World Champion", { n }), kind: MULTI, year: last && last.y, n };
  }
  const prevBest = best;
  best = function (p) { return multiOf(p) || prevBest.call(this, p); };
  const prevChoices = choices;
  choices = function (p) { const out = prevChoices.call(this, p); const m = multiOf(p); return m ? [m].concat(out) : out; };
  const prevChosen = chosen;
  chosen = function (p, sel) {
    const m = multiOf(p);
    if (m && (!sel || String(sel).indexOf("k:" + MULTI) === 0)) return m;
    return prevChosen.call(this, p, sel);
  };
  module.exports.best = best;
  module.exports.choices = choices;
  module.exports.chosen = chosen;
})();
  }
};
