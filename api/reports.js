import { randomUUID } from 'node:crypto';
import { bairros } from './_lib/data.js';
import { json, only, parseJson } from './_lib/http.js';
import { saveReport, storageMode } from './_lib/store.js';

export default async function handler(req, res) {
  if (!only(req, res, 'POST')) return;
  if (storageMode() === 'unconfigured') {
    json(res, 503, { error: 'Registro indisponível até a configuração do armazenamento.' });
    return;
  }
  try {
    const payload = await parseJson(req);
    const bairro = typeof payload?.bairro === 'string' ? payload.bairro : '';
    const descricao = typeof payload?.descricao === 'string' ? payload.descricao.trim() : '';
    if (!bairros.some((item) => item.id === bairro) || descricao.length < 20 || descricao.length > 500) {
      json(res, 400, { error: 'Selecione uma região e escreva uma descrição de 20 a 500 caracteres.' });
      return;
    }
    const report = { id: randomUUID(), bairro, descricao, status: 'Recebido', created_at: new Date().toISOString() };
    const saved = await saveReport(report);
    json(res, 201, { item: saved });
  } catch (error) {
    if (error instanceof SyntaxError || error.message === 'BODY_TOO_LARGE') {
      json(res, 400, { error: 'JSON inválido ou muito grande.' });
    } else {
      console.error('Falha ao salvar ocorrência:', error.message);
      json(res, 503, { error: 'Não foi possível registrar a ocorrência agora.' });
    }
  }
}
