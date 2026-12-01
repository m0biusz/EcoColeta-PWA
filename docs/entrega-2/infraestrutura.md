# Entrega 2 - configuração da infraestrutura

**Responsável:** João Eduardo Panissa. **Comunidade piloto:** Videira/SC. Esta versão usa dados públicos **fictícios**; não representa o calendário ou os ecopontos oficiais do município.

## Componentes e estado verificado

| Componente | Configuração prevista/implementada em código | Estado |
|---|---|---|
| GitHub | `m0biusz/EcoColeta-PWA`, branch `main`; código web, API, migração e documentos | Repositório ativo; publicação da Entrega 2 a verificar após commit |
| Vercel | Importar o repositório; preset Vite; `npm ci` e `npm run build`; saída `dist`; funções Node em `api/`; produção em `main` | Projeto e URL pública ainda não verificados |
| Supabase | Projeto gerenciado; migration `supabase/migrations/20261201_create_ocorrencias.sql`; Data API para registros | Projeto, tabela e credenciais ainda não verificados |
| Ambiente local | `npm run dev:api` (porta 8787) + `npm run dev` (Vite 5173), proxy `/api`; registros em `.data/reports.json` | Testável localmente; arquivo ignorado pelo Git |

## Publicação na cloud escolhida

1. Criar um projeto Supabase na região apropriada e executar a migração SQL pelo editor ou CLI. A tabela `ocorrencias` não possui políticas para `anon`/`authenticated`; somente a função no servidor utiliza chave secreta. Para uma implantação pública real, implementar autenticação, prevenção de abuso e política de retenção antes de aceitar relatos de cidadãos.
2. Copiar URL do projeto e criar uma **secret key** (`sb_secret_...`) no painel Supabase. Configurar **somente no ambiente de servidor da Vercel**: `SUPABASE_URL` e `SUPABASE_SECRET_KEY`. Não criar variáveis `VITE_` para a chave, nem publicá-la no Git ou PDF. A API envia a chave no cabeçalho `apikey` para a Data API.
3. Na Vercel, importar `m0biusz/EcoColeta-PWA`, selecionar a raiz do repositório, Framework Preset **Vite**, Build Command `npm run build` e Output Directory `dist`. Configurar as variáveis nos ambientes Preview e Production conforme necessário e efetuar o deploy da branch `main`.
4. Abrir a URL HTTPS fornecida pela Vercel, verificar `/api/health` (`storage: supabase`), `/api/collections`, `/api/points` e `/api/notices`, testar o formulário e a busca por protocolo. Em um dispositivo móvel, verificar instalação pelo manifesto, navegação, responsividade e cache de consultas já visitadas com a rede desligada.
5. Registrar no documento final a URL pública, a data do teste e evidências das duas contas/projetos ativos. **Não registrar segredos.**

## API e fluxo de dados

- `GET /api/health`: estado da API e do armazenamento (sem segredos).
- `GET /api/collections`, `GET /api/points`, `GET /api/notices`: dados fictícios versionados; respostas incluem `demo: true`.
- `POST /api/reports`: JSON `{ "bairro": "bairro-exemplo", "descricao": "..." }`, entre 20 e 500 caracteres. Retorna `201`, protocolo UUID e estado `Recebido`. Exige storage local de desenvolvimento ou Supabase configurado; caso contrário retorna `503`.
- `GET /api/report?id=<UUID>`: consulta o protocolo sem listar ocorrências alheias. Um UUID não deve ser tratado como autorização forte; o projeto não solicita nome, telefone ou fotos nesta versão.
- O navegador solicita a API de mesma origem; o servidor acessa Supabase por HTTPS. O service worker guarda apenas a interface e respostas `GET` de consultas públicas. POST e busca de protocolo não entram no cache.

## Comparação e limitações

A escolha Vercel + Supabase segue a modelagem da Entrega 1: frontend e funções de API no mesmo domínio, banco relacional gerenciado para futuros dados reais. Servidor próprio exigiria TLS, atualizações, monitoramento e backups administrados pelo autor; Firebase mudaria a modelagem relacional escolhida. O arquivo `vercel.json` preserva rotas `/api`, recursos e o fallback do SPA. O SQL é parte do repositório para que a configuração seja reproduzível.

**Não confundir código publicado com serviço hospedado:** até haver projetos Vercel e Supabase ativos, URL pública e teste online, os itens de hospedagem da Entrega 2 permanecem pendentes. A navegação local e os testes de API não substituem a verificação da publicação.
