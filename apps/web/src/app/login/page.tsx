"use client";

import { Building2, LogIn, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { marketImages } from "../../assets/images";
import { AuthShell } from "../../components/auth/auth-shell";
import { Alert } from "../../components/ui/alert";
import { Field } from "../../components/ui/field";
import { PasswordInput } from "../../components/ui/password-input";
import { Spinner } from "../../components/ui/spinner";
import { AccountRole, login } from "../../lib/api/auth";
import { ApiRequestError } from "../../lib/api/client";
import { useAuth } from "../../lib/auth/auth-context";
import { HOME_BY_ROLE } from "../../lib/auth/use-enter-account";

const ACCOUNT_OPTIONS: Record<AccountRole, { label: string; icon: typeof LogIn }> = {
  WORKER: { label: "Entrar como profissional", icon: UserRound },
  COMPANY: { label: "Entrar como empresa", icon: Building2 },
};

function LoginForm(): JSX.Element {
  const router = useRouter();
  const auth = useAuth();
  const searchParams = useSearchParams();
  const registered = searchParams.has("cadastro");
  const accountDeleted = searchParams.get("conta") === "excluida";
  const passwordReset = searchParams.get("senha") === "redefinida";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [choices, setChoices] = useState<AccountRole[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function enter(role?: AccountRole): Promise<void> {
    setSubmitting(true);
    setError(null);
    try {
      const result = await login({ role, email, password });
      if ("chooseAccount" in result) {
        setChoices(result.chooseAccount);
        return;
      }
      auth.login(result.accessToken);
      router.push(HOME_BY_ROLE[result.role]);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Não foi possível entrar agora. Confira sua conexão e tente de novo.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    void enter();
  }

  if (choices) {
    return (
      <>
        <div className="auth-card-header">
          <h1>Em qual conta você quer entrar?</h1>
          <p className="text-muted">
            Seu e-mail tem um perfil profissional e um de empresa.
          </p>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="stack">
          {choices.map((role) => {
            const option = ACCOUNT_OPTIONS[role];
            return (
              <button
                key={role}
                type="button"
                className="btn btn-secondary btn-lg btn-block"
                disabled={submitting}
                onClick={() => enter(role)}
              >
                <option.icon aria-hidden="true" />
                {option.label}
              </button>
            );
          })}
          <button
            type="button"
            className="btn btn-ghost btn-block"
            disabled={submitting}
            onClick={() => setChoices(null)}
          >
            Usar outro e-mail
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="auth-card-header">
        <h1>Bem-vindo de volta!</h1>
        <p className="text-muted">Acesse sua conta e continue conectado ao setor.</p>
      </div>

      {accountDeleted && (
        <Alert tone="success" title="Conta excluída">
          Seus dados pessoais foram apagados. Guardamos só os registros financeiros e de
          aceite que a lei manda manter.
        </Alert>
      )}

      {registered && (
        <Alert tone="success" title="Cadastro concluído!">
          Agora é só entrar com o e-mail e a senha que você cadastrou.
        </Alert>
      )}

      {passwordReset && (
        <Alert tone="success" title="Senha redefinida">
          Agora é só entrar com a senha nova.
        </Alert>
      )}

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
        <Field id="password" label="Senha">
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <p className="text-sm" style={{ marginTop: "calc(-1 * var(--space-2))" }}>
          <Link href="/esqueci-senha">Esqueci minha senha</Link>
        </p>

        {error && <Alert tone="error">{error}</Alert>}

        <button
          className="btn btn-primary btn-lg btn-block"
          type="submit"
          disabled={submitting}
        >
          {submitting ? <Spinner /> : <LogIn aria-hidden="true" />}
          {submitting ? "Entrando..." : "Entrar no EteronHub"}
        </button>
      </form>

      <div className="auth-links">
        <p className="text-sm text-muted">Ainda não faz parte do EteronHub?</p>
        <Link href="/cadastro" className="btn btn-secondary btn-block">
          Criar meu perfil
        </Link>
        <p className="text-sm text-muted">
          <Link href="/termos-de-uso">Termos de Uso</Link>
          {" · "}
          <Link href="/politica-de-privacidade">Política de Privacidade</Link>
        </p>
      </div>
    </>
  );
}

export default function LoginPage(): JSX.Element {
  return (
    <AuthShell
      image={marketImages.steelAssembly}
      headline="Seu lugar no mundo da estrutura metálica."
      description="Um espaço para quem compartilha o conhecimento, a experiência e o propósito de construir em aço."
      highlights={[
        "Conecte-se com profissionais e empresas.",
        "Dê visibilidade aos seus trabalhos e projetos.",
        "Encontre parceiros e novas oportunidades.",
        "Faça parte do desenvolvimento do setor.",
      ]}
    >
      <Suspense fallback={<Spinner label="Carregando..." />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
