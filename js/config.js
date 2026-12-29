"use strict";
window.PF_VERSION = "v1.2.0";
/* Paste the PixelForge Discord invite here when the server exists.
   Empty = Discord button hidden. */
window.PF_DISCORD_INVITE = "https://discord.gg/TdgebjEhfW";

/* Every system in the catalog Jeffery pointed at (105 shelves).
   core = EmulatorJS system id that plays in the browser, "playjs" for the
   PS2 experiment, or null = shelf only: you can store your own files here,
   but there is no browser core for it in PixelForge yet, so Play says so
   plainly instead of showing a black screen.
   flags: x = experimental, t = needs browser threads (COOP/COEP host),
          b = may need a BIOS file you own, a = arcade zip set (kept zipped)
   Tuple: [id, name, core, extensions, flags] */
var PF_CATALOG = [
  ["acorn8","Acorn 8 bit",null,["ssd","uef","img"],""],
  ["archimedes","Acorn Archimedes",null,["adf","hfe","img"],""],
  ["acorn-electron","Acorn Electron",null,["uef","ssd","img"],""],
  ["amiga500","Amiga 500","amiga",["adf","hdf","ipf","dms"],"b"],
  ["cpc","Amstrad CPC",null,["dsk","cdt","cpr","sna"],""],
  ["gx4000","Amstrad GX4000",null,["cpr","dsk"],""],
  ["apple1","Apple 1",null,["bin","txt"],""],
  ["apple2","Apple II",null,["dsk","do","po","nib","woz"],""],
  ["apple2gs","Apple II GS",null,["2mg","po","dsk","woz"],""],
  ["atari2600","Atari 2600","atari2600",["a26","bin","rom"],""],
  ["atari5200","Atari 5200 SuperSystem","atari5200",["a52","bin","rom"],"b"],
  ["atari7800","Atari 7800 ProSystem","atari7800",["a78","bin"],""],
  ["atari800","Atari 800",null,["atr","xex","car","cas"],""],
  ["jaguar","Atari Jaguar","jaguar",["j64","jag","rom","bin","cof"],""],
  ["lynx","Atari Lynx","lynx",["lnx"],"b"],
  ["atari-st","Atari ST",null,["st","msa","stx","dim"],""],
  ["astrocade","Bally Pro Arcade Astrocade",null,["bin","rom"],""],
  ["bbc-micro","BBC Micro",null,["ssd","dsd","uef","img"],""],
  ["camputers-lynx","Camputers Lynx",null,["tap","dsk"],""],
  ["cps1","Capcom Play System","arcade",["zip"],"a"],
  ["cps2","Capcom Play System 2","arcade",["zip"],"a"],
  ["cps3","Capcom Play System 3","arcade",["zip"],"xa"],
  ["casio-loopy","Casio Loopy",null,["bin","rom"],""],
  ["casio-pv1000","Casio PV1000",null,["bin","rom"],""],
  ["coleco","ColecoVision","coleco",["col","rom","bin"],"b"],
  ["coleco-adam","ColecoVision ADAM",null,["dsk","ddp","col"],""],
  ["c64","Commodore 64","c64",["d64","t64","crt","prg","tap"],""],
  ["commodore-max","Commodore Max Machine",null,["crt","prg"],""],
  ["pet","Commodore PET","pet",["prg","d64","tap"],""],
  ["plus4","Commodore Plus4 C16","plus4",["prg","d64","tap"],""],
  ["vic20","Commodore VIC20","vic20",["prg","crt","d64","tap"],""],
  ["dragon","Dragon Data Dragon",null,["cas","dsk","rom"],""],
  ["dreamcast","Dreamcast",null,["gdi","cdi","chd","cue"],""],
  ["elektronika-bk","Elektronika BK",null,["bin","img"],""],
  ["arcadia2001","Emerson Arcadia 2001",null,["bin","rom"],""],
  ["adventure-vision","Entex Adventure Vision",null,["bin","rom"],""],
  ["super-cassette-vision","Epoch Super Cassette Vision",null,["bin","rom"],""],
  ["channel-f","Fairchild Channel F",null,["bin","rom","chf"],""],
  ["super-acan","Funtech Super Acan",null,["bin","rom"],""],
  ["galaksija","Galaksija",null,["gtp","tap"],""],
  ["gg","Game Gear","segaGG",["gg"],""],
  ["gb","Gameboy","gb",["gb"],""],
  ["gba","Gameboy Advance","gba",["gba"],""],
  ["gbc","Gameboy Color","gb",["gbc"],""],
  ["gamecube","GameCube",null,["rvz","gcm","gcz","iso","ciso"],""],
  ["gp32","GamePark GP32",null,["fxe","smc"],""],
  ["vectrex","GCE Vectrex",null,["vec","gam","bin"],""],
  ["hartung","Hartung Game Master",null,["bin","rom"],""],
  ["intellivision","Intellivision",null,["int","bin","rom"],""],
  ["interact-famicom","Interact Family Computer","nes",[],""],
  ["kaypro2","Kaypro II",null,["img","dsk"],""],
  ["luxor-abc800","Luxor ABC 800",null,["dsk","img"],""],
  ["odyssey2","Magnavox Odyssey 2",null,["bin","rom"],""],
  ["mame","MAME 037b11","mame",["zip"],"a"],
  ["aquarius","Mattel Aquarius",null,["caq","rom","bin"],""],
  ["memotech","Memotech MTX512",null,["mtx","dsk","tap"],""],
  ["xbox","Microsoft Xbox",null,["iso","xiso"],""],
  ["sam-coupe","Miles Gordon Sam Coupe",null,["dsk","mgt","sdf"],""],
  ["msx","MSX Computer",null,["rom","mx1","dsk","cas"],""],
  ["msx2","MSX-2",null,["rom","mx2","dsk","cas"],""],
  ["ngp","Neo Geo Pocket","ngp",["ngp"],""],
  ["ngpc","Neo Geo Pocket Color","ngp",["ngc"],""],
  ["nes","Nintendo","nes",["nes","unf","unif"],""],
  ["n3ds","Nintendo 3DS","3ds",["3ds","cci","cia","cxi"],"xt"],
  ["n64","Nintendo 64","n64",["n64","z64","v64"],""],
  ["nds","Nintendo DS","nds",["nds","dsi"],""],
  ["fds","Nintendo Famicom Disk System","nes",["fds"],"b"],
  ["pokemon-mini","Nintendo Pokemon Mini",null,["min","bin"],""],
  ["vb","Nintendo Virtual Boy","vb",["vb","vboy"],""],
  ["wii","Nintendo Wii",null,["wbfs","rvz","iso","wad"],""],
  ["ngage","Nokia N Gage",null,["ngage","app"],""],
  ["orao","Pel Varazdin Orao",null,["tap","dsk"],""],
  ["videopac","Philips Videopac",null,["bin","rom"],""],
  ["ps1","Playstation","psx",["chd","cue","bin","iso"],"b"],
  ["ps2","Playstation 2","playjs",["elf","chd","isz"],"x"],
  ["psp","Playstation Portable","psp",["iso","cso","pbp"],"xt"],
  ["rca-studio2","RCA Studio II",null,["bin","rom","st2"],""],
  ["robotron","Robotron Z1013",null,["z80","tap","bin"],""],
  ["sega32x","Sega 32X","sega32x",["32x","bin"],""],
  ["genesis","SEGA Genesis","segaMD",["md","gen","smd","bin"],""],
  ["sms","Sega Master System","segaMS",["sms"],""],
  ["sega-pico","Sega Pico",null,["bin","md"],""],
  ["saturn","Sega Saturn","segaSaturn",["chd","cue","iso","bin"],"b"],
  ["sg1000","Sega SG1000","segaSG",["sg","sc","bin"],""],
  ["sega-scs","Sega Super Control Station",null,["bin","rom"],""],
  ["vmu","Sega Visual Memory System",null,["vms","bin"],""],
  ["sharp-mz700","Sharp MZ 700",null,["mzf","mzt","dsk"],""],
  ["x68000","Sharp X68000",null,["xdf","dim","hdf"],""],
  ["zx81","Sinclair ZX81",null,["p","tzx","tap"],""],
  ["neogeo","SNK Neo Geo","arcade",["zip"],"ab"],
  ["sufami","SuFami Turbo",null,["st","bin"],""],
  ["supergrafx","Super Grafx","pce",["sgx"],""],
  ["snes","Super Nintendo","snes",["sfc","smc","fig","swc"],""],
  ["coco","Tandy Color Computer",null,["dsk","cas","ccc"],""],
  ["oric","Tangerine Oric",null,["tap","dsk"],""],
  ["thomson-mo5","Thomson MO5",null,["k7","fd","sap"],""],
  ["gamecom","Tiger Game Com",null,["bin","rom"],""],
  ["tg16","TurboGrafx-16","pce",["pce","chd","cue"],""],
  ["creativision","VTech CreatiVision",null,["bin","rom"],""],
  ["vsmile","VTech V Smile",null,["bin","rom"],""],
  ["wang-vs","Wang VS",null,["img","dsk"],""],
  ["supervision","Watara Supervision",null,["sv","bin"],""],
  ["wonderswan","WonderSwan","ws",["ws","wsc"],""],
  ["zmachine","Z-Machine Infocom",null,["z3","z4","z5","z8","zblorb"],""],
  ["zx-spectrum","ZX Spectrum",null,["tzx","tap","sna","z80","trd","dsk"],""]
];

