# Changelog

## v2.0.0 — 2026-12-25

Dashboard refeita quase do zero a partir dos dados, mantendo o visual da v1
(sidebar cinza-escura “Análise do Spotify”, verde `#22c55e`).

### Adicionado

- Notebook de limpeza e análise em `notebooks/spotify-limpeza-e-analise.ipynb`
  (charts.csv + snapshot, pensado para o Google Colab).
- Relatório completo dos resultados em `docs/relatorio-completo.pdf`.
- Agregados em `public/data/dashboard-data.json`, carregados sob demanda:
  69 regiões (global + 68 países), rankings por período/ano/mês (top 5 do
  mês), viral50, tendência e métricas do snapshot.
- Abas Início, Músicas, Artistas, Países, Retrato atual e Configurações.
- Filtros de país/região, ano, mês, Top N, busca, comparação entre países e
  ordenação por streams, dias no chart, dias em #1 ou melhor posição.
- Cards de chart viral50 e de tendência (mais dias subindo; mais
  estreias/reentradas).
- Retrato atual com recortes acumulado, solo, artista principal,
  participações (feat), ritmo diário e ouvintes mensais.
- Botão “Exportar PDF desta visão”, com CSS de impressão e cabeçalho com os
  filtros aplicados, fonte e metodologia.
- CSP e headers de segurança no `next.config.ts`; título e idioma pt-BR.

### Corrigido

- Totais inflados da v1, que somava streams de todas as regiões (global +
  países). Agora cada região é agregada separadamente.
- Aba Brasil com unidades/ordenação misturadas e o zero a mais nos streams
  de Imagine Dragons nos dados fixos da v1.
- README que prometia CSV/PapaParse, Plotly e rotas dinâmicas que o código
  não usava; título “Create Next App” e idioma inglês.

### Removido

- Dependências Chart.js, react-chartjs-2, Plotly.js, PapaParse, Radix,
  lucide-react, clsx, tailwind-merge e Tailwind CSS. Gráficos agora são SVG
  próprio e o CSS é direto, sem framework.
- Dados fixos (hardcoded) no código da dashboard.

### Preservado

- A v1 inteira em `legacy-v1/`, como estava na raiz antes da v2.0, além do
  histórico completo no Git.

## v1 — versão anterior

Primeira versão da dashboard: Next.js com dados fixos no código, abas
Início/Músicas/Brasil/Configurações, filtro por ano (2017–2021), Top N e
modo escuro. Preservada em `legacy-v1/`.
