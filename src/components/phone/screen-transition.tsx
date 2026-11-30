"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Área com scroll do ecrã. Em cada mudança de rota volta ao topo e
 * aplica um fade/slide de ~200ms (desligado com prefers-reduced-motion).
 */
export function ScreenScroller({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mantém âncoras (#orcamento) a funcionar.
    if (!window.location.hash) ref.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div
      ref={ref}
      id="main-content"
      tabIndex={-1}
      className="app-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2 outline-none"
    >
      <main key={pathname} className="app-screen-enter">
        {children}
      </main>
    </div>
  );
}
