# PixelForge

A Backbone-style retro game library website with **105 system shelves**
(v1.5.0): DS, PSP, GBA, PS2, SNES, GameCube, Wii, PS1, N64, NES, Genesis,
GBC, GB, Dreamcast, Xbox, MAME, Saturn, Atari, Neo Geo, ZX Spectrum,
Amiga, CPC, C64, TG16, CPS and dozens more.

- **37 playable** in the browser via EmulatorJS cores (NES, SNES, GB/GBC,
  GBA, DS, N64, Virtual Boy, Famicom Disk System, PS1, Genesis, Master
  System, Game Gear, SG-1000, 32X, Saturn, TG16/PC Engine, SuperGrafx,
  Neo Geo Pocket/Color, WonderSwan, Atari 2600/5200/7800/Jaguar/Lynx,
  ColecoVision, Amiga 500, C64/PET/Plus4/VIC20, MAME, CPS1/CPS2, Neo Geo,
  Interact Family Computer).
- **4 experimental**: PSP and 3DS (browser threads + strong device),
  PS2 (Play!.js), CPS3 (demanding arcade).
- **64 shelf-only**: no browser core yet (GameCube, Wii, Dreamcast, Xbox,
  ZX Spectrum, Amstrad CPC, MSX, Intellivision, Vectrex and many home
  computers/consoles). Your files store on-device and Play hands them back
  for a desktop emulator instead of pretending.
- Shared extensions (.bin/.dsk/.iso…) ask which system, or use
  **Add games** on a system's card. Arcade/MAME/CPS/Neo Geo zip sets stay
  zipped. Some disc systems may need a BIOS file you own.

- Add game files you own (picker or drag-and-drop, `.zip` supported).
  Files are stored in your browser (IndexedDB) and **never uploaded**.
  If a browser blocks IndexedDB (private tabs, in-app webviews),
  PixelForge falls back to localStorage for small games, then to
  this-visit memory: games still add and play, a yellow note in
  Your library explains they may not be saved (v1.3.0).
- Play auto-runs on Play, with touch controls, keyboard, controller,
  save states and fullscreen (EmulatorJS cores).
- Black-screen fix (v1.4.0): the player overlay's `display:flex` was
  overriding its `hidden` attribute, so an empty black player covered
  the site on load (Brave/iPhone). `[hidden]` now always wins. Loading
  shows a visible status panel (loading / ready / error + Retry), the
  EmulatorJS loader falls back to a jsDelivr mirror
  (EmulatorJS@4.2.3; cores still come from the official CDN via
  EmulatorJS's own failsafe), a 75s start timeout turns a hung core
  into a readable error with Brave Shields instructions, and blocked
  IndexedDB disables EmulatorJS databases so its core cache can't
  hang the start.
- Free homebrew shelf links to makers. **No copyrighted ROMs are hosted.**
- PSP needs browser threads: the included server sends COOP/COEP headers;
  on plain static hosts PSP likely won't start and is labelled experimental.
- PS2 (v1.1.0): no EmulatorJS PS2 core exists, so PS2 uses the Play!.js
  browser experiment (purei.org, no BIOS; ISO/CSO/CHD/ISZ/BIN/ELF you own
  or free homebrew). Desktop Chrome/Firefox + strong device only; many
  games slow or won't boot. `.iso`/`.cso` adds ask PS2 vs PSP.
- PS2 load steps (v1.5.0): Play!.js has no URL/hash/postMessage way to
  receive a file (researched — its own picker is the only way in), and
  local files can't be handed across sites, so Play used to land on its
  "What is this?" info page with no game loaded. Now Play walks 3 steps:
  big Step 1 download button for your own file, then the embedded player
  opens and Step 2 points at its Choose File picker (scroll up inside
  the player; pick from Downloads / iPhone Files → Downloads), then
  keyboard play (no touch buttons). "Already have the file" and
  full-screen Play!.js options included.

## Run
`node index.js` then open http://localhost:8080 — or host the folder on
GitHub Pages (PSP threads unavailable there).

## Layout
Root `index.html` runs the site; CSS and JS are separate files, never
combined: `css/` (base/library/player/responsive), `js/`
(config/store/library/player/app), `assets/logo.svg` (custom logo),
`server/mime.js`, `tests/test-site.js`.

Discord invite: paste it into `PF_DISCORD_INVITE` in `js/config.js`.
