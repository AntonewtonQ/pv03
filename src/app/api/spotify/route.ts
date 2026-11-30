import { NextResponse } from "next/server";
import { getSpotifyTrack, isSpotifyConfigured } from "@/lib/spotify";

export const dynamic = "force-dynamic";

/**
 * Devolve só { isPlaying, title, artist, album, albumImageUrl, songUrl,
 * progressMs, durationMs, playedAt } — ou 503 (o cartão esconde-se).
 */
export async function GET() {
  if (!isSpotifyConfigured()) {
    return NextResponse.json(null, { status: 503 });
  }
  try {
    const track = await getSpotifyTrack();
    return NextResponse.json(track, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=30",
      },
    });
  } catch (error) {
    console.error("[spotify]", error instanceof Error ? error.message : error);
    return NextResponse.json(null, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
