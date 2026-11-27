/* Archives addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Game window part: the Archives tab (between Socials and the inbox), taken from RLC Enhancer.
   Uses the game's globals: tab, tabInnerHtml, topbarHtml, render, tl, crest, fmtDateShort, fmtMoney, showToast, S. */
(function () {
  var A = { season: null, view: "events", region: "all", event: null, team: null, data: {}, teamData: {}, seasons: null, loading: false };
  function e7(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load(q, cb) {
    if (A.loading) return;
    A.loading = true;
    hubPlus.call("archives", "query", q).then(function (res) {
      A.loading = false;
      if (!res || !res.ok) { showToast(tl("Error: {message}", { message: (res && res.error) || "?" }), "error"); return; }
      var r = res.result || {};
      if (r.seasons) A.seasons = r.seasons;
      cb(r);
      render();
    }).catch(function (e) { A.loading = false; showToast(tl("Error: {message}", { message: e.message }), "error"); });
  }
  function cur() { return A.season == null ? (A.seasons && A.seasons[0] ? A.seasons[0].season : null) : A.season; }
  function D() { var n = cur(); return n == null ? null : A.data[n] || null; }
  // a cache per career and day: a new day, a new season or another save means fresh data
  function careerKey() { var c = typeof S !== "undefined" && S && S.career; return c ? [c.userTeamId, c.season, c.currentDate, (c.seasonHistory || []).length].join("|") : ""; }
  function ensure() {
    var k = careerKey();
    if (k !== A.key) { A.key = k; A.data = {}; A.teamData = {}; A.seasons = null; if (A.season != null && !(S.career && S.career.seasonHistory || []).some(function (h) { return h.season === A.season; })) A.season = null; }
    var n = cur();
    if (A.team != null) { if (!A.teamData[A.team]) load({ team: A.team }, function (r) { if (r.team) A.teamData[A.team] = r.team; }); return; }
    if (n == null || !A.data[n]) load({ season: n }, function (r) { if (r.season) A.data[r.season.season] = r.season; });
  }
  function teamOf(d, id) { return (d.teams || []).find(function (t) { return t.id === id; }) || { id: id, name: "?", abbrev: "?" }; }
  function crestOf(t) { try { return crest(t, "small"); } catch (e) { return ""; } }
  function regName(d, id) { var r = (d.regions || []).find(function (x) { return x.id === id; }); return r ? r.short || r.name : id; }
  function modeTag(ev) { return ev.kind === "ewc" ? "EWC" : ev.kind === "ewclcq" ? "EWC LCQ" : ev.mode === "1v1" || ev.mode === "2v2" ? ev.mode : ""; }
  function kindClass(ev) { return ev.kind === "worlds" || ev.kind === "ewc" ? "big" : ev.kind === "major" ? "major" : ev.kind === "lcq" || ev.kind === "ewclcq" ? "lcq" : "open"; }
  function teamLink(d, id, names) {
    var t = teamOf(d, id);
    var label = names && names.length && !(names.length === 1 && names[0] === t.name) ? names.join(" & ") + ' <small>' + e7(t.name) + "</small>" : e7(t.name);
    return '<span class="arc-team" data-action="arc-team" data-id="' + id + '">' + crestOf(t) + '<span class="arc-tn">' + label + "</span></span>";
  }
  function chips(items, on, action) {
    return items.map(function (x) { return '<button class="arc-chip' + (String(x[0]) === String(on) ? " on" : "") + '" data-action="' + action + '" data-v="' + e7(x[0]) + '">' + e7(x[1]) + "</button>"; }).join("");
  }
  function headHtml(d) {
    var seasons = (A.seasons || []).map(function (s) { return [s.season, s.label + (s.current ? " \u2022" : "")]; });
    var h = '<div class="arc-head"><div class="arc-title">' + e7(tl("Archives")) + '</div><div class="arc-sub">' + e7(tl("Every season, every region, every event of your career.")) + "</div></div>";
    if (A.team != null) return h;
    h += '<div class="arc-bar">' + chips(seasons, cur(), "arc-season") + "</div>";
    h += '<div class="arc-bar">' + chips([["events", tl("Events")], ["ranking", tl("RLCS ranking")], ["teams", tl("Teams")]], A.view, "arc-view") + "</div>";
    if (d) {
      var regs = [["all", tl("All")], ["intl", tl("International events")]].concat((d.regions || []).map(function (r) { return [r.id, r.short || r.name]; }));
      if (A.view !== "events") regs = [["all", tl("World")]].concat((d.regions || []).map(function (r) { return [r.id, r.short || r.name]; }));
      h += '<div class="arc-bar">' + chips(regs, A.region, "arc-region") + "</div>";
    }
    return h;
  }
  function eventsHtml(d) {
    var list = d.events.filter(function (ev) {
      if (A.region === "all") return true;
      if (A.region === "intl") return ev.region == null;
      return ev.region === A.region;
    });
    if (!list.length) return '<div class="arc-empty">' + e7(tl("No event here yet.")) + "</div>";
    return '<div class="arc-list">' + list.map(function (ev) {
      var champ = ev.champion != null ? teamLink(d, ev.champion, ev.championNames) : '<span class="arc-dim">' + e7(ev.stage === "done" ? "" : tl("Not played yet")) + "</span>";
      var tag = modeTag(ev);
      return '<div class="arc-row arc-k-' + kindClass(ev) + (A.event === ev.key ? " on" : "") + '" data-action="arc-event" data-key="' + e7(ev.key) + '">' +
        '<span class="arc-date">' + e7(fmtDateShort(ev.startDate)) + "</span>" +
        '<span class="arc-ename">' + e7(tl(ev.name)) + (tag ? ' <i class="arc-tag">' + e7(tag) + "</i>" : "") + "</span>" +
        '<span class="arc-reg">' + e7(ev.region ? regName(d, ev.region) : tl("World")) + "</span>" +
        '<span class="arc-champ">' + champ + "</span></div>" + (A.event === ev.key ? eventDetailHtml(d, ev) : "");
    }).join("") + "</div>";
  }
  function stageName(st) {
    if (!st) return tl("Matches");
    if (st.indexOf("group:") === 0) return tl("Group {g}", { g: st.slice(6) });
    return { final: tl("Grand final"), semis: tl("Semi-finals"), quarters: tl("Quarter-finals"), lower: tl("Lower bracket"), playoffs: tl("Playoffs") }[st] || st;
  }
  function eventDetailHtml(d, ev) {
    var h = '<div class="arc-detail">';
    if (ev.placings.length) {
      h += '<div class="arc-col"><div class="arc-h">' + e7(tl("Final standings")) + "</div><table class=\"arc-table\">" + ev.placings.map(function (p) {
        var cls = p.place === 1 ? "g" : p.place === 2 ? "s" : p.place <= 4 ? "b" : "";
        return "<tr" + (p.teamId === d.userTeamId ? ' class="me"' : "") + '><td class="arc-pl ' + cls + '">' + e7(p.label) + "</td><td>" + teamLink(d, p.teamId, p.names) + '</td><td class="arc-r">' + (p.prize ? e7(fmtMoney(p.prize)) : "") + "</td></tr>";
      }).join("") + "</table>" + (ev.finalScore ? '<div class="arc-dim" style="margin-top:6px">' + e7(tl("Final: {score}", { score: ev.finalScore })) + "</div>" : "") + "</div>";
    }
    if (ev.series && ev.series.length) {
      var groups = {}, order = [];
      ev.series.forEach(function (x) { if (!groups[x.stage]) { groups[x.stage] = []; order.push(x.stage); } groups[x.stage].push(x); });
      order.sort(function (a, b) { var r = function (k) { return k.indexOf("group:") === 0 ? 0 : k === "lower" ? 2 : k === "quarters" ? 3 : k === "semis" ? 4 : k === "final" ? 5 : 1; }; return r(a) - r(b) || (a < b ? -1 : 1); });
      h += '<div class="arc-col"><div class="arc-h">' + e7(tl("Series")) + "</div>" + order.map(function (k) {
        return '<div class="arc-sh">' + e7(stageName(k)) + "</div>" + groups[k].map(function (x) {
          var ta = teamOf(d, x.a), tb = teamOf(d, x.b);
          return '<div class="arc-ser"><span class="' + (x.w === x.a ? "w" : "") + '" data-action="arc-team" data-id="' + x.a + '">' + e7(ta.name) + '</span><b>' + (x.wa == null ? "&ndash;" : x.wa + "-" + x.wb) + '</b><span class="' + (x.w === x.b ? "w" : "") + '" data-action="arc-team" data-id="' + x.b + '">' + e7(tb.name) + "</span></div>";
        }).join("");
      }).join("") + "</div>";
    }
    return h + "</div>";
  }
  function titlesOf(d, id) { return d.events.filter(function (ev) { return ev.champion === id && ev.src === "game"; }).length; }
  function rankingHtml(d) {
    var teams = d.teams.filter(function (t) { return A.region === "all" || t.region === A.region; })
      .sort(function (a, b) { return (d.ranking[b.id] || 0) - (d.ranking[a.id] || 0); });
    return '<div class="arc-rank-box"><table class="arc-table arc-rank"><tr><th>#</th><th>' + e7(tl("Team")) + "</th><th>" + e7(tl("Region")) + '</th><th class="arc-r">' + e7(tl("Titles")) + '</th><th class="arc-r">' + e7(tl("Points")) + "</th></tr>" +
      teams.map(function (t, i) {
        return "<tr" + (t.id === d.userTeamId ? ' class="me"' : "") + "><td>" + (i + 1) + "</td><td>" + teamLink(d, t.id) + "</td><td>" + e7(regName(d, t.region)) + '</td><td class="arc-r">' + (titlesOf(d, t.id) || "") + '</td><td class="arc-r"><b>' + (d.ranking[t.id] || 0) + "</b></td></tr>";
      }).join("") + "</table></div>";
  }
  function teamsHtml(d) {
    var teams = d.teams.filter(function (t) { return A.region === "all" || t.region === A.region; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    return '<div class="arc-grid">' + teams.map(function (t) {
      return '<div class="arc-tile" data-action="arc-team" data-id="' + t.id + '">' + crestOf(t) + '<div><b>' + e7(t.name) + '</b><div class="arc-dim">' + e7(regName(d, t.region)) + "</div></div></div>";
    }).join("") + "</div>";
  }
  function teamPageHtml() {
    var td = A.teamData[A.team];
    var back = '<button class="arc-chip" data-action="arc-back">&larr; ' + e7(tl("Back")) + "</button>";
    if (!td) return back + '<div class="arc-empty">' + e7(tl("Loading...")) + "</div>";
    var last = td.seasons[0] || {};
    var titles = td.seasons.reduce(function (n, r) { return n + r.titles; }, 0);
    var h = back + '<div class="arc-thead">' + crestOf(last) + '<div><div class="arc-title">' + e7(last.name || "?") + '</div><div class="arc-sub">' + e7(tl("{n} seasons in the archives · {t} titles", { n: td.seasons.length, t: titles })) + "</div></div></div>";
    h += td.seasons.map(function (r) {
      var res = r.results.map(function (x) {
        var cls = x.place === 1 ? "g" : x.place === 2 ? "s" : x.place <= 4 ? "b" : "";
        var tag = x.kind === "ewc" ? "EWC" : x.kind === "ewclcq" ? "EWC LCQ" : x.mode === "1v1" || x.mode === "2v2" ? x.mode : "";
        return '<span class="arc-res ' + cls + '" title="' + e7(x.names ? x.names.join(" & ") : "") + '">' + e7(tl(x.name)) + (tag ? " " + e7(tag) : "") + " <b>" + e7(x.label) + "</b></span>";
      }).join("");
      return '<div class="arc-season"><div class="arc-sh2"><b>' + e7(r.label) + "</b> &middot; " + e7(r.name) + (r.current ? " &middot; " + e7(tl("in progress")) : "") +
        '<span class="arc-pts">' + e7((r.current && !r.points ? tl("Season in progress") : tl("{p} RLCS points · #{r} in region · #{w} in the world", { p: r.points, r: r.regionRank || "-", w: r.worldRank || "-" }))) + "</span></div>" +
        '<div class="arc-reslist">' + (res || '<span class="arc-dim">' + e7(tl("No result yet.")) + "</span>") + "</div></div>";
    }).join("");
    return h;
  }
  function archivesHtml() {
    ensure();
    var d = D(), body;
    if (A.team != null) body = teamPageHtml();
    else if (!d) body = '<div class="arc-empty">' + e7(tl("Loading...")) + "</div>";
    else body = A.view === "ranking" ? rankingHtml(d) : A.view === "teams" ? teamsHtml(d) : eventsHtml(d);
    return '<div class="rlc-arc">' + headHtml(d) + '<div class="arc-body">' + body + "</div></div>";
  }
  try {
    var prevTab = tabInnerHtml;
    tabInnerHtml = function () {
      if (tab !== "archives") return prevTab.apply(this, arguments);
      var html = archivesHtml(), y = A.scroll || 0;
      if (y) requestAnimationFrame(function () { var el = document.querySelector(".rlc-arc"); if (el) el.scrollTop = y; });
      return html;
    };
    var prevTop = topbarHtml;
    topbarHtml = function () {
      var html = prevTop.apply(this, arguments);
      try {
        var btn = '<button class="' + (tab === "archives" ? "active" : "") + '" data-action="tab" data-tab="archives">' + tl("Archives") + "</button>";
        // manager career: before the inbox; player career: before the agency; else before Setup
        var i = -1, keys = ['data-tab="inbox"', 'data-tab="agency"', 'data-tab="setup"'];
        for (var k = 0; k < keys.length && i < 0; k++) i = html.indexOf(keys[k]);
        if (i < 0) return html;
        var j = html.lastIndexOf("<button", i);
        return j < 0 ? html : html.slice(0, j) + btn + html.slice(j);
      } catch (e) { return html; }
    };
  } catch (e) { console.error("[hub+] archives tab", e); }
  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-arc{height:100%;overflow-y:auto;box-sizing:border-box;padding:var(--s-4,20px) max(var(--s-4,20px),calc((100% - 1180px)/2))}.arc-head{margin-bottom:10px}.arc-title{font-size:var(--f-title,26px);font-weight:900}.arc-sub{color:var(--text-dim);font-size:var(--f-small)}" +
      ".arc-bar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.arc-chip{background:var(--panel-2);border:1px solid var(--rule);color:var(--text);border-radius:999px;padding:5px 12px;font-size:var(--f-small);cursor:pointer}.arc-chip.on{background:var(--accent);color:#fff;border-color:transparent;font-weight:800}" +
      ".arc-body{margin-top:12px}.arc-list{display:flex;flex-direction:column;gap:4px}.arc-row{display:grid;grid-template-columns:78px 1fr 70px 1.1fr;gap:10px;align-items:center;padding:8px 12px;background:var(--card,var(--panel-2));border:1px solid var(--rule);border-left:4px solid var(--rule);border-radius:8px;cursor:pointer}" +
      ".arc-row:hover,.arc-row.on{border-color:var(--accent)}.arc-k-big{border-left-color:#d4a017}.arc-k-major{border-left-color:var(--accent)}.arc-k-lcq{border-left-color:#8a8a8a}.arc-date{color:var(--text-dim);font-size:var(--f-small)}.arc-ename{font-weight:800}" +
      ".arc-tag{font-style:normal;font-size:10px;font-weight:800;padding:1px 6px;border-radius:4px;background:var(--panel-2);border:1px solid var(--rule);margin-left:4px}.arc-reg{font-size:var(--f-small);color:var(--text-dim)}" +
      ".arc-team{display:inline-flex;align-items:center;gap:6px;cursor:pointer}.arc-team .crest{width:22px;height:22px;flex:0 0 22px}.arc-team small{color:var(--text-dim);margin-left:4px}.arc-team:hover .arc-tn{text-decoration:underline}.arc-dim{color:var(--text-dim);font-size:var(--f-small)}" +
      ".arc-detail{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:12px 14px 16px;margin:-2px 0 6px;background:var(--panel-2);border:1px solid var(--rule);border-top:none;border-radius:0 0 8px 8px}.arc-h{font-weight:900;margin-bottom:6px}" +
      ".arc-rank-box{padding:8px 12px;background:var(--card,var(--panel-2));border:1px solid var(--rule);border-radius:8px}.arc-table{width:100%;border-collapse:collapse;font-size:var(--f-small)}.arc-table td,.arc-table th{padding:4px 6px;border-bottom:1px solid var(--rule);text-align:left}.arc-table th{color:var(--text-dim);font-weight:700}.arc-r{text-align:right!important}.arc-table tr.me td{font-weight:800;background:rgba(127,127,127,.12)}" +
      ".arc-pl{font-weight:900;width:44px}.arc-pl.g,.arc-res.g b{color:#d4a017}.arc-pl.s,.arc-res.s b{color:#9aa4ad}.arc-pl.b,.arc-res.b b{color:#b0703a}.arc-sh{font-weight:800;font-size:var(--f-tiny);text-transform:uppercase;letter-spacing:.06em;color:var(--text-dim);margin:8px 0 3px}" +
      ".arc-ser{display:grid;grid-template-columns:1fr 46px 1fr;gap:6px;font-size:var(--f-small);padding:2px 0}.arc-ser span{cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.arc-ser span:first-child{text-align:right}.arc-ser span.w{font-weight:800}.arc-ser b{text-align:center}" +
      ".arc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.arc-tile{display:flex;gap:10px;align-items:center;padding:10px;background:var(--card,var(--panel-2));border:1px solid var(--rule);border-radius:8px;cursor:pointer}.arc-tile:hover{border-color:var(--accent)}.arc-tile .crest{width:34px;height:34px}" +
      ".arc-thead{display:flex;gap:14px;align-items:center;margin:12px 0}.arc-thead .crest{width:56px;height:56px}.arc-season{padding:10px 12px;background:var(--card,var(--panel-2));border:1px solid var(--rule);border-radius:8px;margin-bottom:6px}" +
      ".arc-sh2{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline}.arc-pts{margin-left:auto;color:var(--text-dim);font-size:var(--f-small)}.arc-reslist{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.arc-res{font-size:12px;padding:2px 8px;border-radius:999px;background:var(--panel-2);border:1px solid var(--rule)}" +
      ".arc-empty{padding:30px;text-align:center;color:var(--text-dim)}@media(max-width:900px){.arc-detail{grid-template-columns:1fr}.arc-row{grid-template-columns:64px 1fr 1fr}.arc-reg{display:none}}";
    document.head.appendChild(st);
  } catch (e) {}
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action^="arc-"]') : null;
    if (!el || tab !== "archives") return;
    ev.preventDefault(); ev.stopPropagation();
    var a = el.dataset.action, v = el.dataset.v;
    if (a !== "arc-event") A.scroll = 0;
    if (a === "arc-season") { A.season = Number(v); A.event = null; }
    else if (a === "arc-view") { A.view = v; A.region = "all"; A.event = null; }
    else if (a === "arc-region") { A.region = v; A.event = null; }
    else if (a === "arc-event") { var k = el.dataset.key; A.event = A.event === k ? null : k; }
    else if (a === "arc-team") { A.team = Number(el.dataset.id); }
    else if (a === "arc-back") { A.team = null; }
    render();
  }, true);
  document.addEventListener("scroll", function (ev) { var t = ev.target; if (t && t.classList && t.classList.contains("rlc-arc")) A.scroll = t.scrollTop; }, true);
  window.__hubArchives = A;
})();
