"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "./ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { AppPathname } from "@/i18n/routing";

type LanguageSwitchProps = {
  className?: string;
};

const LanguageSwitch = ({ className }: LanguageSwitchProps) => {
  const locale = useLocale();
  const t = useTranslations("Menu");
  // Esta barra só existe nas páginas antigas (sem parâmetros dinâmicos).
  const pathname = usePathname() as Exclude<AppPathname, "/projects/[slug]">;
  const router = useRouter();
  const nextLocale = locale === "en" ? "pt" : "en";

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => router.push(pathname, { locale: nextLocale })}
      className={cn(
        "h-9 border border-white/10 bg-white/[0.03] px-3 text-xs uppercase text-zinc-300 hover:bg-white/10 hover:text-white",
        className
      )}
      aria-label={t("switchLanguage", { language: nextLocale.toUpperCase() })}
    >
      <Languages />
      {nextLocale}
    </Button>
  );
};

export default LanguageSwitch;
