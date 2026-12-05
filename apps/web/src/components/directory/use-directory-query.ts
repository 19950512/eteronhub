"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

export interface DirectoryQueryState {
  q: string;
  area: string;
  uf: string;
  page: number;
}

// why: os filtros vivem na URL (?q=&area=&uf=&pagina=) para que o link de uma
// busca possa ser compartilhado e o botão "voltar" funcione.
export function useDirectoryQuery(): [
  DirectoryQueryState,
  (next: Partial<DirectoryQueryState>) => void,
] {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const state = useMemo<DirectoryQueryState>(
    () => ({
      q: searchParams.get("q") ?? "",
      area: searchParams.get("area") ?? "",
      uf: searchParams.get("uf") ?? "",
      page: Math.max(1, Number(searchParams.get("pagina")) || 1),
    }),
    [searchParams],
  );

  const update = useCallback(
    (next: Partial<DirectoryQueryState>) => {
      const merged = { ...state, page: 1, ...next };
      const params = new URLSearchParams();
      if (merged.q) params.set("q", merged.q);
      if (merged.area) params.set("area", merged.area);
      if (merged.uf) params.set("uf", merged.uf);
      if (merged.page > 1) params.set("pagina", String(merged.page));
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [state, router, pathname],
  );

  return [state, update];
}
