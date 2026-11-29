/* 1v1 & 2v2 titles - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   The game's own 1v1/2v2 (RL Career Hub 0.2.0-beta.34+) only count their wins in the stats: here the winners also get
   a title above their car, the same real Rocket League titles as "RLCS 1v1 & 2v2". Manager and player careers.
   No copy, reuse or redistribution without Milan's written permission. */

module.exports = function (hub) {
  let giveDuel = null;
  // the titles (same kinds and ranks as "RLCS 1v1 & 2v2": both addons can be on, nothing is given twice)
  {
    const module = { exports: hub.titles };
    with (hub.scope("titles")) {
(function () {
  TIER.rlc1v1_worlds = 13.3;
  TIER.rlc2v2_worlds = 13.6;
  TIER.rlc1v1_open = TIER.regional_champion || 4;
  TIER.rlc2v2_open = TIER.regional_champion || 4;
  KINDS.rlc1v1_worlds = { id: () => "RLCS_2026_1v1_World_Champion", text: tm("RLCS {year} 1v1 World Champion") };
  KINDS.rlc2v2_worlds = { id: () => "RLCS_2026_2v2_World_Champion", text: tm("RLCS {year} 2v2 World Champion") };
  KINDS.rlc1v1_open = { id: () => "RLCS_2026_Regional_Champion", text: tm("RLCS {year} 1v1 Regional Champion") };
  KINDS.rlc2v2_open = { id: () => "RLCS_2026_Regional_Champion", text: tm("RLCS {year} 2v2 Regional Champion") };
  // the real 1v1/2v2 titles of the pros are all "solo" for the game: 1v1 and 2v2 are told apart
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
  // one title for one player: mode 1 or 2, kind "finals" (World Championship) or "open" (regional), year
  giveDuel = function (player, mode, kind, year) {
    const k = "rlc" + (mode === 1 ? "1v1" : "2v2") + "_" + (kind === "finals" ? "worlds" : "open");
    if (!player || !KINDS[k] || !year) return false;
    return give(player, { k, y: year });
  };
})();
    }
  }

  const engine = hub.engine;
  const yearOf = (state, season) => {
    let y = null;
    try { y = hub.titles.seasonYear(state); } catch (e) {}
    if (!y) return null;
    return season != null && state.season != null ? y - (state.season - season) : y;
  };
  // every 1v1/2v2 win the game keeps (player.duels.titles) gets its title; also gives the wins from before the addon
  function catchUp(state) {
    if (!state || !Array.isArray(state.players) || !giveDuel) return 0;
    let n = 0;
    for (const p of state.players) {
      const won = p && p.duels && Array.isArray(p.duels.titles) ? p.duels.titles : null;
      if (!won || !won.length) continue;
      for (const t of won) {
        if (!t || (t.mode !== 1 && t.mode !== 2)) continue;
        if (giveDuel(p, t.mode, t.kind, yearOf(state, t.season))) n++;
      }
    }
    return n;
  }
  // an event of the game's 1v1/2v2 is over: its winners get their title right away
  hub.replace("league", "finishDuel", (prev) => function (state) {
    const out = prev.apply(this, arguments);
    try { const n = catchUp(state); if (n) hub.log(n + " 1v1/2v2 title(s) given"); } catch (e) { hub.log("titles: " + e.message); }
    return out;
  });
  // a save made before the addon was added gets the titles of the 1v1/2v2 it already won
  hub.onSnapshot((_snap, state) => {
    try { const n = catchUp(state); if (n) hub.log(n + " older 1v1/2v2 title(s) given"); } catch (e) {}
  });
};
