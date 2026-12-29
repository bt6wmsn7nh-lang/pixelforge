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
ok(player.includes("Step 1: Download"), "ps2 file handoff honest");
ok(read("js/library.js").includes("could be PSP or PS2"), "iso/cso system picker");
ok(read("css/player.css").includes(".ps2-frame"), "ps2 frame css");
ok(config.includes("v1.5.0"), "version 1.5");
const lib = read("js/library.js");
ok(lib.includes("JSZip"), "zip support");
const storeSrc = read("js/store.js");
ok(storeSrc.includes("indexedDB"), "on-device storage");
ok(html.includes("storage-note"), "storage fallback banner");
ok(!read("js/app.js").includes("storage unavailable"), "no dead-end storage toast");
ok(read("js/app.js").includes("showStorageNotice"), "fallback notice wired");
ok(html.includes("?v=1.5") && !html.includes("?v=1.4"), "cache-bust 1.5");

/* v1.3.0: storage fallback for real — no IndexedDB.
   localStorage saves small games; blocked localStorage = memory,
   games still add/play this visit and notice() explains. */
async function storeFallbackTests() {
  const vm = require("vm");
  function loadStore(win) {
    const ctx = vm.createContext(Object.assign(
      { window: win, console, setTimeout, clearTimeout, btoa, atob, Blob, Promise }, {}));
    vm.runInContext(storeSrc, ctx);
    return win.PFStore;
  }
  const game = (id) => ({ id, title: "T" + id, system: "nes", fileName: id + ".nes",
    size: 4, blob: new Blob([new Uint8Array([1, 2, 3, 4])]),
    favorite: false, lastPlayed: 0, added: 1 });

  /* fallback 1: localStorage */
  const backing = {};
  const fakeLs = { getItem: (k) => (k in backing ? backing[k] : null),
    setItem: (k, v) => { backing[k] = String(v); },
    removeItem: (k) => { delete backing[k]; } };
  let store = loadStore({ localStorage: fakeLs }); /* no indexedDB */
  await store.put(game("a"));
  ok(store.mode() === "localstorage", "falls back to localStorage, got " + store.mode());
  let all = await store.all();
  ok(all.length === 1 && all[0].blob.size === 4, "localStorage game round-trips");
  ok(store.notice().includes("small backup storage"), "localStorage notice clear");
  /* reload: new store instance reads it back */
  store = loadStore({ localStorage: fakeLs });
  all = await store.all();
  ok(all.length === 1 && all[0].id === "a", "localStorage survives reload");
  await store.remove("a");
  ok((await store.all()).length === 0, "localStorage remove works");

  /* fallback 2: everything blocked -> memory, still plays */
  const blockedLs = { getItem: () => { throw new Error("blocked"); },
    setItem: () => { throw new Error("blocked"); },
    removeItem: () => { throw new Error("blocked"); } };
  store = loadStore({ localStorage: blockedLs,
    indexedDB: { open: () => { throw new Error("blocked"); } } });
  await store.put(game("b")); /* must not reject */
  ok(store.mode() === "memory", "falls back to memory, got " + store.mode());
  all = await store.all();
  ok(all.length === 1 && all[0].blob.size === 4, "memory game playable this visit");
  ok(store.notice().includes("play this visit only"), "memory notice clear");
  ok(store.notice().includes("Safari or Chrome"), "memory notice says the fix");
  await store.remove("b");
  ok((await store.all()).length === 0, "memory remove works");

  /* quota: localStorage too small -> memory keeps the game */
  const tinyLs = { getItem: () => null, removeItem: () => {},
    setItem: (k, v) => { if (v.length > 50) throw new Error("quota"); } };
  store = loadStore({ localStorage: tinyLs });
  await store.put(game("c")); /* must not reject */
  ok((await store.all()).length === 1, "quota-full game kept in memory");
  ok(store.notice().includes("won't be saved"), "quota notice clear");
}
/* v1.4.0: black-screen fix. Root cause was .player{display:flex}
   overriding [hidden], so the empty player covered the site on load.
   [hidden] must win globally; loading/error/retry must be visible;
   loader must fall back to the jsDelivr mirror; blocked IndexedDB
   must not hang EmulatorJS. */
ok(read("css/base.css").includes("[hidden]{display:none!important}"),
   "[hidden] wins over display:flex (black overlay root cause)");
