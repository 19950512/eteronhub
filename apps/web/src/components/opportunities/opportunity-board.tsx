"use client";

import { MapPin } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import type { OpportunityKind } from "../../lib/api/job-postings";
import { isOpportunityKind, OPPORTUNITY_KINDS } from "../../lib/opportunity-options";
import { OpportunityResults } from "./opportunity-results";

export function OpportunityBoard(): JSX.Element {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialKind = searchParams.get("tipo");
  const [location, setLocation] = useState(searchParams.get("local") ?? "");
  const [kind, setKind] = useState<OpportunityKind | undefined>(
    isOpportunityKind(initialKind) ? initialKind : undefined,
  );
  const [count, setCount] = useState<number | null>(null);
  const handleLoaded = useCallback((total: number) => setCount(total), []);

  function update(next: { location: string; kind: OpportunityKind | undefined }): void {
    setLocation(next.location);
    setKind(next.kind);
    setCount(null);
    const params = new URLSearchParams();
    if (next.location) params.set("local", next.location);
    if (next.kind) params.set("tipo", next.kind);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <>
      <div className="filter-bar">
        <div className="input-group">
          <MapPin aria-hidden="true" />
          <label htmlFor="filtro-local" className="sr-only">
            Filtrar por cidade ou região
          </label>
          <input
            id="filtro-local"
            className="input"
            type="search"
            inputMode="search"
            autoComplete="address-level2"
            placeholder="Cidade, estado ou região"
            value={location}
            onChange={(event) => update({ location: event.target.value, kind })}
          />
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {count === null
            ? "Buscando oportunidades..."
            : `${count} ${count === 1 ? "oportunidade encontrada" : "oportunidades encontradas"}`}
        </p>
      </div>
      <div className="area-chips" role="group" aria-label="Tipo de oportunidade">
        <button
          type="button"
          className="chip chip-toggle"
          aria-pressed={!kind && !location}
          onClick={() => update({ location: "", kind: undefined })}
        >
          Todas
        </button>
        {OPPORTUNITY_KINDS.map((option) => (
          <button
            key={option.code}
            type="button"
            className="chip chip-toggle"
            aria-pressed={kind === option.code}
            onClick={() =>
              update({ location, kind: kind === option.code ? undefined : option.code })
            }
          >
            {option.plural}
          </button>
        ))}
      </div>
      <OpportunityResults location={location} kind={kind} onLoaded={handleLoaded} />
    </>
  );
}
