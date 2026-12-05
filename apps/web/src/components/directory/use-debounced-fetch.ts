"use client";

import { useEffect, useState } from "react";
import { ApiRequestError } from "../../lib/api/client";

export interface FetchState<T> {
  data: T | null;
  error: string | null;
}

// why: debounce evita uma requisição por tecla digitada na busca.
export function useDebouncedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  fallbackError: string,
  delay = 250,
): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, error: null });
    const timer = setTimeout(() => {
      fetcher()
        .then((data) => {
          if (!cancelled) setState({ data, error: null });
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setState({
              data: null,
              error: err instanceof ApiRequestError ? err.message : fallbackError,
            });
          }
        });
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // invariant: `key` resume tudo de que o fetcher depende; o fetcher em si
    // muda a cada render e não pode entrar nas dependências.
  }, [key]);

  return state;
}
