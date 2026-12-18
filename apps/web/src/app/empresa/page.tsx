"use client";

import { OpportunitySummary } from "../../components/dashboard/opportunity-summary";
import { Shortcut, ShortcutCards } from "../../components/dashboard/shortcut-cards";
import { useDashboardData } from "../../components/dashboard/use-dashboard-data";
import { WelcomeCard } from "../../components/dashboard/welcome-card";
import { Alert } from "../../components/ui/alert";
import { PageHeader } from "../../components/ui/page-header";
import { PageLoading } from "../../components/ui/spinner";
import { getCompanyProfile } from "../../lib/api/profile";
import { useAuth } from "../../lib/auth/auth-context";
import { RequireRole } from "../../lib/auth/require-role";
import { companyCompleteness } from "../../lib/profile-completeness";

const SHORTCUTS: Shortcut[] = [
  {
    href: "/empresa/perfil",
    title: "Perfil da empresa",
    description: "Áreas, produtos e serviços, localização e visibilidade.",
  },
  {
    href: "/empresa/projetos",
    title: "Meus projetos",
    description: "Mostre as obras que a empresa já entregou.",
  },
  {
    href: "/profissionais",
    title: "Encontrar profissionais",
    description: "Especialistas de todas as áreas da construção metálica.",
  },
];

function CompanyDashboard(): JSX.Element {
  const { token } = useAuth();
  const { data, error } = useDashboardData(token, getCompanyProfile);

  if (error) {
    return (
      <div className="container page">
        <PageHeader eyebrow="Área da empresa" title="Meu painel" />
        <Alert tone="error">{error}</Alert>
      </div>
    );
  }
  if (!data) return <PageLoading label="Carregando seu painel..." />;

  const { profile, opportunities, projects } = data;
  const displayName = profile.nomeFantasia ?? profile.razaoSocial;
  const completeness = companyCompleteness(profile);

  return (
    <div className="container page">
      <PageHeader
        eyebrow="Área da empresa"
        title="Meu painel"
        description={displayName}
      />
      <div className="stack-lg">
        <WelcomeCard
          title="Sua empresa também faz parte dessa estrutura."
          text="Bem-vindo ao EteronHub. A partir de agora, sua empresa faz parte de um ambiente dedicado a conectar e fortalecer toda a cadeia da construção metálica."
          question="Vamos apresentar sua empresa ao setor?"
          progressLabel="Seu perfil empresarial"
          completeness={completeness}
          publicPath={profile.publicProfile ? `/empresas/${profile.id}` : null}
          shareTitle={`${displayName} no EteronHub`}
          steps={[
            {
              href: "/empresa/perfil",
              title: "Completar perfil da empresa",
              description: "Quanto mais completo, mais fácil de ser encontrada.",
              done: completeness.percent === 100,
            },
            {
              href: "/empresa/perfil",
              title: "Apresentar produtos e serviços",
              description: "Conte o que a empresa fabrica, fornece ou executa.",
              done: profile.services.length > 0,
            },
            {
              href: "/empresa/projetos",
              title: "Publicar meu primeiro projeto",
              description: "Mostre ao setor o que você constrói.",
              done: projects.length > 0,
            },
            {
              href: "/empresas",
              title: "Conhecer empresas e profissionais",
              description: "Encontre quem pode construir junto com você.",
            },
            {
              href: "/empresa/oportunidades/nova",
              title: "Divulgar uma oportunidade",
              description: "Vaga, serviço ou parceria: conte o que sua empresa procura.",
              done: opportunities.length > 0,
            },
          ]}
        />
        <OpportunitySummary
          opportunities={opportunities}
          basePath="/empresa/oportunidades"
          emptyText="Sua empresa ainda não divulgou nenhuma oportunidade."
        />
        <ShortcutCards shortcuts={SHORTCUTS} />
      </div>
    </div>
  );
}

export default function CompanyDashboardPage(): JSX.Element {
  return (
    <RequireRole role="COMPANY" redirectTo="/login">
      <CompanyDashboard />
    </RequireRole>
  );
}
