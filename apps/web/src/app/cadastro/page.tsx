import { Building2, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "../../components/ui/page-header";

export const metadata: Metadata = {
  title: "Faça parte",
  description: "Crie seu perfil profissional ou o perfil da sua empresa no EteronHub.",
};

export default function SignupChooserPage(): JSX.Element {
  return (
    <div className="container container-narrow page">
      <PageHeader
        eyebrow="Conexões que constroem"
        title="Você também faz parte dessa estrutura."
        description="Escolha como quer entrar no EteronHub."
      />
      <div className="grid-2">
        <Link href="/cadastro/profissional" className="profile-card">
          <span className="avatar" aria-hidden="true">
            <UserRound size={24} />
          </span>
          <h2 className="profile-card-name">Sou profissional</h2>
          <p className="text-muted">
            Engenheiro, projetista, soldador, montador, técnico ou especialista: apresente
            sua trajetória, seus projetos e descubra oportunidades.
          </p>
          <span className="ecosystem-card-cta">Criar meu perfil</span>
        </Link>
        <Link href="/cadastro/empresa" className="profile-card">
          <span className="avatar" aria-hidden="true">
            <Building2 size={24} />
          </span>
          <h2 className="profile-card-name">Represento uma empresa</h2>
          <p className="text-muted">
            Fabricante, montadora, fornecedor ou escritório: apresente a empresa ao setor,
            mostre projetos, encontre parceiros e divulgue oportunidades.
          </p>
          <span className="ecosystem-card-cta">Cadastrar minha empresa</span>
        </Link>
      </div>
    </div>
  );
}
