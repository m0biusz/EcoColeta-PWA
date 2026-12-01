import test from 'node:test';
import assert from 'node:assert/strict';
import { saveReport, findReport, storageMode } from '../api/_lib/store.js';

test('persistência em Supabase usa chave somente no servidor', async (t) => {
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SECRET_KEY,
    local: process.env.LOCAL_REPORTS_FILE,
    fetch: globalThis.fetch
  };
  t.after(() => {
    for (const [name, value] of [
      ['SUPABASE_URL', previous.url],
      ['SUPABASE_SECRET_KEY', previous.key],
      ['LOCAL_REPORTS_FILE', previous.local]
    ]) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    globalThis.fetch = previous.fetch;
  });

  process.env.SUPABASE_URL = 'https://exemplo.supabase.co';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_chave_de_teste';
  delete process.env.LOCAL_REPORTS_FILE;
  assert.equal(storageMode(), 'supabase');

  const report = {
    id: 'c9b1aadc-99da-4f94-a038-d9b59bc5a4ea',
    bairro: 'centro',
    descricao: 'Relato demonstrativo suficientemente longo.',
    status: 'Recebido',
    created_at: '2026-12-01T00:00:00.000Z'
  };
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    return new Response(JSON.stringify([report]), { status: 200 });
  };

  assert.deepEqual(await saveReport(report), report);
  assert.deepEqual(await findReport(report.id), report);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].options.method, 'POST');
  assert.equal(requests[0].options.headers.apikey, process.env.SUPABASE_SECRET_KEY);
  assert.equal(requests[0].options.headers.Prefer, 'return=representation');
  assert.equal(JSON.parse(requests[0].options.body).id, report.id);
  assert.match(requests[1].url, /id=eq\.c9b1aadc-99da-4f94-a038-d9b59bc5a4ea/);
  assert.equal(requests[1].options.headers.apikey, process.env.SUPABASE_SECRET_KEY);
});
