import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname, type Locale } from "@/i18n/routing";

type Href = Parameters<typeof getPathname>[0]["href"];

/** Caminho público localizado (/sobre, /en/about). */
export const localizedPath = (locale: string, href: Href) =>
  getPathname({ locale: locale as Locale, href });

/** canonical + hreflang (x-default → PT). */
export const alternatesFor = (locale: string, href: Href) => ({
  canonical: localizedPath(locale, href),
  languages: {
    ...Object.fromEntries(
      routing.locales.map((l) => [l === "pt" ? "pt-AO" : "en", localizedPath(l, href)]),
    ),
    "x-default": localizedPath(routing.defaultLocale, href),
  },
});

type Page = "home" | "projects" | "services" | "about" | "setup" | "contact" | "shop" | "versions" | "now";
const HREF: Record<Page, Exclude<AppPathname, "/projects/[slug]">> = {
  home: "/",
  projects: "/projects",
  services: "/services",
  about: "/about",
  setup: "/setup",
  contact: "/contact",
  shop: "/shop",
  versions: "/versions",
  now: "/now",
};

export async function pageMetadata(locale: string, page: Page): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "SEO" });
  const title = `${t(`${page}Title`)} | Antonewton Quima`;
  const description = t(`${page}Description`);
  const path = localizedPath(locale, HREF[page]);

  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(locale, HREF[page]),
    // Imagens geradas em src/app/[locale]/opengraph-image.tsx / twitter-image.tsx
    // (caminho interno /{locale}/…, fora do middleware).
    openGraph: {
      images: [
        { url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: "Antonewton Quima — Web & Odoo" },
      ],
      title,
      description,
      type: "website",
      url: path,
      locale: locale === "pt" ? "pt_AO" : "en_US",
      alternateLocale: locale === "pt" ? "en_US" : "pt_AO",
      siteName: "Antonewton Quima",
    },
    twitter: {
      card: "summary_large_image",
      images: [`/${locale}/twitter-image`],
      title,
      description,
    },
  };
}
