import { bairros, coletas } from './_lib/data.js';
import { json, only } from './_lib/http.js';

export default function handler(req, res) {
  if (!only(req, res, 'GET')) return;
  json(res, 200, { demo: true, bairros, items: coletas });
}
