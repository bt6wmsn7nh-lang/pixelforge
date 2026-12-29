"use strict";
const TYPES = { ".html":"text/html; charset=utf-8", ".css":"text/css", ".js":"text/javascript",
  ".svg":"image/svg+xml", ".webmanifest":"application/manifest+json", ".json":"application/json",
  ".png":"image/png", ".ico":"image/x-icon", ".md":"text/markdown" };
exports.mime = (ext) => TYPES[ext.toLowerCase()] || "application/octet-stream";
