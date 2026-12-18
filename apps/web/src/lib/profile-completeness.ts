import type { CompanyProfile, WorkerProfile } from "./api/profile";

export interface Completeness {
  percent: number;
  missing: string[];
}

interface Check {
  label: string;
  done: boolean;
}

function summarize(checks: Check[]): Completeness {
  const done = checks.filter((check) => check.done).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter((check) => !check.done).map((check) => check.label),
  };
}

export function workerCompleteness(profile: WorkerProfile): Completeness {
  return summarize([
    { label: "especialidade", done: Boolean(profile.headline) },
    { label: "área de atuação", done: profile.areas.length > 0 },
    { label: "cidade e estado", done: Boolean(profile.city && profile.state) },
    { label: "telefone", done: Boolean(profile.phone) },
    { label: "apresentação", done: Boolean(profile.bio) },
    { label: "segmentos", done: profile.segments.length > 0 },
    { label: "perfil público ligado", done: profile.publicProfile },
  ]);
}

export function companyCompleteness(profile: CompanyProfile): Completeness {
  return summarize([
    { label: "nome fantasia", done: Boolean(profile.nomeFantasia) },
    { label: "setor", done: Boolean(profile.sector) },
    { label: "área de atuação", done: profile.areas.length > 0 },
    { label: "cidade e estado", done: Boolean(profile.city && profile.state) },
    { label: "apresentação", done: Boolean(profile.description) },
    { label: "produtos e serviços", done: profile.services.length > 0 },
    { label: "WhatsApp", done: Boolean(profile.whatsapp) },
    { label: "perfil público ligado", done: profile.publicProfile },
  ]);
}
