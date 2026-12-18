"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { BRAZILIAN_STATES, VALUE_CHAIN_AREAS } from "../../lib/profile-options";
import { DirectoryQueryState } from "./use-directory-query";

interface DirectoryFiltersProps {
  state: DirectoryQueryState;
  onChange: (next: Partial<DirectoryQueryState>) => void;
  searchLabel: string;
  searchPlaceholder: string;
  allLabel: string;
}

export function DirectoryFilters({
  state,
  onChange,
  searchLabel,
  searchPlaceholder,
  allLabel,
}: DirectoryFiltersProps): JSX.Element {
  const [q, setQ] = useState(state.q);

  useEffect(() => setQ(state.q), [state.q]);

  return (
    <>
      <form
        className="directory-filters"
        role="search"
        onSubmit={(event) => event.preventDefault()}
      >
        <div>
          <label htmlFor="filtro-busca">{searchLabel}</label>
          <div className="input-group">
            <Search aria-hidden="true" />
            <input
              id="filtro-busca"
              className="input"
              type="search"
              placeholder={searchPlaceholder}
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                onChange({ q: event.target.value });
              }}
            />
          </div>
        </div>
        <div>
          <label htmlFor="filtro-area">Área</label>
          <select
            id="filtro-area"
            className="input"
            value={state.area}
            onChange={(event) => onChange({ area: event.target.value })}
          >
            <option value="">Todas</option>
            {VALUE_CHAIN_AREAS.map((area) => (
              <option key={area.code} value={area.code}>
                {area.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-uf">Estado</label>
          <select
            id="filtro-uf"
            className="input"
            value={state.uf}
            onChange={(event) => onChange({ uf: event.target.value })}
          >
            <option value="">Todos</option>
            {BRAZILIAN_STATES.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </div>
      </form>
      <div className="area-chips" role="group" aria-label="Atalhos por área">
        <button
          type="button"
          className="chip chip-toggle"
          aria-pressed={!state.q && !state.area && !state.uf}
          onClick={() => onChange({ q: "", area: "", uf: "" })}
        >
          {allLabel}
        </button>
        {VALUE_CHAIN_AREAS.map((area) => (
          <button
            key={area.code}
            type="button"
            className="chip chip-toggle"
            aria-pressed={state.area === area.code}
            onClick={() => onChange({ area: state.area === area.code ? "" : area.code })}
          >
            {area.short}
          </button>
        ))}
      </div>
    </>
  );
}
