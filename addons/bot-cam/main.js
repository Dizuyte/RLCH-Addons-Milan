/* Pro camera for the bots - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Main process: copies the rlcbotcam BakkesMod plugin, has Rocket League load it, and turns it on or off for each save when a match starts.
   No copy, reuse or redistribution without Milan's written permission. */

const fs = require("fs");
const path = require("path");
module.exports = function (hub) {
  const G = (n) => { try { return hub.get("main", n); } catch (e) { return undefined; } };
  const NAME = "rlcbotcam";
  function bmRoot() {
    try { const f = G("bmDir"); const d = typeof f === "function" ? f() : null; if (d && fs.existsSync(d)) return d; } catch (e) {}
    return path.join(process.env.APPDATA || "", "bakkesmod", "bakkesmod");
  }
  function deploy() {
    try {
      const bm = bmRoot();
      const src = path.join(hub.dir, NAME + ".dll");
      if (!fs.existsSync(src) || !fs.existsSync(bm)) return false;
      const dst = path.join(bm, "plugins", NAME + ".dll");
      let copy = true;
      try { copy = !(fs.existsSync(dst) && fs.readFileSync(dst).equals(fs.readFileSync(src))); } catch (e) {}
      if (copy) { try { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); } catch (e) { hub.log(NAME + " not copied (Rocket League has it loaded): " + e.message); } }
      if (!fs.existsSync(dst)) return false;
      const cfg = path.join(bm, "cfg", "plugins.cfg");
      if (fs.existsSync(cfg)) {
        const txt = fs.readFileSync(cfg, "utf8");
        if (!new RegExp("^\\s*plugin\\s+load\\s+" + NAME + "\\b", "im").test(txt)) fs.appendFileSync(cfg, (txt.endsWith("\n") || !txt ? "" : "\n") + "plugin load " + NAME + "\n", "utf8");
      }
      return true;
    } catch (e) { hub.log(NAME + ": " + e.message); return false; }
  }
  // when the game arms a match in Rocket League: the camera is on for saves with this addon, off for the others
  try {
    const rcon = G("rcon");
    if (rcon && typeof rcon.send === "function" && !rcon.__hubBotCam) {
      rcon.__hubBotCam = true;
      const base = rcon.send.bind(rcon);
      rcon.send = function (cmds, opts) {
        try {
          const arr = Array.isArray(cmds) ? cmds : null;
          if (arr && arr.some((c) => typeof c === "string" && c.indexOf("rlcareer_arm") === 0)) {
            const yes = hub.isOn();
            if (yes) deploy();
            cmds = arr.concat(["rlc_botcam " + (yes ? 1 : 0)]);
          }
        } catch (e) { hub.log("rcon: " + e.message); }
        return base(cmds, opts);
      };
    } else if (!rcon) hub.log("rcon not found: the camera can not be turned off for saves without this addon");
  } catch (e) { hub.log("rcon hook: " + e.message); }
  // at start: the plugin is in place before Rocket League starts
  try { deploy(); } catch (e) {}
};
