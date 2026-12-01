import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const configured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
export const storageMode = () => configured() ? 'supabase' : process.env.LOCAL_REPORTS_FILE ? 'local' : 'unconfigured';
let queue = Promise.resolve();

async function supabaseRequest(path, options = {}) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const response = await fetch(`${base}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: key, 'Content-Type': 'application/json', ...options.headers },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error(`Supabase HTTP ${response.status}`);
  return response.json();
}

async function localRead() {
  try { return JSON.parse(await readFile(process.env.LOCAL_REPORTS_FILE, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}

export async function saveReport(report) {
  if (configured()) {
    const rows = await supabaseRequest('ocorrencias?select=id,bairro,descricao,status,created_at', {
      method: 'POST', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ id: report.id, bairro: report.bairro, descricao: report.descricao })
    });
    return rows[0];
  }
  if (!process.env.LOCAL_REPORTS_FILE) return null;
  const run = queue.then(async () => {
    const rows = await localRead();
    rows.push(report);
    await mkdir(dirname(process.env.LOCAL_REPORTS_FILE), { recursive: true });
    await writeFile(process.env.LOCAL_REPORTS_FILE, JSON.stringify(rows, null, 2));
    return report;
  });
  queue = run.catch(() => {});
  return run;
}

export async function findReport(id) {
  if (configured()) {
    const rows = await supabaseRequest(`ocorrencias?select=id,bairro,descricao,status,created_at&id=eq.${encodeURIComponent(id)}&limit=1`);
    return rows[0] || null;
  }
  if (!process.env.LOCAL_REPORTS_FILE) return null;
  return (await localRead()).find((item) => item.id === id) || null;
}
