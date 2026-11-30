import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactForm from "@/components/forms/ContactForm";
import { Group, ScreenTitle } from "@/components/screens/ui";
import { socialLinks } from "@/constants/navlinks";
import { isContactConfigured } from "@/lib/contact-config";
import { pageMetadata } from "@/lib/page-metadata";

const EMAIL = "antonewtonquima@gmail.com";
const ORDER = ["LinkedIn", "GitHub", "Instagram", "Facebook"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "contact");
}

export default async function ContactScreen({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("App.contact");
  const formEnabled = isContactConfigured();

  const rows = [
    { label: t("email"), href: `mailto:${EMAIL}`, detail: EMAIL, external: false },
    ...[...socialLinks]
      .sort((a, b) => ORDER.indexOf(a.label) - ORDER.indexOf(b.label))
      .map((link) => ({
      label: link.label,
      href: link.href,
      detail: link.label === "GitHub" ? "AntonewtonQ ↗" : "↗",
      external: true,
    })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <p className="m-0 text-ui-muted">{t("subtitle")}</p>

      <h2 className="sr-only">{t("channels")}</h2>
      <Group>
        <ul className="m-0 list-none p-0">
          {rows.map((row, index) => (
            <li key={row.label}>
              <a
                href={row.href}
                {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`app-row flex min-h-[52px] items-center justify-between gap-3 px-4 ${
                  index < rows.length - 1 ? "border-b border-ui-line" : ""
                }`}
              >
                <span>{row.label}</span>
                <span className="min-w-0 truncate text-xs text-ui-muted">
                  {row.detail}
                  {row.external ? <span className="sr-only"> {t("external")}</span> : null}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Group>

      {formEnabled ? (
        <>
          <a href="#orcamento" className="app-pill">
            {t("quote")}
          </a>
          <section id="orcamento" className="flex scroll-mt-4 flex-col gap-3 pt-4">
            <h2 className="app-title m-0 text-2xl leading-8">{t("formTitle")}</h2>
            <ContactForm />
          </section>
        </>
      ) : (
        <div id="orcamento" className="flex flex-col gap-3">
          <p className="m-0 text-xs leading-[18px] text-ui-muted">{t("emailFallback")}</p>
          <a href={`mailto:${EMAIL}`} className="app-pill">
            {t("quote")}
          </a>
        </div>
      )}
    </div>
  );
}
