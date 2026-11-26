/* Media offers warning - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: the warning on media offers.
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  var rlcMod = {
    staff: function (act) { return hubPlus.call("rlc-staff", "staff", act || {}).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); }
  };
/* ===== RLC ENHANCER : coach d'entrainement, niveaux des scouts, entretien des installations, alerte medias ===== */
(function () {
  function e8(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function staff() { return (S && S.rlcStaff) || null; }
  function lvName(n) { return [tl("No scout"), tl("Standard scout"), tl("Good scout"), tl("Elite scout")][n] || ""; }
  function speedText(sp) { return sp > 1 ? tl("+{n}% speed", { n: Math.round((sp - 1) * 100) }) : tl("Base speed"); }

  // ---- alerte medias : le joueur manquera un tournoi ----
  function clashHtml(o) {
    var c = S && S.rlcMediaClash && S.rlcMediaClash[o.id];
    if (!c || !c.list || !c.list.length || o.accepted) return "";
    var items = c.list.slice(0, 4).map(function (x) {
      return "<li><b>" + e8(x.name) + "</b>" + (x.mode && x.mode !== "3v3" ? " (" + e8(x.mode) + ")" : "") + " &middot; " + e8(fmtDateShort(x.date)) +
        (x.maybe ? ' <i>' + e8(tl("if you qualify")) + "</i>" : "") + "</li>";
    }).join("");
    return '<div class="rlc-media-alert"><div class="rlc-media-alert-h">&#9888; ' + e8(tl("{name} will be ABSENT for:", { name: o.playerName })) + "</div><ul>" + items + "</ul>" +
      '<div class="rlc-media-alert-s">' + e8(tl("If you accept, he is away until {date} and cannot play these matches.", { date: fmtDateShort(c.until) })) + "</div></div>";
  }
  try {
    var prevMedia = mediaDetailHtml;
    mediaDetailHtml = function (o) {
      var h = prevMedia.apply(this, arguments);
      try {
        if (!o) return h;
        var a = clashHtml(o);
        if (!a) return h;
        var i = h.indexOf('<div class="mo-mail">');
        if (i < 0) i = h.indexOf('<div class="mo-foot-row">');
        return i < 0 ? a + h : h.slice(0, i) + a + h.slice(i);
      } catch (e) { return h; }
    };
  } catch (e) { console.error("[hub+] media alert", e); }

  // l'alerte reste visible aussi au moment d'accepter
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest && ev.target.closest('[data-action="media-accept"]');
    if (!el || el.disabled || el.dataset.rlcOk === "1") return;
    var c = S && S.rlcMediaClash && S.rlcMediaClash[Number(el.dataset.id)] || S && S.rlcMediaClash && S.rlcMediaClash[el.dataset.id];
    if (!c || !c.list || !c.list.length) return;
    ev.preventDefault(); ev.stopPropagation();
    el.dataset.rlcOk = "1";
    el.classList.add("rlc-confirm");
    var w = el.querySelector(".mo-accept-word");
    if (w) w.textContent = tl("Click again: he misses {name}", { name: c.list[0].name });
    setTimeout(function () { try { delete el.dataset.rlcOk; el.classList.remove("rlc-confirm"); } catch (e) {} }, 5000);
  }, true);
  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-coach{display:flex;align-items:center;gap:14px;margin:12px 0 4px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}" +
      ".rlc-coach.on{border-color:rgba(74,222,128,.55);background:rgba(74,222,128,.08)}.rlc-coach-l{flex:1;min-width:0;font-size:var(--f-small)}.rlc-coach-s{margin-top:3px;font-size:var(--f-tiny);color:var(--text-dim)}" +
      ".rlc-scouts{margin:10px 0 12px;display:flex;flex-direction:column;gap:6px}.rlc-scouts-h{font-weight:800;display:flex;flex-direction:column;gap:2px}.rlc-scouts-h span{font-weight:400;font-size:var(--f-tiny);color:var(--text-dim)}" +
      ".rlc-scout{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.06);border:1px solid rgba(0,0,0,.1)}.rlc-scout-n{flex:1;min-width:0;display:flex;flex-direction:column;font-size:var(--f-small)}.rlc-scout-n span{font-size:var(--f-tiny);opacity:.75}" +
      ".rlc-sls{display:flex;gap:4px}.rlc-sl{display:flex;flex-direction:column;align-items:center;min-width:64px;padding:4px 6px;border-radius:6px;border:1px solid rgba(0,0,0,.2);background:#fff;color:#1d2330;cursor:pointer;font:inherit}" +
      ".rlc-sl:hover:not([disabled]){border-color:#2563eb}.rlc-sl.on{background:#1d2330;color:#fff;border-color:#1d2330;cursor:default}.rlc-sl-n{font-weight:800;font-size:12px}.rlc-sl-w{font-size:10px;opacity:.8}" +
      ".rlc-rent{margin:6px 0 2px;font-size:12px;font-weight:700;opacity:.85}.rlc-exp{width:100%;max-width:420px;margin:10px 0;border-collapse:collapse}.rlc-exp td{padding:5px 8px;border-bottom:1px solid rgba(0,0,0,.12)}.rlc-exp-v{text-align:right;white-space:nowrap}.rlc-exp-t td{font-weight:800;border-bottom:none}" +
      ".rlc-media-alert{margin:12px 0;padding:12px 14px;border-radius:10px;background:#b91c1c;color:#fff;border:2px solid #fecaca;box-shadow:0 0 0 3px rgba(185,28,28,.35);animation:rlcPulse 1.6s ease-in-out infinite}" +
      ".rlc-media-alert-h{font-weight:900;font-size:15px;letter-spacing:.02em;text-transform:uppercase}.rlc-media-alert ul{margin:6px 0 4px 18px;padding:0}.rlc-media-alert li{margin:2px 0}.rlc-media-alert i{opacity:.85}" +
      ".rlc-media-alert-s{font-size:var(--f-tiny);opacity:.92}@keyframes rlcPulse{0%,100%{box-shadow:0 0 0 3px rgba(185,28,28,.35)}50%{box-shadow:0 0 0 7px rgba(185,28,28,.15)}}" +
      ".mo-accept.rlc-confirm{background:#b91c1c!important;color:#fff!important}";
    document.head.appendChild(st);
  } catch (e) {}
})();

})();
