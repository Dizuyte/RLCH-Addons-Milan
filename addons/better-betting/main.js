/* Better betting - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Main process: combos (accumulators) on the game's book, and bets on the 1v1 / 2v2 / EWC matches of the
   "RLCS 1v1 & 2v2" and "Esports World Cup" addons.
   No copy, reuse or redistribution without Milan's written permission. */

module.exports = function (hub) {
  const L = hub.engine;
  const g = (name) => hub.get("league", name);
  const MAX_LEGS = 10, MAX_ODDS = 1000, MARGIN = 1.06;

  const tl = (k, v) => { try { return g("tl")(k, v); } catch (e) { return k; } };
  const money = (state, v) => { try { return g("fmtMoney")(v); } catch (e) { return "$" + Math.round(v); } };
  const teamName = (state, id) => ((L.teamById(state, id) || {}).name) || "?";

  // ---------- modded matches (rlc-events) ----------
  function poissonPmf(l, k) { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; }
  // chance that side A wins one game, then a best-of series (same match engine as rlc-events)
  function seriesProb(state, idsA, idsB, bo) {
    let p = 0.5;
    try {
      const simCars = g("simCars"), simModel = g("simModel");
      const rt = simModel.rates(simCars(state, idsA, null), simCars(state, idsB, null));
      const pa = [], pb = [];
      for (let k = 0; k <= 15; k++) { pa.push(poissonPmf(rt.home, k)); pb.push(poissonPmf(rt.away, k)); }
      let win = 0, tie = 0;
      for (let i = 0; i <= 15; i++) for (let j = 0; j <= 15; j++) { if (i > j) win += pa[i] * pb[j]; else if (i === j) tie += pa[i] * pb[j]; }
      const share = typeof rt.share === "number" ? rt.share : 0.5;
      p = (win + tie * share) / Math.max(1e-9, win + tie + (1 - win - tie));
    } catch (e) { p = 0.5; }
    p = Math.max(0.01, Math.min(0.99, p));
    const need = Math.ceil((bo || 5) / 2);
    let s = 0, c = 1;
    for (let k = 0; k < need; k++) { if (k > 0) c = (c * (need - 1 + k)) / k; s += c * Math.pow(p, need) * Math.pow(1 - p, k); }
    return Math.max(0.01, Math.min(0.99, s));
  }
  const price = (p) => Math.round(Math.max(1.01, Math.min(50, 1 / (p * MARGIN))) * 100) / 100;
  function roundLabelOf(reg, r) {
    const ph = reg.phases && reg.phases[r];
    if (ph) return tl(ph.name, { n: ph.n });
    const left = Math.pow(2, (reg.R || 1) - r);
    return tl(left === 2 ? "Final" : left === 4 ? "Semi-finals" : left === 8 ? "Quarter-finals" : left >= 32 ? "Round of 32" : "Round of 16");
  }
  function moddedCards(state) {
    const m = state && state.rlcModes;
    if (!m || !Array.isArray(m.events)) return [];
    const out = [];
    for (const ev of m.events) {
      if (!ev || ev.stage !== "live" || !ev.regions) continue;
      for (const key of Object.keys(ev.regions)) {
        if (key !== "world" && key !== state.userRegion) continue; // your region + the world events, like the game's own book
        const reg = ev.regions[key];
        if (!reg || reg.done || !Array.isArray(reg.rounds)) continue;
        reg.rounds.forEach((ms, r) => (ms || []).forEach((mt, i) => {
          if (!mt || mt.played || mt.bye || mt.a == null || mt.b == null || mt.a < 0 || mt.b < 0) return;
          const A = reg.field[mt.a], B = reg.field[mt.b];
          if (!A || !B || A.teamId === B.teamId) return;
          const p = seriesProb(state, A.ids, B.ids, mt.bo);
          let date = g("addDays")(ev.startDate, mt.day || 0);
          if (g("cmpDate")(date, state.currentDate) < 0) date = state.currentDate;
          const who = (e) => (e.club ? teamName(state, e.teamId) : (e.names || []).join(" & "));
          out.push({
            kind: "match", ref: "rlc-" + ev.id + "-" + key + "-" + r + "-" + i, date, homeId: A.teamId, awayId: B.teamId,
            eventName: ev.name + " · " + roundLabelOf(reg, r) + (A.club ? "" : " · " + who(A) + " v " + who(B)),
            odds: { [A.teamId]: price(p), [B.teamId]: price(1 - p) },
            rlc: { mode: ev.mode, home: who(A), away: who(B) },
          });
        }));
      }
    }
    return out;
  }
  function parseRef(ref) {
    const x = /^rlc-(\d+)-([a-z]+)-(\d+)-(\d+)$/.exec(String(ref));
    return x ? { evId: Number(x[1]), key: x[2], r: Number(x[3]), i: Number(x[4]) } : null;
  }

  // ---------- results of one pick: "won", "lost", "void" or null (not played yet) ----------
  function resolve(state, kind, ref, teamId) {
    const rr = kind === "match" ? parseRef(ref) : null;
    if (rr) {
      const ev = ((state.rlcModes && state.rlcModes.events) || []).find((e) => e.id === rr.evId);
      if (!ev) return "void";
      const reg = ev.regions && ev.regions[rr.key];
      const mt = reg && reg.rounds && reg.rounds[rr.r] && reg.rounds[rr.r][rr.i];
      if (mt && mt.played && !mt.bye && mt.w != null && reg.field[mt.w]) return reg.field[mt.w].teamId === teamId ? "won" : "lost";
      if (ev.stage === "done" || ev.stage === "skipped" || (mt && mt.bye)) return "void";
      return null;
    }
    if (kind === "match") {
      const f = L.fixtureById(state, ref);
      if (!f) return "void";
      if (!f.played) return null;
      const w = (f.homeWins || 0) > (f.awayWins || 0) ? f.homeId : (f.awayWins || 0) > (f.homeWins || 0) ? f.awayId : null;
      if (w == null) return "void";
      return w === teamId ? "won" : "lost";
    }
    if (kind === "event") {
      const e = (state.events || []).find((x) => x && x.id === ref);
      if (!e) return "void";
      if (e.stage === "done") return e.championId === teamId ? "won" : "lost";
      if (e.stage === "skipped") return "void";
      return null;
    }
    return "void";
  }

  // ---------- the game's book: modded matches added, settled here ----------
  hub.replace("league", "bettableAll", (prev) => function (state) {
    const out = prev.apply(this, arguments);
    try {
      const mod = moddedCards(state);
      if (!mod.length) return out;
      // everything by date, so tomorrow's 1v1/2v2 matches are not lost below next month's series
      const cmp = g("cmpDate");
      return (out || []).concat(mod).map((c, i) => [c, i]).sort((a, b) => (cmp(a[0].date || "9999", b[0].date || "9999") || a[1] - b[1])).map((x) => x[0]);
    } catch (e) { hub.log("cards: " + e.message); return out; }
  });

  function data(state) {
    const d = hub.data(state);
    if (!Array.isArray(d.combos)) d.combos = [];
    if (!d.nextId) d.nextId = 1;
    return d;
  }
  function credit(state, amount, note) {
    const me = L.teamById(state, state.userTeamId);
    if (!me || !amount) return;
    me.budget = (me.budget || 0) + amount; // like the game: winnings go back to the transfer budget
  }
  function settleAll(state) {
    const lines = [];
    let staked = 0, back = 0;
    // single bets on modded matches (the game does not know these matches)
    for (const b of state.bets || []) {
      if (!b || b.settled || b.kind !== "match" || !parseRef(b.ref)) continue;
      const r = resolve(state, b.kind, b.ref, b.teamId);
      if (!r) continue;
      b.settled = true; b.settledDate = state.currentDate;
      b.won = r === "won"; b.returned = r === "won" ? Math.round(b.stake * b.odds) : r === "void" ? b.stake : 0;
      if (b.returned) credit(state, b.returned);
      staked += b.stake; back += b.returned;
      const who = teamName(state, b.teamId) + " - " + (b.label || "");
      lines.push(r === "won" ? tl("{bet}: won, {money} back", { bet: who, money: money(state, b.returned) })
        : r === "void" ? tl("{bet}: void, stake back", { bet: who }) : tl("{bet}: lost {money}", { bet: who, money: money(state, b.stake) }));
    }
    // combos
    const d = data(state);
    for (const c of d.combos) {
      if (c.settled) continue;
      let lost = false, open = false;
      for (const leg of c.legs) {
        if (!leg.result) leg.result = resolve(state, leg.kind, leg.ref, leg.teamId);
        if (leg.result === "lost") lost = true;
        if (!leg.result) open = true;
      }
      if (!lost && open) continue;
      c.settled = true; c.settledDate = state.currentDate;
      c.won = !lost;
      c.returned = lost ? 0 : Math.round(c.legs.reduce((x, l) => x * (l.result === "won" ? l.odds : 1), c.stake));
      if (c.returned) credit(state, c.returned, tl("Combo ({n} picks)", { n: c.legs.length }));
      staked += c.stake; back += c.returned;
      lines.push(c.won ? tl("Combo at {odds} ({n} picks): won, {money} back", { odds: c.odds.toFixed(2), n: c.legs.length, money: money(state, c.returned) })
        : tl("Combo at {odds} ({n} picks): lost {money}", { odds: c.odds.toFixed(2), n: c.legs.length, money: money(state, c.stake) }));
    }
    if (lines.length) {
      try {
        g("pushInbox")(state, { type: "board", title: tl("Better betting: the book settles up"),
          body: tl("{staked} staked, {back} returned.", { staked: money(state, staked), back: money(state, back) }) + "\n\n" + lines.join("\n"), link: "inbox" });
      } catch (e) {}
    }
  }
  hub.replace("league", "settleBets", (prev) => function (state) {
    try { settleAll(state); } catch (e) { hub.log("settle: " + e.message); }
    return prev.apply(this, arguments);
  });
  // season totals of the book count the combos too
  hub.replace("league", "betBook", (prev) => function (state) {
    const b = prev.apply(this, arguments);
    try {
      for (const c of data(state).combos) {
        if (c.season !== state.season) continue;
        b.staked = (b.staked || 0) + c.stake;
        b.returned = (b.returned || 0) + (c.returned || 0);
        b.profit = (b.profit || 0) - c.stake + (c.returned || 0);
      }
    } catch (e) {}
    return b;
  });

  // ---------- placing a combo ----------
  function placeCombo(state, payload) {
    if (!state) return { ok: false, error: tl("No career loaded.") };
    const me = L.teamById(state, state.userTeamId);
    if (!me) return { ok: false, error: tl("No career loaded.") };
    const picks = Array.isArray(payload && payload.legs) ? payload.legs : [];
    const stake = Math.round(Number(payload && payload.stake) || 0);
    if (picks.length < 2) return { ok: false, error: tl("A combo needs at least 2 picks.") };
    if (picks.length > MAX_LEGS) return { ok: false, error: tl("A combo can have {n} picks at most.", { n: MAX_LEGS }) };
    const cards = L.bettableAll(state);
    const legs = [], seen = new Set(), events = new Set(), matchEvents = new Set();
    for (const p of picks) {
      const card = cards.find((c) => c.kind === p.kind && c.ref === p.ref);
      if (!card) return { ok: false, error: tl("One of your picks is no longer on the board.") };
      const key = card.kind + ":" + card.ref;
      if (seen.has(key)) return { ok: false, error: tl("The same match is twice in your combo.") };
      seen.add(key);
      const teamId = Number(p.teamId);
      if (card.kind === "match" && (card.homeId === state.userTeamId || card.awayId === state.userTeamId) && teamId !== state.userTeamId)
        return { ok: false, error: tl("In your own club's matches, you can only back your club.") };
      const odds = Number(card.odds && card.odds[teamId]);
      if (!odds) return { ok: false, error: tl("One of your picks is no longer on the board.") };
      let evId = null;
      if (card.kind === "event") { evId = "e" + card.ref; events.add(evId); }
      else { const rr = parseRef(card.ref); evId = rr ? "m" + rr.evId : (() => { const f = L.fixtureById(state, card.ref); return f ? "e" + f.eventId : null; })(); if (evId) matchEvents.add(evId); }
      const mod = card.rlc;
      legs.push({
        kind: card.kind, ref: card.ref, teamId, odds,
        pick: mod ? (teamId === card.homeId ? mod.home : mod.away) : teamName(state, teamId),
        what: card.kind === "event" ? (card.name || card.eventName || "") : (mod ? mod.home + " v " + mod.away : teamName(state, card.homeId) + " v " + teamName(state, card.awayId)),
        label: card.kind === "event" ? tl("Winner") : (card.eventName || ""), date: card.date || null, result: null,
      });
    }
    for (const e of events) if (matchEvents.has(e)) return { ok: false, error: tl("You can not combine the winner of an event with one of its matches.") };
    let odds = legs.reduce((x, l) => x * l.odds, 1);
    odds = Math.round(Math.min(MAX_ODDS, odds) * 100) / 100;
    const book = L.betBook(state);
    const min = Number(book && book.min) || 0;
    if (stake < min) return { ok: false, error: tl("The minimum stake is {money}.", { money: money(state, min) }) };
    if (stake > (me.budget || 0)) return { ok: false, error: tl("That is more than the transfer budget.") };
    const d = data(state);
    me.budget -= stake;
    try { g("ledgerMine")(state, me, "bet", -stake, tl("Combo ({n} picks)", { n: legs.length })); } catch (e) {}
    const combo = { id: d.nextId++, season: state.season, placed: state.currentDate, stake, odds, legs, settled: false, won: null, returned: 0, settledDate: null };
    d.combos.push(combo);
    if (d.combos.length > 200) d.combos = d.combos.filter((c) => !c.settled).concat(d.combos.filter((c) => c.settled).slice(-150));
    return { ok: true, combo };
  }
  hub.action("place", (payload, state) => {
    const r = placeCombo(state, payload);
    if (!r.ok) throw new Error(r.error);
    return r;
  });

  hub.onSnapshot((s, state) => {
    const d = data(state);
    s.betterBetting = { maxLegs: MAX_LEGS, maxOdds: MAX_ODDS, combos: d.combos.slice(-30).reverse() };
  });

  L.betterBetting = { moddedCards, resolve, seriesProb, placeCombo, settleAll };
};
