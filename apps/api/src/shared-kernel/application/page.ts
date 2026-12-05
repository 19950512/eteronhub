export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE = 1000;

export function normalizePage(value: number | undefined): number {
  if (!value || !Number.isInteger(value) || value < 1) return 1;
  return Math.min(value, MAX_PAGE);
}

// why: o termo de busca vai para um ILIKE/contains; sem escapar, "%" e "_"
// digitados pelo visitante virariam curingas.
export function escapeLikePattern(term: string): string {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`);
}
