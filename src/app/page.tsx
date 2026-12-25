"use client";

// Spotify Dashboard v2.0 — porte da prévia aprovada, no visual da v1
// (sidebar cinza-escura "Análise do Spotify", verde #22c55e).
// Dados agregados em /data/dashboard-data.json, carregados sob demanda.

import { useEffect, useMemo, useState } from "react";
import { BarChart, Card, LineChart, RankList } from "@/components/charts";
import {
  fmt,
  loadDashboardData,
  type Artist,
  type DashboardData,
  type Track,
} from "@/lib/data";

const TABS = [
  { id: "home", icon: "⌂", label: "Início", lead: "Resumo do período 2017–2021: volume global, países com mais streams e os líderes de músicas e artistas." },
  { id: "music", icon: "♪", label: "Músicas", lead: "Top músicas com filtro de país, ano e Top N." },
  { id: "artists", icon: "★", label: "Artistas", lead: "Top cantores e artistas com filtro de país, ano e Top N." },
  { id: "countries", icon: "⚑", label: "Países", lead: "Escolha um país e veja o resumo dele: músicas, artistas e evolução mensal." },
  { id: "snapshot", icon: "◉", label: "Retrato atual", lead: "Snapshot dos arquivos do Drive: acumulado, ritmo diário e ouvintes mensais, separado da série histórica." },
  { id: "settings", icon: "⚙", label: "Configurações", lead: "Modo escuro, fonte dos dados e metodologia." },
] as const;

type TabId = (typeof TABS)[number]["id"];
type Metric = "streams" | "days" | "daysNo1" | "bestRank";

const METRICS: Record<Metric, string> = {
  streams: "Streams",
  days: "Dias no chart",
  daysNo1: "Dias em #1",
  bestRank: "Melhor posição",
};

