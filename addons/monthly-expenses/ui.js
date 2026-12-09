/* Monthly expenses mail - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: the monthly expenses mail.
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

  // salaires payes par la masse salariale (mode realisme) : couverts, ou de combien elle est depassee
  function wagesNote(w) {
    if (!w || !(w.bill > 0)) return "";
    var over = w.bill - (w.budget || 0);
    var txt = over > 0
      ? tl("Wages: {bill} a week, {over} a week over your wage budget ({budget}). The board takes the overspend from the bank on the 1st.", { bill: fmtMoney(w.bill), over: fmtMoney(over), budget: fmtMoney(w.budget || 0) })
      : tl("Wages: {bill} a week, covered by your wage budget ({budget} a week). Nothing came out of the bank for them.", { bill: fmtMoney(w.bill), budget: fmtMoney(w.budget || 0) });
    return '<span class="rlc-exp-w">' + e8(txt) + "</span>";
  }

  // ---- mail du 1er du mois : ce que le club a paye ----
  try {
    var prevMailBody = mailBodyHtml;
    mailBodyHtml = function (m) {
      var x = m && m.data && m.data.rlcExpenses;
      if (!x) return prevMailBody.apply(this, arguments);
      try {
        var rows = (x.lines || []).map(function (l) {
          var name = l.k === "wages" ? tl("Player and staff wages") : l.k === "coach" ? tl("Training coach") : l.k === "scouts" ? tl("Scouts") : l.k === "rent" ? tl("Rent: {name}", { name: l.name || "" }) : (l.name || "");
          return "<tr><td>" + e8(name) + '</td><td class="rlc-exp-v">' + e8(fmtMoney(l.amount)) + "</td></tr>";
        }).join("");
        return '<span class="mail-hi">' + e8(tl("Hello coach,")) + "</span>" +
          e8(tl("Here is what the club paid between {from} and {to}.", { from: fmtDateShort(x.from), to: fmtDateShort(x.to) })) +
          '<table class="rlc-exp">' + rows + '<tr class="rlc-exp-t"><td>' + e8(tl("Total")) + '</td><td class="rlc-exp-v">' + e8(fmtMoney(x.total)) + "</td></tr></table>" +
          wagesNote(x.wages) +
          e8(tl("Money left in the bank: {money}.", { money: fmtMoney(x.budget) })) +
          '<span class="mail-sign">' + e8(tl("The club accountant")) + "</span>";
      } catch (e) { return prevMailBody.apply(this, arguments); }
    };
  } catch (e) { console.error("[hub+] expenses mail", e); }

  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-coach{display:flex;align-items:center;gap:14px;margin:12px 0 4px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}" +
      ".rlc-coach.on{border-color:rgba(74,222,128,.55);background:rgba(74,222,128,.08)}.rlc-coach-l{flex:1;min-width:0;font-size:var(--f-small)}.rlc-coach-s{margin-top:3px;font-size:var(--f-tiny);color:var(--text-dim)}" +
      ".rlc-scouts{margin:10px 0 12px;display:flex;flex-direction:column;gap:6px}.rlc-scouts-h{font-weight:800;display:flex;flex-direction:column;gap:2px}.rlc-scouts-h span{font-weight:400;font-size:var(--f-tiny);color:var(--text-dim)}" +
      ".rlc-scout{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.06);border:1px solid rgba(0,0,0,.1)}.rlc-scout-n{flex:1;min-width:0;display:flex;flex-direction:column;font-size:var(--f-small)}.rlc-scout-n span{font-size:var(--f-tiny);opacity:.75}" +
      ".rlc-sls{display:flex;gap:4px}.rlc-sl{display:flex;flex-direction:column;align-items:center;min-width:64px;padding:4px 6px;border-radius:6px;border:1px solid rgba(0,0,0,.2);background:#fff;color:#1d2330;cursor:pointer;font:inherit}" +
      ".rlc-sl:hover:not([disabled]){border-color:#2563eb}.rlc-sl.on{background:#1d2330;color:#fff;border-color:#1d2330;cursor:default}.rlc-sl-n{font-weight:800;font-size:12px}.rlc-sl-w{font-size:10px;opacity:.8}" +
      ".rlc-rent{margin:6px 0 2px;font-size:12px;font-weight:700;opacity:.85}.rlc-exp{width:100%;max-width:420px;margin:10px 0;border-collapse:collapse}.rlc-exp td{padding:5px 8px;border-bottom:1px solid rgba(0,0,0,.12)}.rlc-exp-v{text-align:right;white-space:nowrap}.rlc-exp-t td{font-weight:800;border-bottom:none}.rlc-exp-w{display:block;margin:0 0 10px}" +
      ".rlc-media-alert{margin:12px 0;padding:12px 14px;border-radius:10px;background:#b91c1c;color:#fff;border:2px solid #fecaca;box-shadow:0 0 0 3px rgba(185,28,28,.35);animation:rlcPulse 1.6s ease-in-out infinite}" +
      ".rlc-media-alert-h{font-weight:900;font-size:15px;letter-spacing:.02em;text-transform:uppercase}.rlc-media-alert ul{margin:6px 0 4px 18px;padding:0}.rlc-media-alert li{margin:2px 0}.rlc-media-alert i{opacity:.85}" +
      ".rlc-media-alert-s{font-size:var(--f-tiny);opacity:.92}@keyframes rlcPulse{0%,100%{box-shadow:0 0 0 3px rgba(185,28,28,.35)}50%{box-shadow:0 0 0 7px rgba(185,28,28,.15)}}" +
      ".mo-accept.rlc-confirm{background:#b91c1c!important;color:#fff!important}";
    document.head.appendChild(st);
  } catch (e) {}
})();

})();
