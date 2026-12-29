"use strict";
/* PixelForge static server. Sends COOP/COEP so PSP/3DS threads can run. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { mime } = require("./server/mime");
const ROOT = __dirname;
const PORT = process.env.PORT || 8080;
http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/healthz") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, app: "PixelForge", version: "v1.2.0" }));
  }
  if (urlPath === "/") urlPath = "/index.html";
  const file = path.normalize(path.join(ROOT, urlPath));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, {
      "Content-Type": mime(path.extname(file)),
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "credentialless",
      "Cross-Origin-Resource-Policy": "same-origin"
    });
    res.end(data);
  });
}).listen(PORT, () => console.log("PixelForge on http://localhost:" + PORT));
