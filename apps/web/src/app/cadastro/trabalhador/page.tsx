"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { marketImages } from "../../../assets/images";
import { AuthShell } from "../../../components/auth/auth-shell";
import { Alert } from "../../../components/ui/alert";
import {
  EMPTY_LEGAL_CONSENT,
  LegalConsentFields,
} from "../../../components/legal/legal-consent-fields";
import { Field } from "../../../components/ui/field";
import { Spinner } from "../../../components/ui/spinner";
import { registerWorker } from "../../../lib/api/auth";
import { ApiRequestError } from "../../../lib/api/client";

export default function RegisterWorkerPage(): JSX.Element {
  const router = useRouter();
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
      router.push("/login?cadastro=trabalhador");
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível cadastrar o trabalhador",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image={marketImages.grindingSparks}
      headline="Seu lugar no mundo da estrutura metálica."
      description="Independentemente da sua especialidade ou do momento da sua carreira, o Eteron Hub é um espaço para apresentar seu trabalho, construir conexões e descobrir novas possibilidades."
      highlights={[
        "Apresente sua experiência e especialidades",
        "Busque oportunidades sem precisar de cadastro",
        "Contato direto com a empresa",
      ]}
    >
      <div className="auth-card-header">
        <span className="eyebrow">Para profissionais</span>
        <h1>Crie seu perfil profissional</h1>
        <p className="text-muted">
          Faça parte de quem projeta, fabrica, monta e constrói em aço. Com o perfil, você
          também desbloqueia o contato das empresas nas vagas.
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
        <Field id="cpf" label="CPF">
          <input
            id="cpf"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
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
          <input
            id="password"
            type="password"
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
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </AuthShell>
  );
}
