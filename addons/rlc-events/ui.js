/* RLCS events (shared) - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: calendar, board targets, home bracket, match day of the 1v1/2v2 and EWC events.
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  var rlcMod = {
    simRlcGame: function (all) { return hubPlus.call("rlc-events", "sim-game", { all: !!all }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); },
    prepareRlcMatch: function () { return hubPlus.call("rlc-events", "prepare-match", null).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return r; }); },
    playRlcMatch: function () { return hubPlus.call("rlc-events", "play-match", null).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); }
  };
;/* ===== RLC ENHANCER (Claude) : RLCS 1v1 / 2v2 dans le calendrier ===== */
(function () {
  "use strict";
  var COLORS = { open2v2: "#0f9e9e", open1v1: "#ef7d1a", worlds2v2: "#0a6f6f", worlds1v1: "#b9530c", ewc3v3: "#1c8f4e", ewclcq3v3: "#5fb57f" };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // couleurs des cases (petit calendrier de l'accueil + bandeau "Avancer")
  try {
    var st = document.createElement("style");
    st.textContent =
      ".cal-cell.in-event.ev-rlc2v2{background:rgba(15,158,158,.16)}.cal-cell.ev-rlc2v2 .cal-ev{color:#0b7a7a;font-weight:800}" +
      ".cal-cell.in-event.ev-rlc1v1{background:rgba(239,125,26,.16)}.cal-cell.ev-rlc1v1 .cal-ev{color:#b9530c;font-weight:800}" +
      ".adv-ev.ev-rlc2v2{background:rgba(15,158,158,.18);color:#0b7a7a}.adv-ev.ev-rlc1v1{background:rgba(239,125,26,.2);color:#b9530c}" +
      ".cal-cell.in-event.ev-rlcewc{background:rgba(28,143,78,.18)}.cal-cell.ev-rlcewc .cal-ev{color:#16703d;font-weight:800}.adv-ev.ev-rlcewc{background:rgba(28,143,78,.2);color:#16703d}" +
      ".rlc-bk-round{display:flex;justify-content:space-between;margin:14px 0 6px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.rlc-bk-round em{font-style:normal;opacity:.6;font-weight:600}" +
      ".rlc-bk-match{background:rgba(255,255,255,.06);border-radius:6px;padding:6px 8px;margin-bottom:6px}.rlc-bk-match.mine{box-shadow:inset 3px 0 0 #0fb5b5;background:rgba(15,181,181,.14)}" +
      ".rlc-bk-side{display:flex;align-items:center;gap:8px;font-size:13px;line-height:1.3;padding:2px 0}.rlc-bk-side.lost{opacity:.55}.rlc-bk-side.won .rlc-bk-name{font-weight:800}" +
      ".rlc-bk-seed{width:18px;font-size:10px;opacity:.6;text-align:right}.rlc-bk-name{flex:1;min-width:0}.rlc-bk-name small{display:block;font-size:10px;opacity:.6}.rlc-bk-side b{min-width:14px;text-align:right;font-size:15px}" +
      ".rlc-bk-games{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 0 26px}.rlc-bk-games span{font-size:10px;padding:1px 5px;border-radius:3px;background:rgba(255,255,255,.08)}" +
      ".rlc-regs{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 10px}.rlc-reg{font:inherit;font-size:11px;font-weight:700;padding:3px 8px;border-radius:4px;border:1px solid rgba(255,255,255,.25);background:transparent;color:inherit;cursor:pointer}.rlc-reg.on{background:#fff;color:#1d2530}" +
      ".rlc-live{display:inline-block;margin:4px 0 8px;padding:2px 8px;border-radius:4px;background:#e2364a;color:#fff;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}" +
      ".rlc-my{margin:4px 0 6px;font-size:13px;line-height:1.45}.rlc-sc td,.rlc-sc th{font-size:12px}" +
      ".rlc-cal-pill{display:inline-block;margin-left:3px;padding:0 4px;border-radius:3px;font-size:9px;font-weight:800;line-height:14px;color:#fff;vertical-align:middle}";
    document.head.appendChild(st);
  } catch (e) {}
  function C3() { return S && S.career ? S.career : null; }
  function colourOf(ev) { return COLORS[(ev.kind === "worlds" || ev.kind === "ewc" || ev.kind === "ewclcq" ? ev.kind : "open") + ev.mode] || "var(--line)"; }
  function intl(ev) { return ev.kind !== "open"; }
  function shortOf(ev) { return ev.kind === "ewc" ? "EWC" : ev.kind === "ewclcq" ? "LCQ" : ev.mode; }
  function pseudo(ev) {
    return {
      id: "rlc-" + ev.id, kind: ev.mode === "3v3" ? "rlcewc" : ev.mode === "2v2" ? "rlc2v2" : "rlc1v1", rlcMode: shortOf(ev), rlcKind: ev.kind,
      name: tl(ev.name), startDate: ev.startDate, endDate: ev.endDate, stage: "rlc-" + ev.stage, rlc: ev, rlcColour: colourOf(ev),
    };
  }
  function mine() {
    var c = C3();
    try { if (isPlayerMode()) return []; } catch (e) {}
    var m = c && c.rlcModes;
    return m && Array.isArray(m.events) ? m.events.map(pseudo) : [];
  }
  function isMine(id) { return typeof id === "string" && id.indexOf("rlc-") === 0; }
  function byId(id) { return mine().find(function (e) { return e.id === id; }) || null; }
  // (pas d'eval : la CSP du jeu l'interdit) chaque fonction du jeu est remplacee explicitement
  var TARGETS = {
    eventDayMap: function (f) { if (f) eventDayMap = f; return eventDayMap; },
    calEventList: function (f) { if (f) calEventList = f; return calEventList; },
    calEventById: function (f) { if (f) calEventById = f; return calEventById; },
    calEventNow: function (f) { if (f) calEventNow = f; return calEventNow; },
    calColour: function (f) { if (f) calColour = f; return calColour; },
    eventColour: function (f) { if (f) eventColour = f; return eventColour; },
    shortEventName: function (f) { if (f) shortEventName = f; return shortEventName; },
    eventMeaningHtml: function (f) { if (f) eventMeaningHtml = f; return eventMeaningHtml; },
    dayMarksHtml: function (f) { if (f) dayMarksHtml = f; return dayMarksHtml; },
    calendarBigHtml: function (f) { if (f) calendarBigHtml = f; return calendarBigHtml; },
  };
  function wrap(name, fn) {
    try { var orig = TARGETS[name](); if (typeof orig !== "function") return; TARGETS[name](fn(orig)); } catch (e) { console.error("[hub+] cal " + name, e); }
  }
  wrap("eventDayMap", function (orig) {
    return function () {
      var map = orig.apply(this, arguments);
      mine().forEach(function (e) {
        var d = e.startDate;
        for (var i = 0; i < 10 && d <= e.endDate; i++) { if (!map[d]) map[d] = e; d = addDaysIso(d, 1); }
      });
      return map;
    };
  });
  wrap("calEventList", function (orig) {
    return function () {
      var list = orig.apply(this, arguments).slice();
      mine().forEach(function (e) {
        var i = list.findIndex(function (x) { return x.startDate > e.startDate; });
        list.splice(i < 0 ? list.length : i, 0, e);
      });
      return list;
    };
  });
  wrap("calEventById", function (orig) { return function (id) { return isMine(id) ? byId(id) : orig.apply(this, arguments); }; });
  wrap("calEventNow", function (orig) {
    return function () {
      if (isMine(calEvent) && byId(calEvent)) return calEvent;
      var o = orig.apply(this, arguments);
      if (calEvent != null) return o;
      // par defaut, le prochain evenement a venir, 1v1/2v2 compris
      var c = C3(), oe = o != null ? calEventById(o) : null;
      var next = mine().filter(function (e) { return (e.rlc.stage === "pending" || e.rlc.stage === "live") && e.endDate >= c.currentDate; })
        .sort(function (a, b) { return a.startDate < b.startDate ? -1 : 1; })[0];
      if (next && (!oe || oe.stage === "done" || next.startDate < oe.startDate)) return next.id;
      return o;
    };
  });
  wrap("calColour", function (orig) { return function (e) { return e && e.rlcColour ? e.rlcColour : orig.apply(this, arguments); }; });
  wrap("eventColour", function (orig) { return function (e) { return e && e.rlcColour ? e.rlcColour : orig.apply(this, arguments); }; });
  wrap("shortEventName", function (orig) { return function (e) { return e && e.rlcMode ? e.rlcMode : orig.apply(this, arguments); }; });
  wrap("eventMeaningHtml", function (orig) { return function (e) { return e && e.rlcMode ? "" : orig.apply(this, arguments); }; });
  // pastille 1v1 / 2v2 dans les cases (utile pendant les Worlds, ou la case garde la couleur des Worlds 3v3)
  wrap("dayMarksHtml", function (orig) {
    return function (day) {
      var html = orig.apply(this, arguments);
      mine().forEach(function (e) {
        if (e.rlc.mode === "3v3") return; // l'EWC a ses propres cases
        if (day >= e.startDate && day <= e.endDate) html += '<span class="rlc-cal-pill" style="background:' + e.rlcColour + '">' + esc(e.rlcMode) + "</span>";
      });
      return html;
    };
  });
  var rlcRegion = null;
  function roundName(r, R, reg) {
    if (reg && reg.phases && reg.phases[r]) return tl(reg.phases[r].name, { n: reg.phases[r].n });
    var left = Math.pow(2, R - r);
    return left === 2 ? tl("Final") : left === 4 ? tl("Semi-finals") : left === 8 ? tl("Quarter-finals") : left >= 32 ? tl("Round of 32") : tl("Round of 16");
  }
  function teamName(c, id) { var t = (c.teams || []).find(function (tt) { return tt.id === id; }); return t ? t.name : ""; }
  function playerName(c, id) { var p = (c.players || []).find(function (pp) { return pp.id === id; }); return p ? p.name : ""; }
  function bracketHtml(c, ev, reg) {
    var me = reg.field.findIndex(function (x) { return x.teamId === c.userTeamId; });
    var h = "";
    for (var r = reg.rounds.length - 1; r >= 0; r--) {
      var ms = reg.rounds[r].filter(function (mt) { return !mt.bye; });
      if (!ms.length) continue;
      var played = ms.every(function (mt) { return mt.played; });
      h += '<div class="rlc-bk-round"><span>' + esc(roundName(r, reg.R, reg)) + "</span><em>" + esc(tl("Day {n}", { n: ms[0].day + 1 })) + (played ? "" : " &middot; " + esc(tl("To come"))) + "</em></div>";
      // ton match en premier
      ms.sort(function (x, y) { return (y.a === me || y.b === me) - (x.a === me || x.b === me); });
      h += ms.map(function (mt) {
        var A = reg.field[mt.a], B = reg.field[mt.b], mine = mt.a === me || mt.b === me;
        var side = function (E, idx, wins) {
          var won = mt.played && mt.w === idx;
          return '<div class="rlc-bk-side' + (won ? " won" : mt.played ? " lost" : "") + '"><span class="rlc-bk-seed">' + E.seed + "</span>" +
            '<span class="rlc-bk-name">' + esc(E.names.join(" & ")) + (E.club ? "" : '<small>' + esc(teamName(c, E.teamId)) + "</small>") + "</span>" +
            '<b>' + (mt.played ? wins : "") + "</b></div>";
        };
        var games = mt.played && mt.games ? '<div class="rlc-bk-games">' + mt.games.map(function (g) {
          var aw = g.a > g.b;
          return '<span class="' + (aw ? "a" : "b") + '">' + g.a + "-" + g.b + (g.ot ? " " + esc(tl("OT")) : "") + "</span>";
        }).join("") + "</div>" : "";
        return '<div class="rlc-bk-match' + (mine ? " mine" : "") + '">' + side(A, mt.a, mt.wa) + side(B, mt.b, mt.wb) + games + "</div>";
      }).join("");
    }
    return h;
  }
  function scorersHtml(c, reg) {
    var rows = Object.keys(reg.stats || {}).map(function (id) { return { id: +id, s: reg.stats[id] }; })
      .sort(function (x, y) { return y.s.g - x.s.g || y.s.a - x.s.a || y.s.sv - x.s.sv; }).slice(0, 6);
    if (!rows.length) return "";
    var mineIds = {};
    reg.field.forEach(function (x) { if (x.teamId === c.userTeamId) x.ids.forEach(function (i) { mineIds[i] = 1; }); });
    return '<div class="tb-sechead">' + esc(tl("Top scorers")) + '</div><table class="std rlc-sc" style="width:100%"><thead><tr><th class="l"></th><th>' + esc(tl("Goals")) + "</th><th>" + esc(tl("Assists")) + "</th><th>" + esc(tl("Saves")) + "</th></tr></thead><tbody>" +
      rows.map(function (x) {
        return "<tr" + (mineIds[x.id] ? ' style="font-weight:800"' : "") + '><td class="l">' + esc(playerName(c, x.id)) + "</td><td>" + x.s.g + "</td><td>" + x.s.a + "</td><td>" + x.s.sv + "</td></tr>";
      }).join("") + "</tbody></table>";
  }
  function myLineHtml(c, ev, reg) {
    var me = reg.field.findIndex(function (x) { return x.teamId === c.userTeamId; });
    if (me < 0) return "";
    var out = null, champ = false;
    reg.rounds.forEach(function (ms, r) { ms.forEach(function (mt) { if ((mt.a === me || mt.b === me) && mt.played && !mt.bye && mt.w !== me && (reg.format !== "hybrid" || mt.elim)) out = r; }); });
    if (reg.done && out == null) champ = true;
    var who = reg.field[me].names.join(" & ");
    var st = champ ? tl("Won the tournament") : out != null ? tl("Out in the {round}", { round: roundName(out, reg.R, reg).toLowerCase() }) : tl("Still in");
    var fin = ev.stage === "done" && ev.results && ev.results.world && ev.results.world.order.find(function (x) { return x.teamId === c.userTeamId; });
    if (fin) st = fin.placement === 1 ? tl("Won the tournament") : tl("Finished {place}", { place: ordinal(fin.placement) });
    var tgt = ev.kind === "worlds" || ev.kind === "ewc" ? " &middot; " + esc(tl("A board bonus if you win it")) : ev.kind === "ewclcq" ? " &middot; " + esc(tl("Only the winner goes to the Esports World Cup")) : reg.target ? " &middot; " + esc(tl("Board target: top {n}", { n: reg.target })) : "";
    return '<div class="rlc-my"><b>' + esc(ev.mode === "3v3" ? tl("Your club:") : ev.mode === "2v2" ? tl("Your duo:") : tl("Your player:")) + "</b> " + esc(who) + " &mdash; " + esc(st) + tgt + "</div>";
  }
  function panelHtml(e) {
    var c = C3(), ev = e.rlc, day = calEventDay && calEventDay >= e.startDate && calEventDay <= e.endDate ? calEventDay : e.endDate;
    var h = '<div class="tb-head"><span class="tb-swatch" style="background:' + e.rlcColour + '"></span>' + esc(e.name) + "</div>" +
      '<div class="cb-when">' + fmtDateShort(e.startDate) + (e.endDate !== e.startDate ? " &ndash; " + fmtDateShort(e.endDate) : "") + "</div>";
    if (ev.stage === "pending" || ev.stage === "live") {
      var simDay = ev.stage === "live" && c.currentDate >= day ? e.endDate : day;
      if (simDay > c.currentDate) { try { h += simToButtonHtml(simDay, tl("Sim to {date}", { date: fmtDateShort(simDay) })); } catch (x) {} }
    }
    h += '<p style="margin:12px 0 4px;opacity:.8;font-size:13px;line-height:1.5">' + esc(ev.kind === "ewc" ? tl("16 teams: 15 invited from the RLCS ranking at the end of Major 2 (the holder, then EU 3, NA 3, MENA 3, SAM 2, OCE 1, APAC 1, SSA 1) and the LCQ winner. Two GSL groups of 8, then an 8-team bracket with a third place match. 1,000,000 dollar prize pool.") : ev.kind === "ewclcq" ? tl("The 16 best-ranked clubs without an invitation. Single elimination: only the winner goes to the Esports World Cup.") : ev.kind === "worlds" ? tl("8 qualified: every regional winner, then runners-up (EU, NA...) to fill the field") : tl("After Major 2, every region plays a 2v2 Open and a 1v1 Open. Every regional winner goes to the World Championships, played during Worlds, and runners-up fill the field up to 8.")) + "</p>";
    if (ev.stage === "skipped") return h + '<p style="opacity:.8">' + esc(tl("Not played this season")) + "</p>";
    var key = intl(ev) ? "world" : (rlcRegion && ev.regions && ev.regions[rlcRegion] ? rlcRegion : c.userRegion);
    var reg = ev.regions && ev.regions[key];
    if (!intl(ev) && ev.regions) {
      h += '<div class="rlc-regs">' + (c.regions || []).filter(function (r) { return ev.regions[r.id]; }).map(function (r) {
        return '<button class="rlc-reg' + (r.id === key ? " on" : "") + '" data-action="rlc-reg" data-reg="' + esc(r.id) + '">' + esc(r.name) + "</button>";
      }).join("") + "</div>";
    }
    if (ev.stage === "live") h += '<div class="rlc-live">' + esc(tl("In progress")) + " &middot; " + esc(tl("Day {n} of {m}", { n: Math.min((ev.dayDone || 0) + 1, 99), m: Math.round((new Date(e.endDate) - new Date(e.startDate)) / 864e5) + 1 })) + "</div>";
    if (reg) h += myLineHtml(c, ev, reg);
    var res = intl(ev) ? ev.results && ev.results.world : ev.results && ev.results[key];
    if (res && res.order && res.order.length) {
      h += '<div class="tb-sechead">' + esc(tl("Results")) + "</div><table class=\"std\" style=\"width:100%\"><tbody>" +
        res.order.slice(0, ev.kind === "ewc" ? 8 : reg ? 4 : 8).map(function (x, i) {
          var me = x.teamId === c.userTeamId;
          var club = teamName(c, x.teamId), nm = x.names.join(" & ");
          return "<tr" + (me ? ' style="font-weight:800"' : "") + '><td class="l">' + ordinal(x.placement || i + 1) + '</td><td class="l">' + esc(nm) + '</td><td class="l">' + (nm === club ? "" : esc(club)) + "</td><td>" + (x.prize ? fmtMoney(x.prize) : "") + "</td></tr>";
        }).join("") + "</tbody></table>";
    }
    if (reg) h += '<div class="tb-sechead">' + esc(tl("Bracket")) + "</div>" + bracketHtml(c, ev, reg) + scorersHtml(c, reg);
    else if (!(res && res.order && res.order.length)) h += '<p style="opacity:.8">' + esc(tl("Coming up")) + "</p>";
    return h;
  }
  wrap("calendarBigHtml", function (orig) {
    return function () {
      var html = orig.apply(this, arguments);
      try {
        var id = calEventNow();
        if (!isMine(id) || simTo || calDay) return html;
        var e = byId(id);
        var a = html.indexOf('class="tb-scroll">');
        var end = html.lastIndexOf("</div></div></div>");
        if (!e || a < 0 || end < a) return html;
        a += 'class="tb-scroll">'.length;
        return html.slice(0, a) + panelHtml(e) + html.slice(end);
      } catch (x) { return html; }
    };
  });
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action="rlc-reg"]') : null;
    if (!el) return;
    ev.preventDefault(); ev.stopPropagation();
    rlcRegion = el.dataset.reg || null;
    render();
  }, true);
  // clic sur une case / un evenement 1v1-2v2 (le jeu ne gere que des id numeriques)
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action="cal-event"]') : null;
    if (!el || !isMine(el.dataset.eid)) return;
    ev.preventDefault(); ev.stopPropagation();
    calDay = null; calEvent = el.dataset.eid; calEventDay = el.dataset.day || null; calBigOffset = null;
    render();
  }, true);
})();

