import { ValidationError } from "../../../shared-kernel/domain/domain-error";

export class InvalidOpportunityKindError extends ValidationError {}

// invariant: espelha o enum OpportunityKind do Prisma e OPPORTUNITY_KINDS em
// apps/web/src/lib/opportunity-options.ts — os três mudam juntos.
export const OPPORTUNITY_KINDS = ["JOB", "SERVICE", "PARTNERSHIP"] as const;

export type OpportunityKind = (typeof OPPORTUNITY_KINDS)[number];

export function parseOpportunityKind(value: string): OpportunityKind {
  if (!(OPPORTUNITY_KINDS as readonly string[]).includes(value)) {
    throw new InvalidOpportunityKindError(`Tipo de oportunidade inválido: ${value}`);
  }
  return value as OpportunityKind;
}
