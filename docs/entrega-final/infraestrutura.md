# Entrega final - configuração da infraestrutura

**Responsável:** João Eduardo Panissa. **Comunidade piloto:** Videira/SC. Esta versão usa dados públicos **fictícios**; não representa o calendário ou os ecopontos oficiais do município.

## Componentes e estado verificado

| Componente | Configuração prevista/implementada em código | Estado |
|---|---|---|
| GitHub | `m0biusz/EcoColeta-PWA`, branch `main`; código web, API, migração e documentos | Código, correção do PWA e PDF da entrega final publicados |
| Vercel | Projeto `ecocoleta-pwa` no plano Hobby; fonte enviada via Vercel Drop a partir do arquivo versionado no Git; preset Vite, saída `dist` e funções Node em `api/` | [Produção pública](https://ecocoleta-pwa.vercel.app/) atualizada em 3 dez. 2026; deploy manual, sem integração Git automática |
| Supabase | Projeto `EcoColeta PWA` em São Paulo (`sa-east-1`); migration `supabase/migrations/20261201_create_ocorrencias.sql`; PostgreSQL e Data API | Tabela `public.ocorrencias` criada com RLS; chave secreta apenas no servidor; criação e consulta de relato verificadas em produção |
| Ambiente local | `npm run dev:api` (porta 8787) + `npm run dev` (Vite 5173), proxy `/api`; registros em `.data/reports.json` | Testável localmente; arquivo ignorado pelo Git |

## Publicação na cloud escolhida

1. O projeto Supabase foi criado em `sa-east-1`; a migração SQL do repositório foi executada no SQL Editor. A tabela `ocorrencias` tem RLS ativo, não concede acesso a `anon`/`authenticated` e concede `select`/`insert` a `service_role` para as funções no servidor. Antes de uso real por cidadãos, implementar autenticação, prevenção de abuso e política de retenção.
2. Configurar **somente no ambiente Production da Vercel** `SUPABASE_URL` com a URL do projeto e `SUPABASE_SECRET_KEY` com a chave **real** `sb_secret_...` copiada pelo botão do Supabase. O valor mascarado com pontos não é a chave. Não criar variável `VITE_` para ela nem publicá-la no Git ou PDF. A API usa o cabeçalho `apikey` na Data API.
3. O código da branch `main` foi empacotado e enviado ao projeto Vercel por Vercel Drop. A correção do PWA do commit `8212cb9` foi publicada novamente em Production em 3 dez. 2026 (deploy `mbtFb2C8XXCDgYiCMUKbD2tsSzVU`, status Ready). O preset Vite compila com `npm run build` para `dist`; `vercel.json` preserva as rotas `/api` e o fallback SPA. Para futuras versões, gerar novo pacote da branch e enviar novamente, ou conectar Git com escopo autorizado. O GitHub Actions valida build/testes, mas **não publica automaticamente na Vercel** nesta configuração.
4. Em 1º dez. 2026, a URL HTTPS exibiu a aplicação e `/api/health` respondeu `storage: supabase`. As consultas públicas de coletas, ecopontos e avisos foram carregadas no aplicativo. O formulário criou uma ocorrência de teste e a busca por seu UUID retornou `Protocolo localizado`, estado `Recebido`.
5. Em 3 dez. 2026, após a atualização da produção, o autor confirmou que o aplicativo instalado abre no celular e exibe as informações do site com internet. Sem internet, o aplicativo abre, mas as informações não aparecem no teste físico relatado pelo autor. O teste automatizado do service worker cobre os arquivos JavaScript e CSS; não comprova a apresentação das consultas offline no aparelho. **Não registrar segredos.**

## API e fluxo de dados

- `GET /api/health`: estado da API e do armazenamento (sem segredos).
- `GET /api/collections`, `GET /api/points`, `GET /api/notices`: dados fictícios versionados; respostas incluem `demo: true`.
- `POST /api/reports`: JSON `{ "bairro": "bairro-exemplo", "descricao": "..." }`, entre 20 e 500 caracteres. Retorna `201`, protocolo UUID e estado `Recebido`. Exige storage local de desenvolvimento ou Supabase configurado; caso contrário retorna `503`.
- `GET /api/report?id=<UUID>`: consulta o protocolo sem listar ocorrências alheias. Um UUID não deve ser tratado como autorização forte; o projeto não solicita nome, telefone ou fotos nesta versão.
- O navegador solicita a API de mesma origem; o servidor acessa Supabase por HTTPS. O service worker tenta guardar a interface e respostas `GET` de consultas públicas, mas o teste físico não exibiu essas informações sem rede. POST e busca de protocolo não entram no cache.

## Comparação e limitações

A escolha Vercel + Supabase segue a modelagem da Entrega 1: frontend e funções de API no mesmo domínio, banco relacional gerenciado para futuros dados reais. Servidor próprio exigiria TLS, atualizações, monitoramento e backups administrados pelo autor; Firebase mudaria a modelagem relacional escolhida. O arquivo `vercel.json` preserva rotas `/api`, recursos e o fallback do SPA. O SQL é parte do repositório para que a configuração seja reproduzível.

**Estado da entrega:** GitHub, Vercel e Supabase estão ativos; a escrita/leitura da API hospedada e a abertura do PWA instalado no celular foram confirmadas. Sem rede, o aplicativo abre, mas não exibe as informações no teste físico realizado. O repositório e o deploy são processos separados. O conteúdo de coleta e ecopontos é ilustrativo, sem vínculo oficial.
