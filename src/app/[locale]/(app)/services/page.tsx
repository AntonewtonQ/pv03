import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScreenTitle } from "@/components/screens/ui";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "services");
}

export default async function ServicesScreen({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("App.services");
  const items = t.raw("items") as { title: string; desc: string }[];

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {items.map((item, index) => (
          <li key={item.title} className="flex flex-col gap-1.5 rounded-[20px] bg-ui-surface p-4">
            <span className="text-xs text-ui-muted" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2 className="m-0 text-sm font-medium">{item.title}</h2>
            <p className="m-0 text-xs leading-[18px] text-ui-muted">{item.desc}</p>
          </li>
        ))}
      </ol>
      <p className="m-0 text-xs leading-[18px] text-ui-muted">{t("process")}</p>
    </div>
  );
}
