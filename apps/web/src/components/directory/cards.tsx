import { Building2, CalendarDays, Factory, MapPin } from "lucide-react";
import Link from "next/link";
import type { PublicCompany, PublicProfessional } from "../../lib/api/directory";
import type { PublicProjectSummary } from "../../lib/api/projects";
import {
  COMPANY_SECTOR_LABELS,
  VALUE_CHAIN_AREA_LABELS,
} from "../../lib/profile-options";

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function ProfessionalCard({
  professional,
}: {
  professional: PublicProfessional;
}): JSX.Element {
  return (
    <Link href={`/profissionais/${professional.id}`} className="profile-card">
      <div className="profile-card-head">
        <span className="avatar" aria-hidden="true">
          {initials(professional.name)}
        </span>
        <div>
          <h3 className="profile-card-name">{professional.name}</h3>
          <p className="profile-card-headline">{professional.headline}</p>
        </div>
      </div>
      <div className="profile-card-meta">
        <span>
          <MapPin aria-hidden="true" />
          {professional.city}/{professional.state}
        </span>
        <span>{VALUE_CHAIN_AREA_LABELS[professional.area] ?? professional.area}</span>
      </div>
      {professional.bio && <p className="profile-card-excerpt">{professional.bio}</p>}
    </Link>
  );
}

export function CompanyCard({ company }: { company: PublicCompany }): JSX.Element {
  return (
    <Link href={`/empresas/${company.id}`} className="profile-card">
      <div className="profile-card-head">
        <span className="avatar" aria-hidden="true">
          <Building2 size={22} />
        </span>
        <div>
          <h3 className="profile-card-name">{company.name}</h3>
          <p className="profile-card-headline">
            {VALUE_CHAIN_AREA_LABELS[company.area] ?? company.area}
          </p>
        </div>
      </div>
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
      </div>
      <p className="profile-card-excerpt">{company.description}</p>
    </Link>
  );
}

export function ProjectCard({ project }: { project: PublicProjectSummary }): JSX.Element {
  return (
    <Link href={`/projetos/${project.id}`} className="project-card">
      <div className="project-cover">
        {project.cover ? (
          // why: fotos vêm do bucket (R2) com domínio definido só no deploy; o
          // next/image exigiria esse domínio fixo no build. A API já entrega
          // a miniatura reduzida.
          <img src={project.cover.thumbnailUrl} alt="" loading="lazy" />
        ) : (
          <span className="project-cover-empty">
            <Building2 aria-hidden="true" />
          </span>
        )}
        <span className="project-area">
          {VALUE_CHAIN_AREA_LABELS[project.area] ?? project.area}
        </span>
      </div>
      <div className="project-card-body">
        <h3 className="project-card-title">{project.title}</h3>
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
        </div>
        <p className="text-sm text-muted">por {project.owner.name}</p>
      </div>
    </Link>
  );
}

export function CardSkeletons({ count = 6 }: { count?: number }): JSX.Element {
  return (
    <ul className="directory-grid" role="status" aria-label="Carregando">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="profile-card" aria-hidden="true">
          <span className="skeleton" style={{ height: 48, width: 48 }} />
          <span className="skeleton" style={{ height: 20, width: "70%" }} />
          <span className="skeleton" style={{ height: 14, width: "45%" }} />
        </li>
      ))}
    </ul>
  );
}
