"use strict";
(function () {
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.hidden = true; }, 3600);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c];
    });
  }

  document.getElementById("version").textContent = window.PF_VERSION;
  var discord = document.getElementById("discord-btn");
  if (window.PF_DISCORD_INVITE) {
    discord.href = window.PF_DISCORD_INVITE;
    discord.hidden = false;
  }

  /* filter chips */
  var chips = document.getElementById("filter-chips");
  [{ id: "all", name: "All" }].concat(window.PF_SYSTEMS).forEach(function (sys, i) {
    var b = document.createElement("button");
    b.className = "chip" + (i === 0 ? " on" : "");
    b.textContent = sys.name;
    b.addEventListener("click", function () {
      chips.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("on"); });
      b.classList.add("on");
      window.PFLibrary.setFilter(sys.id);
    });
    chips.appendChild(b);
  });
  document.getElementById("search").addEventListener("input", function (e) {
    window.PFLibrary.setQuery(e.target.value.trim());
  });

  /* systems grid */
  var sg = document.getElementById("systems-grid");
  window.PF_SYSTEMS.forEach(function (sys) {
    var d = document.createElement("div");
    d.className = "system-card";
    d.innerHTML =
      '<div class="sys-icon"><svg width="52" height="38" viewBox="0 0 52 38" aria-hidden="true">' +
      '<rect x="2" y="8" width="48" height="24" rx="12" fill="' + sys.color + '"/>' +
      '<path d="M14 15v10M9 20h10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="38" cy="17" r="3" fill="#fff"/><circle cx="44" cy="23" r="3" fill="#fde68a"/></svg></div>' +
      "<h3>" + esc(sys.name) + "</h3><p>" + esc(sys.note) + "</p>" +
      (sys.experimental ? '<span class="exp-tag">EXPERIMENTAL</span>' : "");
    d.addEventListener("click", function () {
      window.PFLibrary.setFilter(sys.id);
      document.getElementById("library").scrollIntoView({ behavior: "smooth" });
    });
    sg.appendChild(d);
  });

  /* homebrew shelf */
  var hg = document.getElementById("homebrew-grid");
  window.PF_HOMEBREW.forEach(function (hb) {
    var sys = window.PF_systemById(hb.system) || { name: hb.system, color: "#7c3aed" };
    var el = document.createElement("article");
    el.className = "card";
    el.innerHTML =
      '<div class="cover" style="background:linear-gradient(135deg,' + sys.color + ',#150e33)">' +
      '<span class="sys-tag">' + esc(sys.name) + " · FREE</span>" +
      '<span class="initials">' + esc(hb.title.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "HB") +
      "</span></div>" +
      '<div class="card-body"><h3>' + esc(hb.title) + "</h3>" +
      '<span class="card-meta">by ' + esc(hb.author) + "</span>" +
      '<span class="card-meta">' + esc(hb.blurb) + "</span>" +
      '<div class="card-actions"><a class="btn btn-play" target="_blank" rel="noopener" href="' +
      esc(hb.url) + '">Get it free</a></div></div>';
    hg.appendChild(el);
  });

  /* adding games */
  var picker = document.getElementById("file-picker");
  function openPicker() { picker.click(); }
  document.getElementById("add-btn").addEventListener("click", openPicker);
  document.getElementById("hero-add-btn").addEventListener("click", openPicker);
  var dz = document.getElementById("dropzone");
  dz.addEventListener("click", openPicker);
  dz.addEventListener("keydown", function (e) { if (e.key === "Enter") openPicker(); });
  ["dragenter", "dragover"].forEach(function (ev) {
    dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("drag"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("drag"); });
  });
  function handle(files) {
    if (!files || !files.length) return;
    toast("Adding games…");
    window.PFLibrary.addFiles(files).then(function (r) {
      var msg = r.added ? "Added " + r.added + " game" + (r.added > 1 ? "s" : "") + " to your library."
        : "No supported game files found.";
      if (r.skipped) msg += " Skipped " + r.skipped + " unsupported file" + (r.skipped > 1 ? "s" : "") + ".";
      toast(msg);
    }).catch(function () { toast("Couldn't add those files — storage may be full."); });
  }
  dz.addEventListener("drop", function (e) { handle(e.dataTransfer.files); });
  picker.addEventListener("change", function () { handle(picker.files); picker.value = ""; });

  /* player chrome */
  document.getElementById("player-back").addEventListener("click", window.PFPlayer.stop);
  document.getElementById("player-full").addEventListener("click", function () {
    var stage = document.getElementById("player-stage");
    if (stage.requestFullscreen) stage.requestFullscreen();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !document.getElementById("player").hidden &&
        !document.fullscreenElement) window.PFPlayer.stop();
  });

  window.PFLibrary.refresh().catch(function () {
    toast("Library storage unavailable in this browser.");
  });
})();
