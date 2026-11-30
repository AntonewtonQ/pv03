import { IBM_Plex_Mono, Jost } from "next/font/google";

/** Fonte de todo o site (corpo, legendas, HUD). */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex-mono",
});

/**
 * Fonte de destaque (nome, títulos grandes, nomes de projeto).
 *
 * TODO: substituir por Norton Futuramic quando o ficheiro existir:
 *   import localFont from "next/font/local";
 *   export const display = localFont({
 *     src: "./fonts/NortonFuturamic-Bold.woff2",
 *     weight: "700",
 *     display: "swap",
 *     variable: "--font-display",
 *   });
 * Os componentes só usam `var(--font-display)` (classe `font-display` / `.app-title`),
 * por isso não é preciso mexer em mais nada.
 */
export const display = Jost({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-display",
});
