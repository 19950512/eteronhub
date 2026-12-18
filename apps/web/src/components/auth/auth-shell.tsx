import Image from "next/image";
import type { ReactNode } from "react";
import type { MarketImage } from "../../assets/images";

interface AuthShellProps {
  image: MarketImage;
  headline: string;
  description: string | string[];
  highlights?: string[];
  closing?: string;
  children: ReactNode;
}

export function AuthShell({
  image,
  headline,
  description,
  highlights = [],
  closing,
  children,
}: AuthShellProps): JSX.Element {
  const paragraphs = Array.isArray(description) ? description : [description];
  return (
    <div className="auth-shell">
      <div className="auth-media">
        <Image
          src={image.src}
          alt=""
          fill
          priority
          sizes="(min-width: 960px) 50vw, 100vw"
          placeholder="blur"
        />
        <div className="auth-media-text">
          <span className="hub-eyebrow">Conexões que constroem</span>
          <h2>{headline}</h2>
          <div className="auth-media-details">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {highlights.length > 0 && (
              <ul className="auth-points">
                {highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            )}
            {closing && <p className="auth-closing">{closing}</p>}
          </div>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}
