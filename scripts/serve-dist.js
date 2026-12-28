// Serves dist/ under /journal-notes-ui/, the path GitHub Pages uses, so the
// production bundle can be loaded exactly as it is deployed. Used by the
// Playwright smoke test (playwright.config.js).
/* global URL */
const http = require("http");
const fs = require("fs");
const path = require("path");

const basePath = "/journal-notes-ui/";
const distDir = path.resolve(__dirname, "..", "dist");
const port = Number(process.env.PORT) || 4173;
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!urlPath.startsWith(basePath)) {
    res.writeHead(404);
    res.end();
    return;
  }
  const relativePath = urlPath.slice(basePath.length) || "index.html";
  const filePath = path.resolve(distDir, relativePath);
  if (!filePath.startsWith(distDir + path.sep)) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end();
      return;
    }
    const contentType =
      contentTypes[path.extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Serving dist/ at http://localhost:${port}${basePath}`);
});
