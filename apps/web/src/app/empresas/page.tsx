import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeletons } from "../../components/directory/cards";
import { CompanyDirectory } from "../../components/directory/directory-lists";
import { PageHeader } from "../../components/ui/page-header";

export const metadata: Metadata = {
  title: "Empresas",
  description:
    "Empresas da construção metálica: fabricantes, montadoras, fornecedores de aço e escritórios de engenharia.",
};

export default function Page(): JSX.Element {
  return (
    <div className="container page">
      <PageHeader
        eyebrow="Explore o hub"
        title="Empresas do setor"
        description="Fabricantes, fornecedores, escritórios de engenharia e montadoras que querem ser encontrados por parceiros e profissionais."
      />
      <Suspense fallback={<CardSkeletons />}>
        <CompanyDirectory />
      </Suspense>
    </div>
  );
}
