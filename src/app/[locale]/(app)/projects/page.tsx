import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ProjectCoverImage } from "@/components/screens/project-cover";
import { ScreenTitle } from "@/components/screens/ui";
import { pageMetadata } from "@/lib/page-metadata";
import { getResolvedProjects } from "@/lib/projects";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "projects");
}

export default async function ProjectsScreen({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const [t, projects] = await Promise.all([getTranslations("App.projects"), getResolvedProjects()]);

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {projects.map((project, index) => (
          <li key={project.slug}>
            <Link
              href={{ pathname: "/projects/[slug]", params: { slug: project.slug } }}
              className="app-row flex flex-col gap-2.5 rounded-[22px] bg-ui-surface p-2.5"
            >
              <ProjectCoverImage
                src={project.cover}
                name={project.name}
                placeholder={t("cover", { name: project.name })}
                className="h-[150px] rounded-[14px] bg-ui-bg"
                sizes="(max-width: 860px) 100vw, 350px"
                priority={index < 2}
              />
              <span className="flex items-baseline justify-between gap-3 px-1.5">
                <span className="app-title text-[22px] leading-7">{project.name}</span>
                <span className="flex-none text-xs text-ui-muted">
                  {t("meta", { tag: project.tag[locale], year: project.year })}
                </span>
              </span>
              <span className="px-1.5 pb-1.5 text-xs leading-[18px] text-ui-muted">
                {project.desc[locale]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
