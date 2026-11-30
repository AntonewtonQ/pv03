export interface SpotifyTrack {
  isPlaying: boolean;
  title: string;
  artist: string;
  album: string;
  albumImageUrl: string | null;
  songUrl: string;
  progressMs: number | null;
  durationMs: number | null;
  /** ISO; só quando `isPlaying` é falso (última ouvida). */
  playedAt: string | null;
}
