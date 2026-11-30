import { cache } from "react";
import { projects, type Project } from "@/content/projects";
import { getProjectsResult } from "./projects-server";

export interface ResolvedProject extends Project {
  /** Capa (Vercel Blob, gerida no Admin) ou `null` → placeholder. */
  cover: string | null;
  /** Link público final (do ficheiro de conteúdo ou do Firestore). */
  href: string | null;
}

/**
 * Junta os dados estáticos (src/content/projects.ts) com a capa e o link
 * que já existiam no Firestore para os projetos antigos.
 * Se o Firestore falhar, devolve os projetos sem capa — nunca falha.
 */
export const getResolvedProjects = cache(async (): Promise<ResolvedProject[]> => {
  const { projects: remote } = await getProjectsResult();
  const byId = new Map(remote.map((project) => [project.id, project]));

  return projects.map((project) => {
    const legacy = project.legacyId ? byId.get(project.legacyId) : undefined;
    return {
      ...project,
      // TODO: capas para Kutala, Faturação eletrónica, Shopping Fortaleza e Illustra.
      cover: legacy?.cover || null,
      href: project.url ?? (legacy?.link || null),
    };
  });
});

export const getResolvedProject = async (slug: string) =>
  (await getResolvedProjects()).find((project) => project.slug === slug);
