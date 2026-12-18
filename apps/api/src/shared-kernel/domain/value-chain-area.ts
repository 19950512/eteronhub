import { ValidationError } from "./domain-error";

export class InvalidValueChainAreaError extends ValidationError {}

// invariant: espelha o enum ValueChainArea do Prisma e VALUE_CHAIN_AREAS em
// apps/web/src/lib/profile-options.ts — os três mudam juntos.
export const VALUE_CHAIN_AREAS = [
  "ENGENHARIA",
  "PROJETOS",
  "FABRICACAO",
  "MONTAGEM",
  "FORNECEDORES",
  "TECNOLOGIA",
  "GESTAO_OBRAS",
  "INSPECAO_QUALIDADE",
  "PINTURA_GALVANIZACAO",
  "TRANSPORTE_ICAMENTO",
  "COMERCIAL",
  "CONSULTORIA_ENSINO",
  "OUTROS",
] as const;

export type ValueChainArea = (typeof VALUE_CHAIN_AREAS)[number];

export function isValueChainArea(value: string): value is ValueChainArea {
  return (VALUE_CHAIN_AREAS as readonly string[]).includes(value);
}

export function parseValueChainArea(value: string): ValueChainArea {
  if (!isValueChainArea(value)) {
    throw new InvalidValueChainAreaError(`Área de atuação inválida: ${value}`);
  }
  return value;
}
