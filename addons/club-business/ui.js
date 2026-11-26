/* Club business - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: Office > Club business.
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  var rlcMod = {
    buyBuilding: function (key) { return hubPlus.call("club-business", "buy", String(key)).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); },
    answerBootcamp: function (id, yes) { return hubPlus.call("club-business", "bootcamp", { id: Number(id), yes: !!yes }).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); }
  };
/* ===== RLC ENHANCER : Bureau > Boutique & stream (batiments qui rapportent chaque semaine) ===== */
(function () {
  var pick = "store";
  function e5(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function biz() { return (S && S.rlcBiz) || null; }
  function fmtN(n) { try { return fmtFollowers(n); } catch (e) { return String(Math.round(n)); } }
  function blurb(key) {
    if (key === "bootcamp") return tl("A bootcamp facility in your region. The week before a Major, the Worlds or the Esports World Cup, teams from your region ask to rent it: the higher they are in the RLCS ranking, the more they pay. You can host up to 3 teams a season.");
    return key === "store" ? tl("A V-Hive style flagship store: jerseys, merch and fan events. It sells more as the club's following grows.")
      : tl("A content house with streaming setups. Every week it brings in stream revenue and new followers for the club and the players, more in weeks with matches.");
  }
  function short(key) { return key === "store" ? tl("Jerseys, merch and fan events") : key === "bootcamp" ? tl("Rented to rivals before LANs") : tl("Streams, videos and new followers"); }
  function cardsHtml(b) {
    return b.list.map(function (it) {
      return '<div class="fac-card' + (it.key === pick ? " on" : "") + (it.owned ? " owned" : "") + (!it.owned && !it.affordable ? " dear" : "") + '" data-action="rlc-biz-pick" data-key="' + it.key + '" role="button" tabindex="0">' +
        '<div class="fac-card-name">' + e5(it.name) + '</div><div class="fac-card-desc">' + e5(short(it.key)) + "</div>" +
        '<div class="fac-card-foot"><span class="fac-badge">' + (it.key === "store" ? "&#9733;" : it.key === "bootcamp" ? "&#8962;" : "&#9654;") + '</span><span class="fac-card-price">' + e5(it.owned ? tl("Yours") : fmtMoney(it.price)) + "</span></div></div>";
    }).join("");
  }
  function row(k, v) { return '<div class="fac-row"><div class="fac-row-top"><span class="fac-row-k">' + e5(k) + '</span><span class="fac-row-v"><b>' + v + "</b></span></div></div>"; }
  function bootcampHtml(it) {
    var h = '<div class="fac-d-head"><div class="fac-d-name">' + e5(it.name) + '</div><div class="fac-d-tag' + (it.owned ? " yours" : "") + '">' + e5(it.owned ? tl("Yours") : fmtMoney(it.price)) + "</div></div>" +
      '<div class="fac-d-sub">' + e5(it.owned ? tl("Open since {date}", { date: fmtDateShort(it.since) + " " + String(it.since).slice(0, 4) }) : tl("Built once, rented out before LANs.")) + "</div>" +
      '<div class="rlc-biz-pic rlc-biz-bootcamp"><span>Bootcamp</span></div>' +
      '<div class="rlc-bc-blurb">' + e5(blurb("bootcamp")) + '</div><div class="fac-rows">';
    h += row(tl("A week of bootcamp"), e5(tl("up to {money}", { money: fmtMoney(it.max) })));
    if (it.best) h += row(tl("Top team of your region today"), e5(it.best.team) + " &middot; " + e5(fmtMoney(it.best.price)));
    if (it.low) h += row(tl("Lowest team of your region"), e5(it.low.team) + " &middot; " + e5(fmtMoney(it.low.price)));
    if (it.owned) {
      h += row(tl("Bookings this season"), e5(it.used + " / " + it.perSeason));
      h += row(tl("Earned so far"), e5(fmtMoney(it.earned)));
      if (it.next && it.used < it.perSeason) h += row(tl("Next offers"), e5(tl("before {event}, around {date}", { event: tl(it.next.name), date: fmtDateShort(it.next.date) })));
    }
    h += "</div>";
    if (it.owned && it.offers.length) {
      h += '<div class="rlc-bc-offers"><div class="rlc-bc-h">' + e5(tl("Offers")) + "</div>" + it.offers.map(function (o) {
        return '<div class="rlc-bc-offer"><div><b>' + e5(o.team) + "</b> &middot; " + e5(tl(o.lan)) + '<div class="rlc-bc-sub">' + e5(fmtDateShort(o.from) + " &rarr; " + fmtDateShort(o.to)).replace("&amp;rarr;", "&rarr;") + " &middot; " + e5(fmtMoney(o.price)) + "</div></div>" +
          '<div class="rlc-bc-btns"><button class="fac-buy rlc-bc-yes" data-action="rlc-bc-answer" data-id="' + o.id + '" data-yes="1">' + e5(tl("Accept")) + '</button>' +
          '<button class="fac-buy rlc-bc-no" data-action="rlc-bc-answer" data-id="' + o.id + '" data-yes="0">' + e5(tl("Decline")) + "</button></div></div>";
      }).join("") + "</div>";
    }
    if (it.owned && it.rentals.length) {
      h += '<div class="rlc-bc-offers"><div class="rlc-bc-h">' + e5(tl("Past bookings")) + "</div>" + it.rentals.map(function (r) {
        return '<div class="rlc-bc-line">' + e5(tl("Season {n}", { n: r.season })) + " &middot; <b>" + e5(r.team) + "</b> &middot; " + e5(tl(r.lan)) + '<span style="float:right">' + e5(fmtMoney(r.price)) + "</span></div>";
      }).join("") + "</div>";
    }
    h += '<div class="fac-act">';
    if (it.owned) h += '<div class="fac-done">' + e5(it.offers.length ? tl("Answer before the dates of the stay, or the offer is lost.") : tl("Offers arrive by mail the week before each LAN.")) + "</div>";
    else h += '<button class="fac-buy" data-action="rlc-biz-buy" data-key="bootcamp"' + (it.affordable ? "" : " disabled") + ">" +
      e5(it.affordable ? tl("Build for {money}", { money: fmtMoney(it.price) }) : tl("Not enough money ({money})", { money: fmtMoney(it.price) })) + "</button>";
    return h + "</div>";
  }
  function detailHtml(b) {
    var it = b.list.find(function (x) { return x.key === pick; }) || b.list[0];
    if (!it) return "";
    if (it.key === "bootcamp") return bootcampHtml(it);
    var h = '<div class="fac-d-head"><div class="fac-d-name">' + e5(it.name) + '</div><div class="fac-d-tag' + (it.owned ? " yours" : "") + '">' + e5(it.owned ? tl("Yours") : fmtMoney(it.price)) + "</div></div>" +
      '<div class="fac-d-sub">' + e5(it.owned ? tl("Open since {date}", { date: fmtDateShort(it.since) + " " + String(it.since).slice(0, 4) }) : tl("Built once, it earns every week.")) + "</div>" +
      '<div class="rlc-biz-pic rlc-biz-' + it.key + '"><span>' + e5(it.key === "store" ? tl("Club store") : "LIVE") + "</span></div>" +
      '<div class="fac-d-sub" style="margin:10px 0 4px">' + e5(blurb(it.key)) + "</div><div class=\"fac-rows\">";
    h += row(tl("Revenue a week"), e5(fmtMoney(it.est.money)));
    if (it.key === "studio") {
      h += row(tl("Club followers a week"), "+" + e5(fmtN(it.est.club)) + ' <i style="opacity:.7;font-style:normal">' + e5(tl("(+{n} with two matches)", { n: fmtN(it.est.clubMatch) })) + "</i>");
      h += row(tl("Player followers a week"), "+" + e5((it.est.player * 100).toFixed(1)) + "%");
    }
    if (it.owned) {
      h += row(tl("Earned so far"), e5(fmtMoney(it.earned)) + ' <i style="opacity:.7;font-style:normal">' + e5(tl("({n} weeks)", { n: it.weeks })) + "</i>");
      if (it.key === "studio") h += row(tl("Followers gained"), e5(tl("Club +{a} · players +{b}", { a: fmtN(it.followers), b: fmtN(it.playerFollowers) })));
    }
    h += "</div><div class=\"fac-act\">";
    if (it.owned) h += '<div class="fac-done">' + e5(tl("The club runs it. The money comes in every week.")) + "</div>";
    else h += '<button class="fac-buy" data-action="rlc-biz-buy" data-key="' + it.key + '"' + (it.affordable ? "" : " disabled") + ">" +
      e5(it.affordable ? tl("Build for {money}", { money: fmtMoney(it.price) }) : tl("Not enough money ({money})", { money: fmtMoney(it.price) })) + "</button>";
    return h + "</div>";
  }
  function windowHtml() {
    var b = biz();
    if (!b) return '<div class="ow-empty">' + e5(tl("Not available.")) + "</div>";
    return '<div class="two-blocks fac-screen rlc-biz">' +
      '<button class="ow-close tb-close" data-action="big-close" aria-label="' + e5(tl("Close")) + '">&times;</button>' +
      '<div class="tb-light"><div class="tb-col"><div class="tb-title">' + e5(tl("Club business")) + "</div>" +
      '<div class="fac-sub">' + e5(tl("Buildings that bring money in for the club.")) + " &middot; " + tl("{money} in the bank", { money: fmtMoney(b.budget) }) + "</div></div>" +
      '<div class="fac-cards">' + cardsHtml(b) + "</div></div>" +
      '<div class="tb-dark"><div class="tb-scroll">' + detailHtml(b) + "</div></div></div>";
  }
  try { BIG_LISTS["rlc-biz"] = { title: "Club business", bare: true, render: windowHtml }; } catch (e) { console.error("[hub+] biz list", e); }
  // offres de bootcamp : repondre directement depuis le mail
  function mailOffer(m) {
    var id = m && m.data && m.data.rlcBootcamp;
    if (id == null || m.resolved) return null;
    var b = biz(), bc = b && b.list.find(function (x) { return x.key === "bootcamp"; });
    return (bc && bc.offers || []).find(function (o) { return o.id === id; }) || null;
  }
  try {
    var prevNeeds = msgNeedsYou;
    msgNeedsYou = function (m) { return mailOffer(m) ? true : prevNeeds.apply(this, arguments); };
    var prevActs = msgActionsHtml;
    msgActionsHtml = function (m) {
      var o = mailOffer(m);
      if (!o) return prevActs.apply(this, arguments);
      return '<div class="rlc-bc-mail"><div class="rlc-bc-mail-sum"><b>' + e5(o.team) + "</b> &middot; " + e5(tl(o.lan)) + " &middot; " + e5(fmtDateShort(o.from)) + " &rarr; " + e5(fmtDateShort(o.to)) + " &middot; <b>" + e5(fmtMoney(o.price)) + "</b></div>" +
        '<div class="btnrow" style="justify-content:flex-start;margin-top:8px;"><button class="btn primary sm" data-action="rlc-bc-answer" data-id="' + o.id + '" data-yes="1">' + e5(tl("Accept")) + "</button>" +
        '<button class="btn sm rlc-bc-mail-no" data-action="rlc-bc-answer" data-id="' + o.id + '" data-yes="0">' + e5(tl("Decline")) + "</button></div>" +
        '<div class="rlc-bc-mail-note">' + e5(tl("Answer before {date}, or the offer is lost.", { date: fmtDateShort(o.from) })) + "</div></div>";
    };
  } catch (e) { console.error("[hub+] bootcamp mail", e); }
  window.__rlcBizTile = function () {
    var b = biz();
    try { if (!b || isPlayerMode()) return ""; } catch (e) { return ""; }
    var own = b.list.filter(function (x) { return x.owned; });
    var week = own.reduce(function (n, x) { return n + (x.est.money || 0); }, 0);
    var bc = b.list.find(function (x) { return x.key === "bootcamp"; });
    var offers = bc && bc.offers ? bc.offers.length : 0;
    var body = offers ? '<b>' + e5(tl("{n} bootcamp offer to answer", { n: offers })) + "</b>" : own.length ? tl("{n} of {m} open", { n: own.length, m: b.list.length }) + (week ? " &middot; " + tl("+{money} a week", { money: fmtMoney(week) }) : "") : e5(tl("A store, a stream studio and a bootcamp to rent"));
    return contentTileHtml({ title: tl("Club business"), cls: "clickable rlc-biz-tile-w", attrs: ' data-action="see-all" data-key="rlc-biz" role="button" tabindex="0"', body: '<div class="rlc-car-tile">' + body + "</div>" });
  };
  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-biz .fac-card-desc{white-space:normal}.rlc-biz-pic{height:110px;border-radius:8px;display:flex;align-items:flex-end;padding:10px 12px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#fff;margin-top:10px}" +
      ".rlc-biz .tb-dark{overflow-y:auto;max-height:100%}.rlc-bc-blurb{margin:12px 0 8px;font-size:13px;line-height:1.45;opacity:.85}.rlc-biz-bootcamp{background:linear-gradient(135deg,#1e6fd9 0%,#0c3d7a 55%,#1d1d1d 100%)}.rlc-bc-offers{margin-top:12px}.rlc-bc-mail{margin-top:10px;padding:10px 12px;border:1px solid var(--rule);border-radius:8px;background:var(--panel-2)}.rlc-bc-mail-sum{font-size:var(--f-small)}.rlc-bc-mail-note{margin-top:6px;font-size:var(--f-tiny);color:var(--text-dim)}" +
      ".rlc-bc-mail-no{background:#3a4150!important;color:#fff!important;border:none!important}.rlc-bc-mail-no:hover{background:#262b36!important}" +
      ".rlc-bc-h{font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.7;margin-bottom:6px}" +
      ".rlc-bc-offer{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border:1px solid rgba(255,255,255,.15);border-radius:8px;margin-bottom:6px}.rlc-bc-sub{opacity:.75;font-size:12px;margin-top:2px}" +
      ".rlc-bc-btns{display:flex;gap:6px}.rlc-bc-btns .fac-buy{width:auto;margin:0;padding:6px 12px}.rlc-bc-no{background:#f1f2f5!important;color:#1d2330!important;border:none!important}.rlc-bc-no:hover{background:#fff!important}.rlc-bc-line{font-size:12.5px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.08)}" +
      ".rlc-biz-store{background:linear-gradient(135deg,#f4d03f 0%,#e2a400 45%,#1d1d1d 46%,#1d1d1d 100%)}.rlc-biz-studio{background:linear-gradient(135deg,#7b2ff7 0%,#e2364a 60%,#1d1d1d 100%)}.rlc-biz-pic span{background:rgba(0,0,0,.45);padding:2px 8px;border-radius:4px}";
    document.head.appendChild(st);
  } catch (e) {}
  try {
    var prevTheme = currentTheme;
    currentTheme = function () { return bigList === "rlc-biz" ? BASE_THEME : prevTheme.apply(this, arguments); };
  } catch (e) {}
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action="rlc-biz-pick"],[data-action="rlc-biz-buy"],[data-action="rlc-bc-answer"]') : null;
    if (!el) return;
    ev.preventDefault(); ev.stopPropagation();
    if (el.dataset.action === "rlc-bc-answer") {
      var yes = el.dataset.yes === "1";
      rlcMod.answerBootcamp(el.dataset.id, yes).then(function (res) {
        if (res) S = res;
        var r = res && res.rlc;
        if (r && r.ok) showToast(yes ? tl("Booked: {money} for the club", { money: fmtMoney(r.price || 0) }) : tl("Offer declined"));
        else showToast((r && r.error) || tl("Could not answer."), "error");
        render();
      }).catch(function (e) { showToast(tl("Error: {message}", { message: e.message }), "error"); });
      return;
    }
    var key = el.dataset.key || "store";
    if (el.dataset.action === "rlc-biz-pick") { pick = key; render(); return; }
    if (el.disabled) return;
    rlcMod.buyBuilding(key).then(function (res) {
      if (res) S = res;
      var r = res && res.rlc;
      if (r && r.ok) showToast(tl("{name} is open", { name: key === "store" ? tl("Club store") : key === "bootcamp" ? tl("Bootcamp facility") : tl("Stream studio") }));
      else showToast((r && r.error) || tl("Could not build it."), "error");
      render();
    }).catch(function (e) { showToast(tl("Error: {message}", { message: e.message }), "error"); });
  }, true);
})();
})();

