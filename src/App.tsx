import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Aviso, Bairro, Coleta, Ocorrencia, Ponto, Secao } from './types';

type ApiList<T> = { demo: boolean; items: T[] };
type CollectionResult = ApiList<Coleta> & { bairros: Bairro[] };
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const nav: { id: Secao; label: string; icon: string }[] = [
  { id: 'inicio', label: 'Início', icon: '⌂' },
  { id: 'coletas', label: 'Coletas', icon: '▦' },
  { id: 'pontos', label: 'Ecopontos', icon: '◎' },
  { id: 'ocorrencias', label: 'Ocorrências', icon: '✎' }
];

async function read<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Não foi possível carregar os dados. Tente novamente quando houver conexão.');
  return response.json() as Promise<T>;
}

function Leaf() {
  return <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true"><path d="M39 7C21 8 8 16 8 30c0 7 5 11 12 11 14 0 21-15 19-34Z" fill="currentColor"/><path d="M10 39c5-11 14-20 26-26" fill="none" stroke="#d8f0c4" strokeWidth="3" strokeLinecap="round"/></svg>;
}

export default function App() {
  const [secao, setSecao] = useState<Secao>('inicio');
  const [bairros, setBairros] = useState<Bairro[]>([]);
  const [coletas, setColetas] = useState<Coleta[]>([]);
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [bairro, setBairro] = useState('todos');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const [storage, setStorage] = useState('unconfigured');
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [descricao, setDescricao] = useState('');
  const [bairroRelato, setBairroRelato] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [protocolo, setProtocolo] = useState(() => {
    try { return localStorage.getItem('ecocoleta-protocolo') || ''; }
    catch { return ''; }
  });
  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    const results = await Promise.allSettled([
      read<CollectionResult>('/api/collections'),
      read<ApiList<Ponto>>('/api/points'),
      read<ApiList<Aviso>>('/api/notices')
    ]);
    const [a, b, c] = results;
    if (a.status === 'fulfilled') { setBairros(a.value.bairros); setColetas(a.value.items); }
    if (b.status === 'fulfilled') setPontos(b.value.items);
    if (c.status === 'fulfilled') setAvisos(c.value.items);
    setErro(results.every((result) => result.status === 'rejected') ? 'Não há dados salvos para consulta sem conexão.' : '');
    setCarregando(false);
  }, []);

  useEffect(() => {
    void carregar();
    read<{ storage: string }>('/api/health').then((result) => setStorage(result.storage)).catch(() => {});
    const onOnline = () => { setOnline(true); void carregar(); read<{ storage: string }>('/api/health').then((r) => setStorage(r.storage)).catch(() => {}); };
    const onOffline = () => setOnline(false);
    const onInstall = (event: Event) => { event.preventDefault(); setInstall(event as InstallEvent); };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onInstall);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); window.removeEventListener('beforeinstallprompt', onInstall); };
  }, [carregar]);

  const filtradas = useMemo(() => bairro === 'todos' ? coletas : coletas.filter((item) => item.bairroId === bairro), [bairro, coletas]);
  const bairroNome = (id: string) => bairros.find((item) => item.id === id)?.nome || 'Região demonstrativa';

  async function consultarProtocolo(id: string) {
    if (!id) return;
    try {
      const result = await read<{ item: Ocorrencia }>(`/api/report?id=${encodeURIComponent(id)}`);
      setOcorrencia(result.item);
      setMensagem('Protocolo localizado.');
    } catch { setMensagem('Protocolo indisponível ou não encontrado.'); }
  }

  async function enviar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!online || storage === 'unconfigured') return;
    setEnviando(true);
    setMensagem('');
    try {
      const response = await fetch('/api/reports', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bairro: bairroRelato, descricao })
      });
      const result = await response.json() as { item?: Ocorrencia; error?: string };
      if (!response.ok || !result.item) throw new Error(result.error || 'Não foi possível enviar.');
      setProtocolo(result.item.id);
      try { localStorage.setItem('ecocoleta-protocolo', result.item.id); } catch { /* O protocolo permanece visível nesta sessão. */ }
      setOcorrencia(result.item);
      setDescricao('');
      setMensagem('Ocorrência registrada nesta demonstração. Guarde o protocolo.');
    } catch (error) { setMensagem(error instanceof Error ? error.message : 'Não foi possível enviar.'); }
    finally { setEnviando(false); }
  }

  function irPara(id: Secao) { setSecao(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  return <div className="app-shell">
    <aside className="sidebar" aria-label="Navegação principal">
      <a className="brand" href="/" onClick={(e) => { e.preventDefault(); irPara('inicio'); }}><span className="brand-icon"><Leaf /></span><span>EcoColeta<small>Comunidade piloto</small></span></a>
      <nav className="nav-list" aria-label="Seções">{nav.map((item) => <button key={item.id} className={`nav-item ${secao === item.id ? 'selected' : ''}`} onClick={() => irPara(item.id)} aria-current={secao === item.id ? 'page' : undefined}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}</nav>
      <div className="sidebar-note"><strong>Videira / SC</strong><span>Protótipo acadêmico, sem vínculo oficial com o serviço municipal.</span></div>
    </aside>

    <main className="main-content" id="conteudo">
      <header className="topbar"><div className="mobile-brand"><span className="brand-icon"><Leaf /></span><strong>EcoColeta</strong></div><div className="topbar-right"><span className={`connection ${online ? '' : 'offline'}`}><i />{online ? 'Conectado' : 'Sem conexão'}</span>{install && <button className="install-button" onClick={async () => { await install.prompt(); await install.userChoice; setInstall(null); }}>Instalar app</button>}</div></header>
      <div className="content-wrap">
        <div className="demo-banner" role="note"><span aria-hidden="true">ⓘ</span><p><strong>Dados demonstrativos.</strong> Horários, bairros e pontos fictícios. Para serviços reais, consulte os canais oficiais de sua cidade.</p></div>
        {!online && <div className="offline-banner" role="status">Você está sem conexão. Consultas já abertas podem estar disponíveis; o envio de ocorrências exige internet.</div>}
        {erro && <div className="error-banner" role="alert">{erro} <button onClick={() => void carregar()}>Tentar novamente</button></div>}

        {secao === 'inicio' && <>
          <section className="hero"><div><div className="eyebrow">INFORMAÇÃO QUE FAZ A DIFERENÇA</div><h1>A coleta começa com informação clara.</h1><p>Consulte rotas demonstrativas, conheça pontos de descarte e acompanhe um registro de ocorrência em uma só experiência.</p><button className="primary-button" onClick={() => irPara('coletas')}>Explorar coletas <span aria-hidden="true">→</span></button></div><div className="hero-visual" aria-hidden="true"><div className="orbit orbit-1"/><div className="orbit orbit-2"/><div className="hero-leaf"><Leaf /></div><span className="visual-dot d1"/><span className="visual-dot d2"/><span className="visual-dot d3"/></div></section>
          <div className="section-heading"><div><span className="eyebrow green">ACESSO RÁPIDO</span><h2>O que você procura?</h2></div></div>
          <div className="quick-grid"><button className="quick-card" onClick={() => irPara('coletas')}><span className="quick-icon green-bg" aria-hidden="true">▦</span><strong>Coletas</strong><span>Consulte os dias por região</span><b aria-hidden="true">↗</b></button><button className="quick-card" onClick={() => irPara('pontos')}><span className="quick-icon blue-bg" aria-hidden="true">◎</span><strong>Ecopontos</strong><span>Veja locais ilustrativos</span><b aria-hidden="true">↗</b></button><button className="quick-card" onClick={() => irPara('ocorrencias')}><span className="quick-icon yellow-bg" aria-hidden="true">✎</span><strong>Ocorrências</strong><span>Registre e consulte o status</span><b aria-hidden="true">↗</b></button></div>
          <div className="section-heading spaced"><div><span className="eyebrow green">COMUNICADOS</span><h2>Avisos da demonstração</h2></div></div>
          <div className="notice-list">{avisos.map((aviso) => <article className="notice" key={aviso.id}><span className="notice-mark" aria-hidden="true">!</span><div><strong>{aviso.titulo}</strong><p>{aviso.mensagem}</p></div></article>)}{carregando && <p>Carregando avisos...</p>}</div>
        </>}

        {secao === 'coletas' && <section className="page-section"><span className="eyebrow green">CONSULTA PÚBLICA</span><h1>Calendário de coletas</h1><p className="lead">Exemplo de organização por bairro e tipo de resíduo. Os dias abaixo não são oficiais.</p><div className="filter-row"><label htmlFor="bairro">Filtrar por região</label><select id="bairro" value={bairro} onChange={(event) => setBairro(event.target.value)}><option value="todos">Todas as regiões</option>{bairros.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></div><div className="item-grid">{filtradas.map((item) => <article className="item-card" key={item.id}><span className="tag">{item.tipo}</span><h2>{bairroNome(item.bairroId)}</h2><div className="detail-row"><span>Dia ilustrativo</span><strong>{item.dia}</strong></div><div className="detail-row"><span>Período</span><strong>{item.periodo}</strong></div></article>)}</div>{!carregando && filtradas.length === 0 && <p>Nenhuma coleta demonstrativa disponível.</p>}</section>}

        {secao === 'pontos' && <section className="page-section"><span className="eyebrow green">DESCARTE CONSCIENTE</span><h1>Ecopontos</h1><p className="lead">Locais fictícios usados apenas para testar a experiência. Não se dirija a esses pontos.</p><div className="item-grid">{pontos.map((item) => <article className="item-card" key={item.id}><span className="point-icon" aria-hidden="true">◎</span><h2>{item.nome}</h2><p>{item.detalhe}</p><div className="material-list">{item.materiais.map((material) => <span key={material}>{material}</span>)}</div></article>)}</div>{!carregando && pontos.length === 0 && <p>Nenhum ponto demonstrativo disponível.</p>}</section>}

        {secao === 'ocorrencias' && <section className="page-section"><span className="eyebrow green">PARTICIPAÇÃO</span><h1>Ocorrências</h1><p className="lead">Envie um relato de teste sem dados pessoais nem fotos. O protocolo permite consultar o estado registrado.</p><div className="report-layout"><form className="report-card" onSubmit={(e) => void enviar(e)}><h2>Novo relato</h2><label htmlFor="report-bairro">Região demonstrativa</label><select id="report-bairro" required value={bairroRelato} onChange={(e) => setBairroRelato(e.target.value)}><option value="">Selecione uma região</option>{bairros.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select><label htmlFor="descricao">Descrição</label><textarea id="descricao" required minLength={20} maxLength={500} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descreva a situação de teste com pelo menos 20 caracteres." rows={5}/><small>{descricao.length}/500 caracteres</small><button type="submit" className="primary-button" disabled={enviando || !online || storage === 'unconfigured'}>{enviando ? 'Enviando...' : 'Enviar ocorrência'}</button>{storage === 'unconfigured' && <p className="form-note">O registro depende da configuração do Supabase no servidor.</p>}{!online && <p className="form-note">Reconecte-se para enviar.</p>}</form><div className="status-card"><h2>Acompanhar protocolo</h2><p>Seu último protocolo de teste fica salvo apenas neste dispositivo.</p><label htmlFor="protocolo">Código do protocolo</label><input id="protocolo" value={protocolo} onChange={(e) => setProtocolo(e.target.value)} placeholder="UUID do registro"/><button className="secondary-button" disabled={!online || !protocolo || storage === 'unconfigured'} onClick={() => void consultarProtocolo(protocolo)}>Consultar estado</button>{ocorrencia && <div className="result"><span className="tag">{ocorrencia.status}</span><strong>Registro recebido</strong><span>Protocolo: {ocorrencia.id}</span></div>}{mensagem && <p className="form-message" role="status">{mensagem}</p>}</div></div></section>}
      </div>
      <footer>EcoColeta PWA · Projeto acadêmico de João Eduardo Panissa · Videira/SC</footer>
    </main>
    <nav className="mobile-nav" aria-label="Navegação móvel">{nav.map((item) => <button key={item.id} className={secao === item.id ? 'selected' : ''} onClick={() => irPara(item.id)} aria-current={secao === item.id ? 'page' : undefined}><span aria-hidden="true">{item.icon}</span><small>{item.label}</small></button>)}</nav>
  </div>;
}
