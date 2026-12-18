import { ArrowRight, Circle, CircleCheck } from "lucide-react";
import Link from "next/link";
import type { Completeness } from "../../lib/profile-completeness";
import { ShareButton } from "../ui/share-button";

export interface WelcomeStep {
  href: string;
  title: string;
  description: string;
  done?: boolean;
}

interface WelcomeCardProps {
  title: string;
  text: string;
  question: string;
  progressLabel: string;
  completeness: Completeness;
  steps: WelcomeStep[];
  publicPath: string | null;
  shareTitle: string;
}

export function WelcomeCard({
  title,
  text,
  question,
  progressLabel,
  completeness,
  steps,
  publicPath,
  shareTitle,
}: WelcomeCardProps): JSX.Element {
  const { percent, missing } = completeness;
  const settled = steps.every((step) => step.done !== false);
  return (
    <section className="card welcome-card" aria-labelledby="boas-vindas">
      <div className="stack-sm">
        <h2 id="boas-vindas">{title}</h2>
        {!settled && <p className="text-muted">{text}</p>}
      </div>

      <div className="completeness">
        <div className="cluster-between">
          <strong id="progresso-perfil">{progressLabel}</strong>
          <span>{percent}% completo</span>
        </div>
        <div
          className="completeness-track"
          role="progressbar"
          aria-labelledby="progresso-perfil"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="completeness-fill" style={{ width: `${percent}%` }} />
        </div>
        {missing.length > 0 && (
          <p className="text-sm text-muted">Falta: {missing.join(", ")}.</p>
        )}
        {publicPath && (
          <div className="cluster">
            <Link href={publicPath} className="btn btn-secondary btn-sm">
              Ver perfil público
            </Link>
            <ShareButton
              path={publicPath}
              title={shareTitle}
              label="Compartilhar perfil"
            />
          </div>
        )}
      </div>

      {!settled && (
        <div>
          <h3 className="card-title">{question}</h3>
          <ul className="step-list">
            {steps.map((step) => (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className="step-link"
                  data-done={step.done ? "true" : undefined}
                >
                  {step.done ? (
                    <CircleCheck aria-hidden="true" />
                  ) : (
                    <Circle aria-hidden="true" />
                  )}
                  <span>
                    <strong>
                      {step.title}
                      {step.done && <span className="sr-only"> (feito)</span>}
                    </strong>
                    <span className="text-sm text-muted">{step.description}</span>
                  </span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
