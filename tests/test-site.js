"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const html = read("index.html");
ok(html.includes("PixelForge"), "name");
ok(!/RetroVault/i.test(html), "old name gone");
ok(!/<style[\s>]/i.test(html), "no inline style");
ok(!/\sstyle=/i.test(html), "no style attrs");
const scripts = html.match(/<script[^>]*>/g) || [];
ok(scripts.every((s) => /src=/.test(s)), "no inline script, separate JS only");
["css/base.css","css/library.css","css/player.css","css/responsive.css",
 "js/config.js","js/store.js","js/library.js","js/player.js","js/app.js",
 "assets/logo.svg","manifest.webmanifest","index.js","server/mime.js"]
 .forEach((p) => { ok(fs.existsSync(path.join(root, p)), "exists " + p);
   ok(html.includes(p) || p.startsWith("server") || p === "index.js", "linked " + p); });
ok(html.includes("Controls —"), "controls bar in player");
ok(!read("css/responsive.css").includes(".player-help{display:none}"), "controls always show");

const config = read("js/config.js");
ok(config.includes("PF_DISCORD_INVITE"), "discord config");
ok(config.includes('"ps2","Playstation 2","playjs"'), "ps2 playjs core");
ok(config.includes('"elf","chd","isz"'), "ps2 exts");
/* v1.2.0: full 105-system catalog, loaded for real */
global.window = {};
require(path.join(root, "js/config.js"));
const SYS = window.PF_SYSTEMS, COUNTS = window.PF_COUNTS;
ok(COUNTS.total === 105, "105 systems, got " + COUNTS.total);
ok(new Set(SYS.map((x) => x.id)).size === 105, "unique system ids");
ok(COUNTS.playable === 37, "37 playable, got " + COUNTS.playable);
ok(COUNTS.experimental === 4, "4 experimental, got " + COUNTS.experimental);
ok(COUNTS.shelf === 64, "64 shelf-only, got " + COUNTS.shelf);
["nds","psp","gba","ps2","snes","gamecube","wii","ps1","n64","nes","genesis",
 "gbc","gb","dreamcast","xbox","mame","saturn","atari2600","neogeo",
 "zx-spectrum","amiga500","sms","gg","cpc","c64","tg16","cps1","cps2","cps3",
 "n3ds","fds","vb","wonderswan","ngp","coleco","intellivision","msx","msx2"]
 .forEach((id) => ok(window.PF_systemById(id), "catalog has " + id));
[["nes","nes"],["snes","snes"],["gb","gb"],["gba","gba"],["nds","nds"],
 ["n64","n64"],["ps1","psx"],["genesis","segaMD"],["sms","segaMS"],
 ["gg","segaGG"],["saturn","segaSaturn"],["tg16","pce"],["mame","mame"],
 ["cps1","arcade"],["neogeo","arcade"],["amiga500","amiga"],["c64","c64"],
 ["atari2600","atari2600"],["lynx","lynx"],["coleco","coleco"],
 ["ngp","ngp"],["wonderswan","ws"],["n3ds","3ds"],["psp","psp"]]
 .forEach(([id, core]) => ok(window.PF_systemById(id).core === core, id + " core " + core));
["gamecube","wii","dreamcast","xbox","zx-spectrum","cpc","msx","intellivision","vectrex"]
 .forEach((id) => { const x = window.PF_systemById(id);
   ok(!x.core && x.status === "shelf", id + " shelf-only, no fake core"); });
["psp","ps2","n3ds","cps3"].forEach((id) =>
  ok(window.PF_systemById(id).status === "experimental", id + " experimental"));
ok(window.PF_systemById("psp").threads && window.PF_systemById("n3ds").threads,
   "psp/3ds need threads");
ok(window.PF_systemByExt("nes").id === "nes", "nes ext auto-detects");
ok(window.PF_systemByExt("pbp").id === "psp", "pbp auto-detects PSP");
ok(window.PF_systemByExt("pce").id === "tg16", "pce auto-detects TG16");
ok(window.PF_systemByExt("gba").id === "gba", "unique ext auto-detects");
ok(window.PF_systemByExt("bin") === null, "shared .bin never guessed");
ok(window.PF_systemsByExt("iso").length > 3, "iso is shared across disc systems");
ok(html.includes("105 system"), "hero says 105 systems");
ok(html.includes("systems-search") && html.includes("systems-count"), "catalog search/count");
ok(html.includes("no browser core"), "shelf-only help");
ok(read("js/app.js").includes("NO BROWSER CORE"), "shelf tag in catalog");
ok(read("js/app.js").includes("setPendingSystem"), "add-to-shelf wiring");
ok(read("js/library.js").includes("pickSystem"), "ambiguous ext picker");
ok(read("js/library.js").includes("arcadeZip"), "arcade zip sets kept zipped");
ok(read("js/player.js").includes("playShelfOnly"), "shelf-only player, no black screen");
ok(read("js/player.js").includes("no browser core in PixelForge yet"), "honest shelf wording");
ok(html.includes("PS2 says experimental"), "ps2 help");
ok(html.includes(".elf") && html.includes(".nds") && html.includes(".rvz"), "picker exts");
ok(!/romsgames/i.test(config + html), "no rom site hosting/link");

const player = read("js/player.js");
ok(player.includes("EJS_startOnLoaded = true"), "auto-run on play");
ok(player.includes("createObjectURL"), "local blob, never uploaded");
ok(player.includes("crossOriginIsolated"), "psp thread warning");
ok(player.includes("playjs.purei.org"), "ps2 playjs embed");
ok(player.includes("Download my game file"), "ps2 file handoff honest");
ok(read("js/library.js").includes("could be PSP or PS2"), "iso/cso system picker");
ok(read("css/player.css").includes(".ps2-frame"), "ps2 frame css");
ok(config.includes("v1.2.0"), "version 1.2");
const lib = read("js/library.js");
ok(lib.includes("JSZip"), "zip support");
ok(read("js/store.js").includes("indexedDB"), "on-device storage");
ok(read("index.js").includes("Cross-Origin-Opener-Policy"), "COOP for PSP");
ok(read("assets/logo.svg").includes("PixelForge logo"), "custom logo");
JSON.parse(read("package.json")); JSON.parse(read("manifest.webmanifest")); n += 2;
console.log("ALL TESTS PASSED (" + n + " checks)");
