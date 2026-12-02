import { ArrowRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { marketImages } from "../assets/images";
import { JobResults } from "../components/jobs/job-results";

const VALUE_CHAIN: { name: string; detail: string }[] = [
  {
    name: "Engenharia e cálculo estrutural",
    detail: "Engenheiros, calculistas e consultores.",
  },
  {
    name: "Projetos e detalhamento",
    detail: "Projetistas, detalhistas, desenhistas e modeladores BIM.",
  },
  {
    name: "Fabricação",
    detail: "Fabricantes, caldeireiros, soldadores e serralheiros.",
  },
  {
    name: "Montagem e execução",
    detail: "Montadores, encarregados e equipes de obra.",
  },
  {
    name: "Fornecedores",
    detail: "Distribuidores de aço, materiais, máquinas e equipamentos.",
  },
  {
    name: "Tecnologia e serviços",
    detail: "Softwares, consultorias, treinamentos e serviços especializados.",
  },
];

export default function HomePage(): JSX.Element {
  return (
    <>
      <section className="intro" aria-labelledby="intro-title">
        <div className="container intro-grid">
          <div className="intro-text">
            <span className="eyebrow">Conexões que constroem</span>
            <h1 id="intro-title" className="intro-title">
              O mundo da estrutura metálica se encontra aqui.
            </h1>
            <p className="intro-lead">
              Um ponto de encontro para profissionais e empresas de toda a cadeia da
              construção metálica — da engenharia à montagem. Crie seu perfil, apresente
              sua empresa e descubra novas oportunidades no setor.
            </p>

            <form className="search-bar" action="/vagas" role="search">
              <label htmlFor="intro-local" className="search-bar-label">
                Procure oportunidades por cidade ou região
              </label>
              <div className="search-bar-row">
                <input
                  id="intro-local"
                  name="local"
                  type="search"
                  autoComplete="address-level2"
                  placeholder="Ex.: Betim, Grande BH, interior de SP"
                />
                <button type="submit" className="btn btn-lg">
                  <Search aria-hidden="true" />
                  Buscar
                </button>
              </div>
            </form>

            <p className="intro-note">
              Representa uma empresa?{" "}
              <Link href="/cadastro/empresa">Apresente sua empresa ao setor</Link> —
              divulgar oportunidades não custa nada.
            </p>
          </div>

          <figure className="intro-figure">
            <Image
              src={marketImages.steelFraming.src}
              alt={marketImages.steelFraming.alt}
              priority
              sizes="(min-width: 960px) 42vw, 100vw"
              placeholder="blur"
            />
            <figcaption>
              Foto: {marketImages.steelFraming.credit.author.split(" (")[0]}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="block" aria-labelledby="vagas-abertas">
        <div className="container">
          <div className="block-head">
            <h2 id="vagas-abertas">Oportunidades abertas agora</h2>
            <Link href="/vagas" className="text-link">
              Ver todas as oportunidades
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <JobResults limit={6} />
        </div>
      </section>

      <section className="block block-trades" aria-labelledby="cadeia">
        <div className="container trades">
          <div className="trades-photo">
            <Image
              src={marketImages.grindingSparks.src}
              alt={marketImages.grindingSparks.alt}
              sizes="(min-width: 960px) 38vw, 100vw"
              placeholder="blur"
            />
          </div>
          <div>
            <h2 id="cadeia">Toda a cadeia da construção metálica. Um só lugar.</h2>
            <p className="text-muted" style={{ marginBottom: "var(--space-6)" }}>
              Cada especialidade tem seu valor. O Eteron Hub aproxima quem participa das
              diferentes etapas da construção metálica, conectando conhecimento,
              experiência e capacidade de realização.
            </p>
            <dl className="trade-list">
              {VALUE_CHAIN.map((area) => (
                <div key={area.name}>
                  <dt>{area.name}</dt>
                  <dd>{area.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="como-funciona">
        <div className="container">
          <h2 id="como-funciona" className="block-title">
            Como funcionam as oportunidades
          </h2>
          <div className="how">
            <div className="how-col">
              <h3>Para profissionais</h3>
              <ol className="steps">
                <li>
                  <h4>Procure por cidade ou região</h4>
                  <p>Salário, requisitos e local ficam visíveis sem precisar de conta.</p>
                </li>
                <li>
                  <h4>Compre créditos no Pix</h4>
                  <p>
                    Eles entram na sua carteira assim que o banco confirma o pagamento.
                  </p>
                </li>
                <li>
                  <h4>Desbloqueie a vaga que interessa</h4>
                  <p>
                    Aparecem nome, telefone e e-mail da empresa. Se abrir a mesma vaga de
                    novo, não cobra outra vez.
                  </p>
                </li>
              </ol>
              <Link href="/cadastro/trabalhador" className="btn btn-primary">
                Criar meu perfil
              </Link>
            </div>

            <div className="how-col">
              <h3>Para empresas</h3>
              <ol className="steps">
                <li>
                  <h4>Crie o perfil da empresa</h4>
                  <p>CNPJ, razão social e um e-mail de acesso.</p>
                </li>
                <li>
                  <h4>Divulgue uma oportunidade</h4>
                  <p>A moderação confere e publica sem mostrar o nome da empresa.</p>
                </li>
                <li>
                  <h4>Converse com quem se interessou</h4>
                  <p>
                    Seu contato só chega a quem desbloqueou a vaga, o que já filtra
                    bastante curioso.
                  </p>
                </li>
              </ol>
              <Link href="/cadastro/empresa" className="btn btn-secondary">
                Cadastrar minha empresa
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="block block-trades" aria-labelledby="proposito">
        <div className="container container-narrow stack">
          <span className="eyebrow">Nosso propósito</span>
          <h2 id="proposito" className="block-title" style={{ marginBottom: 0 }}>
            Grandes estruturas começam com boas conexões.
          </h2>
          <p className="intro-lead">
            Por trás de cada estrutura metálica existem pessoas que projetam, calculam,
            fabricam, fornecem e montam. O Eteron Hub nasceu para aproximar essas pessoas
            e fortalecer todo o setor.
          </p>
          <Link href="/sobre" className="text-link">
            Conheça o Eteron Hub
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="closing" aria-labelledby="chamada-final">
        <div className="container closing-inner">
          <h2 id="chamada-final">Você também faz parte dessa estrutura.</h2>
          <p>
            Seja qual for a sua especialidade, sua experiência ou o tamanho da sua
            empresa, existe um lugar para você no Eteron Hub. Vamos construir um setor
            cada vez mais conectado.
          </p>
          <div className="cluster">
            <Link href="/cadastro/trabalhador" className="btn btn-primary btn-lg">
              Criar meu perfil
            </Link>
            <Link href="/cadastro/empresa" className="btn btn-on-dark btn-lg">
              Cadastrar minha empresa
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
