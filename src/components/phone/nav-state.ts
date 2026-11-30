
export type TabId = "home" | "projects" | "about" | "contact";

/** Aba ativa por ecrã: serviços e setup → Início; projeto → Projetos. */
export const tabFor = (pathname: string): TabId => {
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname === "/about") return "about";
  if (pathname === "/contact") return "contact";
  return "home";
};

/** Para onde vai o botão "voltar". */
export const backFor = (pathname: string): "/" | "/projects" | null => {
  if (pathname === "/") return null;
  if (pathname === "/projects/[slug]") return "/projects";
  return "/";
};
