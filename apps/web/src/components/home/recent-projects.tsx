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
      <div className="container stack-lg">
        <div className="stack-sm">
          <h2 id="setor-constroi" className="block-title" style={{ marginBottom: 0 }}>
            O conhecimento que se transforma em realidade.
          </h2>
          <p className="text-muted">
            Conheça projetos e trabalhos realizados por profissionais e empresas da
            construção metálica.
          </p>
        </div>
        <ul className="directory-grid">
          {result.data.items.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
        <div>
          <Link href="/projetos" className="btn btn-secondary">
            Explorar projetos do setor
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
