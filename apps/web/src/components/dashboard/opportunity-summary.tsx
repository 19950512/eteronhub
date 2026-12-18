import { Plus } from "lucide-react";
import Link from "next/link";
import type {
  JobPostingInternalView,
  JobPostingStatus,
} from "../../lib/api/job-postings";

const SUMMARY: { status: JobPostingStatus; label: string }[] = [
  { status: "PUBLISHED", label: "Publicadas" },
  { status: "IN_MODERATION", label: "Em moderação" },
  { status: "DRAFT", label: "Rascunhos" },
  { status: "REJECTED", label: "Rejeitadas" },
];

export function OpportunityStats({
  opportunities,
}: {
  opportunities: JobPostingInternalView[];
}): JSX.Element {
  return (
    <div className="stats-grid">
      {SUMMARY.map((item) => (
        <div key={item.status} className="stat">
          <span className="stat-value">
            {opportunities.filter((entry) => entry.status === item.status).length}
          </span>
          <span className="stat-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

interface OpportunitySummaryProps {
  opportunities: JobPostingInternalView[];
  basePath: string;
  emptyText: string;
}

export function OpportunitySummary({
  opportunities,
  basePath,
  emptyText,
}: OpportunitySummaryProps): JSX.Element {
  return (
    <section className="card stack" aria-labelledby="resumo-oportunidades">
      <h2 id="resumo-oportunidades" className="card-title" style={{ margin: 0 }}>
        Minhas oportunidades
      </h2>
      {opportunities.length > 0 ? (
        <OpportunityStats opportunities={opportunities} />
      ) : (
        <p className="text-muted">{emptyText}</p>
      )}
      <div className="cluster">
        <Link className="btn btn-primary" href={`${basePath}/nova`}>
          <Plus aria-hidden="true" />
          Divulgar oportunidade
        </Link>
        {opportunities.length > 0 && (
          <Link className="btn btn-secondary" href={basePath}>
            Ver todas
          </Link>
        )}
      </div>
    </section>
  );
}
