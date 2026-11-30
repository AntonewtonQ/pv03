"use client";

import { useEffect, useState } from "react";

const format = () => {
  try {
    return new Date().toLocaleTimeString("pt-PT", {
      timeZone: "Africa/Luanda",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "--:--";
  }
};

/** Hora real em Luanda; atualiza a cada 15s. */
export function LuandaClock({ template }: { template: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    setTime(format());
    const id = window.setInterval(() => setTime(format()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time suppressHydrationWarning>
      {template.replace("{time}", time ?? "--:--")}
    </time>
  );
}
