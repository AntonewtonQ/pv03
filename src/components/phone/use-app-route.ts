"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import type { AppPathname } from "@/i18n/routing";

/**
 * Ecrã atual como caminho interno (chave de `pathnames`), a partir dos
 * segmentos abaixo de (app)/layout. Igual no servidor e no cliente — ao
 * contrário de `usePathname`, que vê o URL localizado.
 */
export function useAppRoute(): { pathname: AppPathname; slug?: string } {
  const segments = useSelectedLayoutSegments().filter(
    (segment) => !segment.startsWith("("),
  );
  if (segments[0] === "projects" && segments[1]) {
    return { pathname: "/projects/[slug]", slug: segments[1] };
  }
  return { pathname: (segments[0] ? `/${segments[0]}` : "/") as AppPathname };
}
