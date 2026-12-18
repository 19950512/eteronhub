"use client";

import { Building2, FolderOpen, SearchX, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { listCompanies, listProfessionals, Page } from "../../lib/api/directory";
import { listPublicProjects } from "../../lib/api/projects";
import { Alert } from "../ui/alert";
import { EmptyState } from "../ui/empty-state";
import { CardSkeletons, CompanyCard, ProfessionalCard, ProjectCard } from "./cards";
import { DirectoryFilters } from "./directory-filters";
import { Pagination } from "./pagination";
import { useDebouncedFetch } from "./use-debounced-fetch";
import { DirectoryQueryState, useDirectoryQuery } from "./use-directory-query";

interface ResultsProps<T> {
  onChange: (next: Partial<DirectoryQueryState>) => void;
  result: { data: Page<T> | null; error: string | null };
  noun: [string, string];
  empty: ReactNode;
  render: (item: T) => ReactNode;
  keyOf: (item: T) => string;
}

function Results<T>({
  onChange,
  result,
  noun,
  empty,
  render,
  keyOf,
}: ResultsProps<T>): JSX.Element {
  if (result.error) {
    return (
      <Alert tone="error" title="Não deu para carregar">
        {result.error}
      </Alert>
    );
  }
  if (!result.data) return <CardSkeletons />;
  const { items, total, page, pageSize } = result.data;
  return (
    <>
      <p className="directory-count" aria-live="polite">
        {total} {total === 1 ? noun[0] : noun[1]}
      </p>
      {items.length === 0 ? (
        empty
      ) : (
        <ul className="directory-grid">
          {items.map((item) => (
            <li key={keyOf(item)}>{render(item)}</li>
          ))}
        </ul>
      )}
      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPage={(next) => {
          onChange({ page: next });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </>
  );
}

function filtered(state: DirectoryQueryState): boolean {
  return Boolean(state.q || state.area || state.uf);
}

export function ProfessionalDirectory(): JSX.Element {
  const [state, update] = useDirectoryQuery();
  const result = useDebouncedFetch(
    JSON.stringify(state),
    () =>
      listProfessionals({
        q: state.q,
        area: state.area,
        state: state.uf,
        page: state.page,
      }),
    "Não foi possível carregar os profissionais",
  );
  return (
    <>
      <DirectoryFilters
        state={state}
        onChange={update}
        searchLabel="Nome, especialidade ou cidade"
        searchPlaceholder="Ex.: calculista, montador, Joinville"
        allLabel="Todos"
      />
      <Results
        onChange={update}
        result={result}
        noun={["profissional", "profissionais"]}
        keyOf={(item) => item.id}
        render={(item) => <ProfessionalCard professional={item} />}
        empty={
          <EmptyState
            icon={filtered(state) ? SearchX : Users}
            title={
              filtered(state)
                ? "Ninguém encontrado com esses filtros"
                : "Os primeiros perfis estão chegando"
            }
            description={
              filtered(state)
                ? "Tente outra área, estado ou palavra."
                : "Crie seu perfil e seja um dos primeiros profissionais do diretório."
            }
            action={
              <Link href="/cadastro/profissional" className="btn btn-primary">
                Criar meu perfil
              </Link>
            }
          />
        }
      />
    </>
  );
}

export function CompanyDirectory(): JSX.Element {
  const [state, update] = useDirectoryQuery();
  const result = useDebouncedFetch(
    JSON.stringify(state),
    () =>
      listCompanies({ q: state.q, area: state.area, state: state.uf, page: state.page }),
    "Não foi possível carregar as empresas",
  );
  return (
    <>
      <DirectoryFilters
        state={state}
        onChange={update}
        searchLabel="Nome, serviço ou cidade"
        searchPlaceholder="Ex.: galpões, distribuidora, Curitiba"
        allLabel="Todas"
      />
      <Results
        onChange={update}
        result={result}
        noun={["empresa", "empresas"]}
        keyOf={(item) => item.id}
        render={(item) => <CompanyCard company={item} />}
        empty={
          <EmptyState
            icon={filtered(state) ? SearchX : Building2}
            title={
              filtered(state)
                ? "Nenhuma empresa com esses filtros"
                : "As primeiras empresas estão chegando"
            }
            description={
              filtered(state)
                ? "Tente outra área, estado ou palavra."
                : "Apresente sua empresa ao setor e apareça aqui."
            }
            action={
              <Link href="/cadastro/empresa" className="btn btn-primary">
                Cadastrar minha empresa
              </Link>
            }
          />
        }
      />
    </>
  );
}

export function ProjectShowcase(): JSX.Element {
  const [state, update] = useDirectoryQuery();
  const result = useDebouncedFetch(
    JSON.stringify(state),
    () =>
      listPublicProjects({
        q: state.q,
        area: state.area,
        state: state.uf,
        page: state.page,
      }),
    "Não foi possível carregar os projetos",
  );
  return (
    <>
      <DirectoryFilters
        state={state}
        onChange={update}
        searchLabel="Título, descrição ou cidade"
        searchPlaceholder="Ex.: cobertura, ponte, mezanino"
        allLabel="Todos"
      />
      <Results
        onChange={update}
        result={result}
        noun={["projeto", "projetos"]}
        keyOf={(item) => item.id}
        render={(item) => <ProjectCard project={item} />}
        empty={
          <EmptyState
            icon={filtered(state) ? SearchX : FolderOpen}
            title={
              filtered(state)
                ? "Nenhum projeto com esses filtros"
                : "A vitrine está esperando a primeira obra"
            }
            description={
              filtered(state)
                ? "Tente outra área, estado ou palavra."
                : "Profissionais e empresas com perfil público podem mostrar aqui o que construíram."
            }
            action={
              <Link href="/cadastro/profissional" className="btn btn-primary">
                Criar meu perfil
              </Link>
            }
          />
        }
      />
    </>
  );
}
