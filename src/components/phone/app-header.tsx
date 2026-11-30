"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import { Icon } from "./icons";
import { backFor } from "./nav-state";
import { ThemeToggle } from "./theme";

export function AppHeader() {
  const t = useTranslations("App");
  const locale = useLocale();
  const pathname = usePathname() as AppPathname;
  const params = useParams<{ slug?: string }>();
  const back = backFor(pathname);
  const other = locale === "pt" ? "en" : "pt";

  // Mesmo ecrã, outro idioma.
  const sameScreen =
    pathname === "/projects/[slug]"
      ? { pathname: "/projects/[slug]" as const, params: { slug: params.slug ?? "" } }
      : (pathname as Exclude<AppPathname, "/projects/[slug]">);

  return (
    <header className="flex min-h-[44px] flex-none items-center justify-between px-5 pb-2 pt-5">
      {back ? (
        <Link
          href={back}
          className="-ml-2 inline-flex h-11 items-center gap-1 px-2 text-ui-fg"
        >
          <Icon name="chevronLeft" size={18} />
          {back === "/projects" ? t("tabs.projects") : t("tabs.home")}
        </Link>
      ) : (
        <span
          role="img"
          aria-label={t("header.avatar")}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-ui-surface text-xs font-semibold"
        >
          AQ
        </span>
      )}

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Link
          href={sameScreen}
          locale={other}
          aria-label={t("header.switchLanguage")}
          className="inline-flex h-11 items-center px-1 text-xs text-ui-muted"
        >
          <span className={locale === "pt" ? "font-medium text-ui-fg" : ""}>
            PT
          </span>
          <span aria-hidden="true">&nbsp;/&nbsp;</span>
          <span className={locale === "en" ? "font-medium text-ui-fg" : ""}>
            EN
          </span>
        </Link>
      </div>
    </header>
  );
}