/* ===== RLC ENHANCER : objectifs 1v1/2v2 dans le board (Succes continental) ===== */
(function () {
  if (typeof boardDetailHtml !== "function") return;
  var orig = boardDetailHtml;
  function esc2(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  boardDetailHtml = function (d, pick) {
    var html = orig.apply(this, arguments);
    try {
      if (pick !== "continental" || !d || !d.continental || !d.continental.rlc || !d.continental.rlc.length) return html;
      var line = function (r) {
        var name = tl(r.name);
        var label = r.bonus ? tl("{event}: a bonus if you win it", { event: name }) : tl("{event}: top {n}", { event: name, n: r.target });
        var val;
        if (r.done) val = r.place ? tl("Finished {place}", { place: bdPlace(r.place) }) : esc2(r.bonus ? tl("Did not qualify") : tl("Did not take part"));
        else if (r.live) val = r.place ? tl("Finished {place}", { place: bdPlace(r.place) }) : esc2(tl("In progress"));
        else if (r.bonus && r.qualified === false) val = esc2(tl("Did not qualify"));
        else if (r.bonus && r.qualified) val = esc2(tl("Qualified"));
        else val = esc2(tl("To come"));
        return bdRow(r.status, '<span class="bd-sub">' + esc2(label) + "</span>", val);
      };
      var duo = d.continental.rlc.filter(function (r) { return r.mode !== "3v3"; }), ewc = d.continental.rlc.filter(function (r) { return r.mode === "3v3"; });
      var rows = (ewc.length ? bdRow("none", "<b>" + esc2(tl("Esports World Cup")) + "</b>", null) + ewc.map(line).join("") : "") +
        (duo.length ? bdRow("none", "<b>" + esc2(tl("RLCS 1v1 and 2v2")) + "</b>", null) + duo.map(line).join("") + bdRow("none", esc2(tl("Each 1v1/2v2 Open target met eases the pressure on you; missing it adds to it.")), null) : "");
      var i = html.lastIndexOf("</div>");
      return i < 0 ? html + rows : html.slice(0, i) + rows + html.slice(i);
    } catch (e) { console.error("[hub+] board", e); return html; }
  };
})();
/* ===== RLC ENHANCER : tableau 1v1/2v2 sur l'accueil (a la place des news, comme les tournois du jeu) ===== */
(function () {
  function esc4(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function evs() { var c = C(); var m = c && c.rlcModes; return m && Array.isArray(m.events) ? m.events : []; }
  function keyOf(ev) { return ev.kind !== "open" ? "world" : C().userRegion; }
  function nextDay(d) { var x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); }
  // un event 1v1/2v2 s'affiche pendant qu'il se joue, et encore le lendemain de la finale
  function showing() {
    var c = C(); if (!c) return [];
    try { if (isPlayerMode()) return []; } catch (e) {}
    return evs().filter(function (ev) {
      if (!ev.regions || !ev.regions[keyOf(ev)]) return false;
      if (ev.stage === "live") return true;
      return ev.stage === "done" && c.currentDate <= nextDay(ev.endDate);
    });
  }
  function viewOf(ev) { return "rlc-" + ev.id; }
  function evOfView(v) { return showing().find(function (e) { return viewOf(e) === v; }) || null; }
  function roundName(r, R, reg) {
    if (reg && reg.phases && reg.phases[r]) return tl(reg.phases[r].name, { n: reg.phases[r].n });
    var left = Math.pow(2, R - r);
    return left === 2 ? tl("Final") : left === 4 ? tl("Semi-finals") : left === 8 ? tl("Quarter-finals") : left >= 32 ? tl("Round of 32") : tl("Round of 16");
  }
  // evenement "fantome" lu par les visuels du jeu (groupes GSL, tableau hybride), avec les noms des joueurs
  function pseudoEvent(ev, reg) {
    var c = C();
    var rn = ev.kind !== "open" ? "" : " \u00b7 " + (((c.regions || []).find(function (x) { return x.id === c.userRegion; }) || {}).name || "");
    S.groupTables = S.groupTables || {};
    S.groupTables[reg.pid] = reg.tables || {};
    return { id: reg.pid, name: tl(ev.name) + rn, kind: "open", groups: reg.groups, groupSize: (reg.groups[0] && reg.groups[0].seeds.length) || 8,
      field: reg.field.map(function (e) { return e.teamId; }), slots: reg.slots, stage: "playoffs" };
  }
  function withNames(html, reg) {
    var map = {};
    reg.field.forEach(function (e) { var t = teamById(e.teamId); if (t) map[esc4(t.name)] = esc4(e.names.join(" & ")); });
    return html.replace(/(<span class="(?:gfx-name|brk-name)[^"]*">)([^<]*)(<\/span>)/g, function (all, a, txt, b) {
      var k = txt.trim(); return map[k] ? a + map[k] + b : all;
    });
  }
  function hybridArt(ev, reg, full) {
    var pe = pseudoEvent(ev, reg);
    var gCount = reg.phases.filter(function (p) { return p.group; }).length;
    var inGroups = reg.rounds.length <= gCount && reg.rounds.some(function (ms) { return ms.some(function (mt) { return !mt.played; }); });
    var h = "";
    if (full || inGroups) h += withNames(groupsArtHtml(pe), reg);
    if (full || !inGroups) h += reg.ewc ? ewcBracketArt(ev, reg, gCount) : withNames(bracketArtHtml(pe), reg);
    return h;
  }
  // EWC : quarts, demies, finale + petite finale (elimination directe)
  function ewcBracketArt(ev, reg, gCount) {
    var c = C(), me = reg.field.findIndex(function (x) { return x.teamId === c.userTeamId; });
    var bySlot = {};
    reg.rounds.forEach(function (ms) { ms.forEach(function (mt) { if (mt.slot) bySlot[mt.slot.split("-").pop()] = mt; }); });
    var sl = {};
    (reg.slots || []).forEach(function (x) { sl[x.id.split("-").pop()] = x; });
    var idxOf = function (tid) { return tid == null ? null : reg.field.findIndex(function (e) { return e.teamId === tid; }); };
    var box = function (key, col, i, label) {
      var mt = bySlot[key] || null, s0 = sl[key] || {};
      var a = mt ? mt.a : idxOf(s0.teamA), b = mt ? mt.b : idxOf(s0.teamB);
      var side = function (idx, wins, cls) {
        var E = idx == null || idx < 0 ? null : reg.field[idx], t = E ? teamById(E.teamId) : null;
        var won = mt && mt.played && mt.w === idx;
        return '<div class="brk-side ' + cls + (won ? " won" : "") + (idx != null && idx === me ? " mine" : "") + (E ? "" : " tbd") + '">' +
          '<span class="brk-crest">' + (t ? crest(t, "small") : "") + "</span>" +
          '<span class="brk-name" title="' + esc4(E ? E.names.join(" & ") : "") + '">' + esc4(E ? E.names.join(" & ") : "") + "</span>" +
          '<span class="brk-score">' + (mt && mt.played ? wins : "&ndash;") + "</span></div>";
      };
      return '<div class="brk-match' + (col != null ? " rlc-m" : "") + '"' + (col != null ? ' data-c="' + col + '" data-i="' + i + '"' : "") + '>' +
        '<div class="brk-letter">' + esc4(label || "") + "</div>" +
        '<div class="brk-sides">' + side(a, mt ? mt.wa : 0, "one") + side(b, mt ? mt.wb : 0, "two") + "</div></div>";
    };
    var day = function (k) { var mt = bySlot[k]; return mt ? tl("Day {n}", { n: mt.day + 1 }) : ""; };
    var col = function (n, head, keys, extra) {
      return '<div class="brk-col brk-col-' + n + '"><div class="brk-grouphead">' + esc4(head) + '</div><div class="brk-group">' +
        keys.map(function (k, i) { return box(k, n, i, day(k)); }).join("") + (extra || "") + "</div></div>";
    };
    var third = '<div class="rlc-third"><div class="brk-grouphead rlc-third-h">' + esc4(tl("Third place match")) + "</div>" + box("third", null, 0, day("third")) + "</div>";
    var status = ev.stage === "live" ? tl("Day {n} of {m}", { n: (ev.dayDone || 0) + 1, m: Math.round((new Date(ev.endDate) - new Date(ev.startDate)) / 864e5) + 1 }) : tl("Final result");
    return '<div class="gfx gfx-bracket rlc-gfx">' +
      '<div class="gfx-title">' + esc4(tl("Playoff bracket")) + '</div><div class="gfx-event">' + esc4(tl(ev.name)) + " &middot; " + esc4(status) + "</div>" +
      '<div class="brk-board rlc-brk rlc-ewc"><svg class="brk-links" aria-hidden="true"></svg>' +
      col(0, tl("Quarter-finals"), ["qf1", "qf2", "qf3", "qf4"]) + col(1, tl("Semi-finals"), ["sf1", "sf2"]) + col(2, tl("Final"), ["final"], third) +
      "</div></div>";
  }
  function artHtml(ev, full) {
    var c = C(), reg = ev.regions[keyOf(ev)], R = reg.R;
    if (reg.format === "hybrid") return hybridArt(ev, reg, full);
    // le tour en cours reste visible (ex. huitiemes pendant que ton duo les joue)
    var cur = reg.rounds.findIndex(function (ms) { return ms.some(function (mt) { return !mt.played; }); });
    if (cur < 0) cur = R - 1;
    var first = full ? 0 : Math.max(0, R - 4, Math.min(R - 3, cur));
    var cols4 = R - first >= 4;
    var me = reg.field.findIndex(function (x) { return x.teamId === c.userTeamId; });
    var cols = "";
    for (var r = first; r < R; r++) {
      var n = Math.pow(2, R - 1 - r), ms = reg.rounds[r] || [];
      var day = ms[0] ? ms[0].day + 1 : null;
      var boxes = "";
      for (var i = 0; i < n; i++) {
        var mt = ms[i] || null;
        var side = function (idx, wins, cls) {
          var E = idx == null ? null : reg.field[idx];
          var won = mt && mt.played && !mt.bye && mt.w === idx;
          var t = E ? teamById(E.teamId) : null;
          return '<div class="brk-side ' + cls + (won ? " won" : "") + (idx != null && idx === me ? " mine" : "") + (E ? "" : " tbd") + '">' +
            '<span class="brk-crest">' + (t ? crest(t, "small") : "") + "</span>" +
            '<span class="brk-name" title="' + esc4(E ? E.names.join(" & ") + " (" + (t ? t.name : "") + ")" : "") + '">' + esc4(E ? E.names.join(" & ") : mt && mt.bye ? tl("Bye") : "") + "</span>" +
            '<span class="brk-score">' + (mt && mt.played && !mt.bye ? wins : "&ndash;") + "</span></div>";
        };
        boxes += '<div class="brk-match rlc-m" data-c="' + (r - first) + '" data-i="' + i + '">' +
          '<div class="brk-letter">' + esc4(day ? tl("Day {n}", { n: day }) : "") + "</div>" +
          '<div class="brk-sides">' + side(mt ? mt.a : null, mt ? mt.wa : 0, "one") + side(mt ? mt.b : null, mt ? mt.wb : 0, "two") + "</div></div>";
      }
      cols += '<div class="brk-col brk-col-' + (r - first) + '"><div class="brk-grouphead">' + esc4(roundName(r, R, reg)) + '</div><div class="brk-group">' + boxes + "</div></div>";
    }
    var sub = tl(ev.name) + (ev.kind !== "open" ? "" : " &middot; " + esc4(((c.regions || []).find(function (x) { return x.id === c.userRegion; }) || {}).name || ""));
    var title = ev.mode === "3v3" ? tl("Bracket") : ev.mode === "2v2" ? tl("2v2 bracket") : tl("1v1 bracket");
    var status = ev.stage === "live" ? tl("Day {n} of {m}", { n: (ev.dayDone || 0) + 1, m: Math.round((new Date(ev.endDate) - new Date(ev.startDate)) / 864e5) + 1 }) : tl("Final result");
    return '<div class="gfx gfx-bracket rlc-gfx">' +
      '<div class="gfx-title">' + esc4(title) + '</div><div class="gfx-event">' + sub + " &middot; " + esc4(status) + "</div>" +
      '<div class="brk-board rlc-brk' + (full ? " rlc-full" : "") + (cols4 && !full ? " rlc-4" : "") + '"><svg class="brk-links" aria-hidden="true"></svg>' + cols + "</div></div>";
  }
  // traits entre les tours, mesures sur les boites reellement placees
  function drawLinks() {
    var boards = document.querySelectorAll(".rlc-brk");
    for (var b = 0; b < boards.length; b++) {
      var board = boards[b], svg = board.querySelector(".brk-links");
      var box = board.getBoundingClientRect();
      if (!svg || !box.width || !box.height) continue;
      var pos = {};
      var els = board.querySelectorAll(".rlc-m");
      for (var k = 0; k < els.length; k++) {
        var r = els[k].getBoundingClientRect();
        pos[els[k].dataset.c + "-" + els[k].dataset.i] = { x1: r.left - box.left, x2: r.right - box.left, y: r.top - box.top + r.height / 2 };
      }
      var d = [];
      Object.keys(pos).forEach(function (key) {
        var p = key.split("-"), c = +p[0], i = +p[1];
        if (c === 0) return;
        var t = pos[key], a = pos[(c - 1) + "-" + 2 * i], s2 = pos[(c - 1) + "-" + (2 * i + 1)];
        [a, s2].forEach(function (s) {
          if (!s) return;
          var mx = Math.round((s.x2 + t.x1) / 2);
          d.push("M " + Math.round(s.x2) + " " + Math.round(s.y) + " H " + mx + " V " + Math.round(t.y) + " H " + Math.round(t.x1));
        });
      });
      svg.setAttribute("viewBox", "0 0 " + Math.round(box.width) + " " + Math.round(box.height));
      svg.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="2">' + (d.length ? '<path d="' + d.join(" ") + '"></path>' : "") + "</g>";
    }
  }
  try {
    var st = document.createElement("style");
    st.textContent =
      ".rlc-brk{gap:28px}.rlc-brk .brk-col{justify-content:stretch;gap:0;padding-top:16px}.rlc-brk .brk-grouphead{position:absolute;top:0;left:0;white-space:nowrap}" +
      ".rlc-brk .brk-group{flex:1 1 auto;display:flex;flex-direction:column;justify-content:space-around;gap:6px}" +
      ".rlc-brk .brk-side{text-transform:none;font-size:11px}.rlc-brk .brk-name{padding:3px 6px}.rlc-brk .brk-crest{width:20px;height:20px}" +
      ".rlc-brk .brk-side.tbd .brk-name{opacity:.55}.rlc-brk .brk-side:not(.won) .brk-score{opacity:.85}" +
      ".rlc-4 .brk-side{font-size:9px;height:15px;min-height:0;line-height:15px}.rlc-4 .brk-sides{gap:1px}.rlc-4 .brk-name{padding:0 5px;height:15px;line-height:15px}.rlc-4 .brk-crest,.rlc-4 .brk-crest *{width:14px!important;height:14px!important;min-width:0}.rlc-4 .brk-score{height:15px!important;line-height:15px!important;padding:0 4px!important;font-size:9px!important;margin:0!important;display:flex;align-items:center;justify-content:center}.rlc-4 .brk-col{padding-top:14px}.rlc-4 .brk-score{min-width:16px;font-size:10px}.rlc-4 .brk-group{gap:2px}.rlc-4.rlc-brk{gap:20px}.rlc-4 .brk-letter{display:none}" +
      ".rlc-ewc .brk-col-2 .brk-group{justify-content:center;gap:26px}.rlc-third{position:relative;padding-top:14px}.rlc-third-h{position:absolute;top:0;left:0;white-space:nowrap}" +
      ".rlc-gfx .brk-letter{font-size:7px}.sb-bracket .rlc-gfx .brk-grouphead{color:rgba(27,34,48,.62)}.rlc-full .brk-group{gap:4px}";
    document.head.appendChild(st);
  } catch (e) {}
  try {
    var prevViews = standViewsNow;
    standViewsNow = function () {
      var v = prevViews.apply(this, arguments);
      try {
        var mine = showing().map(function (e) { return [viewOf(e), tl(e.name)]; });
        if (mine.length) v = liveEvent() ? [v[0]].concat(mine, v.slice(1)) : mine.concat(v);
      } catch (e) {}
      return v;
    };
    var prevBody = standBodyHtml;
    standBodyHtml = function () {
      try {
        var ev = evOfView(standViewNow());
        if (ev) return '<div class="stand-event">' + artHtml(ev, false) + "</div>";
      } catch (e) { console.error("[hub+] home bracket", e); }
      return prevBody.apply(this, arguments);
    };
    var prevLeft = standLeftHtml;
    standLeftHtml = function () {
      try {
        var ev = evOfView(standViewNow());
        if (ev) return '<div class="sb-bracket">' + artHtml(ev, true) + "</div>";
      } catch (e) { console.error("[hub+] stand window", e); }
      return prevLeft.apply(this, arguments);
    };
    // bascule auto sur le tableau quand l'event commence (sauf si un tournoi du jeu est deja affiche)
    var autoFor = null;
    var prevSync = syncStandView;
    syncStandView = function () {
      prevSync.apply(this, arguments);
      try {
        var sh = showing();
        if (sh.length && !liveEvent()) {
          var ev = sh[sh.length - 1];
          if (autoFor !== ev.id) { autoFor = ev.id; standView = viewOf(ev); }
        } else if (!sh.length) {
          autoFor = null;
          if (String(standView).indexOf("rlc-") === 0) standView = "table";
        }
      } catch (e) {}
    };
    // accueil : pendant un event 1v1/2v2, le classement (avec le tableau) prend la grande place des news
    var prevHome = homeHtml;
    homeHtml = function () {
      try {
        if (!liveEvent() && showing().length) {
          syncStandView();
          return '<div class="grid-home event-on"><div class="home-left">' + nextMatchCardHtml() + (matchToday() ? "" : advanceCardHtml()) +
            '<div class="home-pair">' + notificationsCardHtml() + newsPanelHtml() + "</div></div>" +
            '<div class="home-right">' + standingsCardHtml() + trainingTileHtml() + "</div></div>";
        }
      } catch (e) { console.error("[hub+] home", e); }
      return prevHome.apply(this, arguments);
    };
    var prevDraw = drawBracketLinks;
    drawBracketLinks = function () {
      var r = prevDraw.apply(this, arguments);
      try { drawLinks(); } catch (e) {}
      return r;
    };
  } catch (e) { console.error("[hub+] home bracket wrap", e); }
})();