ok(read("css/player.css").includes(".player[hidden]"), "player hidden rule");
ok(html.includes('id="player" class="player" hidden'), "player starts hidden");
ok(html.includes("player-status") && html.includes("player-retry") &&
   html.includes("player-spinner"), "visible loading/error/retry panel");
ok(html.includes("black screen") && html.includes("Shields"),
   "help explains black screen + Brave Shields");
ok(player.includes("cdn.jsdelivr.net/gh/EmulatorJS/EmulatorJS@4.2.3"),
   "jsDelivr mirror fallback");
ok(player.includes("failOrFallback") && player.includes("didn't start"),
   "loader failure -> fallback/error, never silent black");
ok(player.includes("EJS_onGameStart") && player.includes("hideStatus"),
   "status hides when game actually starts");
ok(player.includes("EJS_ready"), "ready state shown");
ok(player.includes("75000"), "75s start timeout");
ok(player.includes("EJS_disableDatabases") && player.includes("probeDatabases"),
   "blocked IndexedDB can't hang EmulatorJS core cache");
ok(player.includes("Shields"), "error panel gives Brave Shields fix");
ok(read("css/player.css").includes("touch-action:none"), "touch stage");
ok(read("css/player.css").includes("100dvh"), "phone viewport height");
ok(read("index.js").includes("Cross-Origin-Opener-Policy"), "COOP for PSP");
ok(read("assets/logo.svg").includes("PixelForge logo"), "custom logo");
JSON.parse(read("package.json")); JSON.parse(read("manifest.webmanifest")); n += 2;

/* v1.4.0: player loader fallback for real — primary CDN error must
   switch to the jsDelivr mirror with a visible status, a second
   error must show the error panel + Retry (never silent black), and
   game start must hide the panel. */
async function playerFallbackTests() {
  const vm = require("vm");
  const els = {};
  const mk = (id) => (els[id] = { id, hidden: true, textContent: "",
    innerHTML: "", style: {}, _h: {},
    addEventListener(ev, fn) { this._h[ev] = fn; },
    appendChild() {}, remove() {} });
  ["player","player-name","player-system","player-warn","player-stage",
   "player-status","player-status-title","player-status-msg",
   "player-retry","player-spinner"].forEach(mk);
  els["player-retry"].hidden = true;
  const scripts = [];
  const win = { PF_systemById: (id) => ({ id, name: "NES",
      full: "Nintendo Entertainment System", core: "nes",
      status: "playable", experimental: false, threads: false, bios: false }),
    PFLibrary: { markPlayed() {} } };
  const document = { getElementById: (id) => els[id] || null,
    createElement: () => { const s = { remove() {} }; scripts.push(s); return s; },
    body: { style: {}, appendChild() {} }, addEventListener() {} };
  const ctx = vm.createContext({ window: win, document, console,
    setTimeout, clearTimeout,
    URL: { createObjectURL: () => "blob:fake", revokeObjectURL() {} } });
  vm.runInContext(player, ctx);
  const game = { title: "Test Game", system: "nes",
    blob: new Blob([new Uint8Array([1, 2, 3])]) };
  win.PFPlayer.play(game);
  ok(els["player"].hidden === false, "player opens on Play");
  ok(els["player-status"].hidden === false, "loading panel visible, not black");
  ok(els["player-status-title"].textContent.includes("Loading Test Game"),
     "loading panel names the game");
  ok(scripts.length === 1 &&
     scripts[0].src.includes("cdn.emulatorjs.org"), "primary CDN first");
  ok(win.EJS_disableDatabases === true,
     "no IndexedDB -> EmulatorJS databases disabled");
  scripts[0].onerror(); /* primary blocked (Brave Shields style) */
  ok(scripts.length === 2 &&
     scripts[1].src.includes("cdn.jsdelivr.net"), "falls back to jsDelivr mirror");
  ok(els["player-status"].hidden === false, "fallback status visible");
  scripts[1].onerror(); /* mirror also blocked */
  ok(els["player-status-title"].textContent.includes("didn't start"),
     "error panel shown after both CDNs fail");
  ok(els["player-status-msg"].textContent.includes("Shields"),
     "error panel gives Brave Shields fix");
  ok(els["player-retry"].hidden === false, "Retry button visible on error");
  els["player-retry"]._h.click(); /* Retry restarts from primary */
  ok(scripts.length === 3 &&
     scripts[2].src.includes("cdn.emulatorjs.org"), "Retry restarts loader");
  win.EJS_ready();
  ok(els["player-status-title"].textContent.includes("ready"),
     "ready state shown");
  win.EJS_onGameStart();
  ok(els["player-status"].hidden === true, "panel hides when game starts");
  win.PFPlayer.stop();
  ok(els["player"].hidden === true, "stop hides player");
}

