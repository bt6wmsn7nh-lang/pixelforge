# PixelForge

A Backbone-style retro game library website: **NES · SNES · Game Boy ·
Game Boy Color · GBA · PSP (experimental)**.

- Add game files you own (picker or drag-and-drop, `.zip` supported).
  Files are stored in your browser (IndexedDB) and **never uploaded**.
- Play auto-runs on Play, with touch controls, keyboard, controller,
  save states and fullscreen (EmulatorJS cores).
- Free homebrew shelf links to makers. **No copyrighted ROMs are hosted.**
- PSP needs browser threads: the included server sends COOP/COEP headers;
  on plain static hosts PSP likely won't start and is labelled experimental.

## Run
`node index.js` then open http://localhost:8080 — or host the folder on
GitHub Pages (PSP threads unavailable there).

## Layout
Root `index.html` runs the site; CSS and JS are separate files, never
combined: `css/` (base/library/player/responsive), `js/`
(config/store/library/player/app), `assets/logo.svg` (custom logo),
`server/mime.js`, `tests/test-site.js`.

Discord invite: paste it into `PF_DISCORD_INVITE` in `js/config.js`.
