import { getTranslations, setRequestLocale } from "next-intl/server";
import { Group, ScreenTitle } from "@/components/screens/ui";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "versions");
}

/** Mais recente primeiro. */
const VERSIONS = ["four", "three"] as const;

export default async function VersionsPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("Version");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 pt-2">
        <ScreenTitle>{t("eyebrow")}</ScreenTitle>
        <p className="m-0 text-ui-muted">{t("description")}</p>
      </div>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {VERSIONS.map((version) => (
          <li key={version}>
            <Group className="gap-1 p-4">
              <span className="app-caption">{t(`version.${version}.date`)}</span>
              <h2 className="m-0 text-sm font-medium">{t(`version.${version}.title`)}</h2>
              <p className="m-0 text-ui-muted">{t(`version.${version}.description`)}</p>
            </Group>
          </li>
        ))}
      </ol>
    </div>
  );
}