/* v1.5.0: PS2 load steps. Play!.js has no deep link for a file, so
   Play must not land on its info page: big Step 1 download first,
   embedded player opens only after that (or "already have it"),
   Step 2 names the Choose File picker + Downloads, full-screen
   option present. Driven for real in a fake DOM. */
ok(html.includes("Play!.js info page") && html.includes("Choose File"),
   "help explains PS2 info page + 3 steps");
ok(player.includes("no URL/hash parameter"), "deep-link research noted in code");
ok(read("css/player.css").includes(".ps2-download"), "prominent PS2 download css");
ok(read("css/player.css").includes("touch-action:pan-y"),
   "PS2 wrap/frame scrollable on phones");
async function ps2StepsTests() {
  const vm = require("vm");
  function mkEl(tag) {
    return { tag, children: [], hidden: false, textContent: "",
      className: "", style: {}, _h: {}, attrs: {},
      appendChild(c) { this.children.push(c); return c; },
      addEventListener(ev, fn) { this._h[ev] = fn; },
      setAttribute(k, v) { this.attrs[k] = v; },
      scrollIntoView() {} };
  }
  const els = {};
  ["player","player-name","player-system","player-warn","player-stage",
   "player-status","player-status-title","player-status-msg",
   "player-retry","player-spinner"].forEach((id) => {
     els[id] = mkEl("div"); els[id].id = id; els[id].hidden = true; });
  const win = { PF_systemById: () => ({ id: "ps2", name: "Playstation 2",
      full: "PlayStation 2", core: "playjs", status: "experimental",
      experimental: true, threads: false, bios: false }),
    PFLibrary: { markPlayed() {} } };
  const document = { getElementById: (id) => els[id] || null,
    createElement: (tag) => mkEl(tag),
    body: { style: {}, appendChild() {} }, addEventListener() {} };
  const ctx = vm.createContext({ window: win, document, console,
    setTimeout, clearTimeout,
    URL: { createObjectURL: () => "blob:fake", revokeObjectURL() {} } });
  vm.runInContext(player, ctx);
  win.PFPlayer.play({ title: "My Game", system: "ps2",
    fileName: "my-game.iso", blob: new Blob([new Uint8Array([1])]) });
  const all = [];
  (function walk(e) { all.push(e); e.children.forEach(walk); })(els["player-stage"]);
  const byClass = (c) => all.find((e) => e.className.includes(c));
  const text = all.map((e) => e.textContent).join(" | ");
  ok(text.includes("Load My Game in 3 steps"), "PS2 steps heading");
  ok(text.includes("Choose File") && text.includes("Downloads"),
     "Step 2 names picker + Downloads");
  ok(text.includes("scroll up inside the player"),
     "Step 2 covers info-page-only view");
  ok(els["player-warn"].textContent.includes("isn't loaded until"),
     "warn says info page != loaded game");
  const dl = byClass("ps2-download");
  ok(dl && dl.textContent.includes("Step 1: Download my-game.iso"),
     "big Step 1 download names the file");
  ok(dl.download === "my-game.iso" && dl.href === "blob:fake",
     "download hands back own file");
  const frame = byClass("ps2-frame");
  ok(frame.hidden === true && !frame.src,
     "player not loaded before Step 1 (no info-page landing)");
  const full = all.find((e) => e.textContent.includes("full-screen"));
  ok(full && full.href === "https://playjs.purei.org/" &&
     full.target === "_blank", "full-screen Play!.js option");
  dl._h.click(); /* Step 1 done -> player opens, Step 2 highlighted */
  ok(frame.hidden === false && frame.src === "https://playjs.purei.org/",
     "player opens after download click");
  const status = byClass("ps2-status");
  ok(status.textContent.includes("Step 2 of 3") &&
     status.textContent.includes("my-game.iso"),
     "status advances to Step 2 with file name");
  const active = all.filter((e) => e.className === "ps2-active");
  ok(active.length === 1 && active[0].textContent.includes("Choose File"),
     "Step 2 highlighted after download");
}

Promise.all([storeFallbackTests(), playerFallbackTests(), ps2StepsTests()]).then(() => {
  console.log("ALL TESTS PASSED (" + n + " checks)");
}).catch((e) => { console.error(e); process.exit(1); });
