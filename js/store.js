"use strict";
/* IndexedDB library: game files stay on this device, never uploaded. */
window.PFStore = (function () {
  var DB = "pixelforge", STORE = "games", dbPromise = null;
  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB, 1);
      req.onupgradeneeded = function () {
        req.result.createObjectStore(STORE, { keyPath: "id" });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, mode);
        var out = fn(t.objectStore(STORE));
        t.oncomplete = function () { resolve(out && out._value); };
        t.onerror = function () { reject(t.error); };
      });
    });
  }
  return {
    all: function () {
      return tx("readonly", function (s) {
        var box = { _value: [] };
        s.openCursor().onsuccess = function (e) {
          var c = e.target.result;
          if (c) { box._value.push(c.value); c.continue(); }
        };
        return box;
      });
    },
    put: function (game) { return tx("readwrite", function (s) { s.put(game); }); },
    remove: function (id) { return tx("readwrite", function (s) { s.delete(id); }); }
  };
})();
