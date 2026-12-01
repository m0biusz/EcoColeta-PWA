import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../server.mjs';

test('API pública e registro com protocolo no armazenamento local', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'ecocoleta-'));
  process.env.LOCAL_REPORTS_FILE = join(dir, 'reports.json');
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SECRET_KEY;
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { await new Promise((resolve) => server.close(resolve)); await rm(dir, { recursive: true, force: true }); });
  const base = `http://127.0.0.1:${server.address().port}`;

  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, storage: 'local', publicData: 'demo' });
  const collections = await (await fetch(`${base}/api/collections`)).json();
  assert.equal(collections.demo, true);
  assert.ok(collections.bairros.length > 0 && collections.items.length > 0);
  assert.equal((await fetch(`${base}/api/points`)).status, 200);
  assert.equal((await fetch(`${base}/api/notices`)).status, 200);

  const invalid = await fetch(`${base}/api/reports`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bairro: 'outro', descricao: 'curta' }) });
  assert.equal(invalid.status, 400);
  const created = await fetch(`${base}/api/reports`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bairro: collections.bairros[0].id, descricao: 'Relato de demonstração com descrição válida.' }) });
  assert.equal(created.status, 201);
  const { item } = await created.json();
  assert.match(item.id, /^[a-f0-9-]{36}$/);
  assert.equal(item.status, 'Recebido');
  const result = await fetch(`${base}/api/report?id=${item.id}`);
  assert.equal(result.status, 200);
  assert.equal((await result.json()).item.descricao, item.descricao);
  assert.equal((await fetch(`${base}/api/report?id=invalido`)).status, 400);
  assert.equal((await fetch(`${base}/api/reports`)).status, 405);
});
