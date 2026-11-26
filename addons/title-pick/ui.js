/* In-game title pick - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Game window part, taken from RLC Enhancer v1.3: the title card in the player profile (players of your club and
   your own player). Look of the selector from the Tag Selector of RL Career+ by Jinxy (MIT).
   Uses the game's globals: playerModalHtml, C, S, teamById, faceHtml, tl, showToast. */
(function () {
  function e6(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // selecteur facon RL Career+ (Jinxy, MIT) : apercu du scoreboard avec la vraie lueur du titre
  function glowOf(id, text) {
    var i = String(id || "").toLowerCase(), t = String(text || "").toLowerCase();
    if (!t) return "none";
    if (t.indexOf("world cup") >= 0 || i.indexOf("esl") >= 0 || i.indexOf("crl") >= 0 || i.indexOf("dreamhack") >= 0) return "gold";
    return "rlcs";
  }
  function pickHtml(p) {
    var v = S && S.hubTitles && S.hubTitles[p.id];
    var list = (v && v.choices) || [];
    if (!list.length && !p.isUser) return "";
    var picked = v && v.pick ? list.filter(function (c) { return c.key === v.pick; })[0] : null;
    var text = (picked && picked.display) || (v && v.auto) || "";
    var tid = (picked && picked.id) || (v && v.autoId) || "";
    var team = p.teamId >= 0 ? teamById(p.teamId) : null;
    var nums = ["482", "2", "1", "3", "4"].map(function (n) { return '<div class="rlc-sb-num">' + n + "</div>"; }).join("");
    var preview = '<div class="rlc-sb"><div class="rlc-sb-hd"><span class="rlc-sb-team">' + e6(String((team && team.name) || tl("Free agent")).toUpperCase()) + "</span>" +
      [tl("Score (scoreboard)"), tl("Goals (scoreboard)"), tl("Assists (scoreboard)"), tl("Saves (scoreboard)"), tl("Shots (scoreboard)"), tl("Ping (scoreboard)")].map(function (h) { return "<span>" + e6(h.replace(/ \(scoreboard\)$/, "").toUpperCase()) + "</span>"; }).join("") + "</div>" +
      '<div class="rlc-sb-row"><div class="rlc-sb-who"><div class="rlc-sb-av">' + faceHtml(p.name, p.id, "") + '</div><div class="rlc-sb-id">' +
      '<div class="rlc-sb-name">' + e6(p.name) + '</div><div class="rlc-sb-title ' + glowOf(tid, text) + '" data-rlc-live-title>' + e6(text ? text.toUpperCase() : tl("No title earned yet").toUpperCase()) + "</div></div></div>" +
      nums + '<div class="rlc-sb-ping"><i style="height:4px"></i><i style="height:6px"></i><i style="height:8px"></i><i style="height:10px"></i><span style="margin-left:2px">0</span></div></div></div>';
    if (!list.length) {
      return '<div class="rlc-tcard"><div class="rlc-tcard-top"><span class="rlc-tcard-h">' + e6(tl("In-game title")) + '</span><span class="rlc-tcard-sub">' + e6(tl("Earned in your career")) + "</span></div>" + preview +
        '<div class="rlc-tcard-sub">' + e6(tl("Win an Open, a Major or the Worlds to unlock titles.")) + "</div></div>";
    }
    var opts = '<option value="" data-tid="' + e6(v.autoId || "") + '" data-text="' + e6(v.auto || "") + '"' + (!v.pick ? " selected" : "") + ">" + e6(tl("Auto ({title})", { title: v.auto || tl("best title") })) + "</option>" +
      list.map(function (c) { return '<option value="' + e6(c.key) + '" data-tid="' + e6(c.id || "") + '" data-text="' + e6(c.display) + '"' + (v.pick === c.key ? " selected" : "") + ">" + e6(c.display) + "</option>"; }).join("");
    return '<div class="rlc-tcard"><div class="rlc-tcard-top"><span class="rlc-tcard-h">' + e6(tl("In-game title & live preview")) + '</span><span class="rlc-tcard-sub">' +
      e6(tl("{n} earned in this career", { n: list.length })) + "</span></div>" + preview +
      '<select class="rlc-tcard-sel" data-rlc-title="' + p.id + '">' + opts + "</select>" +
      '<div class="rlc-tcard-sub" style="margin-top:6px">' + e6(p.isUser ? tl("Shown above your car in Rocket League.") : tl("Shown above his car in Rocket League.")) + "</div></div>";
  }
  try {
    var prev = playerModalHtml;
    playerModalHtml = function (p) {
      var html = prev.apply(this, arguments);
      try {
        if (!p || !(p.isUser || p.teamId === C().userTeamId)) return html;
        var extra = pickHtml(p);
        if (!extra) return html;
        var i = html.lastIndexOf('<div class="btnrow"');
        return i < 0 ? html : html.slice(0, i) + extra + html.slice(i);
      } catch (e) { return html; }
    };
  } catch (e) { console.error("[hub+] title pick", e); }
  try {
    var st = document.createElement("style");
    // styles repris du Tag Selector de RL Career+ (Jinxy, MIT)
    st.textContent = ".rlc-tcard{margin:14px 0 8px;padding:13px 14px;border-radius:10px;background:linear-gradient(180deg,#0f1827,#0a111d);border:1px solid #243a56}" +
      ".rlc-tcard-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px}" +
      ".rlc-tcard-h{font-weight:900;font-size:11px;line-height:1.1;letter-spacing:.14em;text-transform:uppercase;color:#7ee8fa}.rlc-tcard-sub{font-size:11px;color:#8aa2bf}" +
      ".rlc-sb{border-radius:7px;overflow-x:auto;border:1px solid rgba(96,165,250,.28);background:radial-gradient(ellipse at 24% 0%,rgba(28,82,168,.38),rgba(8,14,26,.96) 72%);padding:9px 12px 10px;margin-bottom:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}" +
      ".rlc-sb-hd{display:grid;grid-template-columns:minmax(185px,1fr) 44px 38px 50px 42px 38px 38px;align-items:center;gap:8px;padding:0 8px 6px;font-weight:800;font-size:9.5px;line-height:1;letter-spacing:.04em;text-transform:uppercase;color:rgba(206,224,246,.82);border-bottom:1px solid rgba(125,180,255,.2);margin-bottom:6px;white-space:nowrap}" +
      ".rlc-sb-hd span:not(:first-child){text-align:center}.rlc-sb-team{font-weight:800;font-size:12.5px;line-height:1;letter-spacing:.07em;color:#eef6ff;text-shadow:0 1px 4px rgba(0,0,0,.9);overflow:hidden;text-overflow:ellipsis}" +
      ".rlc-sb-row{display:grid;grid-template-columns:minmax(185px,1fr) 44px 38px 50px 42px 38px 38px;align-items:center;gap:8px;padding:7px 8px;border-radius:4px;background:linear-gradient(90deg,rgba(24,78,176,.86) 0%,rgba(22,68,154,.74) 62%,rgba(14,42,102,.64) 100%);border-left:3px solid #38bdf8;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 2px 10px rgba(0,0,0,.45)}" +
      ".rlc-sb-who{display:flex;align-items:center;gap:10px;min-width:0}.rlc-sb-av{width:34px;height:34px;border-radius:4px;overflow:hidden;flex:none;background:#0d1a30;border:1px solid rgba(147,197,253,.45);display:grid;place-items:center}" +
      ".rlc-sb-av .chat-face,.rlc-sb-av .crest,.rlc-sb-av img,.rlc-sb-av>*{width:100%!important;height:100%!important;margin:0!important;border-radius:3px!important;object-fit:cover}" +
      ".rlc-sb-id{min-width:0;display:flex;flex-direction:column;gap:2px}.rlc-sb-name{font:700 13.5px/1.1 'Segoe UI',sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px rgba(0,0,0,.9)}" +
      ".rlc-sb-title{font:800 10.5px/1.2 'Bahnschrift','Segoe UI',sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".rlc-sb-title.rlcs{color:#a8f3ff;text-shadow:0 0 6px #00c8ff,0 0 13px rgba(0,185,255,.92),0 0 22px rgba(0,136,255,.65),0 1px 2px rgba(0,0,0,.95)}" +
      ".rlc-sb-title.gold{color:#fff0a6;text-shadow:0 0 6px #ffbe0b,0 0 13px rgba(255,170,0,.92),0 0 22px rgba(255,128,0,.65),0 1px 2px rgba(0,0,0,.95)}" +
      ".rlc-sb-title.none{color:#94a3b8;text-shadow:0 1px 2px rgba(0,0,0,.9)}" +
      ".rlc-sb-num{text-align:center;font:700 12.5px/1 'Bahnschrift','Segoe UI',sans-serif;color:#eef6ff;text-shadow:0 1px 2px rgba(0,0,0,.85)}" +
      ".rlc-sb-ping{display:flex;align-items:flex-end;justify-content:center;gap:1.5px;color:#4ade80;font:700 11px/1 'Bahnschrift',sans-serif}.rlc-sb-ping i{display:inline-block;width:2.5px;background:#4ade80;border-radius:1px}" +
      ".rlc-tcard-sel{width:100%;padding:8px 10px;border-radius:7px;background:#0a111d;border:1px solid #263f5e;color:#f1f5f9;font-weight:600;font-size:12.5px;line-height:1.2;font-family:inherit;cursor:pointer}.rlc-tcard-sel:focus{outline:none;border-color:#00d4ff}";
    document.head.appendChild(st);
  } catch (e) {}
  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (!el || !el.dataset || el.dataset.rlcTitle == null) return;
    try {
      var o = el.options[el.selectedIndex], card = el.closest(".rlc-tcard"), live = card && card.querySelector("[data-rlc-live-title]");
      if (live && o) { var tx = o.getAttribute("data-text") || ""; live.textContent = (tx || tl("No title earned yet")).toUpperCase(); live.className = "rlc-sb-title " + glowOf(o.getAttribute("data-tid"), tx); }
    } catch (e) {}
    hubPlus.call("title-pick", "pick", { playerId: Number(el.dataset.rlcTitle), key: el.value || null }).then(function (res) {
      if (!res || !res.ok) { showToast(tl("Error: {message}", { message: (res && res.error) || "?" }), "error"); return; }
      if (res.snapshot) S = res.snapshot;
      showToast(el.value ? tl("Title saved: it shows from the next match") : tl("Back to the automatic title"));
    }).catch(function (e) { showToast(tl("Error: {message}", { message: e.message }), "error"); });
  }, true);
})();

