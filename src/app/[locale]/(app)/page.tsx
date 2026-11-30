import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import { buildingNowSlug, projects } from "@/content/projects";
import { Icon, type IconName } from "@/components/phone/icons";
import { GithubActivityCard } from "@/components/screens/github-activity";
import { Group } from "@/components/screens/ui";
import { SpotifyCard } from "@/components/spotify/spotify-card";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "home");
}

const MENU: { key: string; href: Exclude<AppPathname, "/projects/[slug]">; icon: IconName; badge?: "count" | "soon" }[] = [
  { key: "projects", href: "/projects", icon: "grid", badge: "count" },
  { key: "services", href: "/services", icon: "code" },
  { key: "about", href: "/about", icon: "user" },
  { key: "contact", href: "/contact", icon: "chat" },
  { key: "setup", href: "/setup", icon: "spark" },
  { key: "shop", href: "/shop", icon: "bag", badge: "soon" },
];

export default async function HomeScreen({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("App.home");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 pt-2">
        <span className="text-xs text-ui-muted">{t("kicker")}</span>
        <h1 className="app-title m-0 text-[40px] leading-10">Antonewton Quima</h1>
        <span className="text-xs text-ui-muted">{t("location")}</span>
      </div>

      <Link
        href={{ pathname: "/projects/[slug]", params: { slug: buildingNowSlug } }}
        className="app-row flex flex-col gap-1 rounded-[20px] border border-ui-line bg-ui-surface p-4"
      >
        <span className="app-caption inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-ui-accent" aria-hidden="true" />
          {t("buildingNow")}
        </span>
        <span className="font-medium">{t("buildingTitle")}</span>
      </Link>

      <SpotifyCard />

      <Group>
        <ul className="m-0 list-none p-0">
          {MENU.map((item, index) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className={`app-row flex min-h-[60px] items-center gap-3.5 px-4 py-2.5 ${
                  index < MENU.length - 1 ? "border-b border-ui-line" : ""
                }`}
              >
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[9px] bg-ui-bg">
                  <Icon name={item.icon} />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="font-medium">{t(`menu.${item.key}`)}</span>
                  <span className="text-xs leading-[18px] text-ui-muted">
                    {t(`menu.${item.key}Sub`)}
                  </span>
                </span>
                {item.badge ? (
                  <span className="text-xs text-ui-muted">
                    {item.badge === "count" ? projects.length : t("menu.shopBadge")}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </Group>

      <Suspense fallback={null}>
        <GithubActivityCard />
      </Suspense>

      <Link href={{ pathname: "/contact", hash: "orcamento" }} className="app-pill">
        {t("quote")}
      </Link>
    </div>
  );
}
