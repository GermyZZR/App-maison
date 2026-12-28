// Serveur local : site + services /api/* (comme Netlify) + pages de test
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
process.env.APP_MAISON_TEST = '1';
const DIST = '/home/claude/app/dist', FIX = '/home/claude/app/test/fixtures', FN = '/home/claude/app-maison/netlify/functions';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ics': 'text/calendar', '.json': 'application/json' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost:8800');
  try {
    if (u.pathname.startsWith('/api/')) {
      const name = u.pathname.slice(5).split('/')[0];
      const mod = await import(path.join(FN, name + '.mjs'));
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = await mod.default(new Request(u.href, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
      res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return;
    }
    const base = u.pathname.startsWith('/fixtures/') ? FIX : DIST;
    let f = path.join(base, u.pathname.replace('/fixtures/', '/'));
    if (f.endsWith('/')) f += 'index.html';
    const data = fs.readFileSync(f);
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(data);
  } catch (e) { res.writeHead(404); res.end(String(e.message)); }
}).listen(8800, () => console.log('dev on 8800'));
