"use client";

import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { marketImages } from "../../assets/images";
import { AuthShell } from "../../components/auth/auth-shell";
import { Alert } from "../../components/ui/alert";
import { Field } from "../../components/ui/field";
import { Spinner } from "../../components/ui/spinner";
import { requestPasswordReset } from "../../lib/api/auth";
import { ApiRequestError } from "../../lib/api/client";
import { SUPPORT_CONTACT_EMAIL } from "../../lib/legal";

function ForgotPasswordForm(): JSX.Element {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await requestPasswordReset(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível enviar agora. Confira sua conexão e tente de novo.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (sentTo) {
    return (
      <>
        <div className="auth-card-header">
          <h1>Confira seu e-mail</h1>
        </div>
        <Alert tone="success" title="Pedido recebido">
          Se houver uma conta com <strong>{sentTo}</strong>, enviamos um link para criar
          uma nova senha. Ele vale por 1 hora.
        </Alert>
        <p className="text-sm text-muted">
          Não chegou em alguns minutos? Olhe a caixa de spam ou{" "}
          <button type="button" className="text-link" onClick={() => setSentTo(null)}>
            peça de novo
          </button>
          . Se o problema continuar, escreva para{" "}
          <a href={`mailto:${SUPPORT_CONTACT_EMAIL}`}>{SUPPORT_CONTACT_EMAIL}</a>.
        </p>
        <Link href="/login" className="btn btn-secondary btn-block">
          <ArrowLeft aria-hidden="true" />
          Voltar para o login
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="auth-card-header">
        <h1>Esqueceu sua senha?</h1>
        <p className="text-muted">
          Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.
        </p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <Field id="email" label="E-mail">
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        {error && <Alert tone="error">{error}</Alert>}

        <button
          className="btn btn-primary btn-lg btn-block"
          type="submit"
          disabled={submitting}
        >
          {submitting ? <Spinner /> : <Mail aria-hidden="true" />}
          {submitting ? "Enviando..." : "Enviar link"}
        </button>
      </form>

      <div className="auth-links">
        <Link href="/login" className="text-sm">
          Lembrou a senha? Entrar
        </Link>
      </div>
    </>
  );
}

export default function ForgotPasswordPage(): JSX.Element {
  return (
    <AuthShell
      image={marketImages.steelAssembly}
      headline="Recupere o acesso à sua conta."
      description="Enviamos um link seguro para o e-mail cadastrado. Ele vale por 1 hora e só pode ser usado uma vez."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
