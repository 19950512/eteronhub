import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeletons } from "../../components/directory/cards";
import { ProjectShowcase } from "../../components/directory/directory-lists";
import { PageHeader } from "../../components/ui/page-header";

export const metadata: Metadata = {
  title: "Projetos",
  description:
    "Vitrine de obras e projetos em estrutura metálica publicados por profissionais e empresas do setor.",
};

export default function Page(): JSX.Element {
  return (
    <div className="container page">
      <PageHeader
        eyebrow="Explore o hub"
        title="O que o setor constrói"
        description="Obras e trabalhos publicados por profissionais e empresas da construção metálica."
      />
      <Suspense fallback={<CardSkeletons />}>
        <ProjectShowcase />
      </Suspense>
    </div>
  );
}