var PF_FULL = {
  nes:"Nintendo Entertainment System / Famicom", snes:"Super Nintendo",
  gb:"Game Boy", gbc:"Game Boy Color", gba:"Game Boy Advance",
  nds:"Nintendo DS", n3ds:"Nintendo 3DS", ps1:"PlayStation (PS1)",
  ps2:"PlayStation 2", psp:"PlayStation Portable", gg:"Sega Game Gear",
  genesis:"Sega Genesis / Mega Drive", sms:"Sega Master System",
  tg16:"TurboGrafx-16 / PC Engine", mame:"MAME arcade",
  neogeo:"SNK Neo Geo (arcade)", cps1:"Capcom Play System (arcade)",
  cps2:"Capcom Play System 2 (arcade)", cps3:"Capcom Play System 3 (arcade)"
};
var PF_NOTES = {
  nes:"8-bit classics, full speed anywhere", snes:"16-bit classics, full speed",
  gb:"Original monochrome handheld", gbc:"Color handheld classics",
  gba:"32-bit handheld, great on phones",
  nds:"Dual-screen handheld — strong device helps",
  n64:"3D classics — controller recommended",
  ps1:"Disc classics — .chd/.pbp work best",
  psp:"Experimental — needs browser threads + a strong device",
  ps2:"Experimental — Play!.js browser experiment, desktop Chrome/Firefox best",
  n3ds:"Experimental — needs browser threads + WebGL2, strong device only",
  gamecube:"Shelf only — no browser core yet (Dolphin on desktop plays these)",
  wii:"Shelf only — no browser core yet (Dolphin on desktop plays these)",
  dreamcast:"Shelf only — no browser core yet (Flycast on desktop plays these)",
  xbox:"Shelf only — no browser core yet (xemu on desktop plays these)",
  mame:"Arcade zip sets — keep the .zip as-is",
  neogeo:"Arcade zip sets — keep the .zip as-is, may need Neo Geo BIOS",
  cps1:"Arcade zip sets — keep the .zip as-is",
  cps2:"Arcade zip sets — keep the .zip as-is",
  cps3:"Arcade zip sets — keep the .zip as-is, demanding",
  saturn:"Disc system — .chd works best, may need your Saturn BIOS",
  amiga500:"Home computer — .adf disks, may need your Kickstart ROM"
};
var PF_PALETTE = ["#e11d48","#7c3aed","#65a30d","#db2777","#2563eb","#0891b2",
  "#d97706","#059669","#9333ea","#dc2626","#0d9488","#ca8a04"];

