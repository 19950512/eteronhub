// invariant: mesmas versões de apps/api/src/shared-kernel/domain/legal-consent.vo.ts
// — a API grava no aceite a versão que ela conhece; se o texto mudar aqui sem
// subir lá, o registro aponta para um texto que não é o que a pessoa leu.
export const TERMS_OF_USE_VERSION = "2026-12-22";
export const PRIVACY_POLICY_VERSION = "2026-12-22";
export const LEGAL_DOCUMENTS_EFFECTIVE_DATE = "22 de dezembro de 2026";

export const PRIVACY_CONTACT_EMAIL = "privacidade@eteronhub.com.br";
export const SUPPORT_CONTACT_EMAIL = "contato@eteronhub.com.br";

// invariant: só dígitos, com DDI e DDD (ex.: "5511987654321"). Vazio esconde o
// botão e o link do WhatsApp em vez de gerar um wa.me quebrado.
export const SUPPORT_WHATSAPP_NUMBER = "5554981143540";
const SUPPORT_WHATSAPP_GREETING = "Olá! Vim pelo site do EteronHub e tenho uma dúvida.";

export function supportWhatsAppUrl(): string | null {
  if (!/^\d{12,13}$/.test(SUPPORT_WHATSAPP_NUMBER)) return null;
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(SUPPORT_WHATSAPP_GREETING)}`;
}

export function formatSupportWhatsApp(): string {
  const match = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(SUPPORT_WHATSAPP_NUMBER);
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : SUPPORT_WHATSAPP_NUMBER;
}
