/**
 * Atividade GitHub (GraphQL). GITHUB_TOKEN só no servidor
 * (fine-grained, sem permissões extra, chega para dados públicos).
 * Revalida 1×/dia.
 */
const LOGIN = "AntonewtonQ";
const WEEKS = 26;

export type ContributionLevel =
  | "NONE"
  | "FIRST_QUARTILE"
  | "SECOND_QUARTILE"
  | "THIRD_QUARTILE"
  | "FOURTH_QUARTILE";

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface GithubActivity {
  year: number;
  /** Total desde 1 de janeiro do ano corrente. */
  yearTotal: number;
  /** Últimas 26 semanas, cada uma com até 7 dias (domingo → sábado). */
  weeks: ContributionDay[][];
}

const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    year: contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions }
    }
    recent: contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

interface Response {
  data?: {
    user: {
      year: { contributionCalendar: { totalContributions: number } };
      recent: {
        contributionCalendar: {
          weeks: {
            contributionDays: {
              date: string;
              contributionCount: number;
              contributionLevel: ContributionLevel;
            }[];
          }[];
        };
      };
    } | null;
  };
}

export async function getGithubActivity(): Promise<GithubActivity | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;

  const now = new Date();
  const year = now.getUTCFullYear();

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: {
          login: LOGIN,
          from: `${year}-01-01T00:00:00Z`,
          to: now.toISOString(),
        },
      }),
      next: { revalidate: 86_400, tags: ["github-activity"] },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const json = (await response.json()) as Response;
    const user = json.data?.user;
    if (!user) return null;

    return {
      year,
      yearTotal: user.year.contributionCalendar.totalContributions,
      weeks: user.recent.contributionCalendar.weeks.slice(-WEEKS).map((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: day.contributionLevel,
        })),
      ),
    };
  } catch {
    return null;
  }
}