window.PF_SYSTEMS = PF_CATALOG.map(function (row, i) {
  var flags = row[4] || "";
  var sys = {
    id: row[0], name: row[1], full: PF_FULL[row[0]] || row[1],
    core: row[2], exts: row[3], color: PF_PALETTE[i % PF_PALETTE.length],
    experimental: flags.indexOf("x") !== -1,
    threads: flags.indexOf("t") !== -1,
    bios: flags.indexOf("b") !== -1,
    arcadeZip: flags.indexOf("a") !== -1
  };
  sys.playable = !!sys.core;
  sys.status = !sys.core ? "shelf" : (sys.experimental ? "experimental" : "playable");
  sys.note = PF_NOTES[sys.id] || (!sys.core
    ? "Shelf only — no browser core yet; store your own files here"
    : sys.experimental
      ? "Experimental in the browser — strong device helps"
      : "Plays in the browser with your own files");
  return sys;
});
window.PF_COUNTS = {
  total: window.PF_SYSTEMS.length,
  playable: window.PF_SYSTEMS.filter(function (s) { return s.status === "playable"; }).length,
  experimental: window.PF_SYSTEMS.filter(function (s) { return s.status === "experimental"; }).length,
  shelf: window.PF_SYSTEMS.filter(function (s) { return s.status === "shelf"; }).length
};

