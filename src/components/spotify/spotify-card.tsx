"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/phone/icons";
import { Equalizer } from "./equalizer";
import { formatAgo, formatDuration } from "./format";
import { useSpotify } from "./use-spotify";

/** Cartão "A ouvir agora" / "Última ouvida" no ecrã Início. */
export function SpotifyCard() {
  const t = useTranslations("App.spotify");
  const locale = useLocale();
  const { track, fetchedAt } = useSpotify();
  const [now, setNow] = useState(() => Date.now());

  const playing = Boolean(track?.isPlaying);
  useEffect(() => {
    // Avança a barra de progresso entre pedidos; o "há X min" a cada 30s.
    const id = window.setInterval(() => setNow(Date.now()), playing ? 1000 : 30_000);
    return () => window.clearInterval(id);
  }, [playing]);

  if (!track) return null;

  const duration = track.durationMs ?? 0;
  const progress =
    playing && track.progressMs != null && duration
      ? Math.min(duration, track.progressMs + Math.max(0, now - fetchedAt))
      : null;

  return (
    <a
      href={track.songUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("open", { title: track.title, artist: track.artist })}
      className="app-row flex items-center gap-3.5 rounded-[20px] bg-ui-surface p-3"
    >
      <span className="relative h-[60px] w-[60px] flex-none overflow-hidden rounded-xl bg-ui-bg">
        {track.albumImageUrl ? (
          <Image
            src={track.albumImageUrl}
            alt=""
            fill
            sizes="60px"
            className="object-cover"
          />
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="app-caption flex items-center gap-2">
          {playing ? <Equalizer /> : <Icon name="clock" size={12} strokeWidth={2} />}
          {playing
            ? t("playing")
            : t("lastPlayed", {
                ago: track.playedAt ? formatAgo(track.playedAt, locale, t("justNow")) : t("justNow"),
              })}
        </span>
        <span className="truncate font-medium">{track.title}</span>
        <span className="truncate text-xs leading-[18px] text-ui-muted">
          {track.artist}
          {track.album ? ` · ${track.album}` : ""}
        </span>
        {progress != null ? (
          <span className="mt-1.5 flex items-center gap-2 text-[10px] leading-3 text-ui-muted">
            <span>{formatDuration(progress)}</span>
            <span
              role="progressbar"
              aria-label={t("progress")}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration / 1000)}
              aria-valuenow={Math.round(progress / 1000)}
              className="h-[3px] flex-1 overflow-hidden rounded-sm bg-ui-line"
            >
              <span
                className="block h-full bg-ui-fg"
                style={{ width: `${(progress / duration) * 100}%` }}
              />
            </span>
            <span>{formatDuration(duration)}</span>
          </span>
        ) : null}
      </span>
    </a>
  );
}
