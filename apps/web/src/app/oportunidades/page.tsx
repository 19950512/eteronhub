import type { Metadata } from "next";
import { Suspense } from "react";
import { OpportunityBoard } from "../../components/opportunities/opportunity-board";
import { OpportunityCardSkeleton } from "../../components/opportunities/opportunity-card";
import { PageHeader } from "../../components/ui/page-header";

export const metadata: Metadata = {
  title: "Oportunidades",
  description:
    "Vagas, serviços e parcerias em toda a cadeia da construção metálica, da engenharia à execução.",
};

export default function OpportunitiesPage(): JSX.Element {
  return (
    <div className="container page">
      <PageHeader
        eyebrow="Oportunidades"
        title="Encontre seu próximo desafio profissional."
        description={
          <>
            Descubra oportunidades em empresas de toda a cadeia da construção metálica, da
            engenharia à execução.
            <br />
            Todas passam por revisão da nossa equipe. Quem publicou fica oculto até você
            desbloquear o contato com créditos.
          </>
        }
      />
      <Suspense
        fallback={
          <div className="job-list">
            <OpportunityCardSkeleton />
            <OpportunityCardSkeleton />
            <OpportunityCardSkeleton />
          </div>
        }
      >
        <OpportunityBoard />
      </Suspense>
    </div>
  );
}
