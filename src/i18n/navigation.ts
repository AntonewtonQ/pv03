import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Wrappers de navegação do Next.js que conhecem os caminhos localizados.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
