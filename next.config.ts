import type { NextConfig } from "next";

// A dashboard não faz requisições externas: só carrega o próprio código e
// o JSON agregado em /data. A CSP reflete isso ('unsafe-inline' em script
// é o bootstrap inline do Next; nenhum dado do CSV vira HTML).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const isPages = process.env.GITHUB_PAGES === "true";
// BASE_PATH permite compilar a dashboard dentro de outro site
// (ex.: /projetos/spotify-dashboard no portfólio), sem site separado.
const basePath = process.env.BASE_PATH ?? (isPages ? "/Spotify---Dashboard" : "");
const isStaticExport = isPages || Boolean(process.env.BASE_PATH);

const nextConfig: NextConfig = {
  ...(isStaticExport ? { output: "export" as const, basePath, images: { unoptimized: true } } : {}),
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
