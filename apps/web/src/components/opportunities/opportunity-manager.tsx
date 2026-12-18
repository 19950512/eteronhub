"use client";

import { ArrowLeft, Handshake, MapPin, Pencil, Plus, Send, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { AccountRole } from "../../lib/api/auth";
import { ApiRequestError } from "../../lib/api/client";
import {
  closeJobPosting,
  createJobPosting,
  JobPostingFormInput,
  JobPostingInternalView,
  listOwnJobPostings,
  submitJobPostingForModeration,
  updateJobPostingDraft,
} from "../../lib/api/job-postings";
import { useAuth } from "../../lib/auth/auth-context";
import { formatDate, formatSalaryRange } from "../../lib/format";
import { opportunityKindLabel } from "../../lib/opportunity-options";
import { OpportunityStats } from "../dashboard/opportunity-summary";
import { Alert } from "../ui/alert";
import { EmptyState } from "../ui/empty-state";
import { PageHeader } from "../ui/page-header";
import { PageLoading, Spinner } from "../ui/spinner";
import { StatusBadge } from "../ui/status-badge";
import { OpportunityForm } from "./opportunity-form";

const AREA: Record<AccountRole, { basePath: string; eyebrow: string }> = {
  COMPANY: { basePath: "/empresa/oportunidades", eyebrow: "Área da empresa" },
  WORKER: { basePath: "/painel/oportunidades", eyebrow: "Área do profissional" },
};

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiRequestError ? err.message : fallback;
}

function BackToList({ role }: { role: AccountRole }): JSX.Element {
  return (
    <Link
      href={AREA[role].basePath}
      className="btn btn-ghost btn-sm"
      style={{ marginBottom: "var(--space-4)", marginLeft: -12 }}
    >
      <ArrowLeft aria-hidden="true" />
      Minhas oportunidades
    </Link>
  );
}

