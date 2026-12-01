"use client";

import { doc, getDoc } from "firebase/firestore";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { emptyNowContent, toNowContent, type NowContent } from "@/lib/now";
import { Group, InfoRow, Section } from "./ui";

const splitLines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** Conteúdo editado no Admin (Firestore `now/current`). */
export function NowScreen() {
  const t = useTranslations("Now");
  const locale = useLocale();
  const [content, setContent] = useState<NowContent>(emptyNowContent);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    getDoc(doc(db, "now", "current"))
      .then((snapshot) => {
        setContent(snapshot.exists() ? toNowContent(snapshot.data()) : emptyNowContent);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  const hasContent = Object.values(content).some(Boolean);
  const sections = [
    { title: t("focus"), lines: splitLines(content.focus) },
    { title: t("building"), lines: splitLines(content.building) },
    { title: t("learning"), lines: splitLines(content.learning) },
  ];
  const updated = content.updatedAt
    ? new Intl.DateTimeFormat(locale === "pt" ? "pt-AO" : "en-GB", { dateStyle: "medium" }).format(
        new Date(content.updatedAt),
      )
    : null;
  const projectName = content.projectName || t("currentProjectFallback");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 pt-2">
        <h1 className="app-title m-0 text-4xl leading-10">{t("eyebrow")}</h1>
        <p className="m-0 font-medium">{content.headline || t("title")}</p>
        <p className="m-0 text-ui-muted">{content.summary || t("subtitle")}</p>
      </div>

      {status === "loading" ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label={t("loading")}>
          <div className="h-[150px] rounded-[20px] bg-ui-surface motion-safe:animate-pulse" />
          <div className="h-[120px] rounded-[20px] bg-ui-surface motion-safe:animate-pulse" />
        </div>
      ) : null}

      {status === "error" ? <p className="m-0 text-ui-muted">{t("error")}</p> : null}
      {status === "ready" && !hasContent ? <p className="m-0 text-ui-muted">{t("empty")}</p> : null}

      {status === "ready" && hasContent ? (
        <>
          <Group inset>
            <dl className="m-0">
              <InfoRow label={t("availability")}>
                {content.availability ? (
                  <span
                    className="mb-0.5 mr-2 inline-block h-1.5 w-1.5 rounded-full bg-ui-accent align-middle"
                    aria-hidden="true"
                  />
                ) : null}
                {content.availability || t("notInformed")}
              </InfoRow>
              <InfoRow label={t("location")}>{content.location || t("notInformed")}</InfoRow>
              <InfoRow label={t("updated")} last>
                {updated ?? t("notInformed")}
              </InfoRow>
            </dl>
          </Group>

          {sections.map((section) => (
            <Section key={section.title} title={section.title}>
              <Group inset>
                {section.lines.length > 0 ? (
                  <ul className="m-0 list-none p-0">
                    {section.lines.map((line, index) => (
                      <li
                        key={`${index}-${line}`}
                        className={`py-3 ${index < section.lines.length - 1 ? "border-b border-ui-line" : ""}`}
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 py-3 text-ui-muted">{t("notInformed")}</p>
                )}
              </Group>
            </Section>
          ))}

          {content.projectLink || content.projectCover ? (
            <Section title={t("currentProject")}>
              <div className="flex flex-col gap-3">
                {content.projectCover ? (
                  // Capa guardada no Admin (domínio arbitrário); sem next/image.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={content.projectCover}
                    alt={projectName}
                    className="aspect-[4/3] w-full rounded-[20px] bg-ui-surface object-cover"
                  />
                ) : null}
                <p className="m-0 font-medium">{projectName}</p>
                {content.projectLink ? (
                  <a
                    href={content.projectLink}
                    target="_blank"
                    rel="noreferrer"
                    className="app-pill"
                  >
                    {t("accessProject")} ↗
                  </a>
                ) : null}
              </div>
            </Section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
