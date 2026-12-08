# EcoColeta PWA | Práticas Extensionistas IV

**Autor único:** João Eduardo Panissa

**Comunidade piloto:** Videira/SC

**Situação (3 dez. 2026):** aplicação e API publicadas em [ecocoleta-pwa.vercel.app](https://ecocoleta-pwa.vercel.app/), com registro e consulta de ocorrência testados no Supabase. O autor confirmou que o aplicativo abre no celular; sem internet, a interface abre, mas as informações não aparecem no teste realizado. A interface usa dados **fictícios** e não informa horários oficiais.

O EcoColeta reúne consultas de coletas e ecopontos, avisos e um formulário de ocorrência para demonstrar uma experiência móvel de acesso à informação. Este repositório é separado do aplicativo Android anterior.

## Entrega final: aplicação e API

- Interface responsiva em React + TypeScript + Vite, com navegação adaptada a celular e computador.
- PWA com manifesto, ícones e service worker. A interface abre sem rede, mas as informações não foram exibidas no teste offline realizado em celular; envio de dados exige rede.
- API HTTP no diretório [`api/`](api) com consultas demonstrativas, registro de ocorrência e consulta de protocolo.
- Persistência local em `.data/reports.json` durante o desenvolvimento; em produção, a API usa a Data API do Supabase com chave secreta protegida na Vercel.
- [PDF da entrega final](docs/entrega-final/Entrega_Final_EcoColeta_PWA_UNOESC.pdf), [configuração da infraestrutura e estado da publicação](docs/entrega-final/infraestrutura.md) e [migração SQL](supabase/migrations/20261201_create_ocorrencias.sql).
- [Apresentação do projeto (PPTX)](docs/apresentacao/Apresentacao_EcoColeta_PWA_PEIV.pptx), [vídeo da apresentação (MP4)](docs/apresentacao/Apresentacao_EcoColeta_PWA_PEIV.mp4), [roteiro da demonstração de 10 minutos](docs/apresentacao/roteiro.md) e [vídeo no YouTube](https://www.youtube.com/watch?v=B0x8H5Olm5A).

### Executar no computador

Requer Node.js 22 ou superior. Em dois terminais, na raiz do repositório:

```bash
npm ci
npm run dev:api
```

```bash
npm run dev
```

Abra `http://localhost:5173`. A API local responde em `http://127.0.0.1:8787`; o Vite encaminha `/api`. Para verificar código e API:

```bash
npm run build
npm test
```

O registro local não representa uma implantação de produção e os dados demonstrativos não devem ser divulgados como informações municipais. Não envie dados pessoais nem fotos no formulário.

### Rotas

| Método e caminho | Função |
|---|---|
| `GET /api/health` | Informa o modo de armazenamento, sem expor chaves. |
| `GET /api/collections` | Regiões e calendário fictícios. |
| `GET /api/points` | Ecopontos fictícios. |
| `GET /api/notices` | Avisos de demonstração. |
| `POST /api/reports` | Valida e registra relato sem dados pessoais; retorna UUID. |
| `GET /api/report?id=UUID` | Consulta o estado pelo protocolo. |

## Entrega 1: modelagem

1. [Diagrama UML de pacotes](docs/pratica-extensionista-iv/diagramas/01-pacotes.svg).
2. [Diagrama de implantação](docs/pratica-extensionista-iv/diagramas/02-implantacao.svg).
3. [Diagrama DevOps](docs/pratica-extensionista-iv/diagramas/03-devops.svg).

[PDF da Entrega 1](docs/pratica-extensionista-iv/Entrega_1_EcoColeta_PWA.pdf) · [Decisões iniciais de infraestrutura](docs/pratica-extensionista-iv/infraestrutura.md) · [Rastreabilidade com o aplicativo Android](docs/pratica-extensionista-iv/escopo-e-rastreabilidade.md).

## Limites atuais

A entrega final implementa navegação, responsividade, instalação PWA e API demonstrativa hospedada. Geolocalização, mapas reais, fotos, autenticação e gestão municipal dependem de autorização, dados validados e desenvolvimento posterior. A implantação da Vercel foi feita por upload do código versionado no GitHub; atualizações do Git não geram deploy automaticamente. A versão instalada abre no aparelho móvel com e sem rede, mas as informações não apareceram sem internet no teste realizado. O estado e o procedimento estão descritos sem credenciais no documento de infraestrutura.
