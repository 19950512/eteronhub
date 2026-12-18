import { ArrowRight } from "lucide-react";
import Link from "next/link";

export interface Shortcut {
  href: string;
  title: string;
  description: string;
}

export function ShortcutCards({ shortcuts }: { shortcuts: Shortcut[] }): JSX.Element {
  return (
    <section className="grid-3" aria-label="Atalhos">
      {shortcuts.map((shortcut) => (
        <Link
          key={shortcut.href}
          href={shortcut.href}
          className="card card-interactive stack"
        >
          <div className="stack-sm">
            <h3>{shortcut.title}</h3>
            <p className="text-sm text-muted">{shortcut.description}</p>
          </div>
          <span className="job-card-cta">
            Acessar
            <ArrowRight aria-hidden="true" />
          </span>
        </Link>
      ))}
    </section>
  );
}