/* Free homebrew: links go to the makers. Nothing copyrighted is hosted here. */
window.PF_HOMEBREW = [
  { title:"µCity", system:"gbc", author:"AntonioND (SkyLyrac)",
    blurb:"A whole city builder squeezed into a Game Boy Color cart. Open source, GPL.",
    url:"https://codeberg.org/SkyLyrac/ucity/releases" },
  { title:"240p Test Suite", system:"nes", author:"Damian Yerrick (pinobatch)",
    blurb:"Free test ROM for checking your display and controller. GPL.",
    url:"https://github.com/pinobatch/240p-test-mini/releases" },
  { title:"GBA homebrew shelf", system:"gba", author:"Various makers",
    blurb:"Free Game Boy Advance homebrew games from their developers.",
    url:"https://github.com/gbadev-org/awesome-gbadev" },
  { title:"SNES homebrew shelf", system:"snes", author:"Various makers",
    blurb:"Free Super Nintendo homebrew from the community.",
    url:"https://github.com/retrobrews/snes-games" },
  { title:"PSP homebrew shelf", system:"psp", author:"Various makers",
    blurb:"Free PSP homebrew. PSP here is experimental — see Help.",
    url:"https://www.gamebrew.org/wiki/List_of_PSP_homebrew_games" },
  { title:"PS2 homebrew shelf", system:"ps2", author:"ps2homebrew community",
    blurb:"Free PS2 homebrew apps/games (.elf). PS2 here is experimental — see Help.",
    url:"https://github.com/ps2homebrew" }
];

window.PF_systemsByExt = function (ext) {
  ext = String(ext || "").toLowerCase().replace(/^\./, "");
  return window.PF_SYSTEMS.filter(function (s) { return s.exts.indexOf(ext) !== -1; });
};
/* Only auto-detect when the extension belongs to exactly one system.
   Shared extensions (.bin, .dsk, .iso…) need the shelf or a picker. */
window.PF_systemByExt = function (ext) {
  var hits = window.PF_systemsByExt(ext);
  return hits.length === 1 ? hits[0] : null;
};
window.PF_systemById = function (id) {
  for (var i = 0; i < window.PF_SYSTEMS.length; i++) {
    if (window.PF_SYSTEMS[i].id === id) return window.PF_SYSTEMS[i];
  }
  return null;
};
