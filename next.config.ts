import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** Ids antigos do Firestore → slugs (src/content/projects.ts). */
const legacyProjects: Record<string, string> = {
  sGKd9KxTO96YWXrrd0Pe: "jogastop",
  "6PwfsjsFda7ov256pJJf": "resto",
  vpbZOSmseBEewKmmmOAG: "natura-lovers",
};

/** URLs v1 (/pt/about, /en/projects/{id}, …) → v2. Avaliados antes do middleware. */
const redirects: NextConfig["redirects"] = async () => [
  ...Object.entries(legacyProjects).flatMap(([id, slug]) => [
    { source: `/pt/projects/${id}`, destination: `/projetos/${slug}`, permanent: true },
    { source: `/projects/${id}`, destination: `/projetos/${slug}`, permanent: true },
    { source: `/en/projects/${id}`, destination: `/en/projects/${slug}`, permanent: true },
  ]),
  { source: "/pt", destination: "/", permanent: true },
  { source: "/pt/about", destination: "/sobre", permanent: true },
  { source: "/pt/projects", destination: "/projetos", permanent: true },
  { source: "/pt/contact", destination: "/contacto", permanent: true },
  { source: "/pt/services", destination: "/servicos", permanent: true },
  // Caminhos internos (EN) pedidos sem prefixo → equivalente PT.
  { source: "/about", destination: "/sobre", permanent: true },
  { source: "/projects", destination: "/projetos", permanent: true },
  { source: "/contact", destination: "/contacto", permanent: true },
  { source: "/services", destination: "/servicos", permanent: true },
  // /pt/setup, /pt/now, /pt/shop, /pt/versions, /pt/admin → sem prefixo.
  {
    source: "/pt/:path((?!.*opengraph-image|.*twitter-image).*)",
    destination: "/:path",
    permanent: true,
  },
];

const nextConfig: NextConfig = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "drive.google.com" },
      // Capas dos projetos (Admin → Vercel Blob).
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      // Capas de álbum do Spotify.
      { protocol: "https", hostname: "i.scdn.co" },
    ],
  },
  redirects,
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
