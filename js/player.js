"use strict";
/* EmulatorJS player. The game file is a local blob URL — it never uploads.
   v1.4.0 black-screen fix: the player overlay used display:flex, which
   overrode the hidden attribute, so an empty black player covered the
   site on load (Brave/iPhone screenshot). CSS now forces [hidden] off.
   Loading is also never silent anymore: a visible status panel shows
   loading / ready / error with a Retry button, the loader falls back to
   a jsDelivr mirror if the main CDN is blocked, a start timeout turns a
   hung core into a readable error, and blocked IndexedDB (Brave
   Shields / private tabs) disables EmulatorJS databases so its core
   cache can't hang the start. */
window.PFPlayer = (function () {
  var blobUrl = null;
  var current = null;      /* {game, sys} for Retry */
  var attempt = 0;
  var generation = 0;      /* ignore stale loader callbacks */
  var timers = [];

  /* Attempt 1: official CDN. Attempt 2: jsDelivr mirror of the
     EmulatorJS 4.2.3 release (loader + UI files); cores are not in that
     repo, so EmulatorJS's own failsafe fetches the core file from the
     official CDN. If both fail, the error panel says so plainly. */
  var CDNS = [
    { name: "EmulatorJS CDN",
      loader: "https://cdn.emulatorjs.org/stable/data/loader.js",
      data: "https://cdn.emulatorjs.org/stable/data/" },
    { name: "jsDelivr mirror",
      loader: "https://cdn.jsdelivr.net/gh/EmulatorJS/EmulatorJS@4.2.3/data/loader.js",
      data: "https://cdn.jsdelivr.net/gh/EmulatorJS/EmulatorJS@4.2.3/data/" }
  ];

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

  function showStatus(title, msg, showRetry) {
    var box = document.getElementById("player-status");
    document.getElementById("player-status-title").textContent = title;
    document.getElementById("player-status-msg").textContent = msg;
    document.getElementById("player-retry").hidden = !showRetry;
    document.getElementById("player-spinner").hidden = !!showRetry;
    box.hidden = false;
  }
  function hideStatus() {
    document.getElementById("player-status").hidden = true;
  }

  function stop() {
    generation++;
    clearTimers();
    current = null;
    var stage = document.getElementById("player-stage");
    stage.innerHTML = '<div id="game"></div>';
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
    window.EJS_emulator = null;
    hideStatus();
    document.getElementById("player").hidden = true;
    document.body.style.overflow = "";
  }

  function play(game) {
    var sys = window.PF_systemById(game.system);
    if (!sys) return;
    current = { game: game, sys: sys };
    attempt = 0;
    document.getElementById("player-name").textContent = game.title;
    document.getElementById("player-system").textContent =
      sys.full + (sys.status === "shelf" ? " · no browser core yet" :
                  sys.experimental ? " · experimental" : "");
    var warn = document.getElementById("player-warn");
    if (sys.threads && !window.crossOriginIsolated) {
      warn.hidden = false;
      warn.textContent = sys.name + " is experimental here: this host doesn't send the " +
        "thread headers (COOP/COEP) its core needs, so this game likely " +
        "won't start. The cartridge systems run full speed.";
    } else if (sys.experimental && sys.core !== "playjs") {
      warn.hidden = false;
      warn.textContent = sys.name + " is experimental in the browser — expect slowdowns on weaker devices.";
    } else if (sys.bios) {
      warn.hidden = false;
      warn.textContent = sys.name + " may need a BIOS file from your own console to boot some games.";
    } else {
      warn.hidden = true;
    }
    document.getElementById("player").hidden = false;
    document.body.style.overflow = "hidden";
    if (!sys.core) { hideStatus(); return playShelfOnly(game, sys, warn); }
    window.PFLibrary.markPlayed(game);
    if (sys.id === "ps2") { hideStatus(); return playPS2(game, warn); }
    startEmulator();
  }

  /* Brave Shields / private tabs can block IndexedDB; EmulatorJS waits
     on its core-cache database with no timeout, which looks like a
     black screen. Probe quickly and disable its databases if blocked —
     the game still plays, core just re-downloads each visit. */
  function probeDatabases(cb) {
    var done = false;
    function finish(ok) { if (!done) { done = true; cb(ok); } }
    try {
      if (!window.indexedDB) return finish(false);
      var req = indexedDB.open("pixelforge-probe", 1);
      req.onsuccess = function () { try { req.result.close(); } catch (e) {} finish(true); };
      req.onerror = function () { finish(false); };
      req.onblocked = function () { finish(false); };
      setTimeout(function () { finish(false); }, 1500);
    } catch (e) { finish(false); }
  }

  function startEmulator() {
    var game = current.game, sys = current.sys;
    var gen = ++generation;
    clearTimers();
    var stage = document.getElementById("player-stage");
    stage.innerHTML = '<div id="game"></div>';
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
    window.EJS_emulator = null;
    showStatus("Loading " + game.title + "…",
      "Downloading the " + sys.name + " emulator core from the " +
      CDNS[attempt].name + " (first time can take a while on phone data). " +
      "Touch buttons appear when the game starts.", false);

    probeDatabases(function (dbOk) {
      if (gen !== generation) return;
      blobUrl = URL.createObjectURL(game.blob);
      window.EJS_player = "#game";
      window.EJS_core = sys.core;
      window.EJS_gameUrl = blobUrl;
      window.EJS_gameName = game.title;
      window.EJS_pathtodata = CDNS[attempt].data;
      window.EJS_startOnLoaded = true;
      window.EJS_color = "#db2777";
      window.EJS_threads = !!sys.threads;
      window.EJS_disableDatabases = !dbOk;
      window.EJS_ready = function () {
        if (gen !== generation) return;
        showStatus("Emulator ready — starting game…",
          "If it sits on a start screen, tap the game. Touch buttons " +
          "show on phones once it runs.", false);
      };
      window.EJS_onGameStart = function () {
        if (gen !== generation) return;
        clearTimers();
        hideStatus();
      };

      var old = document.getElementById("ejs-loader");
      if (old) old.remove();
      var script = document.createElement("script");
      script.id = "ejs-loader";
      script.src = CDNS[attempt].loader;
      script.onerror = function () {
        if (gen !== generation) return;
        failOrFallback(gen, "Couldn't load the emulator from the " +
          CDNS[attempt].name + ".");
      };
      document.body.appendChild(script);

      later(20000, function () {
        if (gen !== generation) return;
        var box = document.getElementById("player-status");
        if (!box.hidden && document.getElementById("player-retry").hidden) {
          document.getElementById("player-status-msg").textContent =
            "Still loading — big cores and slow connections take time. " +
            "If nothing changes in another minute, Retry below tries " +
            "the backup mirror.";
          document.getElementById("player-retry").hidden = false;
        }
      });
      later(75000, function () {
        if (gen !== generation) return;
        failOrFallback(gen, "The emulator didn't start within 75 seconds.");
      });
    });
  }

  function failOrFallback(gen, why) {
    if (gen !== generation) return;
    clearTimers();
    if (attempt + 1 < CDNS.length) {
      attempt++;
      showStatus("That download didn't work — trying the backup…",
        why + " Switching to the " + CDNS[attempt].name + ".", false);
      startEmulator();
      return;
    }
    showStatus("The game didn't start",
      why + " On Brave, tap the lion (Shields) icon in the address bar " +
      "and turn Shields down for this site, then Retry — Shields can " +
      "block the emulator download. Safari or Chrome also work. " +
      "Check your connection, and that the file matches the " +
      current.sys.name + " shelf.", true);
  }

  function retry() {
    if (!current) return;
    attempt = 0;
    startEmulator();
  }
  document.addEventListener("DOMContentLoaded", function () {
    var b = document.getElementById("player-retry");
    if (b && !b._pfBound) { b._pfBound = true; b.addEventListener("click", retry); }
  });
  /* player.js loads at the end of body, so the button already exists
     even if DOMContentLoaded fired before this ran in some embeds. */
  var retryBtn = document.getElementById("player-retry");
  if (retryBtn && !retryBtn._pfBound) {
    retryBtn._pfBound = true;
    retryBtn.addEventListener("click", retry);
  }

  /* Shelf-only systems: no browser core exists in PixelForge yet.
     Say so plainly and hand the user their own file back for a desktop
     emulator instead of pretending to play it. */
  function playShelfOnly(game, sys, warn) {
    warn.hidden = false;
    warn.textContent = sys.name + " has no browser core in PixelForge yet, so " +
      "this game can't play here. It's stored safely on this device — " +
      "download it below to play in a desktop emulator. Nothing is uploaded.";
    var stage = document.getElementById("player-stage");
    stage.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.className = "ps2-wrap shelf-only";
    var dl = document.createElement("a");
    dl.className = "btn btn-primary";
    dl.textContent = "⬇ Download my game file";
    dl.download = game.fileName || game.title;
    blobUrl = URL.createObjectURL(game.blob);
    dl.href = blobUrl;
    wrap.appendChild(dl);
    stage.appendChild(wrap);
  }

  /* PS2: EmulatorJS has no PS2 core. Play!.js (purei.org) is the real
     browser experiment: no BIOS needed, ISO/CSO/CHD/ISZ/BIN/ELF.
     A local file cannot be handed across sites, so the player embeds
     Play!.js and offers your file back for its picker. */
  function playPS2(game, warn) {
    warn.hidden = false;
    warn.textContent = "PS2 is experimental: it runs in the Play!.js browser " +
      "experiment (no BIOS needed). Browsers can't pass your local file to " +
      "another site, so tap Download my game, then pick that file inside " +
      "the player below. Desktop Chrome/Firefox + a strong device work " +
      "best; many games will be slow or won't boot, and phones are " +
      "usually too weak. Nothing is uploaded by PixelForge.";
    var stage = document.getElementById("player-stage");
    stage.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.className = "ps2-wrap";
    var dl = document.createElement("a");
    dl.className = "btn btn-primary";
    dl.textContent = "⬇ Download my game file for the player";
    dl.download = game.fileName || (game.title + ".iso");
    blobUrl = URL.createObjectURL(game.blob);
    dl.href = blobUrl;
    var frame = document.createElement("iframe");
    frame.className = "ps2-frame";
    frame.src = "https://playjs.purei.org/";
    frame.title = "Play!.js PS2 emulator (experimental)";
    frame.allow = "gamepad; fullscreen; autoplay";
    wrap.appendChild(dl);
    wrap.appendChild(frame);
    stage.appendChild(wrap);
  }

  return { play: play, stop: stop, retry: retry };
})();
