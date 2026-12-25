// Tipos e decodificação dos agregados em public/data/dashboard-data.json.
// O JSON usa listas compactas (arrays) para ficar menor; aqui elas viram
// objetos nomeados. Nenhum texto vindo do CSV é injetado como HTML:
// tudo é renderizado como texto pelo React.

export interface Track {
  title: string;
  artist: string;
  streams: number;
  days?: number;
  bestRank?: number;
  daysNo1?: number;
}

export interface Artist {
  artist: string;
  streams: number;
  days?: number;
  bestRank?: number;
  daysNo1?: number;
}

export interface Region {
  label: string;
  kpis: { streams: number; rows: number; tracks: number; artists: number };
  topTracks: Track[];
  topArtists: Artist[];
  longest: { title: string; artist: string; days: number }[];
  mostNo1: { title: string; artist: string; daysNo1: number }[];
  byYear: Record<string, { tracks: Track[]; artists: Artist[] }>;
  monthly: [string, number][];
}

export interface ExtrasRegion {
  viralTop: { title: string; artist: string; days: number; bestRank: number | null; daysNo1: number | null }[];
  viralByYear: Record<string, { title: string; artist: string; days: number }[]>;
  trendUp: { title: string; artist: string; count: number }[];
  trendNew: { title: string; artist: string; count: number }[];
  months: Record<string, { tracks: Track[]; artists: Artist[] }>;
}

export interface DashboardData {
  regions: Record<string, Region>;
  regionNames: string[];
  snapshot: {
    topTracks: { title: string; artist: string; streams: number }[];
    topDailyTracks: { title: string; artist: string; daily: number }[];
    topListeners: { artist: string; listeners: number; peakListeners: number }[];
  };
  extras: {
    regions: Record<string, ExtrasRegion>;
    snapshotMetrics: Record<string, { artist: string; value: number }[]>;
  };
}

type Raw = {
  regions: Record<string, {
    label: string;
    kpis: Region["kpis"];
    top_tracks: [string, string, number, number, number, number][];
    top_artists: [string, number, number, number, number][];
    longest: [string, string, number][];
    most_no1: [string, string, number][];
    by_year: Record<string, { tracks: [string, string, number][]; artists: [string, number][] }>;
    monthly: [string, number][];
  }>;
  snapshot: {
    top_tracks: { title: string; artist: string; streams: number }[];
    top_daily_tracks: { title: string; artist: string; daily: number }[];
    top_listeners: { artist: string; listeners: number; peak_listeners: number }[];
  };
  extras: {
    regions: Record<string, {
      viral_top: [string, string, number, number | null, number | null][];
      viral_by_year: Record<string, [string, string, number][]>;
      trend_up: [string, string, number][];
      trend_new: [string, string, number][];
      months: [string, [string, string, number][], [string, number][]][];
    }>;
    snapshot_metrics: Record<string, [string, number][]>;
  };
};

export function decode(raw: Raw): DashboardData {
  const regions: Record<string, Region> = {};
  for (const [name, r] of Object.entries(raw.regions)) {
    regions[name] = {
      label: r.label,
      kpis: r.kpis,
      topTracks: r.top_tracks.map((a) => ({
        title: a[0], artist: a[1], streams: a[2], days: a[3], bestRank: a[4], daysNo1: a[5],
      })),
      topArtists: r.top_artists.map((a) => ({
        artist: a[0], streams: a[1], days: a[2], bestRank: a[3], daysNo1: a[4],
      })),
      longest: r.longest.map((a) => ({ title: a[0], artist: a[1], days: a[2] })),
      mostNo1: r.most_no1.map((a) => ({ title: a[0], artist: a[1], daysNo1: a[2] })),
      byYear: Object.fromEntries(
        Object.entries(r.by_year).map(([year, d]) => [
          year,
          {
            tracks: d.tracks.map((a) => ({ title: a[0], artist: a[1], streams: a[2] })),
            artists: d.artists.map((a) => ({ artist: a[0], streams: a[1] })),
          },
        ]),
      ),
      monthly: r.monthly,
    };
  }

  const extrasRegions: Record<string, ExtrasRegion> = {};
  for (const [name, r] of Object.entries(raw.extras.regions)) {
    extrasRegions[name] = {
      viralTop: r.viral_top.map((a) => ({
        title: a[0], artist: a[1], days: a[2], bestRank: a[3], daysNo1: a[4],
      })),
      viralByYear: Object.fromEntries(
        Object.entries(r.viral_by_year).map(([year, list]) => [
          year,
          list.map((a) => ({ title: a[0], artist: a[1], days: a[2] })),
        ]),
      ),
      trendUp: r.trend_up.map((a) => ({ title: a[0], artist: a[1], count: a[2] })),
      trendNew: r.trend_new.map((a) => ({ title: a[0], artist: a[1], count: a[2] })),
      months: Object.fromEntries(
        r.months.map(([month, tracks, artists]) => [
          month,
          {
            tracks: tracks.map((a) => ({ title: a[0], artist: a[1], streams: a[2] })),
            artists: artists.map((a) => ({ artist: a[0], streams: a[1] })),
          },
        ]),
      ),
    };
  }

  return {
    regions,
    regionNames: Object.keys(regions),
    snapshot: {
      topTracks: raw.snapshot.top_tracks,
      topDailyTracks: raw.snapshot.top_daily_tracks,
      topListeners: raw.snapshot.top_listeners.map((a) => ({
        artist: a.artist, listeners: a.listeners, peakListeners: a.peak_listeners,
      })),
    },
    extras: {
      regions: extrasRegions,
      snapshotMetrics: Object.fromEntries(
        Object.entries(raw.extras.snapshot_metrics).map(([key, list]) => [
          key,
          list.map((a) => ({ artist: a[0], value: a[1] })),
        ]),
      ),
    },
  };
}

export async function loadDashboardData(): Promise<DashboardData> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/dashboard-data.json`);
  if (!res.ok) throw new Error(`Falha ao carregar os dados (${res.status})`);
  return decode((await res.json()) as Raw);
}

/** 439304303921 -> "439,30 bi"; 55866682131 -> "55,87 bi"; 1234567 -> "1 mi" */
export function fmt(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(".", ",")} bi`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(0)} mi`;
  return Math.round(n).toLocaleString("pt-BR");
}
