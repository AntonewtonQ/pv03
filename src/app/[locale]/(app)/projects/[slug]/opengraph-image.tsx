import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getResolvedProject } from "@/lib/projects";

export const alt = "Project by Antonewton Quima";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const getSocialCover = async (coverUrl?: string) => {
  if (!coverUrl) {
    return null;
  }

  try {
    const response = await fetch(coverUrl, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return null;
    }

    const source = Buffer.from(await response.arrayBuffer());
    const converted = await sharp(source)
      .resize(620, 562, { fit: "cover" })
      .jpeg({ quality: 86 })
      .toBuffer();

    return `data:image/jpeg;base64,${converted.toString("base64")}`;
  } catch {
    return null;
  }
};

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const project = await getResolvedProject(slug);
  const l = locale === "en" ? "en" : "pt";
  const cover = await getSocialCover(project?.cover ?? undefined);
  const label = project ? `${project.tag[l]} · ${project.year}` : "";
  const fallbackName = l === "pt" ? "Projeto do portfólio" : "Portfolio project";
  const description = project?.desc[l] ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          background: "#1C1917",
          color: "#F5F5F4",
          display: "flex",
          height: "100%",
          width: "100%",
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            borderRight: "1px solid rgba(255,255,255,0.14)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "54px",
            width: "45%",
          }}
        >
          <div
            style={{
              color: "#0071E3",
              display: "flex",
              fontSize: 20,
              textTransform: "uppercase",
            }}
          >
            Antonewton Quima / {label}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 55,
                fontWeight: 800,
                lineHeight: 1.05,
                marginBottom: 24,
              }}
            >
              {project?.name || fallbackName}
            </div>
            <div
              style={{
                color: "#A8A29E",
                fontSize: 22,
                lineHeight: 1.4,
              }}
            >
              {description}
            </div>
          </div>

          <div
            style={{
              alignItems: "center",
              display: "flex",
              fontSize: 20,
              justifyContent: "space-between",
            }}
          >
            <span>{project?.kind[l] ?? ""}</span>
            <span style={{ color: "#0071E3" }}>antonewton.xyz</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            padding: "34px",
            width: "55%",
          }}
        >
          {cover ? (
            <img
              src={cover}
              alt=""
              style={{
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: 8,
                height: "100%",
                objectFit: "cover",
                width: "100%",
              }}
            />
          ) : (
            <div
              style={{
                alignItems: "center",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: 8,
                color: "#0071E3",
                display: "flex",
                fontSize: 60,
                fontWeight: 800,
                height: "100%",
                justifyContent: "center",
                width: "100%",
              }}
            >
              {project?.name ?? "AQ"}
            </div>
          )}
        </div>
      </div>
    ),
    size,
  );
}
