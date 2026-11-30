/** Peças partilhadas pelos ecrãs da app. */

export function ScreenTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="app-title m-0 text-4xl leading-10">{children}</h1>;
}

/** Grupo estilo iOS (raio 20, fundo surface). */
export function Group({
  children,
  className = "",
  inset = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** Linhas com padding lateral do grupo (separadores não chegam à borda). */
  inset?: boolean;
}) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[20px] bg-ui-surface ${
        inset ? "px-4" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** Linha "rótulo · valor" (ficha do projeto). */
export function InfoRow({
  label,
  children,
  last = false,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 py-3.5 ${last ? "" : "border-b border-ui-line"}`}
    >
      <dt className="text-ui-muted">{label}</dt>
      <dd className="m-0 text-right">{children}</dd>
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="app-caption m-0">{title}</h2>
      {children}
    </section>
  );
}
