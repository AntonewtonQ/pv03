import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { projects } from "@/content/projects";
import { SpotifyLine } from "@/components/spotify/spotify-line";
import { AppHeader } from "./app-header";
import { LuandaClock } from "./luanda-clock";
import { ScreenScroller } from "./screen-transition";
import { TabBar } from "./tab-bar";

const EMAIL = "antonewtonquima@gmail.com";

/**
 * Desktop (≥ 860px): página com HUD, linhas cruzadas, colunas laterais e o
 * telemóvel ao centro. Abaixo de 860px a app ocupa o ecrã inteiro.
 */
export async function PhoneStage({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("App");
  const skip = await getTranslations("Menu");

  return (
    <div className="app-root relative flex min-h-[100dvh] flex-col overflow-hidden">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-ui-fg px-4 py-2 text-ui-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        {skip("skip")}
      </a>

      {/* Linhas finas que se cruzam no centro */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-px bg-ui-line min-[860px]:block" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-ui-line min-[860px]:block" />

      <div className="app-caption relative hidden justify-between gap-6 px-8 py-4 min-[860px]:flex">
        <span>{t("hud.brand")}</span>
        <LuandaClock template={t.raw("hud.clock") as string} />
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-ui-accent" aria-hidden="true" />
          {t("hud.status")}
        </span>
        <Link href="/versions" className="transition-opacity hover:opacity-70">
          {t("hud.version")}
        </Link>
      </div>

      <div className="relative flex flex-1 items-center justify-center min-[860px]:gap-12 min-[860px]:px-8 min-[860px]:py-4 min-[1200px]:gap-24">
        {/* Coluna esquerda */}
        <div className="hidden max-w-[320px] flex-[0_1_320px] flex-col gap-5 min-[860px]:flex">
          <span className="app-caption">{t("side.caption")}</span>
          <p className="app-title text-[clamp(40px,5vw,64px)] leading-[0.94] tracking-[-0.035em]">
            Antonewton Quima
          </p>
          <p className="text-ui-muted">{t("side.intro")}</p>
          <a
            href={`mailto:${EMAIL}`}
            className="self-start underline decoration-ui-accent underline-offset-[5px] transition-opacity hover:opacity-70"
          >
            {EMAIL}
          </a>
          <SpotifyLine />
        </div>

        {/* Telemóvel */}
        <div className="h-[100dvh] w-full flex-none min-[860px]:h-[min(800px,calc(100dvh-120px))] min-[860px]:min-h-[620px] min-[860px]:w-[390px] min-[860px]:rounded-[56px] min-[860px]:bg-ui-bezel min-[860px]:p-2.5 min-[860px]:shadow-[0_0_0_1px_var(--ui-line),0_50px_100px_-30px_rgba(0,0,0,0.55)]">
          <div className="flex h-full flex-col overflow-hidden bg-ui-bg min-[860px]:rounded-[46px]">
            <AppHeader />
            <ScreenScroller>{children}</ScreenScroller>
            <TabBar />
          </div>
        </div>

        {/* Coluna direita */}
        <div className="hidden max-w-[320px] flex-[0_1_320px] flex-col gap-3 min-[1200px]:flex">
          <span className="app-caption flex justify-between">
            <span>{t("side.selected")}</span>
            <span>{String(projects.length).padStart(2, "0")}</span>
          </span>
          <ul className="flex flex-col border-t border-ui-line">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link
                  href={{ pathname: "/projects/[slug]", params: { slug: project.slug } }}
                  className="app-row flex min-h-12 items-baseline justify-between gap-3 border-b border-ui-line py-2.5"
                >
                  <span className="app-title text-xl leading-[26px]">{project.name}</span>
                  <span className="flex-none text-xs text-ui-muted">
                    {project.tag[locale]} · {project.year}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <span className="text-xs leading-[18px] text-ui-muted">{t("side.hint")}</span>
        </div>
      </div>

      <div className="app-caption relative hidden justify-between gap-6 px-8 py-4 min-[860px]:flex">
        <span>{t("hud.coords")}</span>
        <span>{t("hud.madeIn")}</span>
        <span>{t("hud.copyright")}</span>
      </div>
    </div>
  );
}
