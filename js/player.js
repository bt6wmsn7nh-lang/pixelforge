"use strict";
/* EmulatorJS player. The game file is a local blob URL — it never uploads. */
window.PFPlayer = (function () {
  var blobUrl = null;

  function stop() {
    var stage = document.getElementById("player-stage");
    stage.innerHTML = '<div id="game"></div>';
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
    window.EJS_emulator = null;
    document.getElementById("player").hidden = true;
    document.body.style.overflow = "";
  }

  function play(game) {
    var sys = window.PF_systemById(game.system);
    if (!sys) return;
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
    if (!sys.core) return playShelfOnly(game, sys, warn);
    window.PFLibrary.markPlayed(game);
    if (sys.id === "ps2") return playPS2(game, warn);

    blobUrl = URL.createObjectURL(game.blob);
    window.EJS_player = "#game";
    window.EJS_core = sys.core;
    window.EJS_gameUrl = blobUrl;
    window.EJS_gameName = game.title;
    window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
    window.EJS_startOnLoaded = true;
    window.EJS_color = "#db2777";
    window.EJS_threads = !!sys.threads;

    var old = document.getElementById("ejs-loader");
    if (old) old.remove();
    var script = document.createElement("script");
    script.id = "ejs-loader";
    script.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
    script.onerror = function () {
      warn.hidden = false;
      warn.textContent = "Couldn't load the emulator core — check your connection and try again.";
    };
    document.body.appendChild(script);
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

  return { play: play, stop: stop };
})();
