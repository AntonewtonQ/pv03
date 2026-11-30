import type { Locale } from "@/i18n/routing";

type Localized = Record<Locale, string>;

export interface TeamMember {
  name: string;
  role: Localized;
  handle: string;
  url: string;
}

export interface Project {
  slug: string;
  name: string;
  year: number;
  tag: Localized;
  kind: Localized;
  role: Localized;
  /** `TODO` = ainda por preencher (não é mostrado). */
  stack: string[];
  /** Link público. `null` = sem link (ainda). */
  url: string | null;
  /** Texto do botão; por omissão "Abrir projeto ↗". */
  cta?: Localized;
  desc: Localized;
  team?: TeamMember[];
  /**
   * Id do documento no Firestore (`projects/{id}`) dos projetos que já existiam.
   * Daí vêm a capa (gerida no Admin) e o link público, quando `url` não está definido.
   */
  legacyId?: string;
}

/** Ordem = ordem de apresentação. */
export const projects: Project[] = [
  {
    slug: "kutala",
    name: "Kutala",
    year: 2026,
    tag: { pt: "Cliente", en: "Client" },
    kind: { pt: "Plataforma web · ESPAES", en: "Web platform · ESPAES" },
    role: { pt: "Desenho e dev ponta a ponta", en: "End-to-end design and dev" },
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL", "Odoo"],
    url: "https://kutala.espaes.com",
    desc: {
      pt: "Plataforma de inspeções operacionais em produção: checklists, locais, provas fotográficas, assinaturas, conformidade e tickets sincronizados com o Odoo.",
      en: "Operational inspections platform in production: checklists, sites, photo evidence, signatures, compliance and tickets synced with Odoo.",
    },
  },
  {
    slug: "faturacao-eletronica",
    name: "Faturação eletrónica",
    year: 2026,
    tag: { pt: "Produto", en: "Product" },
    kind: { pt: "Software de gestão · Illustra", en: "Business software · Illustra" },
    role: { pt: "Produto e desenvolvimento", en: "Product and development" },
    stack: ["Odoo 19", "Python", "Localização fiscal AO"],
    url: null,
    desc: {
      pt: "Software de faturação em Odoo 19 para minimercados e pequenos negócios em Angola, em processo de homologação na AGT.",
      en: "Invoicing software on Odoo 19 for convenience stores and small businesses in Angola, currently going through AGT certification.",
    },
  },
  {
    slug: "shopping-fortaleza",
    name: "Shopping Fortaleza",
    year: 2026,
    tag: { pt: "Cliente", en: "Client" },
    kind: {
      pt: "App mobile + web · centro comercial",
      en: "Mobile app + web · shopping mall",
    },
    role: { pt: "Dev da app mobile e da web", en: "Mobile app and web dev" },
    stack: ["TODO"],
    url: "https://apps.apple.com/app/app-shopping-fortaleza/id6838790728",
    cta: { pt: "Ver na App Store ↗", en: "View on the App Store ↗" },
    desc: {
      pt: "App de fidelização do Shopping Fortaleza, em Luanda: pontos por fatura, recompensas, lojas, eventos e mapa interativo. Desenvolvi a app mobile e toda a parte web.",
      en: "Loyalty app for Shopping Fortaleza in Luanda: points per receipt, rewards, stores, events and an interactive map. I built the mobile app and the entire web side.",
    },
    team: [
      {
        name: "Adilson Fernandes",
        role: { pt: "Design", en: "Design" },
        handle: "@adilson.psd",
        url: "https://instagram.com/adilson.psd",
      },
      {
        name: "Garciano Garcia",
        role: { pt: "Backend", en: "Backend" },
        handle: "@garciano.dev",
        url: "https://instagram.com/garciano.dev",
      },
    ],
  },
  {
    slug: "illustra",
    name: "Illustra",
    year: 2024,
    tag: { pt: "Estúdio", en: "Studio" },
    kind: { pt: "Estúdio de produtos digitais", en: "Digital product studio" },
    role: { pt: "Fundador e dev", en: "Founder and dev" },
    stack: ["Next.js", "TypeScript", "Tailwind"],
    url: "https://illustra.site",
    desc: {
      pt: "O meu estúdio: sites, apps e produtos digitais para startups e organizações, do conceito ao lançamento.",
      en: "My studio: websites, apps and digital products for startups and organisations, from concept to launch.",
    },
  },
  {
    slug: "jogastop",
    name: "Jogastop",
    year: 2026,
    tag: { pt: "Pessoal", en: "Personal" },
    kind: { pt: "Web app", en: "Web app" },
    role: { pt: "Conceito + dev", en: "Concept + dev" },
    stack: ["TODO"],
    url: null,
    legacyId: "sGKd9KxTO96YWXrrd0Pe",
    desc: {
      pt: "O jogo Stop como web app — salas, categorias e pontuação.",
      en: "The Stop word game as a web app — rooms, categories and scoring.",
    },
  },
  {
    slug: "resto",
    name: "Resto",
    year: 2025,
    tag: { pt: "Pessoal", en: "Personal" },
    kind: { pt: "Site", en: "Website" },
    role: { pt: "Conceito + dev", en: "Concept + dev" },
    stack: ["TODO"],
    url: null,
    legacyId: "6PwfsjsFda7ov256pJJf",
    desc: {
      pt: "Site de restaurante — menu, ambiente e pedido de reserva.",
      en: "Restaurant website — menu, atmosphere and booking enquiry.",
    },
  },
  {
    slug: "natura-lovers",
    name: "Natura Lovers",
    year: 2023,
    tag: { pt: "Pessoal", en: "Personal" },
    kind: { pt: "Landing page", en: "Landing page" },
    role: { pt: "Conceito + dev", en: "Concept + dev" },
    stack: ["TODO"],
    url: null,
    legacyId: "vpbZOSmseBEewKmmmOAG",
    desc: {
      pt: "Cosmética natural — produto, história da marca e FAQ.",
      en: "Natural cosmetics — product, brand story and FAQ.",
    },
  },
];

export const getProjectBySlug = (slug: string) =>
  projects.find((project) => project.slug === slug);

/** Para redirecionar os URLs antigos (/projects/{idFirestore}). */
export const legacyRedirects = projects
  .filter((project) => project.legacyId)
  .map((project) => ({ from: project.legacyId!, to: project.slug }));

/** Projeto destacado no cartão "A construir agora". */
export const buildingNowSlug = "faturacao-eletronica";
