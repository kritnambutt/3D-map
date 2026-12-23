import http from 'node:http'; import fs from 'node:fs';
const port = process.env.PORT || 5173; http.createServer((q, s) => { s.setHeader('content-type', 'text/html; charset=utf-8'); s.end(fs.readFileSync(new URL('../dist/index.html', import.meta.url))); }).listen(port, '127.0.0.1', () => console.log('เปิด http://localhost:' + port));
