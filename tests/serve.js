// Serves the built app on a free local port, for the play scripts.
const http = require("http");
const fs = require("fs");
const path = require("path");

const APP = path.join(__dirname, "../dist/app");
const TYPES = { ".html": "text/html", ".json": "application/json", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };

module.exports = () => http.createServer((req, res) => {
  const file = path.join(APP, req.url === "/" ? "index.html" : path.normalize(req.url));
  if (!file.startsWith(APP) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] });
  res.end(fs.readFileSync(file));
}).listen(0);
