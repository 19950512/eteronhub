"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { marketImages } from "../../../assets/images";
import { AuthShell } from "../../../components/auth/auth-shell";
import {
  EMPTY_LEGAL_CONSENT,
  LegalConsentFields,
} from "../../../components/legal/legal-consent-fields";
import { Alert } from "../../../components/ui/alert";
import { Field } from "../../../components/ui/field";
import { PasswordInput } from "../../../components/ui/password-input";
import { Spinner } from "../../../components/ui/spinner";
import { registerWorker } from "../../../lib/api/auth";
import { ApiRequestError } from "../../../lib/api/client";
import { useEnterAfterSignup } from "../../../lib/auth/use-enter-account";

export default function RegisterProfessionalPage(): JSX.Element {
  const enterAfterSignup = useEnterAfterSignup();
  const [form, setForm] = useState({ cpf: "", nome: "", email: "", password: "" });
  const [consent, setConsent] = useState(EMPTY_LEGAL_CONSENT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await registerWorker({ ...form, ...consent });
      await enterAfterSignup("WORKER", { email: form.email, password: form.password });
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível criar seu perfil. Confira sua conexão e tente de novo.",
      );
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image={marketImages.beamLift}
      headline="Seu conhecimento e sua experiência merecem ser conhecidos."
      description="Independentemente da sua especialidade ou do momento da sua carreira, o EteronHub é um espaço para apresentar seu trabalho, construir conexões e descobrir novas possibilidades."
      highlights={[
        "Apresente sua experiência e suas especialidades.",
        "Compartilhe seus projetos e trabalhos.",
        "Seja encontrado por empresas e parceiros.",
        "Descubra novas oportunidades profissionais.",
      ]}
    >
      <div className="auth-card-header">
        <span className="eyebrow">Para profissionais</span>
        <h1>Crie seu perfil profissional</h1>
        <p className="text-muted">
          Construa sua presença no setor e faça parte de quem projeta, fabrica, monta e
          constrói em aço.
        </p>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <Field id="nome" label="Nome completo">
          <input
            id="nome"
            autoComplete="name"
            required
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
          />
        </Field>
        <Field id="cpf" label="CPF" hint="Só para identificar a conta. Nunca é exibido.">
          <input
            id="cpf"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            aria-describedby="cpf-hint"
            required
            value={form.cpf}
            onChange={(e) => setForm({ ...form, cpf: e.target.value })}
          />
        </Field>
        <Field id="email" label="E-mail">
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field id="password" label="Senha" hint="Mínimo de 8 caracteres">
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-describedby="password-hint"
            minLength={8}
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </Field>

        <LegalConsentFields
          value={consent}
          onChange={setConsent}
          adultLabel="Tenho 18 anos ou mais"
        />

        {error && <Alert tone="error">{error}</Alert>}

        <button
          className="btn btn-primary btn-lg btn-block"
          type="submit"
          disabled={submitting}
        >
          {submitting && <Spinner />}
          {submitting ? "Cadastrando..." : "Criar meu perfil"}
        </button>
      </form>
      <p className="text-sm text-muted text-center">
        Já faz parte do EteronHub? <Link href="/login">Entrar</Link>
      </p>
    </AuthShell>
  );
}
