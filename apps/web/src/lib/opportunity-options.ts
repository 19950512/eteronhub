import type { OpportunityKind, OpportunityPublisher } from "./api/job-postings";

// invariant: espelha OPPORTUNITY_KINDS
// (apps/api/src/modules/job-posting/domain/opportunity-kind.ts).
export const OPPORTUNITY_KINDS: {
  code: OpportunityKind;
  label: string;
  plural: string;
  hint: string;
}[] = [
  {
    code: "JOB",
    label: "Vaga",
    plural: "Vagas",
    hint: "Contratação de uma pessoa. A faixa salarial é obrigatória.",
  },
  {
    code: "SERVICE",
    label: "Serviço",
    plural: "Serviços",
    hint: "Um trabalho com começo e fim: detalhamento, cálculo, montagem, pintura.",
  },
  {
    code: "PARTNERSHIP",
    label: "Parceria",
    plural: "Parcerias",
    hint: "Alguém para dividir um projeto, atender junto ou somar capacidade.",
  },
];

const KIND_LABELS: Record<string, string> = Object.fromEntries(
  OPPORTUNITY_KINDS.map((kind) => [kind.code, kind.label]),
);

export function opportunityKindLabel(kind: string): string {
  return KIND_LABELS[kind] ?? kind;
}

export function isOpportunityKind(value: string | null): value is OpportunityKind {
  return OPPORTUNITY_KINDS.some((kind) => kind.code === value);
}

const PUBLISHER_LABELS: Record<OpportunityPublisher, string> = {
  COMPANY: "Empresa",
  WORKER: "Profissional",
};

export function publisherLabel(publisher: OpportunityPublisher): string {
  return PUBLISHER_LABELS[publisher];
}

// why: quem publica continua anônimo até o desbloqueio; a tela diz só se é uma
// empresa ou um profissional.
export function hiddenPublisherLabel(publisher: OpportunityPublisher): string {
  return publisher === "COMPANY" ? "Empresa oculta" : "Profissional oculto";
}
