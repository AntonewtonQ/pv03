"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import { Icon, type IconName } from "./icons";
import { tabFor, type TabId } from "./nav-state";
import { useAppRoute } from "./use-app-route";

const TABS: { id: TabId; href: AppPathname; icon: IconName }[] = [
  { id: "home", href: "/", icon: "home" },
  { id: "projects", href: "/projects", icon: "grid" },
  { id: "about", href: "/about", icon: "user" },
  { id: "contact", href: "/contact", icon: "chat" },
];

export function TabBar() {
  const t = useTranslations("App.tabs");
  const active = tabFor(useAppRoute().pathname);

  return (
    <nav
      aria-label={t("label")}
      className="grid flex-none grid-cols-4 border-t border-ui-line bg-ui-bg px-3 pb-[max(18px,env(safe-area-inset-bottom))] pt-1.5"
    >
      {TABS.map((tab) => {
        const current = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href as "/"}
            aria-current={current ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] leading-[14px] transition-colors ${
              current ? "text-ui-fg" : "text-ui-muted hover:text-ui-fg"
            }`}
          >
            <Icon name={tab.icon} size={22} />
            {t(tab.id)}
          </Link>
        );
      })}
    </nav>
  );
}
