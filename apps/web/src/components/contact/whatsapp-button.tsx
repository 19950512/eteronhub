import { MessageCircle } from "lucide-react";
import { supportWhatsAppUrl } from "../../lib/legal";

export function WhatsAppButton(): JSX.Element | null {
  const href = supportWhatsAppUrl();
  if (!href) return null;

  return (
    <a
      className="whatsapp-fab"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tirar dúvidas pelo WhatsApp (abre em nova aba)"
    >
      <MessageCircle aria-hidden="true" size={26} />
      <span className="whatsapp-fab-label">Dúvidas? Fale conosco</span>
    </a>
  );
}
