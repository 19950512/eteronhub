import { ValidationError } from "./domain-error";

export class InvalidOtherOptionError extends ValidationError {}

export const OTHER_OPTION_MAX_LENGTH = 80;

// invariant: o texto livre só existe junto da opção "Outros" — desmarcar apaga
// o texto, e marcar sem escrever é recusado, porque "Outros" sozinho não informa nada.
export function normalizeOtherOption(input: {
  selected: boolean;
  text: string | null | undefined;
  label: string;
}): string | null {
  if (!input.selected) return null;
  const text = input.text?.trim().replace(/\s+/g, " ") || null;
  if (!text) {
    throw new InvalidOtherOptionError(`Escreva qual é ${input.label}`);
  }
  if (text.length > OTHER_OPTION_MAX_LENGTH) {
    throw new InvalidOtherOptionError(
      `O texto de "Outros" deve ter no máximo ${OTHER_OPTION_MAX_LENGTH} caracteres`,
    );
  }
  return text;
}