// RLC Hub Addon Manager: in RLC Enhancer the Office tile came with "My career"; without that addon it is added here
(function () {
  function alone() { return !(window.__hubPlusOn && window.__hubPlusOn("my-career")); }
  try {
    var prevFac = facilitiesTileHtml;
    facilitiesTileHtml = function () {
      var html = prevFac.apply(this, arguments);
      try { if (!alone()) return html; var b = window.__rlcBizTile ? window.__rlcBizTile() : ""; return b ? '<div class="rlc-low-col">' + b + html + "</div>" : html; } catch (e) { return html; }
    };
    var prevBets = betsTileHtml;
    betsTileHtml = function () {
      var html = prevBets.apply(this, arguments);
      try { return !alone() || S.facilities ? html : html + (window.__rlcBizTile ? window.__rlcBizTile() : ""); } catch (e) { return html; }
    };
  } catch (e) { console.error("[hub+] business tile", e); }
  try {
    var st = document.createElement("style");
    st.textContent = ".rlc-low-col{display:flex;flex-direction:column;gap:10px;min-width:0}.rlc-low-col>.tile{flex:1 1 auto;margin:0}.rlc-car-tile{font-size:13px;line-height:1.5;opacity:.85}";
    document.head.appendChild(st);
  } catch (e) {}
})();
