import { createServer as createHttpServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import collections from './api/collections.js';
import points from './api/points.js';
import notices from './api/notices.js';
import reports from './api/reports.js';
import report from './api/report.js';
import health from './api/health.js';

const routes = {
  '/api/collections': collections,
  '/api/points': points,
  '/api/notices': notices,
  '/api/reports': reports,
  '/api/report': report,
  '/api/health': health
};

export function createServer() {
  return createHttpServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const handler = routes[path];
    if (!handler) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Rota não encontrada.' }));
      return;
    }
    try { await handler(req, res); }
    catch (error) {
      console.error('Erro na API:', error.message);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Erro interno.' }));
      }
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.env.LOCAL_REPORTS_FILE ||= resolve('.data/reports.json');
  createServer().listen(Number(process.env.PORT || 8787), '127.0.0.1', () => {
    console.log(`API local: http://127.0.0.1:${process.env.PORT || 8787}`);
  });
}
