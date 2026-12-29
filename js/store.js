"use strict";
/* PixelForge library storage.
   Preferred: IndexedDB (big game files, stays on this device).
   Fallback 1: localStorage (small games only — browsers cap it around
   5 MB, so big files may not fit).
   Fallback 2: memory for this visit only. Games still add and play;
   they just are not saved after the tab closes. Storage trouble must
   never block playing. */
window.PFStore = (function () {
  var DB = "pixelforge", STORE = "games", LS_KEY = "pixelforge.games.v1";
  var memory = {};          /* id -> game, always kept for this visit */
  var mode = "checking";    /* indexeddb | localstorage | memory */
  var readyPromise = null;
  var unsaved = false;      /* a game only fits in memory */

  function ls() {
    try {
      var s = window.localStorage, k = "__pf_probe__";
      s.setItem(k, "1"); s.removeItem(k);
      return s;
    } catch (e) { return null; }
  }

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error("no indexedDB"));
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) { settled = true; reject(new Error("indexedDB timed out")); }
      }, 3000);
      function done(fn, val) {
        if (settled) return;
        settled = true; clearTimeout(timer); fn(val);
      }
      var req;
      try { req = window.indexedDB.open(DB, 2); }
      catch (e) { return done(reject, e); }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.close();
          return done(reject, new Error("games store missing"));
        }
        done(resolve, db);
      };
      req.onerror = function () { done(reject, req.error || new Error("indexedDB error")); };
      req.onblocked = function () { done(reject, new Error("indexedDB blocked")); };
    });
  }

  function idbTx(db, modeName, fn) {
    return new Promise(function (resolve, reject) {
      var out;
      try {
        var t = db.transaction(STORE, modeName);
        out = fn(t.objectStore(STORE));
        t.oncomplete = function () { resolve(out && out._value); };
        t.onerror = function () { reject(t.error || new Error("indexedDB tx error")); };
        t.onabort = function () { reject(t.error || new Error("indexedDB tx aborted")); };
      } catch (e) { reject(e); }
    });
  }

  /* ---- localStorage encoding (base64) ---- */
  function blobToB64(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf), parts = [], CH = 32768;
      for (var i = 0; i < bytes.length; i += CH) {
        parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + CH)));
      }
      return btoa(parts.join(""));
    });
  }
  function b64ToBlob(b64, type) {
    var bin = atob(b64 || ""), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: type || "application/octet-stream" });
  }
  function lsRead() {
    var s = ls(); if (!s) return [];
    try {
      var raw = s.getItem(LS_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return list.map(function (g) {
        var copy = Object.assign({}, g);
        copy.blob = b64ToBlob(g.data, g.blobType);
        delete copy.data; delete copy.blobType;
        return copy;
      });
    } catch (e) { return []; }
  }
  function lsWriteAll() {
    var s = ls();
    if (!s) return Promise.reject(new Error("no localStorage"));
    var games = Object.keys(memory).map(function (id) { return memory[id]; });
    return Promise.all(games.map(function (g) {
      return blobToB64(g.blob).then(function (data) {
        var copy = Object.assign({}, g);
        copy.data = data; copy.blobType = g.blob.type || "";
        delete copy.blob;
        return copy;
      });
    })).then(function (list) {
      s.setItem(LS_KEY, JSON.stringify(list)); /* throws when full */
    });
  }

  function remember(games) {
    (games || []).forEach(function (g) { if (g && g.id) memory[g.id] = g; });
  }
  function snapshot() {
    return Object.keys(memory).map(function (id) { return memory[id]; });
  }

  function init() {
    if (readyPromise) return readyPromise;
    readyPromise = openDb().then(function (db) {
      return idbTx(db, "readonly", function (s) {
        var box = { _value: [] };
        s.openCursor().onsuccess = function (e) {
          var c = e.target.result;
          if (c) { box._value.push(c.value); c.continue(); }
        };
        return box;
      }).then(function (games) {
        mode = "indexeddb";
        remember(games);
        return db;
      });
    }).catch(function () {
      /* IndexedDB unavailable/blocked (private browsing, in-app
         webviews, strict settings): fall back, never fail. */
      var games = lsRead();
      if (ls()) {
        mode = "localstorage";
        remember(games);
      } else {
        mode = "memory";
      }
      return null;
    });
    return readyPromise;
  }

  function notice() {
    if (mode === "memory" || unsaved) {
      return "This browser blocked library storage, so games play this " +
        "visit only and won't be saved when you close the tab. To keep " +
        "your library, open PixelForge in Safari or Chrome (not a " +
        "private tab or in-app browser) and add the games again.";
    }
    if (mode === "localstorage") {
      return "This browser blocked the big library storage, so PixelForge " +
        "is using small backup storage. Small games save fine; big games " +
        "may only play this visit. Safari or Chrome (not private) saves " +
        "everything.";
    }
    return "";
  }

  return {
    ready: init,
    mode: function () { return mode; },
    notice: notice,
    all: function () {
      return init().then(snapshot).catch(function () { return snapshot(); });
    },
    put: function (game) {
      memory[game.id] = game; /* playable this visit no matter what */
      return init().then(function (db) {
        if (mode === "indexeddb" && db) {
          return idbTx(db, "readwrite", function (s) { s.put(game); })
            .catch(function () { return lsWriteAll(); });
        }
        if (mode === "localstorage") return lsWriteAll();
        unsaved = true;
        return null;
      }).catch(function () {
        /* Too big for backup storage: keep it in memory, say so. */
        unsaved = true;
        return null;
      });
    },
    remove: function (id) {
      delete memory[id];
      return init().then(function (db) {
        var jobs = [];
        if (mode === "indexeddb" && db) {
          jobs.push(idbTx(db, "readwrite", function (s) { s.delete(id); })
            .catch(function () {}));
        }
        if (ls()) jobs.push(lsWriteAll().catch(function () {}));
        return Promise.all(jobs);
      }).catch(function () { return null; });
    }
  };
})();
