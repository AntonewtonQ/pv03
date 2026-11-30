import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

type Href = Parameters<typeof getPathname>[0]["href"];

const url = (locale: Locale, href: Href) =>
  `${SITE_URL}${getPathname({ locale, href })}`.replace(/\/$/, "") || SITE_URL;

const entry = (
  href: Href,
  priority: number,
  changeFrequency: "weekly" | "monthly",
): MetadataRoute.Sitemap =>
  routing.locales.map((locale) => ({
    url: url(locale, href),
    changeFrequency,
    priority,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l === "pt" ? "pt-AO" : "en", url(l, href)]),
      ),
    },
  }));

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...entry("/", 1, "weekly"),
    ...entry("/projects", 0.9, "monthly"),
    ...projects.flatMap((project) =>
      entry({ pathname: "/projects/[slug]", params: { slug: project.slug } }, 0.8, "monthly"),
    ),
    ...entry("/services", 0.8, "monthly"),
    ...entry("/about", 0.7, "monthly"),
    ...entry("/contact", 0.7, "monthly"),
    ...entry("/setup", 0.5, "monthly"),
    ...entry("/now", 0.5, "weekly"),
    ...entry("/shop", 0.4, "monthly"),
    ...entry("/versions", 0.3, "monthly"),
  ];
}
