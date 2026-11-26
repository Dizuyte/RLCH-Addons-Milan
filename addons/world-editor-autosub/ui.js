/* World editor: automatic replacement - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window only (World editor, from the main menu).
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  "use strict";
  // ---------- 2. World editor : joueur "vole" => l'IA bouche le trou ----------
  function rlcRating(ref) {
    try { var v = wPlayerView(ref); return v && v.rating != null ? Number(v.rating) : null; } catch (e) { return null; }
  }
  function rlcPickSub(stolenRef, place, avoid) {
    var placed = wPlacement();
    var target = rlcRating(stolenRef);
    var pool = [];
    (wEd.freeAgents || []).forEach(function (f) { if (f && f.ref) pool.push({ ref: f.ref, rating: f.rating, fa: true }); });
    (wEd.base || []).forEach(function (reg) {
      (reg.teams || []).forEach(function (t) {
        (t.players || []).forEach(function (p) { if (p && p.ref) pool.push({ ref: p.ref, rating: p.rating, fa: false }); });
      });
    });
    var best = null, bestScore = Infinity;
    pool.forEach(function (c) {
      if (placed.has(c.ref) || c.ref === stolenRef || avoid.indexOf(c.ref) >= 0) return;
      var r = c.rating == null ? null : Number(c.rating);
      var score = target == null || r == null ? 50 : Math.abs(r - target) + (r > target ? 0.25 : 0);
      if (!c.fa) score += 0.5; // on prefere un agent libre a un pro sans club
      if (score < bestScore) { bestScore = score; best = c; }
    });
    return best ? best.ref : null;
  }
  try {
    wAssign = function (team, slot, ref) {
      var roster = wRoster(team), current = roster[slot];
      if (current === ref) return;
      var place = wPlacement().get(ref);
      if (place && place.team === team) {
        roster[place.slot] = current; roster[slot] = ref; wSetRoster(team, roster);
        return;
      }
      if (place) {
        var other = wRoster(place.team);
        var sub = rlcPickSub(ref, place, [current]);
        other[place.slot] = sub || current;
        wSetRoster(place.team, other);
        if (sub) {
          try {
            var a = wPlayerView(ref), b = wPlayerView(sub);
            if (a && b) showToast(tl("{player} joins {club}. {sub} replaces him at {other}.", { player: a.name, club: wTeamName(team), sub: b.name, other: wTeamName(place.team) }));
          } catch (e) {}
        }
      }
      roster[slot] = ref;
      wSetRoster(team, roster);
    };
  } catch (e) { console.error("[hub+] world editor", e); }
})();