/* ===== RLC ENHANCER : match 1v1/2v2 de ton joueur/duo comme un vrai jour de match (arret du temps, carte, ecran live) ===== */
(function () {
  var REF = null; // match ouvert dans l'ecran live
  var THEMES = {
    open2v2: { ground: "#0b3436", panel2: "#0f4d50", line: "#14b8b8", accent: "#3fe0d0" },
    open1v1: { ground: "#3a1d08", panel2: "#5a2e0e", line: "#ef7d1a", accent: "#ffb25a" },
    worlds2v2: { ground: "#061f20", panel2: "#0a3a3c", line: "#0fb5b5", accent: "#7ff0e6" },
    worlds1v1: { ground: "#2a1204", panel2: "#47220a", line: "#d9661a", accent: "#ffc27a" },
    ewc3v3: { ground: "#07170f", panel2: "#0d2a1b", line: "#1fbf68", accent: "#6dfca9" },
    ewclcq3v3: { ground: "#0b1f15", panel2: "#123526", line: "#3fae73", accent: "#9be8bd" },
  };
  function modes() { var c = C(); return c && c.rlcModes; }
  function roundName(r, R, reg) {
    if (reg && reg.phases && reg.phases[r]) return tl(reg.phases[r].name, { n: reg.phases[r].n });
    var left = Math.pow(2, R - r);
    return left === 2 ? tl("Final") : left === 4 ? tl("Semi-finals") : left === 8 ? tl("Quarter-finals") : left >= 32 ? tl("Round of 32") : tl("Round of 16");
  }
  function lookup(ref) {
    var m = modes(); if (!m || !ref) return null;
    var ev = (m.events || []).find(function (e) { return e.id === ref.evId; });
    var reg = ev && ev.regions && ev.regions[ref.key];
    var mt = reg && reg.rounds[ref.r] && reg.rounds[ref.r][ref.i];
    if (!mt) return null;
    var me = reg.field.findIndex(function (x) { return x.teamId === C().userTeamId; });
    return { ev: ev, reg: reg, mt: mt, me: me, ref: ref };
  }
  function pendingRef() {
    var m = modes(); if (!m || !m.pending) return null;
    var ev = (m.events || []).find(function (e) { return e.id === m.pending.evId; });
    var reg = ev && ev.regions && ev.regions[m.pending.key];
    if (!reg || !reg.pending) return null;
    var ref = { evId: ev.id, key: m.pending.key, r: reg.pending.r, i: reg.pending.i };
    var L = lookup(ref);
    return L && !L.mt.played ? ref : null;
  }
  function pendingNow() { try { return !!pendingRef(); } catch (e) { return false; } }
  function real3v3Due() {
    var c = C(); if (!c) return false;
    return (c.fixtures || []).some(function (f) { return !f.played && !f.rlcTemp && f.date <= c.currentDate && (f.homeId === sideOf(f) || f.awayId === sideOf(f)); });
  }
  function liveTemp() {
    var c = C(); if (!c || c.pendingMatch == null) return null;
    return (c.fixtures || []).find(function (f) { return f.id === c.pendingMatch && f.rlcTemp; }) || null;
  }
  window.rlcPendingNow = pendingNow;
  // une manche du tableau -> une manche du match du jeu (avec les feuilles de match si on les a)
  function gameOf(g, meA) {
    var sum = function (ls, k) { return (ls || []).reduce(function (s, l) { return s + (l[k] || 0); }, 0); };
    var out = { homeGoals: meA ? g.a : g.b, awayGoals: meA ? g.b : g.a, homeScorers: (meA ? g.sa : g.sb) || [], awayScorers: (meA ? g.sb : g.sa) || [], overtime: !!g.ot };
    var hl = meA ? g.la : g.lb, al = meA ? g.lb : g.la;
    if (hl && al) { out.homeLines = hl; out.awayLines = al; out.homeShots = sum(hl, "shots"); out.awayShots = sum(al, "shots"); out.homeSaves = sum(hl, "saves"); out.awaySaves = sum(al, "saves"); if (g.you) out.you = g.you; }
    return out;
  }
  // 1v1 / 2v2 : le temps d'un rendu, le match devient un "duel" du jeu (terrain a 1 ou 2, joueurs du tableau, noms des joueurs)
  var DUEL_BASE = 970000000;
  function asMatch(fx, fn) {
    var c = C();
    if (!c || !fx || !fx.rlcTemp) return fn();
    var L = lookup(fx.rlcTemp);
    if (!L || L.me < 0) return fn();
    var meA = L.mt.a === L.me, mine = L.reg.field[L.me], opp = L.reg.field[meA ? L.mt.b : L.mt.a];
    var mode = L.ev.mode === "1v1" ? 1 : L.ev.mode === "2v2" ? 2 : 3;
    var undo = [];
    var setKey = function (o, k, v) { var had = Object.prototype.hasOwnProperty.call(o, k), old = o[k]; undo.push(function () { if (had) o[k] = old; else delete o[k]; }); o[k] = v; };
    try {
      if (mode === 3) {
        // EWC : le vrai 3v3 du jeu, avec les trois joueurs du tableau de chaque cote
        if (!fx.played) {
          setKey(S, "oppStarters", Object.assign({}, S.oppStarters || {}, (function () { var o = {}; o[fx.id] = opp.ids.slice(0, 3); return o; })()));
        }
      } else {
        var home = teamById(fx.homeId), away = teamById(fx.awayId);
        if (!home || !away) return fn();
        var side = function (n, club, e, isMe) {
          return Object.assign({}, club, { id: DUEL_BASE + n, duelSide: true, mode: mode, name: e.names.join(" & "), abbrev: club.abbrev, clubId: club.id, clubName: club.name, playerIds: e.ids.slice(), lineup: e.ids.slice(), entry: !!isMe });
        };
        var A = side(1, home, mine, true), B = side(2, away, opp, false);
        setKey(c, "duels", Object.assign({}, c.duels || {}, { sides: ((c.duels && c.duels.sides) || []).filter(function (x) { return x.id !== A.id && x.id !== B.id; }).concat([A, B]) }));
        setKey(fx, "duelId", -1); setKey(fx, "mode", mode); setKey(fx, "homeId", A.id); setKey(fx, "awayId", B.id);
      }
      var where = tl(L.ev.name);
      setKey(S, "arenas", Object.assign({}, S.arenas || {}, (function () { var o = {}; o[fx.id] = Object.assign({}, (S.arenas || {})[fx.id] || {}, { name: where }); return o; })()));
      return fn();
    } finally { while (undo.length) { try { undo.pop()(); } catch (e) {} } }
  }
  // la feuille de fin de match d'une serie simulee (le match temporaire n'existe plus)
  var RLC_FT = null;
  function pseudoFx() {
    var L = lookup(REF); if (!L) return null;
    var meA = L.mt.a === L.me, opp = L.reg.field[meA ? L.mt.b : L.mt.a];
    var games = (L.mt.games || []).map(function (g) { return gameOf(g, meA); });
    return {
      id: 900000 + L.ev.id * 1000 + L.ref.r * 50 + L.ref.i, rlc: true, homeId: C().userTeamId, awayId: opp.teamId, bestOf: L.mt.bo, games: games,
      played: !!L.mt.played, homeWins: (meA ? L.mt.wa : L.mt.wb) || 0, awayWins: (meA ? L.mt.wb : L.mt.wa) || 0, date: C().currentDate,
      rlcMe: L.reg.field[L.me].names.join(" & "), rlcOpp: opp.names.join(" & "), rlcComp: tl(L.ev.name) + " · " + roundName(L.ref.r, L.reg.R, L.reg),
    };
  }
  function themeFor(ev) {
    var col = THEMES[(ev.kind === "worlds" || ev.kind === "ewc" || ev.kind === "ewclcq" ? ev.kind : "open") + ev.mode];
    return col ? { name: tl(ev.name), colors: col } : null;
  }
  function liveRlc() {
    var m = modes(); if (!m) return null;
    var p = pendingRef();
    if (p) return lookup(p).ev;
    return (m.events || []).find(function (e) { return e.stage === "live" && e.regions; }) || null;
  }
  try {
    // le jeu sait qu'un match t'attend : le bouton Avancer disparait comme un jour de match 3v3
    var prevToday = matchToday;
    matchToday = function () { return prevToday.apply(this, arguments) || pendingNow(); };
    // carte "Simuler le match" sur l'accueil
    var prevCard = nextMatchCardHtml;
    nextMatchCardHtml = function () {
      try {
        if (!real3v3Due() && pendingNow()) {
          var L = lookup(pendingRef());
          var live = liveTemp();
          if (live) {
            return '<div class="card"><div class="card-h">' + esc(tl(L.ev.name)) + " &middot; " + esc(roundName(L.ref.r, L.reg.R, L.reg)) + "</div>" +
              '<div class="card-b" style="text-align:center;"><div class="matchmeta">' + tl("Match\x20in\x20progress\x20&mdash;\x20result\x20records\x20automatically") + "</div>" +
              '<div class="btnrow"><button class="btn danger sm" data-action="cancel-play">' + tl("Cancel match") + "</button></div></div></div>";
          }
          var meA = L.mt.a === L.me, opp = L.reg.field[meA ? L.mt.b : L.mt.a], mine = L.reg.field[L.me];
          var t = teamById(opp.teamId);
          var started = (L.mt.games || []).length > 0;
          var us = (meA ? L.mt.wa : L.mt.wb) || 0, them = (meA ? L.mt.wb : L.mt.wa) || 0;
          var inPick = mine.ids.indexOf(C().userPlayerId) >= 0;
          var vsTxt = esc(mine.names.join(" & ")) + " " + esc(tl("vs")) + " " + esc(opp.names.join(" & "));
          var comp = esc(tl(L.ev.name)) + " &middot; " + esc(roundName(L.ref.r, L.reg.R, L.reg)) + " &middot; " + esc(tl("best of {n}", { n: L.mt.bo }));
          return '<div class="match-choice"><button class="mc mc-play rlc-mc" data-action="rlc-play">' +
            '<span class="mc-title">' + esc(inPick ? tl("Play match") : tl("Watch match")) + "</span>" +
            '<span class="mc-when">' + (started ? tl("Series {a}&ndash;{b}", { a: us, b: them }) + " &middot; " + tl("Game {n}", { n: L.mt.games.length + 1 }) : esc(fmtDate(C().currentDate))) + "</span>" +
            '<span class="mc-sub">' + vsTxt + "</span>" +
            (inPick ? "" : '<span class="mc-benched">' + (L.ev.mode === "3v3" ? tl("Your team plays it with bots &mdash; watch it in Rocket League") : L.ev.mode === "2v2" ? tl("Your duo plays it with bots &mdash; watch it in Rocket League") : tl("Your player plays it as a bot &mdash; watch it in Rocket League")) + "</span>") +
            '<span class="mc-comp">' + comp + "</span>" +
            '<span class="mc-crest">' + (t ? crest(t, "big") : "") + "</span></button>" +
            '<button class="mc mc-sim rlc-mc-sim" data-action="rlc-sim-open">' +
            '<span class="mc-title">' + esc(started ? tl("Continue sim") : tl("Sim match")) + "</span>" +
            '<span class="mc-when">' + (started ? tl("Series {a}&ndash;{b}", { a: us, b: them }) + " &middot; " + tl("Game {n}", { n: L.mt.games.length + 1 }) : esc(fmtDate(C().currentDate))) + "</span>" +
            '<span class="mc-sub">' + vsTxt + "</span>" +
            '<span class="mc-comp">' + comp + "</span>" +
            '<span class="mc-arrow">&#9654;&#9654;</span></button></div>';
        }
      } catch (e) { console.error("[hub+] match card", e); }
      return prevCard.apply(this, arguments);
    };
    // couleurs de l'event
    var prevTheme2 = currentTheme;
    currentTheme = function () {
      try {
        var c = C();
        if (c && bigList !== "rlc-career" && bigList !== "rlc-biz" && bigList !== "board" && bigList !== "facilities" && !(c.events || []).find(evLive)) {
          var ev = liveRlc();
          var th = ev && themeFor(ev);
          if (th) return th;
        }
      } catch (e) {}
      return prevTheme2.apply(this, arguments);
    };
    // ecran live du jeu, branche sur le match 1v1/2v2
    var prevFx = seriesSimFixture;
    seriesSimFixture = function () {
      if (seriesSim && seriesSim.fxId === "rlc") return pseudoFx();
      return prevFx.apply(this, arguments);
    };
    var prevComp = compOf;
    compOf = function (fx) {
      if (fx && fx.rlc) return { name: fx.rlcComp };
      if (fx && fx.rlcTemp && fx.rlcNames) return { name: tl(fx.rlcNames.comp) + " \u00b7 " + tl(fx.rlcNames.round, { n: fx.rlcNames.n }) };
      return prevComp.apply(this, arguments);
    };
    var prevSS = seriesSimHtml;
    seriesSimHtml = function () {
      var html = prevSS.apply(this, arguments);
      try {
        if (seriesSim && seriesSim.fxId === "rlc") {
          var fx = pseudoFx();
          if (fx) {
            var swap = function (h, side, names, club) {
              var re = new RegExp('(<div class="ft-club ft-club-' + side + '">[\\s\\S]*?<div class="ft-club-name">)[^<]*(</div>)');
              return h.replace(re, "$1" + esc(names) + (names === club ? "" : '<small class="rlc-ft-club">' + esc(club) + "</small>") + "$2");
            };
            var mineT = teamById(fx.homeId), oppT = teamById(fx.awayId);
            html = swap(html, "l", fx.rlcMe, mineT ? mineT.name : "");
            html = swap(html, "r", fx.rlcOpp, oppT ? oppT.name : "");
          }
        }
      } catch (e) {}
      return html;
    };
    var prevFT = fullTimeHtml;
    fullTimeHtml = function () {
      var self = this, args = arguments, c = C(), html;
      var own = c && (c.fixtures || []).find(function (f) { return f.id === ftFx; });
      var extra = !own && RLC_FT && RLC_FT.id === ftFx ? RLC_FT : null;
      if (extra) c.fixtures.push(extra);
      try {
        var cur = own || extra;
        html = cur && cur.rlcTemp ? asMatch(cur, function () { return prevFT.apply(self, args); }) : prevFT.apply(self, args);
      } finally { if (extra) { var k = c.fixtures.indexOf(extra); if (k >= 0) c.fixtures.splice(k, 1); } }
      try {
        var fx = own || extra;
        if (fx && fx.rlcTemp && fx.rlcNames) {
          var swap = function (h, side, names, club) {
            var re = new RegExp('(<div class="ft-club ft-club-' + side + '">[\\s\\S]*?<div class="ft-club-name">)[^<]*(</div>)');
            return h.replace(re, "$1" + esc(names) + (names === club ? "" : '<small class="rlc-ft-club">' + esc(club) + "</small>") + "$2");
          };
          var a = teamById(fx.homeId), b = teamById(fx.awayId);
          html = swap(html, "l", fx.rlcNames.home, a ? a.name : "");
          html = swap(html, "r", fx.rlcNames.away, b ? b.name : "");
        }
      } catch (e) {}
      return html;
    };
    // avant-match : terrain a 1 / 2 / 3 et compos du tableau, comme un match 3v3
    var prevMP = matchPreviewHtml;
    matchPreviewHtml = function () {
      var self = this, args = arguments;
      try {
        var fx = previewFixture();
        if (fx && fx.rlcTemp) {
          return asMatch(fx, function () { return prevMP.apply(self, args); });
        }
      } catch (e) { console.error("[hub+] preview", e); }
      return prevMP.apply(self, args);
    };
    // ecran de chargement / match en cours : noms des joueurs
    var prevMS = matchScreenHtml;
    matchScreenHtml = function () {
      var html = prevMS.apply(this, arguments);
      try {
        var fx = liveTemp();
        if (fx && fx.rlcNames) {
          var a = teamById(fx.homeId), b = teamById(fx.awayId);
          var map = {};
          if (a) map[esc(a.name)] = fx.rlcNames.home + "|" + a.name;
          if (b) map[esc(b.name)] = fx.rlcNames.away + "|" + b.name;
          html = html.replace(/(<div class="ml-name">)([^<]*)(<\/div>)/g, function (all, x, txt, y) {
            var k = map[txt.trim()]; if (!k) return all;
            var parts = k.split("|");
            return x + esc(parts[0]) + (parts[0] === parts[1] ? "" : '<small class="rlc-ft-club">' + esc(parts[1]) + "</small>") + y;
          });
        }
      } catch (e) {}
      return html;
    };
    // Avancer en continu : s'arrete sur ton match 1v1/2v2
    var prevAdvStep = advanceStep;
    advanceStep = async function () {
      var r = await prevAdvStep.apply(this, arguments);
      try { if (pendingNow() && stopAutoAdvance()) render(); } catch (e) {}
      return r;
    };
    // "Simuler jusqu'au" : simule ton match 1v1/2v2 d'un coup, comme les matchs 3v3
    var prevSimStep = simStep;
    simStep = async function () {
      if (simToRunning() && pendingNow()) {
        simTimer = null;
        try { var res = await rlcMod.simRlcGame(true); if (res) S = res; }
        catch (e) { stopSimTo("error"); render(); return; }
        render();
        if (simToRunning()) simTimer = setTimeout(simStep, SIM_MATCH_MS);
        return;
      }
      return prevSimStep.apply(this, arguments);
    };
  } catch (e) { console.error("[hub+] live wrap", e); }
  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-ft-club{display:block;font-size:11px;font-weight:600;opacity:.65;letter-spacing:.04em;margin-top:2px}";
    document.head.appendChild(st);
  } catch (e) {}
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("[data-action]") : null;
    if (!el) return;
    var act = el.dataset.action;
    if (act === "rlc-play") {
      // comme un match 3v3 : la fenetre "Avant-match" (terrain, compos) puis Jouer / Regarder lance Rocket League
      ev.preventDefault(); ev.stopPropagation();
      (async function () {
        try {
          try { closeModal(); } catch (e) {}
          var r = await rlcMod.prepareRlcMatch();
          var res = r.result || {};
          if (res.ok === false || res.fixtureId == null) { showToast(res.error || tl("Could not start the match."), "error"); S = await window.hub.getState(); render(); return; }
          S = r.snapshot || await window.hub.getState();
          previewFx = res.fixtureId; previewSide = "mine"; bigList = "preview"; windowJustOpened = true;
          render();
        } catch (e) { console.error("[hub+] preview", e); try { showToast(tl("Could not start the match."), "error"); } catch (x) {} }
      })();
      return;
    }
    if (act === "rlc-sim-open") {
      ev.preventDefault(); ev.stopPropagation();
      REF = pendingRef();
      if (!REF) { render(); return; }
      try { closeModal(); } catch (e) {}
      openSeriesSim("rlc");
      return;
    }
    if (!(seriesSim && seriesSim.fxId === "rlc")) return;
    if (act === "ss-sim") {
      ev.preventDefault(); ev.stopPropagation();
      if (seriesSim.busy || ssRunLive()) return;
      seriesSim.busy = true; renderWindows();
      rlcMod.simRlcGame(false).then(function (res) {
        if (!seriesSim || seriesSim.fxId !== "rlc") return;
        seriesSim.busy = false;
        if (!res || res.ok === false) { if (res) S = res; showToast(tl("The game could not be simulated."), "error"); render(); return; }
        S = res;
        var fx = pseudoFx();
        if (fx && fx.games.length) startSeriesSimRun(fx, fx.games.length - 1);
        render();
      }, function () { if (seriesSim) seriesSim.busy = false; showToast(tl("The game could not be simulated."), "error"); render(); });
      return;
    }
    if (act === "ss-fulltime" || act === "big-close") {
      var ft = null;
      if (act === "ss-fulltime") {
        ev.preventDefault(); ev.stopPropagation();
        try {
          var L = lookup(REF), fx = pseudoFx();
          if (L && fx && fx.games.length) {
            var meA = L.mt.a === L.me, opp = L.reg.field[meA ? L.mt.b : L.mt.a];
            ft = Object.assign(fx, { rlcTemp: { evId: REF.evId, key: REF.key, r: REF.r, i: REF.i }, rlcNames: { home: L.reg.field[L.me].names.join(" & "), away: opp.names.join(" & "), mode: L.ev.mode }, played: !!L.mt.played });
          }
        } catch (e) { ft = null; }
      }
      stopSeriesSimFrame(); seriesSim = null; REF = null;
      if (act === "ss-fulltime") {
        RLC_FT = ft;
        if (ft) { ftFx = ft.id; ftGame = ft.games.length - 1; officeOpen = false; bigList = "fulltime"; windowJustOpened = true; }
        else bigList = null;
        render();
      }
    }
  }, true);
})();
})();
