"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { listPublicProjects } from "../../lib/api/projects";
import { ProjectCard } from "../directory/cards";
import { useDebouncedFetch } from "../directory/use-debounced-fetch";

// why: a seção some enquanto a vitrine estiver vazia ou a API falhar — a home
// não deve abrir com um bloco de erro nem com "nenhum projeto".
export function RecentProjects(): JSX.Element | null {
  const result = useDebouncedFetch(
    "home",
    () => listPublicProjects({ pageSize: 3 }),
    "",
    0,
  );
  if (!result.data || result.data.items.length === 0) return null;
  return (
    <section className="block" aria-labelledby="setor-constroi">
      <div className="container">
        <div className="block-head">
          <h2 id="setor-constroi">O que o setor constrói</h2>
          <Link href="/projetos" className="text-link">
            Ver todos os projetos
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <ul className="directory-grid">
          {result.data.items.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