interface OpportunityItemProps {
  opportunity: JobPostingInternalView;
  basePath: string;
  busy: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

function OpportunityItem({
  opportunity,
  basePath,
  busy,
  onSubmit,
  onClose,
}: OpportunityItemProps): JSX.Element {
  const editable = opportunity.status === "DRAFT" || opportunity.status === "REJECTED";
  return (
    <article className="card stack">
      <div className="cluster-between" style={{ alignItems: "flex-start" }}>
        <div className="stack-sm" style={{ minWidth: 0, flex: "1 1 240px" }}>
          <h2 className="job-card-title">{opportunity.title}</h2>
          <div className="meta-row">
            <span>{opportunityKindLabel(opportunity.kind)}</span>
            <span>
              <MapPin aria-hidden="true" />
              {opportunity.location}
            </span>
            <span>{formatSalaryRange(opportunity.salaryRangeCents)}</span>
            <span>Criada em {formatDate(opportunity.createdAt)}</span>
          </div>
        </div>
        <StatusBadge status={opportunity.status} />
      </div>

      {opportunity.status === "REJECTED" && opportunity.rejectionReason && (
        <Alert tone="error" title="Motivo da rejeição">
          {opportunity.rejectionReason}
        </Alert>
      )}
      {opportunity.status === "IN_MODERATION" && (
        <Alert tone="warning">
          Nossa equipe está revisando esta oportunidade. O status muda aqui assim que a
          revisão terminar.
        </Alert>
      )}

      {editable && (
        <div className="cluster">
          <button className="btn btn-primary" disabled={busy} onClick={onSubmit}>
            {busy ? <Spinner /> : <Send aria-hidden="true" />}
            Enviar para moderação
          </button>
          <Link
            className="btn btn-secondary"
            href={`${basePath}/${opportunity.id}/editar`}
          >
            <Pencil aria-hidden="true" />
            Editar
          </Link>
        </div>
      )}
      {opportunity.status === "PUBLISHED" && (
        <div className="cluster">
          <Link className="btn btn-secondary" href={`/oportunidades/${opportunity.id}`}>
            Ver anúncio
          </Link>
          <button className="btn btn-danger-outline" disabled={busy} onClick={onClose}>
            {busy ? <Spinner /> : <XCircle aria-hidden="true" />}
            Encerrar oportunidade
          </button>
        </div>
      )}
    </article>
  );
}

export function OpportunityManager({ role }: { role: AccountRole }): JSX.Element {
  const { token } = useAuth();
  const { basePath, eyebrow } = AREA[role];
  const [opportunities, setOpportunities] = useState<JobPostingInternalView[] | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setOpportunities(await listOwnJobPostings(token));
    } catch (err) {
      setError(errorMessage(err, "Erro ao carregar suas oportunidades"));
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(
    id: string,
    action: (token: string, id: string) => Promise<void>,
    fallback: string,
  ): Promise<void> {
    if (!token) return;
    setBusyId(id);
    setActionError(null);
    try {
      await action(token, id);
      await load();
    } catch (err) {
      setActionError(errorMessage(err, fallback));
    } finally {
      setBusyId(null);
    }
  }

  const newButton = (
    <Link className="btn btn-primary" href={`${basePath}/nova`}>
      <Plus aria-hidden="true" />
      Nova oportunidade
    </Link>
  );

  return (
    <div className="container page">
      <PageHeader
        eyebrow={eyebrow}
        title="Minhas oportunidades"
        description="Divulgue uma vaga, um serviço ou uma parceria. Você salva o rascunho, envia para moderação e acompanha o status aqui."
        actions={newButton}
      />

      <div className="stack-lg">
        {opportunities && opportunities.length > 0 && (
          <OpportunityStats opportunities={opportunities} />
        )}
        {error && <Alert tone="error">{error}</Alert>}
        {actionError && <Alert tone="error">{actionError}</Alert>}

        {opportunities === null && !error && (
          <div className="stack" role="status" aria-label="Carregando oportunidades">
            {[0, 1].map((index) => (
              <div key={index} className="card stack" aria-hidden="true">
                <span className="skeleton" style={{ height: 22, width: "50%" }} />
                <span className="skeleton" style={{ height: 14, width: "30%" }} />
              </div>
            ))}
          </div>
        )}

        {opportunities?.length === 0 && (
          <EmptyState
            icon={Handshake}
            title="Você ainda não divulgou nenhuma oportunidade"
            description="Pode ser uma vaga, um serviço que você precisa contratar ou uma parceria. Publicamos assim que a equipe aprovar."
            action={newButton}
          />
        )}

        <div className="stack">
          {opportunities?.map((opportunity) => (
            <OpportunityItem
              key={opportunity.id}
              opportunity={opportunity}
              basePath={basePath}
              busy={busyId === opportunity.id}
              onSubmit={() =>
                run(
                  opportunity.id,
                  submitJobPostingForModeration,
                  "Não foi possível enviar para moderação",
                )
              }
              onClose={() =>
                run(
                  opportunity.id,
                  closeJobPosting,
                  "Não foi possível encerrar a oportunidade",
                )
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function NewOpportunity({ role }: { role: AccountRole }): JSX.Element {
  const { token } = useAuth();
  const router = useRouter();

  async function handleSubmit(input: JobPostingFormInput): Promise<void> {
    if (!token) return;
    await createJobPosting(token, input);
    router.push(AREA[role].basePath);
  }

  return (
    <div className="container container-narrow page">
      <BackToList role={role} />
      <PageHeader
        eyebrow="Nova oportunidade"
        title="Conte o que você precisa"
        description="Salve o rascunho, confira e envie para moderação. A oportunidade vai ao ar sem o seu nome."
      />
      <div className="card">
        <OpportunityForm
          defaultKind={role === "COMPANY" ? "JOB" : "SERVICE"}
          submitLabel="Salvar rascunho"
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}

export function EditOpportunity({ role }: { role: AccountRole }): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const router = useRouter();
  const [opportunity, setOpportunity] = useState<JobPostingInternalView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    listOwnJobPostings(token)
      .then((all) => {
        const found = all.find((item) => item.id === id);
        if (found) setOpportunity(found);
        else setError("Oportunidade não encontrada");
      })
      .catch((err: unknown) =>
        setError(errorMessage(err, "Erro ao carregar a oportunidade")),
      );
  }, [id, token]);

  async function handleSubmit(input: JobPostingFormInput): Promise<void> {
    if (!token) return;
    await updateJobPostingDraft(token, id, input);
    router.push(AREA[role].basePath);
  }

  if (error) {
    return (
      <div className="container container-narrow page">
        <BackToList role={role} />
        <Alert tone="error">{error}</Alert>
      </div>
    );
  }
  if (!opportunity) return <PageLoading label="Carregando oportunidade..." />;

  return (
    <div className="container container-narrow page">
      <BackToList role={role} />
      <PageHeader eyebrow="Editar oportunidade" title={opportunity.title} />
      {opportunity.status === "REJECTED" && opportunity.rejectionReason && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <Alert tone="error" title="Ajuste o que a moderação pediu">
            {opportunity.rejectionReason}
          </Alert>
        </div>
      )}
      <div className="card">
        <OpportunityForm
          defaultKind={opportunity.kind}
          submitLabel="Salvar alterações"
          onSubmit={handleSubmit}
          initialValues={{
            kind: opportunity.kind,
            title: opportunity.title,
            description: opportunity.description,
            requirements: opportunity.requirements,
            location: opportunity.location,
            salaryMinCents: opportunity.salaryRangeCents?.min,
            salaryMaxCents: opportunity.salaryRangeCents?.max,
            unlockCost: opportunity.unlockCost,
            contactEmail: opportunity.contactInfo.email ?? undefined,
            contactPhone: opportunity.contactInfo.phone ?? undefined,
            contactApplicationUrl: opportunity.contactInfo.applicationUrl ?? undefined,
          }}
        />
      </div>
    </div>
  );
}
