import { json, only } from './_lib/http.js';
import { storageMode } from './_lib/store.js';

export default function handler(req, res) {
  if (!only(req, res, 'GET')) return;
  json(res, 200, { ok: true, storage: storageMode(), publicData: 'demo' });
}
