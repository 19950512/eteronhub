import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sobre o Eteron Hub",
  description:
    "Por que o Eteron Hub existe: aproximar profissionais e empresas de toda a cadeia da construção metálica. Conexões que constroem.",
};

export default function SobrePage(): JSX.Element {
  return (
    <article className="container container-narrow page stack-lg">
      <header className="stack">
        <span className="eyebrow">Nosso propósito</span>
        <h1>Grandes estruturas começam com boas conexões.</h1>
      </header>

      <div className="prose">
        <p>
          Por trás de cada estrutura metálica existem pessoas. Pessoas que projetam,
          calculam, detalham, fabricam, fornecem, montam e transformam conhecimento em
          realidade.
        </p>
        <p>
          Cada uma com sua experiência, sua especialidade e sua contribuição para o setor.
        </p>
        <p>O Eteron Hub nasceu para aproximar essas pessoas.</p>
        <p>
          Para que profissionais sejam reconhecidos pelo que sabem fazer. Para que
          empresas encontrem os parceiros de que precisam. Para que bons trabalhos ganhem
          visibilidade, o conhecimento circule e novas oportunidades aconteçam.
        </p>
        <p>
          Acreditamos que o crescimento da construção metálica passa também pela
          capacidade de conectar quem faz parte dela.
        </p>
        <p>
          Por isso, estamos construindo um espaço dedicado a todo esse universo. Um ponto
          de encontro para compartilhar experiências, estabelecer relações, gerar negócios
          e construir novos caminhos.
        </p>
        <p>
          Porque, assim como em uma estrutura metálica, é a conexão entre as partes que dá
          força ao conjunto.
        </p>
        <p>
          <strong>Eteron Hub — Conexões que constroem.</strong>
        </p>
      </div>

      <div className="cluster">
        <Link href="/cadastro/trabalhador" className="btn btn-primary btn-lg">
          Criar meu perfil
        </Link>
        <Link href="/cadastro/empresa" className="btn btn-secondary btn-lg">
          Cadastrar minha empresa
        </Link>
      </div>
    </article>
  );
}
