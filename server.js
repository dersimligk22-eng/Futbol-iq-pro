// FUTBOL IQ PRO - minimal same-origin API proxy (Node.js 20+)
// Keep FOOTBALL_DATA_TOKEN only in the server environment. Never expose it to the browser.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.FOOTBALL_DATA_TOKEN || '';
const API = 'https://api.football-data.org/v4';
const hits = new Map();
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.webmanifest':'application/manifest+json; charset=utf-8', '.png':'image/png', '.css':'text/css; charset=utf-8' };
function send(res, status, data, type='application/json; charset=utf-8') { res.writeHead(status, { 'Content-Type': type, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin' }); res.end(typeof data === 'string' ? data : JSON.stringify(data)); }
function limited(req) { const ip = req.socket.remoteAddress || 'unknown'; const now = Date.now(); const entry = hits.get(ip) || { start: now, count: 0 }; if (now - entry.start > 60000) { entry.start = now; entry.count = 0; } entry.count++; hits.set(ip, entry); return entry.count > 90; }
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/api/health' && req.method === 'GET') return send(res, 200, { configured: Boolean(TOKEN), message: TOKEN ? 'Secure API proxy ready' : 'FOOTBALL_DATA_TOKEN is missing' });
  if (url.pathname.startsWith('/api/')) {
    if (req.method !== 'GET') return send(res, 405, { error:'Method not allowed' });
    if (limited(req)) return send(res, 429, { error:'Too many requests' });
    if (!TOKEN) return send(res, 503, { error:'Server API token is not configured' });
    const allowed = /^\/api\/competitions\/(PL|PD|SA|BL1|FL1|CL)\/matches$/.test(url.pathname) || /^\/api\/teams\/\d+\/matches$/.test(url.pathname);
    if (!allowed) return send(res, 404, { error:'Endpoint not allowed' });
    const upstream = new URL(API + url.pathname.replace(/^\/api/, ''));
    for (const key of ['dateFrom','dateTo','status','limit']) if (url.searchParams.has(key)) upstream.searchParams.set(key, url.searchParams.get(key));
    try {
      const response = await fetch(upstream, { headers: { 'X-Auth-Token': TOKEN, 'Accept':'application/json' }, signal: AbortSignal.timeout(12000) });
      const body = await response.text();
      send(res, response.status, body, response.headers.get('content-type') || 'application/json; charset=utf-8');
    } catch (error) { send(res, 502, { error:'Upstream API unavailable', detail: error.name === 'TimeoutError' ? 'Provider timeout' : 'Connection failed' }); }
    return;
  }
  if (req.method !== 'GET') return send(res, 405, 'Method not allowed', 'text/plain; charset=utf-8');
  let pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT,'index.html')) return send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
  fs.readFile(file, (err, data) => { if (err) return send(res, 404, 'Not found', 'text/plain; charset=utf-8'); send(res, 200, data, MIME[path.extname(file)] || 'application/octet-stream'); });
});
server.listen(PORT, () => console.log(`FUTBOL IQ PRO listening on http://localhost:${PORT}`));
