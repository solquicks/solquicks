// Serves the static build (out/) the way Vercel will: the headers and rewrites
// come straight from vercel.json, so what is tested locally is what ships.
//
//   npm run build:static && node tools/serve-out.mjs [port]
//
// Only the two pattern shapes vercel.json uses are understood: "/c/:slug" and
// "/games/moon-rangers/(.*)" / "/(.*)".

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const OUT = path.join(ROOT, 'out');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain',
  '.xml': 'application/xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg', '.webp': 'image/webp',
};

/** "/c/:slug" or "/x/(.*)" → RegExp anchored to the whole path. */
function toRegex(source) {
  const re = source
    .split('(.*)')
    .map((part) => part.replace(/[.+?^${}()|[\]\\*]/g, '\\$&').replace(/:([a-zA-Z]+)/g, '([^/]+)'))
    .join('(.*)');
  return new RegExp('^' + re + '$');
}

const headerRules = (config.headers || []).map((h) => ({ re: toRegex(h.source), headers: h.headers }));
const rewriteRules = (config.rewrites || []).map((r) => ({ re: toRegex(r.source), dest: r.destination }));

function fileFor(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const candidates = [clean, clean + '.html', path.join(clean, 'index.html')];
  for (const c of candidates) {
    const p = path.join(OUT, c);
    if (p.startsWith(OUT) && fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
}

export function createServer() {
  return http.createServer((req, res) => {
    const urlPath = req.url.split('?')[0];
    for (const rule of headerRules) {
      if (rule.re.test(urlPath)) for (const h of rule.headers) res.setHeader(h.key, h.value);
    }
    let file = fileFor(urlPath);
    if (!file) {
      const rw = rewriteRules.find((r) => r.re.test(urlPath));
      if (rw) file = fileFor(rw.dest);
    }
    if (!file) {
      res.statusCode = 404;
      const nf = path.join(OUT, '404.html');
      res.setHeader('Content-Type', TYPES['.html']);
      res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'Not found');
      return;
    }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.argv[2] || 4321);
  createServer().listen(port, () => console.log(`serving out/ on http://localhost:${port}`));
}
