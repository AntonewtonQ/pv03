import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { projects } from "@/content/projects";
import { ProjectCoverImage } from "@/components/screens/project-cover";
import { Group, InfoRow, Section } from "@/components/screens/ui";
import { alternatesFor, localizedPath } from "@/lib/page-metadata";
import { getResolvedProject } from "@/lib/projects";
import { absoluteUrl } from "@/lib/site";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getResolvedProject(slug);
  if (!project) return { title: "404", robots: { index: false } };

  const l = locale as Locale;
  const href = { pathname: "/projects/[slug]" as const, params: { slug } };
  const title = `${project.name} | Antonewton Quima`;
  const description = project.desc[l];

  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(locale, href),
    openGraph: {
      type: "article",
      title,
      description,
      url: localizedPath(locale, href),
      siteName: "Antonewton Quima",
      locale: l === "pt" ? "pt_AO" : "en_US",
      // Imagem: opengraph-image.tsx / twitter-image.tsx (injetadas pelo Next).
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ProjectScreen({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);
  const [project, t, tp] = await Promise.all([
    getResolvedProject(slug),
    getTranslations("App.project"),
    getTranslations("App.projects"),
  ]);
  if (!project) notFound();

  const stack = project.stack.filter((item) => item !== "TODO");
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.desc[locale],
    dateCreated: String(project.year),
    image: project.cover ?? undefined,
    url: absoluteUrl(localizedPath(locale, { pathname: "/projects/[slug]", params: { slug } })),
    sameAs: project.href ?? undefined,
    keywords: stack.join(", ") || undefined,
    author: { "@type": "Person", name: "Antonewton Quima", url: absoluteUrl("/") },
  };

  return (
    <article className="flex flex-col gap-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectCoverImage
        src={project.cover}
        name={project.name}
        placeholder={tp("cover", { name: project.name })}
        className="h-[220px] rounded-[20px] bg-ui-surface"
        sizes="(max-width: 860px) 100vw, 350px"
        priority
      />
      <h1 className="app-title m-0 text-4xl leading-10">{project.name}</h1>
      <p className="m-0 text-ui-muted">{project.desc[locale]}</p>

      <Group inset>
        <dl className="m-0">
          <InfoRow label={project.tag[locale]}>{project.year}</InfoRow>
          <InfoRow label={t("role")}>{project.role[locale]}</InfoRow>
          <InfoRow label={t("kind")} last={!stack.length}>
            {project.kind[locale]}
          </InfoRow>
          {stack.length ? (
            <InfoRow label={t("stack")} last>
              <span className="text-xs">{stack.join(" · ")}</span>
            </InfoRow>
          ) : null}
        </dl>
      </Group>

      {project.team?.length ? (
        <Section title={t("team")}>
          <Group>
            <ul className="m-0 list-none p-0">
              {project.team.map((member, index) => (
                <li key={member.handle}>
                  <a
                    href={member.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`app-row flex min-h-14 items-center justify-between gap-3 px-4 py-2 ${
                      index < project.team!.length - 1 ? "border-b border-ui-line" : ""
                    }`}
                  >
                    <span className="flex flex-col">
                      <span className="font-medium">{member.name}</span>
                      <span className="text-xs leading-[18px] text-ui-muted">
                        {member.role[locale]}
                      </span>
                    </span>
                    <span className="text-xs text-ui-muted">{member.handle} ↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Group>
        </Section>
      ) : null}

      {project.href ? (
        <a href={project.href} target="_blank" rel="noopener noreferrer" className="app-pill">
          {project.cta?.[locale] ?? t("open")}
        </a>
      ) : (
        <Link href={{ pathname: "/contact", hash: "orcamento" }} className="app-pill">
          {t("talk")}
        </Link>
      )}
    </article>
  );
}
