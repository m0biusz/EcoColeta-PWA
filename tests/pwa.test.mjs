import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('service worker salva os arquivos do build e os entrega sem rede', async () => {
  const listeners = new Map();
  const entries = new Map();
  const cache = {
    async put(key, response) { entries.set(key, response); },
    async addAll(paths) { for (const path of paths) entries.set(path, new Response(path)); }
  };
  const caches = {
    async open() { return cache; },
    async match(key) { return entries.get(typeof key === 'string' ? key : new URL(key.url).pathname); }
  };
  const self = {
    location: { origin: 'https://exemplo.test' },
    addEventListener(name, handler) { listeners.set(name, handler); },
    async skipWaiting() {}
  };
  const html = '<script type="module" src="/assets/index-abc.js"></script><link rel="stylesheet" href="/assets/index-def.css">';
  let online = true;
  const fetch = async () => {
    if (!online) throw new Error('sem rede');
    return new Response(html, { headers: { 'Content-Type': 'text/html' } });
  };
  runInNewContext(await readFile(new URL('../public/sw.js', import.meta.url), 'utf8'), { self, caches, fetch, Response, URL });

  let install;
  listeners.get('install')({ waitUntil(promise) { install = promise; } });
  await install;
  assert.ok(entries.has('/index.html'));
  assert.ok(entries.has('/assets/index-abc.js'));
  assert.ok(entries.has('/assets/index-def.css'));

  online = false;
  let served;
  listeners.get('fetch')({
    request: { url: 'https://exemplo.test/assets/index-abc.js', method: 'GET', mode: 'no-cors' },
    respondWith(promise) { served = promise; }
  });
  assert.equal(await (await served).text(), '/assets/index-abc.js');
});
