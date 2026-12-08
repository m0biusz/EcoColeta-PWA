# Apresentação do EcoColeta PWA — Práticas Extensionistas IV

**Apresentador:** João Eduardo Panissa (autor único)  
**Slides:** [Apresentacao_EcoColeta_PWA_PEIV.pptx](Apresentacao_EcoColeta_PWA_PEIV.pptx)  
**Vídeo da apresentação:** [Arquivo MP4 no repositório](Apresentacao_EcoColeta_PWA_PEIV.mp4) · [Assistir no YouTube](https://www.youtube.com/watch?v=B0x8H5Olm5A)

**Aplicação:** https://ecocoleta-pwa.vercel.app/  
**Código:** https://github.com/m0biusz/EcoColeta-PWA

Tempo planejado: **9min45s**, com 15 segundos de margem até o limite de 10 minutos. O PPTX contém notas do apresentador. Os tempos são limites de cada parte, não tempo adicional para leitura do slide.

| Parte | Tempo máximo | Acumulado | Ação |
|---|---:|---:|---|
| 1. Abertura | 0:15 | 0:15 | Nome do projeto, João Eduardo Panissa e objetivo da fala. |
| 2. Problema | 0:30 | 0:45 | Relembrar as necessidades trabalhadas nas Práticas I, II e III: consulta de coleta, descarte e comunicação de ocorrências. |
| 3. Proposta | 0:30 | 1:15 | Apresentar as quatro seções: coletas, ecopontos, avisos e ocorrências por protocolo. |
| 4. Git | 0:15 | 1:30 | Apontar o repositório com interface, PWA, API, migração SQL e documentação. |
| 5. MVP ao vivo | 8:00 | 9:30 | Sair dos slides e seguir as quatro etapas abaixo. |
| 6. Encerramento | 0:15 | 9:45 | Agradecer e indicar o link do repositório. |

## Demonstração ao vivo — 8 minutos

Abra o site com antecedência no computador e tenha o aplicativo instalado no celular. Para a API, mantenha duas abas prontas: `/api/health` e `/api/collections`. Use apenas um relato fictício, sem nome, telefone ou foto.

### 1. Infraestrutura — 1min20s

- Mostre a URL de produção. Explique que o código está no GitHub; o GitHub Actions executa build e testes.
- A Vercel serve o `dist` gerado pelo Vite e executa as funções Node.js de `api/`. A atualização de produção nesta implantação é **manual por Vercel Drop**, a partir do código versionado. Um commit novo no GitHub não publica o site automaticamente.
- O Supabase em `sa-east-1` oferece PostgreSQL e Data API para guardar relatos. A migração SQL está em `supabase/migrations/`; o segredo fica na variável de ambiente da Vercel, no servidor. O navegador acessa a API da mesma origem, sem receber a chave.
- Indique `docs/entrega-final/infraestrutura.md` para a configuração reproduzível, sem credenciais.

### 2. Responsividade — 1min40s

- No desktop, mostre a navegação lateral e as seções **Início**, **Coletas**, **Ecopontos** e **Ocorrências**. Em Coletas, filtre uma região e ressalte que os dias são ilustrativos.
- Reduza a largura do navegador ou use o celular: a navegação passa para a barra inferior, os cartões e o formulário se ajustam à tela. Volte a uma largura maior para mostrar a diferença.
- Tecnologias: **React, TypeScript, Vite e CSS com media queries**. Não se trata de um aplicativo nativo Android nesta entrega.

### 3. Versão mobile PWA — 2min

- Mostre o ícone instalado e abra o EcoColeta no aparelho. O tipo é **PWA** (Progressive Web App), com manifesto web, ícones, service worker e interface React/TypeScript; a instalação foi feita pelo navegador.
- Percorra Coletas, Ecopontos e Ocorrências pelo menu inferior. Com conexão, as informações carregam como no site.
- Descreva o limite do teste físico: **sem internet, o aplicativo abre, mas as informações não apareceram**. O envio e a consulta de protocolo exigem rede. Não anuncie consulta offline completa.

### 4. API HTTP REST com JSON — 3min

- A API fornece dados de demonstração e registra/consulta relatos. Explique que **REST** descreve os recursos e métodos HTTP; **JSON** é o formato de troca dos dados.
- Abra `GET https://ecocoleta-pwa.vercel.app/api/health`: resposta JSON com `ok`, `storage` e `publicData`. Abra `GET /api/collections` para mostrar `demo: true`, regiões e itens. Há também `GET /api/points` e `GET /api/notices`.
- Na seção **Ocorrências**, escolha uma região demonstrativa e digite, por exemplo, “Teste acadêmico de descarte irregular em local fictício.” O formulário envia `POST /api/reports` com `Content-Type: application/json` e campos `bairro` (identificador da região) e `descricao` (20 a 500 caracteres). A resposta de sucesso é **HTTP 201** com `item`, `id` UUID, `status: "Recebido"` e data. O envio é armazenado no Supabase pela função do servidor.
- Copie o protocolo mostrado e clique **Consultar estado**. Isso aciona `GET /api/report?id=UUID` e retorna **HTTP 200** com `item`; um protocolo inexistente retorna 404. Não use um relato de terceiros.
- A região e a descrição inválidas resultam em 400; falha de armazenamento pode resultar em 503. Apresente estes códigos de forma breve se houver tempo.

## Cuidados e contingência

- Os bairros, dias, ecopontos e avisos do MVP são **fictícios**. O site informa isso e não representa horários ou pontos oficiais de Videira.
- Antes de começar, teste conexão e site, abra as abas da API e deixe o arquivo PPTX local. Evite gastar tempo digitando URL no palco.
- Se o serviço estiver indisponível na hora, explique o fluxo pelo README e pela documentação de infraestrutura; não afirme que uma chamada indisponível foi demonstrada ao vivo.
