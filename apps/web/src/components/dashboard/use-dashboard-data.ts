"use client";

import { useEffect, useState } from "react";
import { ApiRequestError } from "../../lib/api/client";
import { JobPostingInternalView, listOwnJobPostings } from "../../lib/api/job-postings";
import { listOwnProjects, OwnProject } from "../../lib/api/projects";

export interface DashboardData<P> {
  profile: P;
  opportunities: JobPostingInternalView[];
  projects: OwnProject[];
}

export function useDashboardData<P>(
  token: string | null,
  loadProfile: (token: string) => Promise<P>,
): { data: DashboardData<P> | null; error: string | null } {
  const [data, setData] = useState<DashboardData<P> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    Promise.all([loadProfile(token), listOwnJobPostings(token), listOwnProjects(token)])
      .then(([profile, opportunities, projects]) => {
        if (!cancelled) setData({ profile, opportunities, projects });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof ApiRequestError
            ? err.message
            : "Não foi possível carregar o painel. Confira sua conexão e tente de novo.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [token, loadProfile]);

  return { data, error };
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
