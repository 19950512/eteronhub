"use client";

import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { marketImages } from "../../assets/images";
import { AuthShell } from "../../components/auth/auth-shell";
import { Alert } from "../../components/ui/alert";
import { Field } from "../../components/ui/field";
import { PasswordInput } from "../../components/ui/password-input";
import { Spinner } from "../../components/ui/spinner";
import { resetPassword } from "../../lib/api/auth";
import { ApiRequestError } from "../../lib/api/client";

function readTokenFromHash(): string | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return params.get("token");
}

function ResetPasswordForm(): JSX.Element {
  const router = useRouter();
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setToken(readTokenFromHash());
    // why: tira o segredo da barra de endereço e do histórico do navegador,
    // para não ficar à vista de quem usar o mesmo computador depois.
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!token) return;
    if (password !== confirmation) {
      setError("As duas senhas não são iguais.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await resetPassword({ token, password });
      router.push("/login?senha=redefinida");
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível salvar agora. Confira sua conexão e tente de novo.",
      );
      setSubmitting(false);
    }
  }

  if (token === undefined) {
    return <Spinner label="Carregando..." />;
  }

  if (!token) {
    return (
      <>
        <div className="auth-card-header">
          <h1>Link incompleto</h1>
        </div>
        <Alert tone="error">
          Abra o link exatamente como chegou no e-mail ou peça um novo.
        </Alert>
        <Link href="/esqueci-senha" className="btn btn-primary btn-block">
          Pedir novo link
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="auth-card-header">
        <h1>Crie uma nova senha</h1>
        <p className="text-muted">Depois de salvar, entre com a senha nova.</p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <Field id="password" label="Nova senha" hint="Mínimo de 8 caracteres">
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-describedby="password-hint"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Field id="confirmation" label="Repita a nova senha">
          <PasswordInput
            id="confirmation"
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
          />
        </Field>

        {error && (
          <Alert tone="error">
            {error}{" "}
            {error.includes("Peça um novo") && (
              <Link href="/esqueci-senha">Pedir novo link</Link>
            )}
          </Alert>
        )}

        <button
          className="btn btn-primary btn-lg btn-block"
          type="submit"
          disabled={submitting}
        >
          {submitting ? <Spinner /> : <KeyRound aria-hidden="true" />}
          {submitting ? "Salvando..." : "Salvar nova senha"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage(): JSX.Element {
  return (
    <AuthShell
      image={marketImages.steelAssembly}
      headline="Recupere o acesso à sua conta."
      description="Escolha uma senha nova, com pelo menos 8 caracteres, que você não use em outros sites."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
