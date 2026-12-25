# Spotify Dashboard 🎵 — v2.0

Dashboard de análise dos charts do Spotify de **2017 a 2021**, refeita a partir dos dados: um CSV histórico de charts diários foi limpo e agregado em notebook (Google Colab), e a dashboard apresenta os resultados — músicas, artistas, países, chart viral50, tendência e um retrato atual separado.

> **Versão atual: 2.0.0.** 🚀 A dashboard roda compilada dentro do [portfólio](https://evellynemanuelly.github.io/) — no card do Spotify, botão “Abrir dashboard” (build interno em `projetos/spotify-dashboard/`, sem site separado). A primeira versão está preservada em [`legacy-v1/`](legacy-v1/) e no histórico do Git. Veja o [CHANGELOG](CHANGELOG.md).

## O que a v2.0 traz

- **Dados reais e corrigidos** — nada de números fixos no código. A v1 somava streams de todas as regiões juntas (global + países), inflando os totais; a v2 agrega cada região separadamente.
- **69 regiões**: chart global + 68 países, cada um com top músicas, top artistas, evolução mensal e rankings por ano e por mês (top 5 do mês).
- **Abas**: Início (resumo), Músicas, Artistas, Países (com comparação entre dois países), Retrato atual e Configurações.
- **Filtros**: país/região, ano, mês, Top N (5/10/20), busca por música/artista, ordenar por streams, dias no chart, dias em #1 ou melhor posição.
- **Chart viral50 e tendência**: dias no viral50 (esse chart não traz streams, só posição), músicas que mais subiram e que mais estrearam/reentraram.
- **Retrato atual (snapshot)**: streams acumulados, ritmo diário, ouvintes mensais e recortes solo × artista principal × participações (feat) — sempre separado da série histórica.
- **Exportar PDF desta visão**: monte o recorte nos filtros e gere um PDF limpo, com cabeçalho identificando aba, país, período e fonte.
- **Modo escuro** em Configurações e layout responsivo (menu vira faixa rolável no celular), mantendo o visual da v1: sidebar cinza-escura “Análise do Spotify” e verde `#22c55e`.

## Estrutura do repositório

```
├── src/app/            # dashboard Next.js (App Router, TypeScript)
├── src/components/     # gráficos em SVG próprio, sem biblioteca de chart
├── src/lib/data.ts     # tipos e decodificação dos agregados
├── public/data/        # dashboard-data.json — agregados consumidos pela dashboard
├── notebooks/          # limpeza e análise no Colab (charts.csv + snapshot)
├── docs/               # relatorio-completo.pdf — relatório completo dos resultados
├── legacy-v1/          # primeira versão, preservada como estava
├── CHANGELOG.md
└── README.md
```

## Fontes, metodologia e limitações

**Base histórica:** `charts.csv` — charts diários do Spotify (título, artista, rank, data, região, chart, tendência, streams), 26,2 milhões de linhas, de 2017-01-01 a 2021-12-31. O arquivo bruto tem 3,48 GB e **não entra no repositório**; ele foi processado em partes (chunks) no notebook [`notebooks/spotify-limpeza-e-analise.ipynb`](notebooks/spotify-limpeza-e-analise.ipynb), que exporta só os agregados em `public/data/dashboard-data.json`.

**Regras da agregação:**

- Rankings de streams usam só o chart **top200**; o **viral50** entra como dias/posição, porque não traz streams.
- Cada país é agregado **separadamente e nunca somado ao global** (foi o erro corrigido da v1).
- “Streams históricos” = soma dos streams **diários dentro do Top 200** no período — não é o acumulado vitalício da faixa.
- Artista é a string creditada no chart; colaborações não são divididas entre os nomes.

**Limitações conhecidas:**

- **Dezembro/2021 do chart global está incompleto** no arquivo (o Brasil está completo).
- Os CSVs de snapshot (acumulado, ritmo diário, ouvintes) **não têm data de coleta** — por isso ficam na aba Retrato atual, separados da série 2017–2021.
- Não há gênero, duração nem popularidade da faixa nos CSVs, então a dashboard não mostra esses recortes.

## Principais resultados

**Global (Top 200, 2017–2021)** — 439,30 bilhões de streams somados no período:

- Artista líder: **Ed Sheeran** (13,08 bi). Música líder: **“Shape of You”** (2,92 bi), também a que mais tempo ficou no chart (1.784 dias).
- Mais dias em #1: **“Dance Monkey”**, de Tones And I (120 dias).

**Brasil** — 55,87 bilhões de streams, o 2º maior volume entre os países (atrás dos EUA, 142,13 bi; México em 3º, 45,60 bi):

- Artista líder: **Marília Mendonça** (1,83 bi). Música líder: **“Meu Abrigo”**, de Melim (193,8 mi).
- O volume mensal brasileiro cresceu de ~0,45 bi em jan/2017 para ~1,63 bi em dez/2021.
- No viral50 brasileiro, “Dance Monkey” foi a que mais tempo ficou (252 dias); a que mais dias passou subindo no chart foi “Believer”, do Imagine Dragons (546 dias).

**Países** — cada chart tem sua cara: nos EUA lideram Post Malone e “Sunflower”; no México, Bad Bunny; na Alemanha, Apache 207; no Reino Unido, Ed Sheeran; no Japão, a música líder do período é japonesa (“夜に駆ける”, do YOASOBI).

**Retrato atual (snapshot, sem data de coleta):** Drake lidera streams acumulados de artista (85,04 bi) e participações (feat); Taylor Swift lidera ritmo diário e streams solo; The Weeknd lidera ouvintes mensais (107,6 mi) e tem a música mais escutada do snapshot, “Blinding Lights” (3,78 bi); o maior ritmo diário é de “Seven”, do Jung Kook.

O relatório completo, com metodologia, tabelas e gráficos, está em [`docs/relatorio-completo.pdf`](docs/relatorio-completo.pdf).

## Como rodar localmente

Pré-requisito: Node.js 18+.

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para produção:

```bash
npm run build
npm start
```

Para usar ao vivo, abra o [portfólio](https://evellynemanuelly.github.io/) e clique em “Abrir dashboard” no card do Spotify: a v2.0 é compilada como build estático (`BASE_PATH=/projetos/spotify-dashboard`) e servida de dentro do próprio portfólio, sem publicação separada. Localmente, roda a partir deste repositório com os comandos acima.

## Como exportar um PDF

1. Escolha a aba e ajuste os filtros (país, ano/mês, Top N, comparação, busca).
2. Clique em **“Exportar PDF desta visão”**.
3. Na tela de impressão do navegador, escolha **“Salvar como PDF”**.

O PDF sai em layout claro, sem menu e sem filtros, com cabeçalho indicando aba, país, período, Top N, comparação/busca, data de geração e fonte/metodologia. O nome do arquivo já vem montado com esses filtros.

## Segurança e desempenho

- **Sem requisições externas**: a dashboard só carrega o próprio código e o JSON agregado em `/data`. Sem `eval`, sem cookies/armazenamento, sem chaves ou dados pessoais.
- **Texto do CSV nunca vira HTML**: nomes de músicas/artistas são renderizados como texto pelo React (nada de `dangerouslySetInnerHTML`).
- **CSP e headers de segurança** configurados no `next.config.ts` (Content-Security-Policy, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`).
- **Dados fora do bundle**: os agregados ficam em `public/data/dashboard-data.json` (~2 MB, ~590 KB comprimido), carregados sob demanda — não embutidos no JavaScript.
- **Dependências enxutas**: só Next.js, React e TypeScript. Gráficos em SVG próprio; Chart.js, Plotly e PapaParse da v1 foram removidos.
- O `charts.csv` bruto está no `.gitignore` (`*.csv`): só os agregados são versionados.

## Histórico de versões

- **v2.0.0** — dashboard refeita a partir da análise dos CSVs: 69 regiões, filtros completos, viral50/tendência, snapshot solo/feat, exportação em PDF, notebook e relatório no repositório. Detalhes no [CHANGELOG](CHANGELOG.md).
- **v1** — primeira versão (dados fixos, abas Início/Músicas/Brasil/Configurações), preservada em [`legacy-v1/`](legacy-v1/).
