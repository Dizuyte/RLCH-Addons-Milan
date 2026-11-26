/* RLCS 1v1 & 2v2 - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: your 1v1 player and 2v2 duo in the Squad tab.
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  var rlcMod = {
    setModePicks: function (picks) { return hubPlus.call("rlcs-1v1-2v2", "picks", picks).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); }
  };
;/* ===== RLC ENHANCER (Claude) : RLCS 1v1 / 2v2 (UI, onglet Effectif) ===== */
(function () {
  "use strict";
  var VIEW = "rlc-modes";
  var ui = { busy: false, draft: null };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function C2() { return S && S.career ? S.career : null; }
  function modes() { var c = C2(); return c && c.rlcModes && Array.isArray(c.rlcModes.events) && c.rlcModes.events.length ? c.rlcModes : null; }
  function pl(id) { var c = C2(); return c ? (c.players || []).find(function (p) { return p.id === id; }) : null; }
  function team(id) { var c = C2(); return c ? (c.teams || []).find(function (t) { return t.id === id; }) : null; }
  function rating(p) { return Math.max(40, Math.min(99, Math.round((p.rating || 0) + (p.form || 0)))); }
  function roster() {
    var c = C2(), me = c ? team(c.userTeamId) : null;
    return me ? (me.playerIds || []).map(pl).filter(function (p) { return p && !p.retired; }).sort(function (a, b) { return rating(b) - rating(a); }) : [];
  }
  function currentPicks() {
    var m = modes(), ids = roster().map(function (p) { return p.id; });
    var raw = (m && m.picks) || {};
    var solo = (raw.solo || []).filter(function (id) { return ids.indexOf(id) >= 0; }).slice(0, 1);
    var duo = (raw.duo || []).filter(function (id, i, a) { return ids.indexOf(id) >= 0 && a.indexOf(id) === i; }).slice(0, 2);
    if (!solo.length && ids.length) solo = [ids[0]];
    for (var i = 0; i < ids.length && duo.length < 2; i++) if (duo.indexOf(ids[i]) < 0) duo.push(ids[i]);
    return { solo: solo, duo: duo };
  }
  function date(d) { try { return fmtDateShort(d); } catch (e) { return d; } }
  function select(name, value) {
    return '<select data-rlc-pick="' + name + '" style="width:100%;margin-top:4px;padding:8px 10px;border-radius:var(--r-sm,4px);border:1px solid var(--line);background:var(--panel-2);color:var(--text)">' +
      roster().map(function (p) { return '<option value="' + p.id + '"' + (p.id === value ? " selected" : "") + ">" + esc(p.name) + " · " + rating(p) + "</option>"; }).join("") + "</select>";
  }
  function eventRow(ev) {
    var c = C2(), line = "";
    if (ev.stage === "done") {
      var res = ev.kind === "worlds" ? ev.results.world : ev.results[c.userRegion];
      if (res && res.order && res.order.length) {
        var champ = res.order[0], mine = res.order.find(function (x) { return x.teamId === c.userTeamId; });
        line = tl("Winner: {names} ({club})", { names: champ.names.join(" & "), club: (team(champ.teamId) || {}).name || "" });
        if (mine) line += " · " + tl("{who}: {place}", { who: mine.names.join(" & "), place: ordinal(mine.placement) });
      } else line = tl("Not played in your region");
    } else if (ev.stage === "skipped") line = tl("Not played this season");
    else line = ev.kind === "worlds" ? tl("8 qualified: every regional winner, then runners-up (EU, NA...) to fill the field") : tl("Coming up");
    return '<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line)">' +
      '<div><div style="font-weight:700">' + esc(tl(ev.name)) + '</div><div style="color:var(--text-dim);font-size:12px">' + esc(line) + "</div></div>" +
      '<div style="white-space:nowrap;color:var(--text-dim);font-size:12px">' + esc(date(ev.startDate)) + "</div></div>";
  }
  function rankingHtml(mode) {
    var m = modes(), rows = Object.keys((m.ranking || {})[mode] || {}).map(function (k) { return { key: k, pts: m.ranking[mode][k] }; })
      .sort(function (a, b) { return b.pts - a.pts; }).slice(0, 5);
    if (!rows.length) return '<div style="color:var(--text-dim);font-size:12px">' + esc(tl("No results yet this season.")) + "</div>";
    return rows.map(function (r, i) {
      var names = r.key.split("-").map(Number).map(pl).filter(Boolean).map(function (p) { return p.name; }).join(" & ");
      return '<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0"><span>' + (i + 1) + ". " + esc(names) + "</span><b>" + r.pts + "</b></div>";
    }).join("");
  }
  var H = 'font-weight:800;text-transform:uppercase;letter-spacing:.08em;';
  function panelHtml() {
    var m = modes(), p = ui.draft || currentPicks();
    return (
      '<div class="rlc-modes-panel" style="padding:14px 2px 4px">' +
      '<div style="color:var(--text-dim);font-size:13px;line-height:1.45">' + esc(tl("After Major 2, every region plays a 2v2 Open and a 1v1 Open. Every regional winner goes to the World Championships, played during Worlds, and runners-up fill the field up to 8.")) + "</div>" +
      '<div style="' + H + 'margin:16px 0 8px">' + esc(tl("Your picks")) + "</div>" +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">' +
      '<label style="font-size:12px;color:var(--text-dim)">' + esc(tl("1v1 player")) + select("solo", p.solo[0]) + "</label>" +
      '<label style="font-size:12px;color:var(--text-dim)">' + esc(tl("2v2 player 1")) + select("duo0", p.duo[0]) + "</label>" +
      '<label style="font-size:12px;color:var(--text-dim)">' + esc(tl("2v2 player 2")) + select("duo1", p.duo[1]) + "</label></div>" +
      '<button class="btn primary" style="margin-top:10px" data-rlc-msave="1"' + (ui.busy ? " disabled" : "") + ">" + esc(tl("Save my picks")) + "</button>" +
      '<div style="' + H + 'margin:20px 0 4px">' + esc(tl("This season")) + "</div>" +
      m.events.filter(function (e) { return e.mode !== "3v3"; }).map(eventRow).join("") +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">' +
      '<div><div style="font-weight:800;margin-bottom:4px">' + esc(tl("1v1 ranking")) + "</div>" + rankingHtml("1v1") + "</div>" +
      '<div><div style="font-weight:800;margin-bottom:4px">' + esc(tl("2v2 ranking")) + "</div>" + rankingHtml("2v2") + "</div></div>" +
      "</div>"
    );
  }
  function available() {
    var c = C2();
    try { if (isPlayerMode()) return false; } catch (e) {}
    return !!(c && !c.sacked && modes() && squadSide !== "nation");
  }
  try {
    var origSquad = squadHtml;
    squadHtml = function () {
      var mine = squadView === VIEW;
      if (mine && !available()) { squadView = "pitch"; mine = false; }
      if (mine) squadView = "pitch";
      var html = origSquad.apply(this, arguments);
      if (mine) squadView = VIEW;
      if (!available()) return html;
      // onglet en plus, a cote de "Composition" et "Liste de l'effectif"
      html = html.replace(/(data-action="squad-view"\s+data-view="list">[\s\S]*?<\/button>)/, function (m0) {
        return m0 + '<button class="ptab' + (mine ? " active" : "") + '" data-action="squad-view" data-view="' + VIEW + '">' + esc(tl("1v1 / 2v2")) + "</button>";
      });
      if (!mine) return html;
      html = html.replace(/(<button class="ptab) active("\s+data-action="squad-view"\s+data-view="pitch">)/, "$1$2");
      var a = html.indexOf('class="ptabs"');
      var start = a >= 0 ? html.indexOf("</div>", a) : -1;
      var end = start >= 0 ? html.indexOf('<div class="panel-note">', start) : -1;
      if (start < 0 || end < 0) return html;
      start += "</div>".length;
      // on enleve aussi la note "titulaires" qui ne concerne pas le 1v1 / 2v2
      var noteEnd = html.indexOf("</div>", end);
      return html.slice(0, start) + panelHtml() + (noteEnd >= 0 ? html.slice(noteEnd + "</div>".length) : html.slice(end));
    };
  } catch (e) { console.error("[hub+] squad tab", e); }
  function readDraft() {
    var g = function (n) { var el = document.querySelector('[data-rlc-pick="' + n + '"]'); return el ? Number(el.value) : null; };
    return { solo: [g("solo")], duo: [g("duo0"), g("duo1")] };
  }
  document.addEventListener("change", function (ev) {
    if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-rlc-pick")) ui.draft = readDraft();
  }, true);
  document.addEventListener("click", function (ev) {
    var t = ev.target, el;
    if (!t || !t.closest) return;
    if ((el = t.closest("[data-rlc-msave]"))) {
      ev.preventDefault(); ev.stopPropagation();
      var d = readDraft();
      if (d.duo[0] === d.duo[1]) { showToast(tl("Pick two different players for the 2v2."), "error"); return; }
      ui.busy = true; render();
      rlcMod.setModePicks(d).then(function (res) {
        ui.busy = false;
        if (res) {
          S = res;
          if (res.rlc && res.rlc.ok) { ui.draft = null; showToast(tl("Picks saved.")); }
          else if (res.rlc) showToast(tl(res.rlc.error || "That did not work."), "error");
        }
        render();
      }).catch(function (e) { ui.busy = false; showToast(tl("Error: {message}", { message: e.message }), "error"); render(); });
    }
  }, true);
  // l'ancien bouton flottant n'existe plus
  try { var old = document.getElementById("rlc-modes-fab"); if (old) old.remove(); } catch (e) {}
})();
})();
