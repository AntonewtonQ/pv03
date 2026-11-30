import { getTranslations, setRequestLocale } from "next-intl/server";
import { Group, ScreenTitle } from "@/components/screens/ui";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "about");
}

export default async function AboutScreen({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("App.about");
  const jobs = t.raw("jobs") as { org: string; role: string; when: string }[];

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <p className="m-0">{t("bio")}</p>
      <p className="m-0 text-xs leading-[18px] text-ui-muted">{t("note")}</p>
      <h2 className="sr-only">{t("experience")}</h2>
      <Group inset>
        <ul className="m-0 list-none p-0">
          {jobs.map((job, index) => (
            <li
              key={job.org}
              className={`flex justify-between gap-3 py-3.5 ${
                index < jobs.length - 1 ? "border-b border-ui-line" : ""
              }`}
            >
              <span className="flex flex-col">
                <span className="font-medium">{job.org}</span>
                <span className="text-xs text-ui-muted">{job.role}</span>
              </span>
              <span className="flex-none text-xs text-ui-muted">{job.when}</span>
            </li>
          ))}
        </ul>
      </Group>
    </div>
  );
}
