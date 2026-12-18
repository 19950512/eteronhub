"use client";

import { Plus, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OpportunitySummary } from "../../components/dashboard/opportunity-summary";
import { Shortcut, ShortcutCards } from "../../components/dashboard/shortcut-cards";
import {
  firstName,
  useDashboardData,
} from "../../components/dashboard/use-dashboard-data";
import { WelcomeCard } from "../../components/dashboard/welcome-card";
import { Alert } from "../../components/ui/alert";
import { PageHeader } from "../../components/ui/page-header";
import { PageLoading } from "../../components/ui/spinner";
import { ApiRequestError } from "../../lib/api/client";
import { getWalletBalance, WalletBalance } from "../../lib/api/credit";
import { getWorkerProfile } from "../../lib/api/profile";
import { useAuth } from "../../lib/auth/auth-context";
import { RequireRole } from "../../lib/auth/require-role";
import { formatDate } from "../../lib/format";
import { workerCompleteness } from "../../lib/profile-completeness";

const SHORTCUTS: Shortcut[] = [
  {
    href: "/oportunidades",
    title: "Buscar oportunidades",
    description: "Vagas, serviços e parcerias abertas no setor.",
  },
  {
    href: "/painel/desbloqueios",
    title: "Oportunidades desbloqueadas",
    description: "Reveja os contatos que você já desbloqueou.",
  },
  {
    href: "/empresas",
    title: "Conhecer empresas",
    description: "Fabricantes, fornecedores, escritórios e montadoras.",
  },
];

function WalletCard({ token }: { token: string | null }): JSX.Element {
  const [wallet, setWallet] = useState<WalletBalance | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    getWalletBalance(token)
      .then(setWallet)
      .catch((err: unknown) =>
        setError(err instanceof ApiRequestError ? err.message : "Erro ao carregar saldo"),
      );
  }, [token]);

  return (
    <section className="card card-inverse balance-card" aria-labelledby="saldo-titulo">
      <div className="cluster-between">
        <h2
          id="saldo-titulo"
          className="stat-label"
          style={{ color: "var(--steel-300)" }}
        >
          Saldo de créditos
        </h2>
        <Wallet aria-hidden="true" color="var(--brass-400)" />
      </div>
      {error ? (
        <Alert tone="error">{error}</Alert>
      ) : (
        <div className="balance-value" aria-live="polite">
          {wallet ? (
            <strong>{wallet.balance}</strong>
          ) : (
            <span className="skeleton" style={{ width: 96, height: 56, opacity: 0.3 }} />
          )}
          <span>créditos</span>
        </div>
      )}
      <p className="text-sm text-muted">
        Os créditos desbloqueiam o contato de quem publicou uma oportunidade.
        {wallet && ` Atualizado em ${formatDate(wallet.updatedAt)}.`}
      </p>
      <div className="cluster">
        <Link className="btn btn-primary" href="/painel/creditos">
          <Plus aria-hidden="true" />
          Comprar créditos
        </Link>
        <Link className="btn btn-on-dark" href="/oportunidades">
          Ver oportunidades
        </Link>
      </div>
    </section>
  );
}

function WorkerDashboard(): JSX.Element {
  const { token } = useAuth();
  const { data, error } = useDashboardData(token, getWorkerProfile);

  if (error) {
    return (
      <div className="container page">
        <PageHeader eyebrow="Área do profissional" title="Meu painel" />
        <Alert tone="error">{error}</Alert>
      </div>
    );
  }
  if (!data) return <PageLoading label="Carregando seu painel..." />;

  const { profile, opportunities, projects } = data;
  const completeness = workerCompleteness(profile);

  return (
    <div className="container page">
      <PageHeader
        eyebrow="Área do profissional"
        title="Meu painel"
        description={`Olá, ${firstName(profile.nome)}.`}
      />
      <div className="stack-lg">
        <WelcomeCard
          title="Você também faz parte dessa estrutura."
          text="Bem-vindo ao EteronHub, o espaço de quem projeta, fabrica, monta e constrói em aço. Seu perfil é a sua apresentação para empresas e parceiros."
          question="Vamos apresentar seu trabalho ao setor?"
          progressLabel="Seu perfil profissional"
          completeness={completeness}
          publicPath={profile.publicProfile ? `/profissionais/${profile.id}` : null}
          shareTitle={`${profile.nome} no EteronHub`}
          steps={[
            {
              href: "/painel/perfil",
              title: "Completar meu perfil",
              description: "Especialidade, áreas, segmentos e sistemas que você domina.",
              done: completeness.percent === 100,
            },
            {
              href: "/painel/projetos",
              title: "Publicar meu primeiro projeto",
              description: "Mostre ao setor o que você constrói.",
              done: projects.length > 0,
            },
            {
              href: "/profissionais",
              title: "Conhecer empresas e profissionais",
              description: "Encontre quem pode construir junto com você.",
            },
            {
              href: "/painel/oportunidades/nova",
              title: "Divulgar uma oportunidade",
              description: "Precisa de ajuda em um serviço ou de um parceiro? Publique.",
              done: opportunities.length > 0,
            },
          ]}
        />
        <WalletCard token={token} />
        <OpportunitySummary
          opportunities={opportunities}
          basePath="/painel/oportunidades"
          emptyText="Precisa de ajuda em um projeto ou de alguém para somar? Divulgue aqui."
        />
        <ShortcutCards shortcuts={SHORTCUTS} />
      </div>
    </div>
  );
}

export default function WorkerDashboardPage(): JSX.Element {
  return (
    <RequireRole role="WORKER" redirectTo="/login">
      <WorkerDashboard />
    </RequireRole>
  );
}
