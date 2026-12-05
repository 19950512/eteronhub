"use client";

import { ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ApiRequestError } from "../../lib/api/client";
import { getCompanyProfile, getWorkerProfile } from "../../lib/api/profile";
import {
  createProject,
  deleteProject,
  deleteProjectPhoto,
  listOwnProjects,
  OwnProject,
  ProjectInput,
  updateProject,
  uploadProjectPhoto,
} from "../../lib/api/projects";
import { useAuth } from "../../lib/auth/auth-context";
import {
  BRAZILIAN_STATES,
  PROJECT_MAX_PHOTOS,
  VALUE_CHAIN_AREA_LABELS,
  VALUE_CHAIN_AREAS,
} from "../../lib/profile-options";
import { Alert } from "../ui/alert";
import { EmptyState } from "../ui/empty-state";
import { Field } from "../ui/field";
import { PageHeader } from "../ui/page-header";
import { Spinner } from "../ui/spinner";

type OwnerRole = "WORKER" | "COMPANY";

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiRequestError ? err.message : fallback;
}

interface DraftState {
  title: string;
  description: string;
  area: string;
  city: string;
  state: string;
  year: string;
}

const EMPTY_DRAFT: DraftState = {
  title: "",
  description: "",
  area: "",
  city: "",
  state: "",
  year: "",
};

function toDraft(project: OwnProject): DraftState {
  return {
    title: project.title,
    description: project.description,
    area: project.area,
    city: project.city ?? "",
    state: project.state ?? "",
    year: project.year ? String(project.year) : "",
  };
}

function toInput(draft: DraftState): ProjectInput {
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    area: draft.area,
    city: draft.city.trim() || null,
    state: draft.state || null,
    year: draft.year ? Number(draft.year) : null,
  };
}

function ProjectForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: DraftState;
  submitLabel: string;
  onSubmit: (input: ProjectInput) => Promise<void>;
  onCancel?: () => void;
}): JSX.Element {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function set<K extends keyof DraftState>(key: K, value: string): void {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(toInput(draft));
    } catch (err) {
      setError(errorMessage(err, "Não foi possível salvar o projeto"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <Field id="project-title" label="Título">
        <input
          id="project-title"
          required
          minLength={3}
          maxLength={120}
          placeholder="Ex.: Cobertura metálica do ginásio municipal"
          value={draft.title}
          onChange={(e) => set("title", e.target.value)}
        />
      </Field>
      <Field id="project-area" label="Área">
        <select
          id="project-area"
          required
          value={draft.area}
          onChange={(e) => set("area", e.target.value)}
        >
          <option value="">Selecione a área</option>
          {VALUE_CHAIN_AREAS.map((area) => (
            <option key={area.code} value={area.code}>
              {area.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="field-row">
        <Field id="project-city" label="Cidade" optional>
          <input
            id="project-city"
            maxLength={100}
            value={draft.city}
            onChange={(e) => set("city", e.target.value)}
          />
        </Field>
        <Field id="project-state" label="UF" optional>
          <select
            id="project-state"
            value={draft.state}
            onChange={(e) => set("state", e.target.value)}
          >
            <option value="">UF</option>
            {BRAZILIAN_STATES.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </Field>
        <Field id="project-year" label="Ano" optional>
          <input
            id="project-year"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            placeholder="2025"
            value={draft.year}
            onChange={(e) => set("year", e.target.value.replace(/\D/g, ""))}
          />
        </Field>
      </div>
      <Field
        id="project-description"
        label="Descrição"
        hint={`O que foi feito, o tamanho da obra, o seu papel nela. ${draft.description.length}/3000`}
      >
        <textarea
          id="project-description"
          required
          minLength={20}
          maxLength={3000}
          rows={5}
          aria-describedby="project-description-hint"
          value={draft.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </Field>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="cluster">
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? <Spinner /> : <Save aria-hidden="true" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button className="btn btn-ghost" type="button" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

function PhotoManager({
  project,
  onChange,
}: {
  project: OwnProject;
  onChange: (project: OwnProject) => void;
}): JSX.Element {
  const { token } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const remaining = PROJECT_MAX_PHOTOS - project.photos.length;

  // why: uma foto por vez — a API grava a lista de fotos inteira a cada envio
  // e dois envios simultâneos sobrescreveriam um ao outro.
  async function upload(files: FileList | null): Promise<void> {
    if (!token || !files || files.length === 0) return;
    setError(null);
    const selected = Array.from(files).slice(0, remaining);
    let current = project;
    try {
      for (const [index, file] of selected.entries()) {
        setProgress(`Enviando foto ${index + 1} de ${selected.length}...`);
        current = await uploadProjectPhoto(token, project.id, file);
        onChange(current);
      }
      if (files.length > selected.length) {
        setError(
          `Só cabem ${PROJECT_MAX_PHOTOS} fotos por projeto; as demais foram ignoradas.`,
        );
      }
    } catch (err) {
      setError(errorMessage(err, "Não foi possível enviar a foto"));
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(photoId: string): Promise<void> {
    if (!token) return;
    setError(null);
    try {
      onChange(await deleteProjectPhoto(token, project.id, photoId));
    } catch (err) {
      setError(errorMessage(err, "Não foi possível remover a foto"));
    }
  }

  return (
    <div className="stack-sm">
      {project.photos.length > 0 && (
        <ul className="photo-strip" aria-label="Fotos do projeto">
          {project.photos.map((photo, index) => (
            <li key={photo.id}>
              <img src={photo.thumbnailUrl} alt={`Foto ${index + 1}`} />
              {project.status === "PUBLISHED" && (
                <button
                  type="button"
                  aria-label={`Remover foto ${index + 1}`}
                  onClick={() => remove(photo.id)}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {project.status === "PUBLISHED" && remaining > 0 && (
        <div>
          <input
            ref={inputRef}
            id={`fotos-${project.id}`}
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={(e) => upload(e.target.files)}
          />
          <label htmlFor={`fotos-${project.id}`} className="btn btn-secondary btn-sm">
            {progress ? <Spinner /> : <ImagePlus aria-hidden="true" />}
            {progress ??
              `Adicionar fotos (${project.photos.length}/${PROJECT_MAX_PHOTOS})`}
          </label>
          <p className="hint">
            JPG, PNG ou WebP de até 10 MB. A primeira foto vira a capa. Removemos os dados
            de localização (GPS) das fotos antes de publicar.
          </p>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  );
}

function ProjectItem({
  project,
  onChange,
  onDeleted,
}: {
  project: OwnProject;
  onChange: (project: OwnProject) => void;
  onDeleted: (id: string) => void;
}): JSX.Element {
  const { token } = useAuth();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(): Promise<void> {
    if (!token) return;
    try {
      await deleteProject(token, project.id);
      onDeleted(project.id);
    } catch (err) {
      setError(errorMessage(err, "Não foi possível excluir o projeto"));
    }
  }

  return (
    <article className="card stack">
      {project.status === "REMOVED" && (
        <Alert tone="error" title="Retirado da vitrine pela moderação">
          {project.removalReason}
        </Alert>
      )}
      {editing ? (
        <ProjectForm
          initial={toDraft(project)}
          submitLabel="Salvar alterações"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            if (!token) return;
            onChange(await updateProject(token, project.id, input));
            setEditing(false);
          }}
        />
      ) : (
        <div className="cluster-between" style={{ alignItems: "flex-start" }}>
          <div className="stack-sm">
            <h3 className="card-title">{project.title}</h3>
            <p className="text-sm text-muted">
              {VALUE_CHAIN_AREA_LABELS[project.area] ?? project.area}
              {project.city && ` · ${project.city}/${project.state}`}
              {project.year && ` · ${project.year}`}
            </p>
          </div>
          {project.status === "PUBLISHED" && (
            <div className="cluster">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setEditing(true)}
              >
                <Pencil aria-hidden="true" />
                Editar
              </button>
              {confirmDelete ? (
                <>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleDelete}
                  >
                    Excluir de vez
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Manter
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 aria-hidden="true" />
                  Excluir
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <PhotoManager project={project} onChange={onChange} />
      {error && <Alert tone="error">{error}</Alert>}
    </article>
  );
}

export function ProjectManager({ role }: { role: OwnerRole }): JSX.Element {
  const { token } = useAuth();
  const [projects, setProjects] = useState<OwnProject[] | null>(null);
  const [publicProfile, setPublicProfile] = useState<boolean | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const profileHref = role === "WORKER" ? "/painel/perfil" : "/empresa/perfil";

  useEffect(() => {
    if (!token) return;
    listOwnProjects(token)
      .then(setProjects)
      .catch((err: unknown) =>
        setError(errorMessage(err, "Erro ao carregar os projetos")),
      );
    const profile =
      role === "WORKER" ? getWorkerProfile(token) : getCompanyProfile(token);
    profile
      .then((p) => setPublicProfile(p.publicProfile))
      .catch(() => setPublicProfile(null));
  }, [token, role]);

  const replace = useCallback((updated: OwnProject) => {
    setProjects((current) =>
      current
        ? current.map((item) => (item.id === updated.id ? updated : item))
        : current,
    );
  }, []);

  return (
    <div className="container container-narrow page">
      <PageHeader
        eyebrow={role === "WORKER" ? "Área do profissional" : "Área da empresa"}
        title="Meus projetos"
        description="Mostre ao setor o que você já construiu. Cada projeto aceita até 8 fotos."
        actions={
          !creating && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCreating(true)}
            >
              <Plus aria-hidden="true" />
              Novo projeto
            </button>
          )
        }
      />

      {publicProfile === false && (
        <Alert tone="info" title="Seus projetos ainda não aparecem na vitrine">
          Eles ficam visíveis para o público quando você ligar o perfil público em{" "}
          <Link href={profileHref}>
            {role === "WORKER" ? "Meu perfil" : "Perfil da empresa"}
          </Link>
          .
        </Alert>
      )}

      {error && <Alert tone="error">{error}</Alert>}

      <div className="stack-lg" style={{ marginTop: "var(--space-6)" }}>
        {creating && (
          <section className="card" aria-label="Novo projeto">
            <ProjectForm
              initial={EMPTY_DRAFT}
              submitLabel="Criar projeto"
              onCancel={() => setCreating(false)}
              onSubmit={async (input) => {
                if (!token) return;
                const created = await createProject(token, input);
                setProjects((current) => [created, ...(current ?? [])]);
                setCreating(false);
              }}
            />
          </section>
        )}

        {projects === null && !error && (
          <div className="card stack" aria-busy="true">
            <span className="skeleton" style={{ height: 20, width: "50%" }} />
            <span className="skeleton" style={{ height: 90 }} />
          </div>
        )}

        {projects?.length === 0 && !creating && (
          <EmptyState
            icon={ImagePlus}
            title="Nenhum projeto ainda"
            description="Uma obra bem fotografada vale mais que muitas palavras de apresentação."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCreating(true)}
              >
                <Plus aria-hidden="true" />
                Criar o primeiro projeto
              </button>
            }
          />
        )}

        {projects?.map((project) => (
          <ProjectItem
            key={project.id}
            project={project}
            onChange={replace}
            onDeleted={(id) =>
              setProjects((current) => current?.filter((item) => item.id !== id) ?? null)
            }
          />
        ))}
      </div>
    </div>
  );
}
