import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeletons } from "../../components/directory/cards";
import { ProfessionalDirectory } from "../../components/directory/directory-lists";
import { PageHeader } from "../../components/ui/page-header";

export const metadata: Metadata = {
  title: "Profissionais",
  description:
    "Profissionais da construção metálica: engenheiros, calculistas, projetistas, soldadores, montadores e especialistas de todo o Brasil.",
};

export default function Page(): JSX.Element {
  return (
    <div className="container page">
      <PageHeader
        eyebrow="Explore o hub"
        title="Profissionais da construção metálica"
        description="Engenheiros, projetistas, fabricantes, montadores e especialistas de toda a cadeia. Só aparece quem escolheu deixar o perfil público."
      />
      <Suspense fallback={<CardSkeletons />}>
        <ProfessionalDirectory />
      </Suspense>
    </div>
  );
}
