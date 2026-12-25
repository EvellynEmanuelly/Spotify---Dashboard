// spotify-dashboard/src/app/page.tsx
"use client"

import * as React from "react"
import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Home, Settings, Music, Flag } from "lucide-react" // Usando o ícone de música
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectItem } from "@/components/ui/select"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Registre os componentes do Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Definindo tipos
type Language = "pt"

type Translation = {
  title: string
  home: string
  settings: string
  welcome: string
  selectOption: string
  darkMode: string
  darkModeDesc: string
  barGraph: string
  music: string // Alterado para "Músicas"
  brazil: string
}

// Traduções
const translations: Record<Language, Translation> = {
  pt: {
    title: "Análise do Spotify",
    home: "Início",
    settings: "Configurações",
    darkMode: "Modo Escuro",
    darkModeDesc: "Ativar ou desativar o modo escuro",
    barGraph: "Gráfico de Barras",
    music: "Músicas", // Alterado para "Músicas"
    brazil: "Brasil",
  },
}

const top10MusicasBrasil = {
  title: [
      'Meu Abrigo',
      'Batom de Cereja - Ao Vivo',
      'Lençol Dobrado',
      'Recairei - Ao Vivo',
      'Facas - Ao Vivo',
      'Supera - Ao Vivo',
      'Shape of You',
      'Só Você',
      'Ele É Ele, Eu Sou Eu',
      'Investe Em Mim'
  ],
  streams: [
      193.81e6, // Convertendo para número
      192.87e6,
      191.93e6,
      187.93e6,
      176.73e6,
      175.89e6,
      174.72e6,
      174.38e6,
      170.45e6,
      169.89e6
  ],
  year: [
      2018,
      2021,
      2019,
      2020,
      2021,
      2020,
      2017,
      2019,
      2021,
      2020
  ]
};

// Dados para o gráfico "Top 10 Artistas com Mais Streams no Brasil"
const top10ArtistasBrasil = {
  artistas: ["Wesley Safadão", "Diego & Victor Hugo", "Os Barões Da Pisadinha",
             "Marília Mendonça, Maiara & Maraisa", "Matheus & Kauan",
             "Henrique & Juliano", "Gusttavo Lima", "Jorge & Mateus",
             "Zé Neto & Cristiano", "Marília Mendonça"],
  streams: [565.75, 572.08, 607.93, 616.55, 860.08,
            1500, 1500, 1510, 1730, 1830]
};

