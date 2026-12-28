import http from 'node:http'; import fs from 'node:fs';
const port = process.env.PORT || 5173, D = new URL('../dist/', import.meta.url), type = { webp: 'image/webp', js: 'text/javascript' };
http.createServer((q, s) => { const m = q.url.match(/^\/map\/([\w.-]+)\.(webp|js)(\?|$)/), f = new URL(m ? `map/${m[1]}.${m[2]}` : 'index.html', D); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', m ? type[m[2]] : 'text/html; charset=utf-8'); s.end(fs.readFileSync(f)); }).listen(port, '127.0.0.1', () => console.log('เปิด http://localhost:' + port));
