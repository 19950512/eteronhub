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
import { registerCompany } from "../../../lib/api/auth";
import { ApiRequestError } from "../../../lib/api/client";
import { useEnterAfterSignup } from "../../../lib/auth/use-enter-account";

export default function RegisterCompanyPage(): JSX.Element {
  const enterAfterSignup = useEnterAfterSignup();
  const [form, setForm] = useState({
    cnpj: "",
    razaoSocial: "",
    nomeFantasia: "",
    email: "",
    password: "",
  });
  const [consent, setConsent] = useState(EMPTY_LEGAL_CONSENT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await registerCompany({
        ...form,
        nomeFantasia: form.nomeFantasia || undefined,
        ...consent,
      });
      await enterAfterSignup("COMPANY", {
        email: form.email,
        password: form.password,
      });
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível cadastrar a empresa. Confira sua conexão e tente de novo.",
      );
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image={marketImages.girderYard}
      headline="Grandes negócios começam com boas conexões."
      description={[
        "Sua empresa faz parte de uma cadeia que transforma conhecimento, tecnologia e aço em grandes realizações.",
        "O EteronHub é o espaço para apresentar sua empresa, fortalecer sua presença no setor e construir novas relações de negócio.",
      ]}
      highlights={[
        "Dê visibilidade à sua empresa, seus produtos e serviços.",
        "Compartilhe seus projetos e realizações.",
        "Encontre fornecedores e parceiros especializados.",
        "Conecte-se com profissionais de toda a cadeia.",
        "Descubra novas oportunidades de negócio.",
      ]}
      closing="Faça parte de um setor que cresce quando está conectado."
    >
      <div className="auth-card-header">
        <span className="eyebrow">Para empresas</span>
        <h1>Crie o perfil da sua empresa</h1>
        <p className="text-muted">
          O primeiro passo para conectar sua empresa ao universo da construção metálica.
        </p>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <Field
          id="cnpj"
          label="CNPJ"
          hint="Somente números ou no formato 00.000.000/0000-00. Não aparece no perfil público."
        >
          <input
            id="cnpj"
            inputMode="numeric"
            autoComplete="off"
            placeholder="00.000.000/0000-00"
            aria-describedby="cnpj-hint"
            required
            value={form.cnpj}
            onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
          />
        </Field>
        <Field id="razaoSocial" label="Razão social">
          <input
            id="razaoSocial"
            autoComplete="organization"
            required
            value={form.razaoSocial}
            onChange={(e) => setForm({ ...form, razaoSocial: e.target.value })}
          />
        </Field>
        <Field id="nomeFantasia" label="Nome fantasia" optional>
          <input
            id="nomeFantasia"
            value={form.nomeFantasia}
            onChange={(e) => setForm({ ...form, nomeFantasia: e.target.value })}
          />
        </Field>
        <Field id="email" label="E-mail corporativo">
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
          adultLabel="Tenho 18 anos ou mais e posso representar esta empresa"
        />

        {error && <Alert tone="error">{error}</Alert>}

        <button
          className="btn btn-primary btn-lg btn-block"
          type="submit"
          disabled={submitting}
        >
          {submitting && <Spinner />}
          {submitting ? "Cadastrando..." : "Cadastrar minha empresa"}
        </button>
      </form>
      <p className="text-sm text-muted text-center">
        Sua empresa já faz parte do Hub? <Link href="/login">Entrar</Link>
      </p>
    </AuthShell>
  );
}
