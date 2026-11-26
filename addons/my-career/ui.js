/* My career - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: Office > My career.
   No copy, reuse or redistribution without Milan's written permission. */
/* ===== RLC ENHANCER : Bureau > Ma carriere (clubs, dates, depart, titres, classement par saison) ===== */
(function () {
  var pick = "overview";
  function esc3(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function car() { return (S && S.rlcCareer) || null; }
  function regName(id) { var r = ((C() || {}).regions || []).find(function (x) { return x.id === id; }); return r ? r.name : String(id || "").toUpperCase(); }
  function rank(n) { return n ? ordinal(n) : "&mdash;"; }
  function kindName(k) {
    return { open: tl("Opens"), major: tl("Majors"), lcq: tl("Last Chance Qualifier"), worlds: tl("World Championship"), rlc1v1: "1v1", rlc2v2: "2v2" }[k] || k;
  }
  function stintKey(s, i) { return "s" + i; }
  function dates(s) { return fmtDateShort(s.start) + " " + esc3(String(s.start || "").slice(0, 4)) + " &ndash; " + (s.end ? fmtDateShort(s.end) + " " + esc3(String(s.end).slice(0, 4)) : esc3(tl("Today"))); }
  function reasonText(s) {
    if (s.reason === "current") return tl("Current club");
    if (s.reason === "sacked") return s.to ? tl("Sacked, then signed for {club}", { club: s.to }) : tl("Sacked");
    return tl("Left to sign for {club}", { club: s.to || "" });
  }
  function statusCls(s) { return s.reason === "current" ? "on" : s.reason === "sacked" ? "missed" : "none"; }
  function cardsHtml(d) {
    var titlesAll = d.stints.reduce(function (n, s) { return n + s.titles.length; }, 0);
    var cards = [{ key: "overview", name: tl("Season by season"), desc: tl("Since {date}", { date: d.start ? fmtDateShort(d.start) + " " + String(d.start).slice(0, 4) : "" }), st: null, sum: countText(d) }]
      .concat(d.stints.map(function (s, i) {
        return { key: stintKey(s, i), name: s.name, desc: dates(s), st: s, crest: teamById(s.teamId) };
      }));
    return cards.map(function (c) {
      var nT = c.st ? c.st.titles.length : 0;
      var foot = c.st ? '<span class="fac-card-price">' + esc3(nT === 0 ? tl("No title") : nT === 1 ? tl("1 title") : tl("{n} titles", { n: nT })) + "</span>" : "";
      var status = c.st ? '<div class="bd-status bd-' + statusCls(c.st) + '"><i></i>' + esc3(c.st.reason === "current" ? tl("Current club") : c.st.reason === "sacked" ? tl("Sacked") : tl("Left")) + "</div>" : '<div class="bd-status"></div>';
      return '<div class="fac-card bd-card' + (c.key === pick ? " on" : "") + '" data-action="rlc-career-pick" data-key="' + c.key + '" role="button" tabindex="0">' +
        '<div class="fac-card-name">' + (c.crest ? '<span class="rlc-car-crest">' + crest(c.crest, "small") + "</span>" : "") + esc3(c.name) + "</div>" +
        '<div class="fac-card-desc">' + (c.st ? c.desc : esc3(c.desc)) + "</div>" + (c.sum ? '<div class="fac-card-desc" style="margin-top:6px;font-weight:700">' + c.sum + "</div>" : "") + status + '<div class="fac-card-foot">' + foot + "</div></div>";
    }).join("");
  }
  function seasonTable(rows, withClub) {
    if (!rows.length) return '<div class="bd-note">' + esc3(tl("No finished season yet.")) + "</div>";
    return '<table class="std rlc-car-t" style="width:100%"><thead><tr><th class="l">' + esc3(tl("Season")) + "</th>" + (withClub ? '<th class="l">' + esc3(tl("Club")) + "</th>" : "") +
      "<th>" + esc3(tl("World")) + "</th><th>" + esc3(tl("Region")) + "</th><th>" + esc3(tl("Points")) + "</th></tr></thead><tbody>" +
      rows.slice().reverse().map(function (r) {
        var note = !r.done ? " <small>(" + esc3(tl("in progress")) + ")</small>" : r.left ? " <small>(" + esc3(tl("left during the season")) + ")</small>" : "";
        return '<tr><td class="l">' + esc3(tl("Season {n}", { n: r.season })) + note + "</td>" + (withClub ? '<td class="l">' + esc3(r.club) + "</td>" : "") +
          "<td>" + rank(r.world) + "</td><td>" + rank(r.regional) + "</td><td>" + (r.points || 0) + "</td></tr>";
      }).join("") + "</tbody></table>";
  }
  function detailHtml(d) {
    if (pick === "overview") {
      return '<div class="fac-d-head"><div class="fac-d-name">' + esc3(tl("Season by season")) + "</div></div>" +
        '<div class="fac-d-sub">' + esc3(tl("Your club at the end of each season, with its place in the world ranking and in its region.")) + "</div>" +
        seasonTable(d.seasons, true) +
        '<div class="tb-sechead" style="margin-top:18px">' + esc3(tl("Clubs")) + '</div><div class="bd-list">' +
        d.stints.map(function (s) { return bdRow(statusCls(s), "<b>" + esc3(s.name) + "</b> &middot; " + esc3(regName(s.region)), dates(s)); }).join("") + "</div>";
    }
    var i = Number(pick.slice(1)), s = d.stints[i];
    if (!s) { pick = "overview"; return detailHtml(d); }
    var t = teamById(s.teamId);
    var h = '<div class="fac-d-head"><div class="fac-d-name">' + (t ? '<span class="rlc-car-crest big">' + crest(t, "small") + "</span>" : "") + esc3(s.name) + "</div></div>" +
      '<div class="fac-d-sub">' + esc3(regName(s.region)) + " &middot; " + dates(s) + "</div>" +
      '<div class="bd-list">' + bdRow(statusCls(s), esc3(reasonText(s)), null) + "</div>";
    h += '<div class="tb-sechead" style="margin-top:16px">' + esc3(tl("Titles")) + "</div>";
    h += s.titles.length ? '<div class="bd-list">' + s.titles.map(function (x) {
      var nm = x.kind === "rlc1v1" || x.kind === "rlc2v2" ? tl(x.name) : x.name;
      return bdRow("met", "<b>" + esc3(nm) + "</b>" + (x.region ? " &middot; " + esc3(regName(x.region)) : ""), esc3(tl("Season {n}", { n: x.season })));
    }).join("") + "</div>" : '<div class="bd-note">' + esc3(tl("No title with this club.")) + "</div>";
    var kinds = ["worlds", "major", "lcq", "open"].filter(function (k) { return s.best[k]; });
    h += '<div class="tb-sechead" style="margin-top:16px">' + esc3(tl("Best results")) + "</div>";
    h += kinds.length ? '<div class="bd-list">' + kinds.map(function (k) {
      var b = s.best[k];
      return bdRow(b.place === 1 ? "met" : "none", esc3(kindName(k)) + ' <span class="bd-sub">' + esc3(tl("{n} played", { n: b.played })) + "</span>",
        "<b>" + ordinal(b.place) + "</b>" + (b.n > 1 ? " &times;" + b.n : ""));
    }).join("") + "</div>" : '<div class="bd-note">' + esc3(tl("No tournament finished with this club yet.")) + "</div>";
    h += '<div class="tb-sechead" style="margin-top:16px">' + esc3(tl("Season by season")) + "</div>" + seasonTable(s.seasons, false);
    return h;
  }
  function windowHtml() {
    var d = car();
    if (!d || !d.stints || !d.stints.length) return '<div class="ow-empty">' + esc3(tl("No career to show yet.")) + "</div>";
    var cur = teamById(C().userTeamId);
    return '<div class="two-blocks fac-screen board-screen rlc-career">' +
      '<button class="ow-close tb-close" data-action="big-close" aria-label="' + esc3(tl("Close")) + '">&times;</button>' +
      '<div class="tb-light"><div class="tb-col"><div class="tb-title">' + esc3(tl("My career")) + "</div>" +
      '<div class="fac-sub">' + esc3(tl("Every club you have managed, how it ended and what you won.")) + "</div></div>" +
      '<div class="fac-cards">' + cardsHtml(d) + "</div></div>" +
      '<div class="tb-dark"><div class="tb-scroll">' + detailHtml(d) + "</div></div></div>";
  }
  try {
    BIG_LISTS["rlc-career"] = { title: "My career", bare: true, render: windowHtml };
  } catch (e) { console.error("[hub+] career list", e); }
  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-car-crest{display:inline-flex;vertical-align:middle;margin-right:8px}.rlc-car-crest .crest{width:22px;height:22px}.rlc-car-crest.big .crest{width:30px;height:30px}" +
      ".rlc-low-col{display:flex;flex-direction:column;gap:10px;min-width:0}.rlc-low-col>.tile{flex:1 1 auto;margin:0}.rlc-career .fac-card-desc{white-space:normal}.rlc-car-t td small{opacity:.6;font-size:10px}.rlc-car-tile{font-size:13px;line-height:1.5;opacity:.85}";
    document.head.appendChild(st);
  } catch (e) {}
  // theme neutre comme le board
  try {
    var prevTheme = currentTheme;
    currentTheme = function () { return bigList === "rlc-career" ? BASE_THEME : prevTheme.apply(this, arguments); };
  } catch (e) {}
  function countText(d) {
    var titles = d.stints.reduce(function (n, s) { return n + s.titles.length; }, 0);
    return (d.stints.length === 1 ? tl("1 club") : tl("{n} clubs", { n: d.stints.length })) + " &middot; " + (titles === 1 ? tl("1 title") : tl("{n} titles", { n: titles }));
  }
  function tileHtml2() {
    var d = car();
    if (!d || isPlayerMode()) return "";
    var cur = d.stints[0];
    return contentTileHtml({
      title: tl("My career"), cls: "clickable rlc-car-tile-w",
      attrs: ' data-action="see-all" data-key="rlc-career" role="button" tabindex="0"',
      body: '<div class="rlc-car-tile">' + countText(d) + (cur && cur.start ? "<br>" + esc3(tl("At {club} since {date}", { club: cur.name, date: fmtDateShort(cur.start) + " " + String(cur.start).slice(0, 4) })) : "") + "</div>",
    });
  }
  // tuile dans le Bureau : en bas, entre les notifications et les installations (ou apres les paris)
  try {
    var prevFac = facilitiesTileHtml;
    facilitiesTileHtml = function () {
      var html = prevFac.apply(this, arguments);
      try {
        var t = tileHtml2(), b = window.__rlcBizTile ? window.__rlcBizTile() : "";
        return t || b ? '<div class="rlc-low-col">' + t + b + html + "</div>" : html;
      } catch (e) { return html; }
    };
    var prevBets = betsTileHtml;
    betsTileHtml = function () {
      var html = prevBets.apply(this, arguments);
      try { return S.facilities ? html : html + tileHtml2() + (window.__rlcBizTile ? window.__rlcBizTile() : ""); } catch (e) { return html; }
    };
  } catch (e) {}
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action="rlc-career-pick"]') : null;
    if (!el) return;
    ev.preventDefault(); ev.stopPropagation();
    pick = el.dataset.key || "overview";
    render();
  }, true);
})();
