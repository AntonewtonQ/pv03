import type { SpotifyTrack } from "@/components/spotify/types";

/**
 * Spotify Web API — só no servidor. Nenhum token sai daqui.
 * Env: SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN
 * Scopes: user-read-currently-playing user-read-recently-played
 * (ver scripts/spotify-refresh-token.mjs)
 */
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API = "https://api.spotify.com/v1";
const CACHE_MS = 30_000;

interface SpotifyImage {
  url: string;
  width: number | null;
}
interface SpotifyTrackObject {
  name: string;
  duration_ms: number;
  external_urls?: { spotify?: string };
  artists?: { name: string }[];
  album?: { name: string; images?: SpotifyImage[] };
}

let accessToken: { value: string; expiresAt: number } | null = null;
let cached: { value: SpotifyTrack | null; expiresAt: number } | null = null;
let pending: Promise<SpotifyTrack | null> | null = null;

export const isSpotifyConfigured = () =>
  Boolean(
    process.env.SPOTIFY_CLIENT_ID &&
      process.env.SPOTIFY_CLIENT_SECRET &&
      process.env.SPOTIFY_REFRESH_TOKEN,
  );

async function getAccessToken() {
  if (accessToken && accessToken.expiresAt > Date.now() + 60_000) {
    return accessToken.value;
  }
  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`,
  ).toString("base64");
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN!,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`spotify token ${response.status}`);
  const data = (await response.json()) as { access_token: string; expires_in: number };
  accessToken = {
    value: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return accessToken.value;
}

const spotifyGet = async (path: string, token: string) =>
  fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

const pickImage = (images: SpotifyImage[] = []) =>
  // A mais pequena com ≥ 120px (60px @2x); senão a primeira.
  [...images]
    .filter((image) => (image.width ?? 0) >= 120)
    .sort((a, b) => (a.width ?? 0) - (b.width ?? 0))[0]?.url ??
  images[0]?.url ??
  null;

const toTrack = (
  item: SpotifyTrackObject,
  extra: Pick<SpotifyTrack, "isPlaying" | "progressMs" | "playedAt">,
): SpotifyTrack => ({
  ...extra,
  title: item.name,
  artist: (item.artists ?? []).map((artist) => artist.name).join(", "),
  album: item.album?.name ?? "",
  albumImageUrl: pickImage(item.album?.images),
  songUrl: item.external_urls?.spotify ?? "https://open.spotify.com",
  durationMs: item.duration_ms ?? null,
});

async function fetchTrack(): Promise<SpotifyTrack | null> {
  const token = await getAccessToken();

  const current = await spotifyGet("/me/player/currently-playing", token);
  if (current.status === 200) {
    const data = (await current.json()) as {
      is_playing: boolean;
      progress_ms: number | null;
      currently_playing_type?: string;
      item: SpotifyTrackObject | null;
    };
    // Só músicas (anúncios/podcasts → cai para "última ouvida").
    if (data.is_playing && data.item && data.currently_playing_type !== "episode") {
      return toTrack(data.item, {
        isPlaying: true,
        progressMs: data.progress_ms ?? null,
        playedAt: null,
      });
    }
  } else if (current.status !== 204) {
    throw new Error(`spotify currently-playing ${current.status}`);
  }

  const recent = await spotifyGet("/me/player/recently-played?limit=1", token);
  if (!recent.ok) throw new Error(`spotify recently-played ${recent.status}`);
  const data = (await recent.json()) as {
    items?: { track: SpotifyTrackObject; played_at: string }[];
  };
  const last = data.items?.[0];
  return last
    ? toTrack(last.track, { isPlaying: false, progressMs: null, playedAt: last.played_at })
    : null;
}

/** Cache em memória de ~30s + deduplicação de pedidos simultâneos. */
export async function getSpotifyTrack(): Promise<SpotifyTrack | null> {
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  pending ??= fetchTrack()
    .then((value) => {
      cached = { value, expiresAt: Date.now() + CACHE_MS };
      return value;
    })
    .catch((error) => {
      // Falhas também ficam em cache 30s para não martelar a API.
      cached = { value: null, expiresAt: Date.now() + CACHE_MS };
      throw error;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
