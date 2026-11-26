/* Training coach - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: the coach card on the Training page.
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

  // ---- coach : page Entrainement ----
  function coachHtml() {
    var v = staff();
    if (!v) return "";
    var c = v.coach;
    var body = c
      ? '<div class="rlc-coach-l"><b>' + e8(c.name) + "</b> &middot; " + e8(tl("{money} a week", { money: fmtMoney(c.wage) })) +
        '<div class="rlc-coach-s">' + e8(tl("Starts training on his own as soon as it is ready and fills empty slots with the players who will improve the most.")) +
        (c.last ? " " + e8(tl("Last session: {date}.", { date: fmtDateShort(c.last.date) })) : "") + "</div></div>" +
        '<button class="tsq-act" data-action="rlc-coach" data-yes="0">' + e8(tl("Let him go")) + "</button>"
      : '<div class="rlc-coach-l"><b>' + e8(tl("Training coach")) + "</b> &middot; " + e8(tl("{money} a week", { money: fmtMoney(v.coachWage) })) +
        '<div class="rlc-coach-s">' + e8(tl("Hire a coach and training runs by itself every week: no need to stop time.")) + "</div></div>" +
        '<button class="tsq-act primary" data-action="rlc-coach" data-yes="1">' + e8(tl("Hire")) + "</button>";
    return '<div class="rlc-coach' + (c ? " on" : "") + '">' + body + "</div>";
  }
  try {
    var prevTrain = trainingHtml;
    trainingHtml = function () {
      var h = prevTrain.apply(this, arguments);
      try {
        if (isPlayerMode() || !staff()) return h;
        var i = h.indexOf('<div class="tsq-actions">');
        return i < 0 ? h : h.slice(0, i) + coachHtml() + h.slice(i);
      } catch (e) { return h; }
    };
  } catch (e) { console.error("[hub+] coach ui", e); }

  // ---- actions ----
  function run(act, okMsg) {
    rlcMod.staff(act).then(function (res) {
      if (res) S = res;
      var r = res && res.rlc;
      if (r && r.ok) { if (okMsg) showToast(okMsg); }
      else showToast((r && r.error) || tl("Could not do that."), "error");
      render();
    }).catch(function (e) { showToast(tl("Error: {message}", { message: e.message }), "error"); });
  }
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest && ev.target.closest('[data-action="rlc-coach"]');
    if (!el || el.disabled) return;
    ev.preventDefault(); ev.stopPropagation();
    if (el.dataset.action === "rlc-coach") {
      var yes = el.dataset.yes === "1";
      run({ kind: "coach", yes: yes }, yes ? tl("Training coach hired") : tl("Training coach let go"));
    } else {
      var lvl = Number(el.dataset.level);
      run({ kind: "scout", id: Number(el.dataset.id), level: lvl }, lvl ? tl("Scout is now level {n}", { n: lvl }) : tl("Scout let go"));
    }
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
