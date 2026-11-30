import { getTranslations } from "next-intl/server";
import { getGithubActivity, type ContributionLevel } from "@/lib/github";

const OPACITY: Record<ContributionLevel, number> = {
  NONE: 0.1,
  FIRST_QUARTILE: 0.35,
  SECOND_QUARTILE: 0.65,
  THIRD_QUARTILE: 1,
  FOURTH_QUARTILE: 1,
};

/** Grelha 7 × 26 (células 8px, gap 3px). Sem token/erro → não aparece. */
export async function GithubActivityCard() {
  const [activity, t] = await Promise.all([
    getGithubActivity(),
    getTranslations("App.github"),
  ]);
  if (!activity) return null;

  return (
    <section className="flex flex-col gap-3 rounded-[20px] bg-ui-surface p-4">
      <h2 className="app-caption flex justify-between">
        <span>{t("title")}</span>
        <span>{activity.year}</span>
      </h2>
      <div
        role="img"
        aria-label={t("chart")}
        className="grid gap-[3px]"
        style={{
          gridTemplateRows: "repeat(7, 8px)",
          gridAutoFlow: "column",
          gridAutoColumns: "8px",
        }}
      >
        {activity.weeks.map((week, w) =>
          week.map((day, d) => (
            <span
              key={day.date}
              title={`${day.date}: ${day.count}`}
              className="rounded-[2px] bg-ui-accent"
              style={{
                opacity: OPACITY[day.level],
                // A primeira semana pode começar a meio; alinha pelo dia da semana.
                gridRow: w === 0 && d === 0 ? new Date(day.date).getUTCDay() + 1 : undefined,
              }}
            />
          )),
        )}
      </div>
      <p className="text-xs text-ui-muted">
        {t("total", { count: activity.yearTotal, year: activity.year })}
      </p>
    </section>
  );
}
