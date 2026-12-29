"use strict";
window.PFLibrary = (function () {
  var games = [], filter = "all", query = "", pendingSystem = null, onChange = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c];
    });
  }
  function initials(title) {
    var words = title.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
    if (!words.length) return "?";
    return (words[0][0] + (words[1] ? words[1][0] : "")).toUpperCase();
  }
  function fmtSize(n) {
    if (n > 1073741824) return (n / 1073741824).toFixed(1) + " GB";
    if (n > 1048576) return (n / 1048576).toFixed(1) + " MB";
    return Math.max(1, Math.round(n / 1024)) + " KB";
  }
  function ago(ts) {
    if (!ts) return "never played";
    var d = Date.now() - ts;
    if (d < 36e5) return "played just now";
    if (d < 864e5) return "played today";
    return "played " + Math.round(d / 864e5) + "d ago";
  }

  function card(game) {
    var sys = window.PF_systemById(game.system) || { name: game.system, color: "#7c3aed" };
    var el = document.createElement("article");
    el.className = "card";
    el.innerHTML =
      '<div class="cover" style="background:linear-gradient(135deg,' + sys.color + ',#150e33)">' +
        '<span class="sys-tag">' + esc(sys.name) + "</span>" +
        '<button class="fav' + (game.favorite ? " on" : "") + '" title="Favorite" aria-label="Favorite">' +
          (game.favorite ? "★" : "☆") + "</button>" +
        '<span class="initials">' + esc(initials(game.title)) + "</span></div>" +
      '<div class="card-body"><h3>' + esc(game.title) + "</h3>" +
        '<span class="card-meta">' + esc(sys.full || sys.name) + " · " + fmtSize(game.size) +
        " · " + ago(game.lastPlayed) +
        (sys.status === "shelf" ? " · no browser core yet" :
         sys.status === "experimental" ? " · experimental" : "") + "</span>" +
        '<div class="card-actions">' +
          '<button class="btn btn-play" type="button">' +
          (sys.status === "shelf" ? "Shelf info" : "▶ Play") + "</button>" +
          '<button class="btn btn-ghost btn-danger" type="button">Remove</button>' +
        "</div></div>";
    el.querySelector(".btn-play").addEventListener("click", function () {
      window.PFPlayer.play(game);
    });
    el.querySelector(".fav").addEventListener("click", function () {
      game.favorite = !game.favorite;
      window.PFStore.put(game).then(render, render);
    });
    el.querySelector(".btn-danger").addEventListener("click", function () {
      if (confirm('Remove "' + game.title + '" from this device? Your original file is untouched.')) {
        window.PFStore.remove(game.id).then(refresh, refresh);
      }
    });
    return el;
  }

  function visible() {
    return games.filter(function (g) {
      return (filter === "all" || g.system === filter) &&
        g.title.toLowerCase().indexOf(query) !== -1;
    }).sort(function (a, b) { return a.title.localeCompare(b.title); });
  }

  function fillRow(id, sectionId, list) {
    var row = document.getElementById(id);
    row.innerHTML = "";
    list.forEach(function (g) { row.appendChild(card(g)); });
    document.getElementById(sectionId).hidden = !list.length;
  }

  function render() {
    var grid = document.getElementById("library-grid");
    grid.innerHTML = "";
    var list = visible();
    list.forEach(function (g) { grid.appendChild(card(g)); });
    document.getElementById("library-empty").hidden = games.length > 0;
    if (games.length && !list.length) {
      grid.innerHTML = '<p class="empty">No games match that search/filter.</p>';
    }
    fillRow("continue-row", "continue-section",
      games.filter(function (g) { return g.lastPlayed; })
        .sort(function (a, b) { return b.lastPlayed - a.lastPlayed; }).slice(0, 10));
    fillRow("favorites-row", "favorites-section",
      games.filter(function (g) { return g.favorite; }));
    if (onChange) onChange(games);
  }

  function refresh() {
    return window.PFStore.all().then(function (all) { games = all || []; render(); });
  }

  function titleFromName(name) {
    return name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || name;
  }

  function pickSystem(name, hits) {
    var list = hits.slice(0, 12);
    var msg = '"' + name + '" could belong to more than one system.\n' +
      "Type the number of its system (or Cancel to skip):\n" +
      list.map(function (s, i) { return (i + 1) + ". " + s.name; }).join("\n") +
      (hits.length > list.length
        ? "\n…or cancel and use Add games on that system's card below." : "");
    var answer = prompt(msg, "1");
    var n = parseInt(answer, 10);
    return (n >= 1 && n <= list.length) ? list[n - 1] : null;
  }

  function addBlob(blob, name, forcedId) {
    var ext = (name.split(".").pop() || "").toLowerCase();
    var sys = forcedId ? window.PF_systemById(forcedId) : null;
    if (!sys && (ext === "iso" || ext === "cso")) {
      sys = window.PF_systemById(confirm(
        '"' + name + '" could be PSP or PS2.\n\nOK = PS2\nCancel = PSP\n' +
        "(For PS1, Saturn, GameCube, Wii, Dreamcast or Xbox discs, use " +
        "Add games on that system's card instead.)") ? "ps2" : "psp");
    }
    if (!sys) {
      var hits = window.PF_systemsByExt(ext);
      sys = hits.length === 1 ? hits[0] : (hits.length ? pickSystem(name, hits) : null);
    }
    if (!sys) return Promise.resolve({ skipped: name });
    var game = {
      id: "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      title: titleFromName(name), system: sys.id, fileName: name,
      size: blob.size, blob: blob, favorite: false, lastPlayed: 0, added: Date.now()
    };
    return window.PFStore.put(game).then(function () { return { added: game }; });
  }

  function addFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    var forced = pendingSystem;
    pendingSystem = null;
    var forcedSys = forced ? window.PF_systemById(forced) : null;
    var jobs = [];
    files.forEach(function (file) {
      /* Arcade/MAME/CPS/Neo Geo games ARE zip sets: keep them zipped. */
      if (/\.zip$/i.test(file.name) && forcedSys && forcedSys.arcadeZip) {
        jobs.push(addBlob(file, file.name, forced).then(function (r) { return [r]; }));
      } else if (/\.zip$/i.test(file.name) && window.JSZip) {
        jobs.push(window.JSZip.loadAsync(file).then(function (zip) {
          var inner = [];
          zip.forEach(function (path, entry) {
            if (!entry.dir && (forced ||
                window.PF_systemsByExt(path.split(".").pop()).length)) {
              inner.push(entry.async("blob").then(function (blob) {
                return addBlob(blob, path.split("/").pop(), forced);
              }));
            }
          });
          if (!inner.length && forced) {
            return addBlob(file, file.name, forced).then(function (r) { return [r]; });
          }
          return Promise.all(inner);
        }).catch(function () {
          return forced
            ? addBlob(file, file.name, forced).then(function (r) { return [r]; })
            : [{ skipped: file.name }];
        }));
      } else {
        jobs.push(addBlob(file, file.name, forced).then(function (r) { return [r]; }));
      }
    });
    return Promise.all(jobs).then(function (groups) {
      var flat = [].concat.apply([], groups);
      var added = flat.filter(function (r) { return r.added; }).length;
      var skipped = flat.filter(function (r) { return r.skipped; }).length;
      return refresh().then(function () { return { added: added, skipped: skipped }; });
    });
  }

  return {
    refresh: refresh, render: render, addFiles: addFiles,
    setFilter: function (f) { filter = f; render(); },
    getFilter: function () { return filter; },
    setPendingSystem: function (id) { pendingSystem = id; },
    setOnChange: function (fn) { onChange = fn; },
    setQuery: function (q) { query = q.toLowerCase(); render(); },
    markPlayed: function (game) {
      game.lastPlayed = Date.now();
      return window.PFStore.put(game).then(refresh, refresh);
    }
  };
})();
