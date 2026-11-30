"use client";

import { useTranslations } from "next-intl";
import { Equalizer } from "./equalizer";
import { useSpotify } from "./use-spotify";

/** Linha compacta da coluna esquerda (desktop). */
export function SpotifyLine() {
  const t = useTranslations("App.spotify");
  const { track } = useSpotify();
  if (!track) return null;

  return (
    <a
      href={track.songUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("open", { title: track.title, artist: track.artist })}
      className="inline-flex min-h-11 items-center gap-2.5 self-start text-xs leading-[18px] text-ui-muted transition-opacity hover:opacity-70"
    >
      {track.isPlaying ? <Equalizer /> : null}
      <span>
        {track.isPlaying ? t("shortPlaying") : t("shortLast")}{" "}
        <span className="text-ui-fg">{track.title}</span> — {track.artist}
      </span>
    </a>
  );
}
