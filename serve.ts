import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const port = Number(process.argv[process.argv.indexOf('--port') + 1]) || 8080;
const base = resolve('game');
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css' };
createServer(async (req, res) => {
  const path = resolve(base, '.' + decodeURIComponent((req.url || '/').split('?')[0] === '/' ? '/index.html' : (req.url || '/').split('?')[0]));
  if (!path.startsWith(base + '/')) { res.writeHead(403).end(); return; }
  try { res.setHeader('Content-Type', types[extname(path)] || 'application/octet-stream'); res.end(await readFile(path)); }
  catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`FARLANTERN listening on ${port}`));
