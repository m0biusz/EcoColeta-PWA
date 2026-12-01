import { json, only } from './_lib/http.js';
import { findReport, storageMode } from './_lib/store.js';

export default async function handler(req, res) {
  if (!only(req, res, 'GET')) return;
  if (storageMode() === 'unconfigured') return json(res, 503, { error: 'Consulta indisponível até a configuração do armazenamento.' });
  const id = new URL(req.url, 'http://localhost').searchParams.get('id') || '';
  if (!/^[a-f0-9-]{36}$/i.test(id)) return json(res, 400, { error: 'Identificador inválido.' });
  try {
    const item = await findReport(id);
    return json(res, item ? 200 : 404, item ? { item } : { error: 'Ocorrência não encontrada.' });
  } catch (error) {
    console.error('Falha ao buscar ocorrência:', error.message);
    return json(res, 503, { error: 'Consulta temporariamente indisponível.' });
  }
}
