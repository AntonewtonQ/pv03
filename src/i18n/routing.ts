import { defineRouting } from "next-intl/routing";

/**
 * PT é o idioma por omissão e não leva prefixo (/sobre, /projetos).
 * EN vive em /en/… com caminhos em inglês (/en/about, /en/projects).
 * As chaves de `pathnames` são os caminhos internos (pastas em src/app/[locale]).
 */
export const routing = defineRouting({
  locales: ["pt", "en"],
  defaultLocale: "pt",
  localePrefix: "as-needed",
  // `/` é sempre PT; o visitante muda para EN no toggle (o cookie guarda a escolha).
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/projects": { pt: "/projetos", en: "/projects" },
    "/projects/[slug]": { pt: "/projetos/[slug]", en: "/projects/[slug]" },
    "/services": { pt: "/servicos", en: "/services" },
    "/about": { pt: "/sobre", en: "/about" },
    "/setup": "/setup",
    "/contact": { pt: "/contacto", en: "/contact" },
    "/now": "/now",
    "/shop": "/shop",
    "/versions": "/versions",
    "/admin": "/admin",
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
