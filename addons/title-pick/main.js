/* In-game title pick - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3: choose which title each player of your club (and your own player) shows above his
   car in Rocket League. The game builds those lines with titles.matchLines (engine.matchTitleLines calls it when a
   match starts): we let it build them, then swap the line of every player who has a picked title. */
"use strict";

module.exports = function (hub) {
  const engine = hub.engine, titles = hub.titles;
  if (!titles || typeof titles.matchLines !== "function" || typeof titles.choices !== "function") {
    throw new Error("the game's titles module was not found (engine/titles.js)");
  }

  // picks live in the save: { playerId: title key }. Saves from RLC Enhancer keep theirs (state.rlcTitlePicks).
  function picks(state) {
    const d = hub.data(state);
    if (!d.picks) d.picks = Object.assign({}, state.rlcTitlePicks || {});
    return d.picks;
  }
  const mine = (state, p) => !!p && (p.isUser || p.id === state.userPlayerId || p.teamId === state.userTeamId);

  // Rocket League lines: "key<TAB>title id<TAB>text". The game's own line for that player gives us its key.
  hub.wrap(titles, () => {
    const prev = titles.matchLines;
    titles.matchLines = function (state, list, look) {
      const lines = prev.apply(this, arguments);
      try {
        if (!state || !Array.isArray(lines) || typeof look !== "function") return lines;
        const pk = picks(state);
        for (const id of list || []) {
          const p = look(state, id);
          if (!p || !pk[p.id] || !mine(state, p)) continue;
          const t = titles.chosen(p, pk[p.id]);
          if (!t || !t.id) continue;
          const one = prev.call(this, state, [id], look)[0];
          const key = one ? String(one).split("\t")[0] : p.isUser ? "@you" : titles.keyOf ? titles.keyOf(p.name) : null;
          if (!key) continue;
          const line = key + "\t" + t.id + "\t" + (t.text || "");
          const at = lines.findIndex((l) => typeof l === "string" && l.split("\t")[0] === key);
          if (at >= 0) lines[at] = line; else lines.push(line);
        }
      } catch (e) { hub.log("matchLines: " + e.message); }
      return lines;
    };
  });

  // what the player card shows: for each player of the club (and your own player), his titles and the pick
  function view(state) {
    const team = engine.teamById(state, state.userTeamId) || { playerIds: [] };
    const pk = picks(state), out = {};
    const ids = (team.playerIds || []).slice();
    if (state.userPlayerId != null && !ids.includes(state.userPlayerId)) ids.push(state.userPlayerId);
    for (const id of ids) {
      const p = engine.playerById(state, id);
      if (!p) continue;
      const list = titles.choices(p) || [];
      const auto = titles.chosen(p, null); // what the game shows without a pick
      out[id] = { pick: pk[id] || null, auto: auto ? auto.display || auto.text : null, autoId: auto ? auto.id || "" : "",
        choices: list.map((x) => ({ key: x.key, display: x.display || x.text, year: x.year, id: x.id || "" })) };
    }
    return out;
  }
  hub.onSnapshot((snap, state) => {
    try { snap.hubTitles = view(state); } catch (e) { hub.log("view: " + e.message); }
  });

  hub.action("pick", (q, state) => {
    q = q || {};
    const p = engine.playerById(state, Number(q.playerId));
    if (!p || !mine(state, p)) return { ok: false };
    const pk = picks(state);
    const ok = q.key && (titles.choices(p) || []).some((x) => x.key === q.key);
    if (ok) pk[p.id] = q.key; else delete pk[p.id];
    return { ok: true, pick: pk[p.id] || null };
  });
};
