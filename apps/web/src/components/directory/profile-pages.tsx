"use client";

import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Factory,
  MapPin,
  SearchX,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  getCompany,
  getProfessional,
  PublicCompany,
  PublicProfessional,
} from "../../lib/api/directory";
import {
  getPublicProject,
  listPublicProjects,
  ProjectOwnerRole,
  PublicProjectDetail,
} from "../../lib/api/projects";
import {
  areaLabels,
  areaSummary,
  COMPANY_SECTOR_LABELS,
  segmentLabels,
  VALUE_CHAIN_AREA_LABELS,
} from "../../lib/profile-options";
import { Alert } from "../ui/alert";
import { EmptyState } from "../ui/empty-state";
import { ShareButton } from "../ui/share-button";
import { PageLoading } from "../ui/spinner";
import { initials, ProjectCard } from "./cards";
import { useDebouncedFetch } from "./use-debounced-fetch";

function useId(): string {
  const params = useParams<{ id: string }>();
  return params.id;
}

function NotFound({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  return (
    <EmptyState
      icon={SearchX}
      title="Perfil não encontrado"
      description="Ele pode ter saído do diretório ou o endereço está incorreto."
      action={
        <Link href={backHref} className="btn btn-secondary">
          {backLabel}
        </Link>
      }
    />
  );
}

function BackLink({ href, label }: { href: string; label: string }): JSX.Element {
  return (
    <Link href={href} className="text-link">
      <ArrowLeft aria-hidden="true" />
      {label}
    </Link>
  );
}

function OwnerProjects({ role, id }: { role: ProjectOwnerRole; id: string }) {
  const result = useDebouncedFetch(
    `${role}:${id}`,
    () => listPublicProjects({ ownerRole: role, ownerId: id, pageSize: 24 }),
    "Não foi possível carregar os projetos",
    0,
  );
  if (result.error) return <Alert tone="error">{result.error}</Alert>;
  if (!result.data) return null;
  if (result.data.items.length === 0) {
    return <p className="text-muted">Nenhum projeto publicado ainda.</p>;
  }
  return (
    <ul className="directory-grid">
      {result.data.items.map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}

function memberSince(date: string): string {
  return new Date(date).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

export function ProfessionalProfile(): JSX.Element {
  const id = useId();
  const result = useDebouncedFetch<PublicProfessional>(
    id,
    () => getProfessional(id),
    "Não foi possível carregar o perfil",
    0,
  );
  return (
    <div className="container page">
      <BackLink href="/profissionais" label="Todos os profissionais" />
      {result.error ? (
        <NotFound backHref="/profissionais" backLabel="Ver profissionais" />
      ) : !result.data ? (
        <PageLoading />
      ) : (
        <ProfessionalBody professional={result.data} />
      )}
    </div>
  );
}

function AreaSection({
  areas,
  areaOther,
}: {
  areas: string[];
  areaOther: string | null;
}) {
  if (areas.length < 2) return null;
  return (
    <section className="profile-section">
      <h2>Áreas de atuação</h2>
      <div className="cluster">
        {areaLabels(areas, areaOther).map((area) => (
          <span key={area} className="chip">
            {area}
          </span>
        ))}
      </div>
    </section>
  );
}

function ProfessionalBody({ professional }: { professional: PublicProfessional }) {
  return (
    <>
      <header className="profile-hero">
        <span className="avatar avatar-lg" aria-hidden="true">
          {initials(professional.name)}
        </span>
        <div className="stack-sm">
          <span className="eyebrow">
            {areaSummary(professional.areas, professional.areaOther)}
          </span>
          <h1>{professional.name}</h1>
          <p style={{ fontSize: "var(--text-lg)" }}>{professional.headline}</p>
          <div className="profile-card-meta">
            <span>
              <MapPin aria-hidden="true" />
              {professional.city}/{professional.state}
            </span>
            <span>
              <CalendarDays aria-hidden="true" />
              No EteronHub desde {memberSince(professional.memberSince)}
            </span>
          </div>
          <div>
            <ShareButton
              path={`/profissionais/${professional.id}`}
              title={`${professional.name} no EteronHub`}
            />
          </div>
        </div>
      </header>

      <AreaSection areas={professional.areas} areaOther={professional.areaOther} />

      {professional.bio && (
        <section className="profile-section">
          <h2>Sobre</h2>
          <p className="prose" style={{ whiteSpace: "pre-line" }}>
            {professional.bio}
          </p>
        </section>
      )}

      {professional.segments.length > 0 && (
        <section className="profile-section">
          <h2>Segmentos de atuação</h2>
          <div className="cluster">
            {segmentLabels(professional.segments, professional.segmentOther).map(
              (segment) => (
                <span key={segment} className="chip">
                  {segment}
                </span>
              ),
            )}
          </div>
        </section>
      )}

      {professional.softwares.length > 0 && (
        <section className="profile-section">
          <h2>Sistemas utilizados</h2>
          <div className="cluster">
            {professional.softwares.map((software) => (
              <span key={software.name} className="chip chip-primary">
                {software.name}
                {software.version && <span> v{software.version}</span>}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="profile-section">
        <h2>Projetos</h2>
        <OwnerProjects role="WORKER" id={professional.id} />
      </section>
    </>
  );
}

export function CompanyProfilePublic(): JSX.Element {
  const id = useId();
  const result = useDebouncedFetch<PublicCompany>(
    id,
    () => getCompany(id),
    "Não foi possível carregar a empresa",
    0,
  );
  return (
    <div className="container page">
      <BackLink href="/empresas" label="Todas as empresas" />
      {result.error ? (
        <NotFound backHref="/empresas" backLabel="Ver empresas" />
      ) : !result.data ? (
        <PageLoading />
      ) : (
        <CompanyBody company={result.data} />
      )}
    </div>
  );
}

function CompanyBody({ company }: { company: PublicCompany }) {
  return (
    <>
      <header className="profile-hero">
        <span className="avatar avatar-lg" aria-hidden="true">
          <Building2 size={32} />
        </span>
        <div className="stack-sm">
          <span className="eyebrow">{areaSummary(company.areas, company.areaOther)}</span>
          <h1>{company.name}</h1>
          <div className="profile-card-meta">
            <span>
              <MapPin aria-hidden="true" />
              {company.city}/{company.state}
            </span>
            {company.sector && (
              <span>
                <Factory aria-hidden="true" />
                {COMPANY_SECTOR_LABELS[company.sector] ?? company.sector}
              </span>
            )}
            <span>
              <CalendarDays aria-hidden="true" />
              No EteronHub desde {memberSince(company.memberSince)}
            </span>
          </div>
          <div>
            <ShareButton
              path={`/empresas/${company.id}`}
              title={`${company.name} no EteronHub`}
            />
          </div>
        </div>
      </header>

      <AreaSection areas={company.areas} areaOther={company.areaOther} />

      <section className="profile-section">
        <h2>Sobre a empresa</h2>
        <p className="prose" style={{ whiteSpace: "pre-line" }}>
          {company.description}
        </p>
      </section>

      {company.services.length > 0 && (
        <section className="profile-section">
          <h2>Produtos e serviços</h2>
          <div className="cluster">
            {company.services.map((service) => (
              <span key={service} className="chip">
                {service}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="profile-section">
        <h2>Projetos</h2>
        <OwnerProjects role="COMPANY" id={company.id} />
      </section>
    </>
  );
}

export function ProjectDetail(): JSX.Element {
  const id = useId();
  const result = useDebouncedFetch<PublicProjectDetail>(
    id,
    () => getPublicProject(id),
    "Não foi possível carregar o projeto",
    0,
  );
  return (
    <div className="container page">
      <BackLink href="/projetos" label="Todos os projetos" />
      {result.error ? (
        <EmptyState
          icon={SearchX}
          title="Projeto não encontrado"
          description="Ele pode ter saído da vitrine ou o endereço está incorreto."
          action={
            <Link href="/projetos" className="btn btn-secondary">
              Ver projetos
            </Link>
          }
        />
      ) : !result.data ? (
        <PageLoading />
      ) : (
        <ProjectBody project={result.data} />
      )}
    </div>
  );
}

function ProjectBody({ project }: { project: PublicProjectDetail }) {
  const ownerHref =
    project.owner.role === "WORKER"
      ? `/profissionais/${project.owner.id}`
      : `/empresas/${project.owner.id}`;
  const [main, ...rest] = project.photos;
  return (
    <>
      <header className="profile-hero" style={{ gridTemplateColumns: "1fr" }}>
        <div className="stack-sm">
          <span className="eyebrow">
            {VALUE_CHAIN_AREA_LABELS[project.area] ?? project.area}
          </span>
          <h1>{project.title}</h1>
          <div className="profile-card-meta">
            {project.city && (
              <span>
                <MapPin aria-hidden="true" />
                {project.city}/{project.state}
              </span>
            )}
            {project.year && (
              <span>
                <CalendarDays aria-hidden="true" />
                {project.year}
              </span>
            )}
            <span>
              por <Link href={ownerHref}>{project.owner.name}</Link>
            </span>
          </div>
          <div>
            <ShareButton path={`/projetos/${project.id}`} title={project.title} />
          </div>
        </div>
      </header>

      {main && (
        <div className="gallery">
          <a className="gallery-main" href={main.url} target="_blank" rel="noreferrer">
            <img src={main.url} alt={`Foto principal de ${project.title}`} />
          </a>
          {rest.map((photo, index) => (
            <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer">
              <img
                src={photo.thumbnailUrl}
                alt={`Foto ${index + 2} de ${project.title}`}
                loading="lazy"
              />
            </a>
          ))}
        </div>
      )}

      <section className="profile-section">
        <h2>Sobre o projeto</h2>
        <p className="prose" style={{ whiteSpace: "pre-line" }}>
          {project.description}
        </p>
      </section>
    </>
  );
}
