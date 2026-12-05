"use client";

import { ExternalLink, ShieldOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "../../../components/ui/alert";
import { EmptyState } from "../../../components/ui/empty-state";
import { Field } from "../../../components/ui/field";
import { PageHeader } from "../../../components/ui/page-header";
import { StatusBadge } from "../../../components/ui/status-badge";
import { ApiRequestError } from "../../../lib/api/client";
import {
  listProjectsForModeration,
  ModerationProject,
  removeProjectByModeration,
} from "../../../lib/api/projects";
import { useAuth } from "../../../lib/auth/auth-context";
import { RequireRole } from "../../../lib/auth/require-role";
import { formatDate } from "../../../lib/format";
import { VALUE_CHAIN_AREA_LABELS } from "../../../lib/profile-options";

function ModerationItem({
  project,
  onChange,
}: {
  project: ModerationProject;
  onChange: (project: ModerationProject) => void;
}): JSX.Element {
  const { token } = useAuth();
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(): Promise<void> {
    if (!token) return;
    setError(null);
    try {
      onChange(await removeProjectByModeration(token, project.id, reason));
      setOpen(false);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Não foi possível retirar");
    }
  }

  return (
    <article className="card stack-sm">
      <div className="cluster-between" style={{ alignItems: "flex-start" }}>
        <div className="stack-sm">
          <h2 className="card-title">{project.title}</h2>
          <p className="text-sm text-muted">
            {VALUE_CHAIN_AREA_LABELS[project.area] ?? project.area} ·{" "}
            {project.owner.role === "WORKER" ? "Profissional" : "Empresa"}{" "}
            <code>{project.owner.id}</code> · {formatDate(project.createdAt)}
          </p>
        </div>
        {project.status === "REMOVED" ? (
          <StatusBadge status="REMOVED" />
        ) : (
          <Link href={`/projetos/${project.id}`} className="text-link" target="_blank">
            Ver na vitrine
            <ExternalLink aria-hidden="true" />
          </Link>
        )}
      </div>
      <p className="text-sm" style={{ whiteSpace: "pre-line" }}>
        {project.description}
      </p>
      {project.photos.length > 0 && (
        <ul className="photo-strip">
          {project.photos.map((photo) => (
            <li key={photo.id}>
              <a href={photo.url} target="_blank" rel="noreferrer">
                <img src={photo.thumbnailUrl} alt="" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {project.status === "REMOVED" && (
        <p className="text-sm text-muted">Motivo: {project.removalReason}</p>
      )}
      {project.status === "PUBLISHED" &&
        (open ? (
          <div className="stack-sm">
            <Field
              id={`motivo-${project.id}`}
              label="Motivo (o dono do projeto vê este texto)"
            >
              <input
                id={`motivo-${project.id}`}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
            <div className="cluster">
              <button type="button" className="btn btn-danger btn-sm" onClick={remove}>
                Retirar da vitrine
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setOpen(true)}
            >
              <ShieldOff aria-hidden="true" />
              Retirar
            </button>
          </div>
        ))}
      {error && <Alert tone="error">{error}</Alert>}
    </article>
  );
}

function ProjectModerationPage(): JSX.Element {
  const { token } = useAuth();
  const [projects, setProjects] = useState<ModerationProject[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    listProjectsForModeration(token)
      .then(setProjects)
      .catch((err: unknown) =>
        setError(err instanceof ApiRequestError ? err.message : "Erro ao carregar"),
      );
  }, [token]);

  return (
    <div className="container container-narrow page">
      <PageHeader
        eyebrow="Moderação"
        title="Projetos publicados"
        description="Projetos entram no ar sem revisão prévia. Acompanhe os 100 mais recentes e retire o que for impróprio ou de terceiros."
      />
      {error && <Alert tone="error">{error}</Alert>}
      {projects?.length === 0 && (
        <EmptyState icon={ShieldOff} title="Nenhum projeto publicado ainda" />
      )}
      <div className="stack">
        {projects?.map((project) => (
          <ModerationItem
            key={project.id}
            project={project}
            onChange={(updated) =>
              setProjects(
                (current) =>
                  current?.map((item) => (item.id === updated.id ? updated : item)) ??
                  null,
              )
            }
          />
        ))}
      </div>
    </div>
  );
}

export default function ProjectModerationRoute(): JSX.Element {
  return (
    <RequireRole role="ADMIN" redirectTo="/admin/login">
      <ProjectModerationPage />
    </RequireRole>
  );
}
