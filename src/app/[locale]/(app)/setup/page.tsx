import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScreenTitle } from "@/components/screens/ui";
import { pageMetadata } from "@/lib/page-metadata";

const STACK = [
  "Python",
  "Odoo 15–19",
  "Node.js",
  "Express",
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind",
  "PostgreSQL",
  "Drizzle",
  "Docker",
  "Nginx",
  "GitHub Actions",
  "Vercel",
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "setup");
}

export default async function SetupScreen({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("App.setup");

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <h2 className="sr-only">{t("stack")}</h2>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {STACK.map((item) => (
          <li key={item} className="rounded-full bg-ui-surface px-3 py-1.5 text-xs">
            {item}
          </li>
        ))}
      </ul>
      {/* TODO: máquina, editor e ferramentas do dia a dia. */}
      <p className="m-0 text-xs leading-[18px] text-ui-muted">{t("todo")}</p>
    </div>
  );
}
