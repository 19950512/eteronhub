"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

interface ShareButtonProps {
  path: string;
  title: string;
  label?: string;
  className?: string;
}

// why: no celular abre a folha de compartilhamento do sistema (WhatsApp, LinkedIn);
// no computador, onde ela quase nunca existe, copia o link.
export function ShareButton({
  path,
  title,
  label = "Compartilhar",
  className = "btn btn-secondary btn-sm",
}: ShareButtonProps): JSX.Element {
  const [feedback, setFeedback] = useState<string | null>(null);

  async function share(): Promise<void> {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Link copiado");
      setTimeout(() => setFeedback(null), 2500);
    } catch {
      setFeedback(url);
    }
  }

  return (
    <button type="button" className={className} onClick={share}>
      {feedback ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
      <span aria-live="polite">{feedback ?? label}</span>
    </button>
  );
}
