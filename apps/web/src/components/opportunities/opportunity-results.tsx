"use client";

import { SearchX } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ApiRequestError } from "../../lib/api/client";
import {
  JobPostingPublicView,
  listPublicJobPostings,
  OpportunityKind,
} from "../../lib/api/job-postings";
import { Alert } from "../ui/alert";
import { EmptyState } from "../ui/empty-state";
import { OpportunityCard, OpportunityCardSkeleton } from "./opportunity-card";

interface OpportunityResultsProps {
  location?: string;
  kind?: OpportunityKind;
  limit?: number;
  emptyAction?: ReactNode;
  onLoaded?: (count: number) => void;
}

export function OpportunityResults({
  location,
  kind,
  limit,
  emptyAction,
  onLoaded,
}: OpportunityResultsProps): JSX.Element {
  const [opportunities, setOpportunities] = useState<JobPostingPublicView[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setOpportunities(null);
    // why: debounce evita uma requisição por tecla digitada no filtro.
    const timer = setTimeout(() => {
      listPublicJobPostings({ location, kind })
        .then((result) => {
          if (cancelled) return;
          setOpportunities(result);
          onLoaded?.(result.length);
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setError(
              err instanceof ApiRequestError
                ? err.message
                : "Confira sua conexão e tente de novo.",
            );
          }
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [location, kind, onLoaded]);

  if (error) {
    return (
      <Alert tone="error" title="Não deu para carregar as oportunidades">
        {error}
      </Alert>
    );
  }

  if (opportunities === null) {
    return (
      <div className="job-list" role="status" aria-label="Carregando oportunidades">
        {Array.from({ length: limit ? Math.min(limit, 3) : 6 }, (_, index) => (
          <OpportunityCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (opportunities.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="Nenhuma oportunidade encontrada"
        description={
          location || kind
            ? "Não há oportunidades abertas com esses filtros agora. Tente outra cidade ou outro tipo."
            : "Ainda não há oportunidades publicadas. Volte em breve ou divulgue a sua."
        }
        action={emptyAction}
      />
    );
  }

  const visible = limit ? opportunities.slice(0, limit) : opportunities;

  return (
    <ul className="job-list">
      {visible.map((opportunity) => (
        <li key={opportunity.id}>
          <OpportunityCard opportunity={opportunity} />
        </li>
      ))}
    </ul>
  );
}