const data = {
  artistsByYear: [
    { year: 2017, artist: "Ed Sheeran", streams: 8.80 },
    { year: 2017, artist: "Kendrick Lamar", streams: 3.49 },
    { year: 2017, artist: "Drake", streams: 2.76 },
    { year: 2017, artist: "Imagine Dragons", streams: 2.27 },
    { year: 2017, artist: "Clean Bandit", streams: 2.01 },
    { year: 2017, artist: "Bruno Mars", streams: 1.87 },
    { year: 2017, artist: "Lil Uzi Vert", streams: 1.86 },
    { year: 2017, artist: "DJ Khaled", streams: 1.83 },
    { year: 2017, artist: "Luis Fonsi, Daddy Yankee, Justin Bieber", streams: 1.80 },
    { year: 2017, artist: "Charlie Puth", streams: 1.75 },
    { year: 2018, artist: "Drake", streams: 7.31 },
    { year: 2018, artist: "Post Malone", streams: 7.11 },
    { year: 2018, artist: "XXXTENTACION", streams: 6.63 },
    { year: 2018, artist: "Ariana Grande", streams: 3.35 },
    { year: 2018, artist: "Ed Sheeran", streams: 3.29 },
    { year: 2018, artist: "Travis Scott", streams: 2.73 },
    { year: 2018, artist: "Khalid", streams: 2.43 },
    { year: 2018, artist: "Imagine Dragons", streams: 2.32 },
    { year: 2018, artist: "Dua Lipa", streams: 2.15 },
    { year: 2018, artist: "Juice WRLD", streams: 2.14 },
    { year: 2019, artist: "Billie Eilish", streams: 7.95 },
    { year: 2019, artist: "Post Malone", streams: 7.30 },
    { year: 2019, artist: "Ariana Grande", streams: 6.36 },
    { year: 2019, artist: "Ed Sheeran", streams: 5.65 },
    { year: 2019, artist: "Khalid", streams: 2.66 },
    { year: 2019, artist: "Lil Nas X", streams: 2.64 },
    { year: 2019, artist: "Juice WRLD", streams: 2.54 },
    { year: 2019, artist: "Sam Smith", streams: 2.29 },
    { year: 2019, artist: "Taylor Swift", streams: 2.24 },
    { year: 2019, artist: "XXXTENTACION", streams: 2.19 },
    { year: 2020, artist: "Juice WRLD", streams: 5.32 },
    { year: 2020, artist: "The Weeknd", streams: 4.97 },
    { year: 2020, artist: "Billie Eilish", streams: 4.48 },
    { year: 2020, artist: "Dua Lipa", streams: 4.10 },
    { year: 2020, artist: "Harry Styles", streams: 3.64 },
    { year: 2020, artist: "Bad Bunny", streams: 3.62 },
    { year: 2020, artist: "Pop Smoke", streams: 3.54 },
    { year: 2020, artist: "Justin Bieber", streams: 3.36 },
    { year: 2020, artist: "Ariana Grande", streams: 3.20 },
    { year: 2020, artist: "Lewis Capaldi", streams: 3.11 },
    { year: 2021, artist: "Olivia Rodrigo", streams: 9.44 },
    { year: 2021, artist: "Doja Cat", streams: 5.15 },
    { year: 2021, artist: "The Weeknd", streams: 4.91 },
    { year: 2021, artist: "Lil Nas X", streams: 4.78 },
    { year: 2021, artist: "Justin Bieber", streams: 4.43 },
    { year: 2021, artist: "Dua Lipa", streams: 3.80 },
    { year: 2021, artist: "Ed Sheeran", streams: 3.73 },
    { year: 2021, artist: "Drake", streams: 3.59 },
    { year: 2021, artist: "The Kid LAROI", streams: 3.52 },
    { year: 2021, artist: "Billie Eilish", streams: 3.43 },
  ]
};

// Dados manuais para o gráfico "Top 5 Artistas mais Populares no Spotify"
const top5Artistas = [
  { artist: "Ed Sheeran", streams: 23595661934 },
  { artist: "Post Malone", streams: 19452753354 },
  { artist: "Drake", streams: 18180639343 },
  { artist: "Billie Eilish", streams: 17193796480 },
  { artist: "Ariana Grande", streams: 15375848331 },
];

// Dados manuais para o gráfico "Top 5 Músicas mais Populares no Spotify"
const top5Musicas = [
  { title: "Shape of You", streams: 5245740051 },
  { title: "Blinding Lights", streams: 5183476311 },
  { title: "Dance Monkey", streams: 4553470909 },
  { title: "Someone You Loved", streams: 4000277679 },
  { title: "Rockstar", streams: 3786210858 },
];

// Dados para o gráfico "Top 20 Artistas Mais Populares no Spotify"
const top20Artistas = {
  artist: ['Ed Sheeran', 'Post Malone', 'Drake', 'Billie Eilish', 'Ariana Grande',
           'Dua Lipa', 'Juice WRLD', 'XXXTENTACION', 'The Weeknd', 'Olivia Rodrigo',
           'Travis Scott', 'Justin Bieber', 'Bad Bunny', 'Taylor Swift', 'Lil Nas X',
           'Imagine Dragons', 'Doja Cat', 'Harry Styles', 'Lewis Capaldi', 'BTS'],
  streams: [2.359566e+10, 1.945275e+10, 1.818064e+10, 1.719380e+10, 1.537585e+10,
            1.214711e+10, 1.213308e+10, 1.207190e+10, 1.204280e+10, 9.517652e+09,
            9.291823e+09, 9.239500e+09, 8.859643e+09, 8.054414e+09, 7.668591e+09,
            7.571081e+10, 7.225519e+09, 7.083411e+09, 6.807328e+09, 6.805966e+09]
};