const SNAP_METRICS: Record<string, string> = {
  streams: "streams acumulados",
  solo: "solo",
  as_lead: "como artista principal",
  as_feature: "participações (feat)",
  daily: "ritmo diário",
};

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export default function Page() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("home");
  const [country, setCountry] = useState("Global");
  const [compare, setCompare] = useState("Mexico");
  const [year, setYear] = useState("all");
  const [month, setMonth] = useState("all");
  const [topN, setTopN] = useState(10);
  const [query, setQuery] = useState("");
  const [metric, setMetric] = useState<Metric>("streams");
  const [snapMetric, setSnapMetric] = useState("streams");
  const [dark, setDark] = useState(true);

  useEffect(() => {
    loadDashboardData().then(setData, (e: Error) => setError(e.message));
  }, []);

  const currentTab = TABS.find((t) => t.id === tab) ?? TABS[0];
  const period = year === "all" ? "2017–2021" : month === "all" ? year : `${month}/${year}`;
  const filterDesc = data
    ? [
        data.regions[country].label,
        period,
        `Top ${topN}`,
        tab === "countries" ? `comparando com ${data.regions[compare].label}` : "",
        query ? `busca: ${query}` : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  useEffect(() => {
    if (data) document.title = `Análise do Spotify — ${currentTab.label} — ${filterDesc}`;
  }, [data, currentTab.label, filterDesc]);

  const helpers = useMemo(() => {
    if (!data) return null;
    const applySearch = <T,>(items: T[]): T[] => {
      const q = query.trim().toLowerCase();
      return q
        ? items.filter((x) => JSON.stringify(x).toLowerCase().includes(q))
        : items;
    };
    const ranking = (kind: "tracks" | "artists"): (Track | Artist)[] => {
      const r = data.regions[country];
      if (month !== "all" && year !== "all") {
        const m = data.extras.regions[country].months[`${year}-${month}`];
        return applySearch(m ? m[kind] : []).slice(0, topN);
      }
      let items: (Track | Artist)[] =
        year === "all"
          ? kind === "tracks"
            ? r.topTracks
            : r.topArtists
          : r.byYear[year][kind];
      items = [...items];
      if (year === "all" && metric !== "streams") {
        items.sort((a, b) =>
          metric === "bestRank"
            ? (a.bestRank ?? 999) - (b.bestRank ?? 999) || b.streams - a.streams
            : (b[metric] ?? 0) - (a[metric] ?? 0),
        );
      }
      return applySearch(items).slice(0, topN);
    };
    const viralList = () => {
      const e = data.extras.regions[country];
      const raw =
        year === "all"
          ? e.viralTop
          : (e.viralByYear[year] ?? []).map((a) => ({ ...a, bestRank: null, daysNo1: null }));
      return applySearch(raw).slice(0, topN);
    };
    const trendList = (kind: "trendUp" | "trendNew") =>
      applySearch(data.extras.regions[country][kind]).slice(0, topN);
    return { applySearch, ranking, viralList, trendList };
  }, [data, country, year, month, topN, query, metric]);

  if (error) {
    return (
      <div className="layout">
        <main>
          <h2 className="page">Análise do Spotify</h2>
          <p className="lead">Não foi possível carregar os dados: {error}</p>
        </main>
      </div>
    );
  }
  if (!data || !helpers) {
    return (
      <div className="layout">
        <main>
          <h2 className="page">Análise do Spotify</h2>
          <p className="lead">Carregando dados…</p>
        </main>
      </div>
    );
  }

  const { applySearch, ranking, viralList, trendList } = helpers;
  const G = data.regions["Global"];
  const B = data.regions["Brazil"];
  const S = data.snapshot;
  const r = data.regions[country];
  const metricKey: Metric = year === "all" && month === "all" ? metric : "streams";
  const metricValue = (x: Track | Artist) => x[metricKey] ?? 0;
  const countryRanking = data.regionNames
    .filter((n) => n !== "Global")
    .slice(0, 10)
    .map((n) => ({ label: data.regions[n].label, streams: data.regions[n].kpis.streams }));
  const periodSuffix =
    year === "all" ? "" : ` em ${month === "all" ? year : `${month}/${year}`}`;

  const openTab = (id: TabId) => {
    setTab(id);
    if (id === "countries" && country === "Global") setCountry("Brazil");
    window.scrollTo(0, 0);
  };

  const filters = (showCountry = true, showYear = true) => (
    <div className="filters">
      {showCountry && (
        <label>
          País / região
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            {data.regionNames.map((n) => (
              <option key={n} value={n}>{data.regions[n].label}</option>
            ))}
          </select>
        </label>
      )}
      {tab === "countries" && (
        <label>
          Comparar com
          <select value={compare} onChange={(e) => setCompare(e.target.value)}>
            {data.regionNames
              .filter((n) => n !== "Global")
              .map((n) => (
                <option key={n} value={n}>{data.regions[n].label}</option>
              ))}
          </select>
        </label>
      )}
      {showYear && (
        <label>
          Ano
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              if (e.target.value === "all") setMonth("all");
            }}
          >
            <option value="all">2017–2021</option>
            {[2017, 2018, 2019, 2020, 2021].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      )}
      {showYear && year !== "all" && (
        <label>
          Mês
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="all">Ano todo</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>
            ))}
          </select>
        </label>
      )}
      {(tab === "music" || tab === "artists") && (
        <label>
          Ordenar por
          <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)}>
            {Object.entries(METRICS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
      )}
      {tab === "snapshot" && (
        <label>
          Artistas por
          <select value={snapMetric} onChange={(e) => setSnapMetric(e.target.value)}>
            {Object.entries(SNAP_METRICS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        Top N
        <select value={topN} onChange={(e) => setTopN(Number(e.target.value))}>
          {[5, 10, 20].map((n) => (
            <option key={n} value={n}>Top {n}</option>
          ))}
        </select>
      </label>
      <label>
        Buscar
        <input
          type="search"
          placeholder="Música ou artista"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
    </div>
  );

  return (
    <div className={`layout${dark ? "" : " light"}`}>
      <aside>
        <h1>Análise do Spotify</h1>
        <nav>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={t.id === tab ? "active" : ""}
              onClick={() => openTab(t.id)}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <div className="printhead">
          <h1>Análise do Spotify — {currentTab.label}</h1>
          <div>{filterDesc}</div>
          <div className="small">
            Gerado em {new Date().toLocaleDateString("pt-BR")} · Fonte: charts.csv e
            snapshots do Drive (limpeza e agregação no notebook do projeto) · Streams
            históricos = soma dos streams diários no Top 200 no período.
          </div>
        </div>
        <h2 className="page">{currentTab.label}</h2>
        <p className="lead">{currentTab.lead}</p>
        <button className="pdfbtn" type="button" onClick={() => window.print()}>
          Exportar PDF desta visão
        </button>

        {tab === "home" && (
          <>
            <div className="kpis">
              <div className="card">
                <div className="kpi">{fmt(G.kpis.streams)}</div>
                <div className="klabel">streams no Top 200 global, 2017–2021</div>
              </div>
              <div className="card">
                <div className="kpi">{data.regionNames.length - 1}</div>
                <div className="klabel">países com chart próprio na base</div>
              </div>
              <div className="card">
                <div className="kpi">{G.kpis.tracks.toLocaleString("pt-BR")}</div>
                <div className="klabel">músicas distintas no chart global</div>
              </div>
              <div className="card">
                <div className="kpi">{fmt(B.kpis.streams)}</div>
                <div className="klabel">streams no Top 200 do Brasil</div>
              </div>
            </div>
            <div className="grid">
              <Card title="Países com mais streams no Top 200">
                <BarChart items={countryRanking} label={(x) => x.label} value={(x) => x.streams} />
                <p className="small">
                  Volume somado dos charts de cada país, 2017–2021. Não é audiência
                  única: é a soma dos streams diários do Top 200 nacional.
                </p>
              </Card>
              <Card title="Evolução mensal — Global × Brasil">
                <LineChart
                  series={[
                    { data: G.monthly, color: "#22c55e", scale: 1 },
                    { data: B.monthly, color: "#f5c542", scale: 4 },
                  ]}
                />
                <p className="small">
                  <span style={{ color: "#22c55e" }}>●</span> Global ·{" "}
                  <span style={{ color: "#f5c542" }}>●</span> Brasil (escala ×4).
                  Dez/2021 global incompleto no arquivo.
                </p>
              </Card>
              <Card title="Top 5 Artistas mais Populares no Spotify">
                <BarChart items={G.topArtists.slice(0, 5)} label={(x) => x.artist} value={(x) => x.streams} />
              </Card>
              <Card title="Top 5 Músicas mais Populares no Spotify">
                <RankList
                  items={G.topTracks.slice(0, 5)}
                  label={(x) => x.title}
                  meta={(x) => `${x.artist} · ${x.days} dias no chart`}
                  value={(x) => x.streams}
                />
              </Card>
              <Card title="Líderes do Brasil">
                <RankList
                  items={B.topArtists.slice(0, 5)}
                  label={(x) => x.artist}
                  meta={(x) => `${x.daysNo1} dias em #1 somando faixas`}
                  value={(x) => x.streams}
                />
              </Card>
              <Card title="Retrato atual em uma linha">
                <div className="row">
                  <div>
                    <strong>{data.extras.snapshotMetrics.streams[0].artist}</strong>
                    <div className="meta">líder em streams acumulados</div>
                  </div>
                  <strong>{fmt(data.extras.snapshotMetrics.streams[0].value)}</strong>
                </div>
                <div className="row">
                  <div>
                    <strong>{S.topListeners[0].artist}</strong>
                    <div className="meta">líder em ouvintes mensais</div>
                  </div>
                  <strong>{fmt(S.topListeners[0].listeners)}</strong>
                </div>
                <div className="row">
                  <div>
                    <strong>{S.topTracks[0].title}</strong>
                    <div className="meta">
                      {S.topTracks[0].artist} · música mais escutada do snapshot
                    </div>
                  </div>
                  <strong>{fmt(S.topTracks[0].streams)}</strong>
                </div>
              </Card>
            </div>
          </>
        )}

        {tab === "music" && (
          <>
            {filters()}
            <div className="grid">
              <Card title={`Top ${topN} Músicas — ${r.label}${periodSuffix} por ${METRICS[metricKey].toLowerCase()}`}>
                <BarChart
                  items={ranking("tracks") as Track[]}
                  label={(x) => x.title}
                  value={metricValue}
                />
                {month !== "all" && <p className="small">Ranking mensal: top 5 do mês.</p>}
              </Card>
              <Card title="Detalhes do ranking">
                <RankList
                  items={ranking("tracks") as Track[]}
                  label={(x) => x.title}
                  meta={(x) =>
                    x.artist +
                    (x.days != null ? ` · ${x.days} dias no chart · ${x.daysNo1} dias em #1` : "")
                  }
                  value={metricValue}
                />
              </Card>
              <Card title={`Chart viral50 — ${r.label}${year === "all" ? "" : ` em ${year}`}`}>
                <RankList
                  items={viralList()}
                  label={(x) => x.title}
                  meta={(x) =>
                    x.artist +
                    (x.bestRank != null
                      ? ` · melhor posição #${x.bestRank} · ${x.daysNo1} dias em #1`
                      : "")
                  }
                  value={(x) => x.days}
                />
                <p className="small">
                  Dias dentro do viral50. Esse chart não traz streams, só posição.
                </p>
              </Card>
              <Card title={`Tendência — mais dias subindo no chart (${r.label})`}>
                <RankList items={trendList("trendUp")} label={(x) => x.title} meta={(x) => x.artist} value={(x) => x.count} />
              </Card>
              <Card title={`Tendência — mais estreias/reentradas (${r.label})`}>
                <RankList items={trendList("trendNew")} label={(x) => x.title} meta={(x) => x.artist} value={(x) => x.count} />
              </Card>
              <Card title={`Mais tempo no chart — ${r.label}`}>
                <RankList items={applySearch(r.longest).slice(0, topN)} label={(x) => x.title} meta={(x) => x.artist} value={(x) => x.days} />
              </Card>
              <Card title={`Mais dias em #1 — ${r.label}`}>
                <RankList items={applySearch(r.mostNo1).slice(0, topN)} label={(x) => x.title} meta={(x) => x.artist} value={(x) => x.daysNo1} />
              </Card>
            </div>
          </>
        )}

        {tab === "artists" && (
          <>
            {filters()}
            <div className="grid">
              <Card title={`Top ${topN} Artistas — ${r.label}${periodSuffix} por ${METRICS[metricKey].toLowerCase()}`}>
                <BarChart
                  items={ranking("artists") as Artist[]}
                  label={(x) => x.artist}
                  value={metricValue}
                />
                {month !== "all" && <p className="small">Ranking mensal: top 5 do mês.</p>}
              </Card>
              <Card title="Detalhes do ranking">
                <RankList
                  items={ranking("artists") as Artist[]}
                  label={(x) => x.artist}
                  meta={(x) =>
                    x.days != null
                      ? `${x.days} dias somados no chart · ${x.daysNo1} dias em #1`
                      : "streams no Top 200 no período"
                  }
                  value={(x) => x.streams}
                />
              </Card>
            </div>
          </>
        )}

        {tab === "countries" && (
          <>
            {filters()}
            <div className="kpis">
              <div className="card">
                <div className="kpi">{fmt(r.kpis.streams)}</div>
                <div className="klabel">streams no Top 200 de {r.label}, 2017–2021</div>
              </div>
              <div className="card">
                <div className="kpi">{r.kpis.tracks.toLocaleString("pt-BR")}</div>
                <div className="klabel">músicas distintas no chart</div>
              </div>
              <div className="card">
                <div className="kpi">{r.kpis.artists.toLocaleString("pt-BR")}</div>
                <div className="klabel">artistas no chart</div>
              </div>
              <div className="card">
                <div className="kpi">{r.topArtists[0].artist}</div>
                <div className="klabel">artista líder do período</div>
              </div>
            </div>
            <div className="grid">
              <Card title={`Top ${topN} Músicas — ${r.label}${year === "all" ? "" : ` em ${year}`}`}>
                <BarChart items={ranking("tracks") as Track[]} label={(x) => x.title} value={(x) => x.streams} />
              </Card>
              <Card title={`Top ${topN} Artistas — ${r.label}${year === "all" ? "" : ` em ${year}`}`}>
                <BarChart items={ranking("artists") as Artist[]} label={(x) => x.artist} value={(x) => x.streams} />
              </Card>
              <Card title={`Evolução mensal — ${r.label} × ${data.regions[compare].label}`}>
                <LineChart
                  series={[
                    { data: r.monthly, color: "#22c55e", scale: 1 },
                    { data: data.regions[compare].monthly, color: "#f5c542", scale: 1 },
                  ]}
                />
                <p className="small">
                  <span style={{ color: "#22c55e" }}>●</span> {r.label} ·{" "}
                  <span style={{ color: "#f5c542" }}>●</span> {data.regions[compare].label}
                </p>
              </Card>
              <Card title={`Comparando: ${r.label} × ${data.regions[compare].label}`}>
                <div className="row">
                  <div><strong>Streams no período</strong></div>
                  <strong>{fmt(r.kpis.streams)} × {fmt(data.regions[compare].kpis.streams)}</strong>
                </div>
                <div className="row">
                  <div>
                    <strong>Música líder</strong>
                    <div className="meta">
                      {r.topTracks[0].artist} × {data.regions[compare].topTracks[0].artist}
                    </div>
                  </div>
                  <strong>
                    {r.topTracks[0].title} × {data.regions[compare].topTracks[0].title}
                  </strong>
                </div>
                <div className="row">
                  <div><strong>Artista líder</strong></div>
                  <strong>{r.topArtists[0].artist} × {data.regions[compare].topArtists[0].artist}</strong>
                </div>
                <div className="row">
                  <div><strong>Músicas distintas</strong></div>
                  <strong>
                    {r.kpis.tracks.toLocaleString("pt-BR")} ×{" "}
                    {data.regions[compare].kpis.tracks.toLocaleString("pt-BR")}
                  </strong>
                </div>
              </Card>
              <Card title={`Chart viral50 — ${r.label}`}>
                <RankList
                  items={viralList()}
                  label={(x) => x.title}
                  meta={(x) => x.artist + (x.bestRank != null ? ` · melhor posição #${x.bestRank}` : "")}
                  value={(x) => x.days}
                />
              </Card>
              <Card title="Países com mais streams">
                <BarChart items={countryRanking} label={(x) => x.label} value={(x) => x.streams} />
              </Card>
            </div>
          </>
        )}

        {tab === "snapshot" && (
          <>
            {filters(false, false)}
            <div className="grid">
              <Card title={`Top ${topN} Artistas — ${SNAP_METRICS[snapMetric]}`}>
                <BarChart
                  items={applySearch(data.extras.snapshotMetrics[snapMetric]).slice(0, topN)}
                  label={(x) => x.artist}
                  value={(x) => x.value}
                />
              </Card>
              <Card title={`Top ${topN} Artistas por ouvintes mensais`}>
                <RankList
                  items={applySearch(S.topListeners).slice(0, topN)}
                  label={(x) => x.artist}
                  meta={(x) => `pico de ${fmt(x.peakListeners)} ouvintes`}
                  value={(x) => x.listeners}
                />
              </Card>
              <Card title={`Top ${topN} Músicas mais escutadas`}>
                <RankList
                  items={applySearch(S.topTracks).slice(0, topN)}
                  label={(x) => x.title}
                  meta={(x) => x.artist}
                  value={(x) => x.streams}
                />
              </Card>
              <Card title={`Top ${topN} em ritmo diário`}>
                <RankList
                  items={applySearch(S.topDailyTracks).slice(0, topN)}
                  label={(x) => x.title}
                  meta={(x) => x.artist}
                  value={(x) => x.daily}
                />
              </Card>
            </div>
            <p className="small">
              Snapshot dos CSVs do Drive, sem data de coleta no arquivo — por isso
              fica separado da série 2017–2021.
            </p>
          </>
        )}

        {tab === "settings" && (
          <div className="grid">
            <Card title="Configurações">
              <div className="switch">
                <span>Modo Escuro</span>
                <button
                  type="button"
                  aria-label="Alternar modo escuro"
                  aria-pressed={dark}
                  onClick={() => setDark(!dark)}
                />
              </div>
              <p className="small">Ativar ou desativar o modo escuro</p>
            </Card>
            <Card title="Fonte e metodologia">
              <p className="small">
                <strong>Base histórica:</strong> charts.csv do Drive — charts diários
                do Spotify, 2017–2021, {data.regionNames.length} regiões (global +{" "}
                {data.regionNames.length - 1} países), limpos e agregados no notebook
                “Spotify - limpeza e análise (charts + snapshot)”.
              </p>
              <p className="small">
                <strong>Regras:</strong> rankings de streams só do chart top200;
                viral50 entra como dias/posição, sem streams; cada país agregado
                separadamente, nunca somado com o global; streams históricos são os
                diários dentro do Top 200 somados no período.
              </p>
              <p className="small">
                <strong>Limitações:</strong> dez/2021 global incompleto no arquivo;
                snapshots sem data de coleta ficam na aba Retrato atual.
              </p>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
