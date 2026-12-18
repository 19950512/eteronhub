"use client";

import {
  ArrowLeft,
  Building2,
  CalendarClock,
  ExternalLink,
  LockKeyhole,
  LockOpen,
  Mail,
  MapPin,
  Phone,
  SearchX,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "../../../components/ui/alert";
import { EmptyState } from "../../../components/ui/empty-state";
import { PageLoading, Spinner } from "../../../components/ui/spinner";
import { ApiRequestError } from "../../../lib/api/client";
import {
  getJobPostingDetails,
  JobPostingPublicView,
  JobPostingUnlockedView,
} from "../../../lib/api/job-postings";
import { unlockJobPosting } from "../../../lib/api/job-unlock";
import { useAuth } from "../../../lib/auth/auth-context";
import { formatDate, formatSalaryRange } from "../../../lib/format";
import {
  hiddenPublisherLabel,
  opportunityKindLabel,
} from "../../../lib/opportunity-options";

function isUnlocked(
  view: JobPostingPublicView | JobPostingUnlockedView,
): view is JobPostingUnlockedView {
  return "publisherName" in view;
}

function ContactCard({
  opportunity,
}: {
  opportunity: JobPostingUnlockedView;
}): JSX.Element {
  const { email, phone, applicationUrl } = opportunity.contactInfo;
  return (
    <div className="card stack" id="contato">
      <div>
        <p className="eyebrow" style={{ color: "var(--color-success)" }}>
          {opportunity.isOwner ? "Sua oportunidade" : "Contato desbloqueado"}
        </p>
        <h2 className="card-title" style={{ margin: 0 }}>
          {opportunity.publisherName}
        </h2>
      </div>
      <div className="contact-actions">
        {phone && (
          <a
            className="btn btn-primary btn-block"
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
          >
            <Phone aria-hidden="true" />
            Ligar: {phone}
          </a>
        )}
        {email && (
          <a
            className="btn btn-secondary btn-block break-anywhere"
            href={`mailto:${email}`}
          >
            <Mail aria-hidden="true" />
            {email}
          </a>
        )}
        {applicationUrl && (
          <a
            className="btn btn-secondary btn-block"
            href={applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink aria-hidden="true" />
            Abrir link de contato
          </a>
        )}
      </div>
      <p className="text-xs text-muted">
        {opportunity.isOwner
          ? "É isto que aparece para quem desbloquear. O público vê o anúncio sem o seu nome e sem o contato."
          : "Diga que encontrou a oportunidade no EteronHub. Nunca pague taxas para participar de processos seletivos."}
      </p>
    </div>
  );
}

export default function OpportunityDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { token, payload, isLoading: authLoading } = useAuth();
  const [opportunity, setOpportunity] = useState<
    JobPostingPublicView | JobPostingUnlockedView | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // why: espera a sessão hidratar (token no localStorage) antes de buscar — a
    // primeira requisição sairia sem Authorization e, se respondesse depois da
    // autenticada, trocaria o resultado certo pela versão anônima.
    if (authLoading) return;

    let cancelled = false;
    setError(null);
    getJobPostingDetails(id, token ?? undefined)
      .then((result) => {
        if (!cancelled) setOpportunity(result);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(
            err instanceof ApiRequestError ? err.message : "Oportunidade não encontrada",
          );
      });

    return () => {
      cancelled = true;
    };
  }, [id, token, authLoading, reloadCount]);

  async function handleUnlock(): Promise<void> {
    if (!token) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      await unlockJobPosting(token, id);
      setReloadCount((count) => count + 1);
    } catch (err) {
      setUnlockError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível desbloquear a oportunidade",
      );
    } finally {
      setUnlocking(false);
    }
  }

  if (error) {
    return (
      <div className="container page">
        <EmptyState
          icon={SearchX}
          title="Oportunidade indisponível"
          description={`${error}. Ela pode ter sido encerrada ou expirado.`}
          action={
            <Link href="/oportunidades" className="btn btn-primary">
              Ver outras oportunidades
            </Link>
          }
        />
      </div>
    );
  }

  if (!opportunity) {
    return <PageLoading label="Carregando oportunidade..." />;
  }

  const unlocked = isUnlocked(opportunity);
  const fromCompany = opportunity.publishedBy === "COMPANY";
  const PublisherIcon = fromCompany ? Building2 : UserRound;
  const isWorker = payload?.role === "WORKER";
  const unlockLabel = unlocking
    ? "Desbloqueando..."
    : `Desbloquear por ${opportunity.unlockCost} créditos`;

  const unlockCard = (
    <div className="card stack" id="desbloquear">
      <div>
        <p className="eyebrow">{hiddenPublisherLabel(opportunity.publishedBy)}</p>
        <h2 className="card-title" style={{ margin: 0 }}>
          Veja quem publicou
        </h2>
      </div>
      <div className="locked-preview" aria-hidden="true">
        <span className="locked-line" style={{ width: "70%" }} />
        <span className="locked-line" style={{ width: "50%" }} />
        <span className="locked-line" style={{ width: "60%" }} />
      </div>
      <p className="text-sm text-muted">
        Desbloqueie por <strong>{opportunity.unlockCost} créditos</strong> para ver o nome{" "}
        {fromCompany ? "da empresa" : "do profissional"} e os contatos informados.
      </p>
      {unlockError && (
        <Alert tone="error">
          {unlockError} <Link href="/painel/creditos">Comprar créditos</Link>
        </Alert>
      )}
      {isWorker && (
        <>
          <button
            className="btn btn-primary btn-lg btn-block"
            onClick={handleUnlock}
            disabled={unlocking}
          >
            {unlocking ? <Spinner /> : <LockOpen aria-hidden="true" />}
            {unlockLabel}
          </button>
          <Link href="/painel/creditos" className="btn btn-ghost btn-block">
            <Wallet aria-hidden="true" />
            Comprar créditos
          </Link>
        </>
      )}
      {!payload && (
        <>
          <Link href="/login" className="btn btn-primary btn-lg btn-block">
            Entrar para desbloquear
          </Link>
          <Link href="/cadastro/profissional" className="btn btn-secondary btn-block">
            Criar meu perfil
          </Link>
        </>
      )}
      {payload && !isWorker && (
        <p className="text-sm text-muted">
          O desbloqueio é feito com uma conta de profissional.
        </p>
      )}
    </div>
  );

  return (
    <div className="container page">
      <Link
        href="/oportunidades"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: "var(--space-4)", marginLeft: -12 }}
      >
        <ArrowLeft aria-hidden="true" />
        Todas as oportunidades
      </Link>

      <div className="with-sidebar">
        <article className="card stack-lg">
          <header className="job-detail-header">
            <div className="cluster">
              <span className="chip chip-primary">
                {opportunityKindLabel(opportunity.kind)}
              </span>
              {unlocked ? (
                <span className="badge badge-success">
                  {opportunity.isOwner ? "Publicada por você" : "Desbloqueada"}
                </span>
              ) : (
                <span className="chip">
                  <LockKeyhole aria-hidden="true" />
                  {hiddenPublisherLabel(opportunity.publishedBy)}
                </span>
              )}
            </div>
            <h1 className="break-anywhere">{opportunity.title}</h1>
            <div className="meta-row">
              {unlocked && (
                <span>
                  <PublisherIcon aria-hidden="true" />
                  {opportunity.publisherName}
                </span>
              )}
              <span>
                <MapPin aria-hidden="true" />
                {opportunity.location}
              </span>
              {opportunity.publishedAt && (
                <span>
                  <CalendarClock aria-hidden="true" />
                  Publicada em {formatDate(opportunity.publishedAt)}
                </span>
              )}
            </div>
            <div className="salary-block">
              <span className="text-xs text-muted">
                {opportunity.kind === "JOB" ? "Faixa salarial" : "Valor"}
              </span>
              <strong>{formatSalaryRange(opportunity.salaryRangeCents)}</strong>
            </div>
          </header>

          <section className="prose">
            <h2>Descrição</h2>
            <p className="pre-line">{opportunity.description}</p>
          </section>

          <section className="prose">
            <h2>Requisitos</h2>
            <p className="pre-line">{opportunity.requirements}</p>
          </section>
        </article>

        <aside className="stack">
          {unlocked ? <ContactCard opportunity={opportunity} /> : unlockCard}
        </aside>
      </div>

      {!unlocked && (isWorker || !payload) && (
        <div className="mobile-action-bar" style={{ marginTop: "var(--space-6)" }}>
          <div>
            <p className="text-xs" style={{ color: "var(--steel-300)" }}>
              Contato de quem publicou
            </p>
            <p style={{ fontWeight: 700 }}>{opportunity.unlockCost} créditos</p>
          </div>
          {isWorker ? (
            <button
              className="btn btn-primary"
              onClick={handleUnlock}
              disabled={unlocking}
            >
              {unlocking ? <Spinner /> : <LockOpen aria-hidden="true" />}
              Desbloquear
            </button>
          ) : (
            <Link href="/login" className="btn btn-primary">
              Entrar
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