export default function SpotifyDashboard() {
  const [activeTab, setActiveTab] = useState("home")
  const [darkMode, setDarkMode] = useState(true)
  const t = translations.pt; // Apenas português por enquanto
  const [selectedYear, setSelectedYear] = useState(2017);
  const [topN, setTopN] = useState(10); // Estado para o filtro de Top N artistas

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const filteredData = useMemo(() => data.artistsByYear.filter(item => item.year === selectedYear), [selectedYear]);

  const topNData = useMemo(() => {
    const sorted = [...top20Artistas.artist].map((artist, index) => ({ artist, streams: top20Artistas.streams[index] })).sort((a, b) => b.streams - a.streams);
    return sorted.slice(0, topN);
  }, [topN, top20Artistas.artist, top20Artistas.streams]);

  const sidebarItems = [
    { id: "home", icon: Home, label: t.home },
    { id: "music", icon: Music, label: t.music }, // Alterado para "Músicas"
    { id: "brazil", icon: Flag, label: t.brazil },
    { id: "settings", icon: Settings, label: t.settings }, // Mantendo a seção de configurações
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Gráficos de Barras com Filtro de Ano */}
            <Card>
              <CardHeader>
                <CardTitle>{t.barGraph}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row justify-between mb-4">
                  <Label htmlFor="year" className="flex flex-col space-y-1">
                    <span>Selecione o Ano</span>
                  </Label>
                  <Select
                    value={selectedYear.toString()}
                    onValueChange={(value: string) => setSelectedYear(parseInt(value))}
                    className="w-[100px] bg-green-500 text-white border-green-600 hover:bg-green-600"
                  >
                    <SelectItem value="2017">2017</SelectItem>
                    <SelectItem value="2018">2018</SelectItem>
                    <SelectItem value="2019">2019</SelectItem>
                    <SelectItem value="2020">2020</SelectItem>
                    <SelectItem value="2021">2021</SelectItem>
                  </Select>
                </div>
                <div className="h-[500px] w-full">
                  <Bar
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: true,
                          text: `Top Artistas Mais Escutados em ${selectedYear}`,
                          color: darkMode ? '#fff' : '#000',
                        },
                      },
                      scales: {
                        x: {
                          grid: {
                            color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                            callback: (value) => `${value}B`,
                          },
                        },
                        y: {
                          grid: {
                            display: false,
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                          },
                        },
                      },
                    }}
                    data={{
                      labels: filteredData.map(item => item.artist),
                      datasets: [
                        {
                          data: filteredData.map(item => item.streams),
                          backgroundColor: 'rgba(34, 197, 94, 0.8)',
                          borderColor: 'rgba(34, 197, 94, 1)',
                          borderWidth: 1,
                        },
                      ],
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            {/* Gráfico Top 5 Artistas mais Populares no Spotify */}
            <Card>
              <CardHeader>
                <CardTitle>Top 5 Artistas mais Populares no Spotify</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[500px] w-full">
                  <Bar
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: true,
                          text: 'Top 5 Artistas mais Populares no Spotify',
                          color: darkMode ? '#fff' : '#000',
                        },
                      },
                      scales: {
                        x: {
                          grid: {
                            color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                            callback: (value) => `${(Number(value) / 1e9).toFixed(2)}B`,
                          },
                        },
                        y: {
                          grid: {
                            display: false,
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                          },
                        },
                      },
                    }}
                    data={{
                      labels: top5Artistas.map(item => item.artist),
                      datasets: [
                        {
                          data: top5Artistas.map(item => item.streams),
                          backgroundColor: 'rgba(34, 197, 94, 0.8)',
                          borderColor: 'rgba(34, 197, 94, 1)',
                          borderWidth: 1,
                        },
                      ],
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            {/* Gráfico Top 20 Artistas mais Populares no Spotify */}
            <Card>
              <CardHeader>
                <CardTitle>Top 20 Artistas mais Populares no Spotify</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col mb-4">
                  <Label htmlFor="topN" className="flex flex-col space-y-1">
                    <span>Selecione o Top N Artistas</span>
                  </Label>
                  <Select
                    value={topN.toString()}
                    onValueChange={(value: string) => setTopN(parseInt(value))}
                    className="w-[100px] bg-green-500 text-white border-green-600 hover:bg-green-600"
                  >
                    <SelectItem value="10">Top 10</SelectItem>
                    <SelectItem value="15">Top 15</SelectItem>
                    <SelectItem value="20">Top 20</SelectItem>
                  </Select>
                </div>
                <div className="h-[500px] w-full">
                  <Bar
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: true,
                          text: `Top ${topN} Artistas mais Populares no Spotify`,
                          color: darkMode ? '#fff' : '#000',
                        },
                      },
                      scales: {
                        x: {
                          grid: {
                            color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                            callback: (value) => `${(Number(value) / 1e9).toFixed(2)}B`, // Formatação para bilhões
                          },
                        },
                        y: {
                          grid: {
                            display: false,
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                          },
                        },
                      },
                    }}
                    data={{
                      labels: topNData.map(item => item.artist),
                      datasets: [
                        {
                          data: topNData.map(item => item.streams),
                          backgroundColor: 'rgba(34, 197, 94, 0.8)',
                          borderColor: 'rgba(34, 197, 94, 1)',
                          borderWidth: 1,
                        },
                      ],
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case "music": // Seção de Músicas
        const musicData = {
          title: ['Shape of You', 'Blinding Lights', 'Dance Monkey', 'Someone You Loved', 'Sunflower - Spider-Man: Into the Spider-Verse',
                  'Señorita', 'bad guy', "Don't Start Now", 'Lucid Dreams', 'Happier', 'Believer', 'Perfect', 'Circles', 'Watermelon Sugar',
                  'Shallow', 'SAD!', 'Gods Plan', 'Say You Wont Let Go', 'Falling', 'Roses - Imanbek Remix'],
          artist: ['Ed Sheeran', 'The Weeknd', 'Tones And I', 'Lewis Capaldi', 'Post Malone, Swae Lee', 'Shawn Mendes, Camila Cabello', 'Billie Eilish',
                   'Dua Lipa', 'Juice WRLD', 'Marshmello', 'Imagine Dragons', 'Ed Sheeran', 'Post Malone', 'Harry Styles', 'Lady Gaga', 'XXXTENTACION',
                   'Drake', 'James Arthur', 'Ava Max', 'SAINt JHN'],
          year: [2017, 2020, 2019, 2018, 2018, 2019, 2019, 2019, 2018, 2018, 2017, 2017, 2019, 2020, 2018, 2018, 2018, 2016, 2016, 2020],
          streams: [5.245740e9, 5.183476e9, 4.553471e9, 4.000278e9, 3.786211e9, 3.586041e9, 3.468670e9, 3.256305e9, 3.184855e9, 3.177046e9,
                    3.109500e9, 3.061538e9, 2.933522e9, 2.917183e9, 2.852803e9, 2.698917e9, 2.680159e9, 2.652583e9, 2.622294e9, 2.620894e9]
        };

        const titleArtistYear = musicData.title.map((title, index) => `${title} - ${musicData.artist[index]} (${musicData.year[index]})`);
        
        const musicChartData = {
          labels: titleArtistYear, // Use os dados do DataFrame
          datasets: [
            {
              label: 'Número de Streams',
              data: musicData.streams,
              backgroundColor: 'rgba(34, 197, 94, 0.8)',
              borderColor: 'rgba(34, 197, 94, 1)',
              borderWidth: 1,
            },
          ],
        };

        const musicOptions = {
          title: {
            display: true,
            text: 'Músicas Mais Escutadas no Spotify',
          },
          scales: {
            x: {
              title: {
                display: true,
                text: 'Música - Artista (Ano)',
              },
            },
            y: {
              title: {
                display: true,
                text: 'Número de Streams',
              },
              ticks: {
                callback: (value) => {
                  return value >= 1e9 ? `${(value / 1e9).toFixed(1)}B` : `${(value / 1e6).toFixed(1)}M`;
                },
              },
            },
          },
          plugins: {
            legend: {
              display: false,
            },
          },
          responsive: true,
          maintainAspectRatio: false,
        };

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.music}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[500px] w-full">
                  <Bar data={musicChartData} options={musicOptions} />
                </div>
              </CardContent>
            </Card>
            {/* Gráfico Top 5 Músicas mais Populares no Spotify */}
            <Card>
              <CardHeader>
                <CardTitle>Top 5 Músicas mais Populares no Spotify</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[500px] w-full">
                  <Bar
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: true,
                          text: 'Top 5 Músicas Mais Populares no Spotify (Global)',
                          color: darkMode ? '#fff' : '#000',
                        },
                      },
                      scales: {
                        x: {
                          grid: {
                            color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                            callback: (value) => `${(Number(value) / 1e9).toFixed(2)}B`, // Formatação para bilhões
                          },
                        },
                        y: {
                          grid: {
                            display: false,
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                          },
                        },
                      },
                    }}
                    data={{
                      labels: top5Musicas.map(item => item.title),
                      datasets: [
                        {
                          data: top5Musicas.map(item => item.streams),
                          backgroundColor: 'rgba(34, 197, 94, 0.8)',
                          borderColor: 'rgba(34, 197, 94, 1)',
                          borderWidth: 1,
                        },
                      ],
                    }}
                  />
                </div>
              </CardContent>
            </Card>
            {/* Novo Gráfico: Top 10 Músicas mais Escutadas no Spotify */}
            <Card>
    <CardHeader>
        <CardTitle>Top 10 Músicas Mais Escutadas no Brasil</CardTitle>
    </CardHeader>
    <CardContent>
        <div className="h-[500px] w-full">
            <Bar
                options={{
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false,
                        },
                        title: {
                            display: true,
                            text: 'Top 10 Músicas mais Escutadas no Brasil',
                            color: darkMode ? '#fff' : '#000',
                        },
                    },
                    scales: {
                        x: {
                            grid: {
                                color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                            },
                            ticks: {
                                color: darkMode ? '#fff' : '#000',
                                callback: (value) => `${(value / 1e6).toFixed(1)}M`, // Formatação para milhões
                            },
                        },
                        y: {
                            grid: {
                                display: false,
                            },
                            ticks: {
                                color: darkMode ? '#fff' : '#000',
                            },
                        },
                    },
                }}
                data={{
                    labels: top10MusicasBrasil.title.map((title, index) => `${title} (${top10MusicasBrasil.year[index]})`),
                    datasets: [
                        {
                            data: top10MusicasBrasil.streams,
                            backgroundColor: 'rgba(34, 197, 94, 0.8)',
                            borderColor: 'rgba(34, 197, 94, 1)',
                            borderWidth: 1,
                        },
                    ],
                }}
            />
        </div>
            </CardContent>
            </Card>
          </div>
        )
      case "brazil":
        return (
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.brazil}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[500px] w-full">
                  <Bar
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: true,
                          text: 'Top 10 Artistas com Mais Streams Médios no Brasil',
                          color: darkMode ? '#fff' : '#000',
                        },
                      },
                      scales: {
                        x: {
                          grid: {
                            color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                                                        callback: (value) => `${(Number(value) / 1e6).toFixed(2)}M`,
                          },
                        },
                        y: {
                          grid: {
                            display: false,
                          },
                          ticks: {
                            color: darkMode ? '#fff' : '#000',
                          },
                        },
                      },
                    }}
                    data={{
                      labels: top10ArtistasBrasil.artistas,
                      datasets: [
                        {
                          label: 'Número de Streams',
                          data: top10ArtistasBrasil.streams,
                          backgroundColor: 'rgba(34, 197, 94, 0.8)',
                          borderColor: 'rgba(34, 197, 94, 1)',
                          borderWidth: 1,
                        },
                      ],
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )
      case "settings":
        return (
          <Card>
            <CardHeader>
              <CardTitle>{t.settings}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Configurações do aplicativo vão aqui.</p>
              <div className="flex items-center">
                <Label htmlFor="darkMode" className="mr-2">{t.darkMode}</Label>
                <Switch id="darkMode" checked={darkMode} onCheckedChange={setDarkMode} />
              </div>
              <p className="text-sm text-gray-500">{t.darkModeDesc}</p>
            </CardContent>
          </Card>
        )
      default:
        return null
    }
  }

  return (
    <div className={`flex h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      {/* Sidebar */}
      <div className={`w-64 ${darkMode ? 'bg-gray-800' : 'bg-white'} p-5`}>
        <h1 className="text-2xl font-bold mb-8">{t.title}</h1>
        <nav className="space-y-2">
          {sidebarItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              className={`w-full justify-start ${
                activeTab === item.id
                  ? 'bg-green-500 text-white'
                  : `${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} hover:bg-green-500 hover:text-white`
              }`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon className="mr-2 h-4 w-4" />
              {item.label} {/* Aqui está o nome "Músicas" */}
            </Button>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 p-8 overflow-auto">
        {renderContent()}
      </div>
    </div>
  )
}