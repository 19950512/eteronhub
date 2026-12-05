import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  FolderOpen,
  type LucideIcon,
  Search,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { marketImages, type MarketImage } from "../assets/images";
import { RecentProjects } from "../components/home/recent-projects";
import { JobResults } from "../components/jobs/job-results";
import { VALUE_CHAIN_AREAS } from "../lib/profile-options";

const SHORTCUTS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/profissionais", label: "Profissionais", icon: Users },
  { href: "/empresas", label: "Empresas", icon: Building2 },
  { href: "/projetos", label: "Projetos", icon: FolderOpen },
  { href: "/vagas", label: "Vagas", icon: BriefcaseBusiness },
];

const SHOWCASE: { href: string; title: string; text: string; image: MarketImage }[] = [
  {
    href: "/projetos",
    title: "Projetos e realizações",
    text: "Conheça trabalhos do setor.",
    image: marketImages.project,
  },
  {
    href: "/empresas",
    title: "Empresas e parceiros",
    text: "Encontre novas conexões.",
    image: marketImages.fabrication,
  },
  {
    href: "/profissionais",
    title: "Talentos do setor",
    text: "Conheça quem faz acontecer.",
    image: marketImages.talent,
  },
  {
    href: "/vagas",
    title: "Oportunidades",
    text: "Descubra novos caminhos.",
    image: marketImages.erection,
  },
];

export default function HomePage(): JSX.Element {
  return (
    <>
      <section className="hub-intro" aria-labelledby="intro-title">
        <div className="container stack-lg">
          <div className="hub-hero">
            <figure className="hub-hero-figure">
              <Image
                src={marketImages.hero.src}
                alt={marketImages.hero.alt}
                priority
                sizes="(min-width: 960px) 55vw, 100vw"
                placeholder="blur"
              />
              <figcaption className="photo-credit">
                {marketImages.hero.credit.author.split(" (")[0]}
              </figcaption>
            </figure>

            <div className="hub-hero-text">
              <span className="hub-eyebrow">Conexões que constroem</span>
              <h1 id="intro-title" className="hub-hero-title">
                O mundo da estrutura metálica se encontra aqui.
              </h1>
              <p className="hub-hero-lead">
                Pessoas, empresas, projetos e oportunidades. Um espaço para quem constrói
                em aço.
              </p>
              <Link href="/cadastro" className="btn btn-primary btn-lg hub-hero-cta">
                Faça parte do Eteron Hub
              </Link>
              <form className="hub-search" action="/profissionais" role="search">
                <label htmlFor="busca-setor" className="sr-only">
                  O que você procura no setor?
                </label>
                <Search aria-hidden="true" />
                <input
                  id="busca-setor"
                  name="q"
                  type="search"
                  placeholder="O que você procura no setor?"
                  autoComplete="off"
                />
              </form>
            </div>
          </div>

          <nav className="hub-shortcuts" aria-label="Explorar o hub">
            {SHORTCUTS.map((item) => (
              <Link key={item.href} href={item.href} className="hub-shortcut">
                <item.icon aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="hub-showcase" id="explorar" aria-labelledby="explorar-titulo">
        <div className="container">
          <h2 id="explorar-titulo" className="hub-section-title">
            Conheça o que o setor constrói
          </h2>
          <div className="hub-tiles">
            {SHOWCASE.map((tile) => (
              <Link key={tile.title} href={tile.href} className="hub-tile">
                <Image
                  src={tile.image.src}
                  alt={tile.image.alt}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  placeholder="blur"
                />
                <h3>{tile.title}</h3>
                <p>{tile.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="block block-trades" aria-labelledby="cadeia">
        <div className="container trades">
          <div className="trades-photo">
            <Image
              src={marketImages.supply.src}
              alt={marketImages.supply.alt}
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
              {VALUE_CHAIN_AREAS.map((area) => (
                <div key={area.code}>
                  <dt>
                    <Link href={`/profissionais?area=${area.code}`}>{area.label}</Link>
                  </dt>
                  <dd>{area.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <RecentProjects />

      <section className="block" aria-labelledby="vagas-abertas">
        <div className="container">
          <div className="block-head">
            <h2 id="vagas-abertas">Oportunidades abertas agora</h2>
            <Link href="/vagas" className="text-link">
              Ver todas as oportunidades
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <JobResults limit={4} />
        </div>
      </section>

      <section className="block block-trades" aria-labelledby="seu-lugar">
        <div className="container">
          <h2
            id="seu-lugar"
            className="block-title"
            style={{ marginBottom: "var(--space-2)" }}
          >
            Encontre seu lugar no Eteron Hub
          </h2>
          <p className="text-muted" style={{ marginBottom: "var(--space-8)" }}>
            Diferentes especialidades. Um propósito em comum.
          </p>
          <div className="how">
            <div className="how-col">
              <h3>Para profissionais</h3>
              <p>Seu conhecimento e sua experiência merecem ser conhecidos.</p>
              <ul className="check-list">
                <li>Apresente sua trajetória profissional.</li>
                <li>Compartilhe seus trabalhos e projetos.</li>
                <li>Apareça para empresas e parceiros do setor.</li>
                <li>Descubra novas oportunidades.</li>
              </ul>
              <Link href="/cadastro/trabalhador" className="btn btn-primary">
                Criar meu perfil
              </Link>
            </div>
            <div className="how-col">
              <h3>Para empresas</h3>
              <p>Aproxime sua empresa de quem faz o setor acontecer.</p>
              <ul className="check-list">
                <li>Apresente sua empresa ao mercado.</li>
                <li>Mostre seus projetos e serviços.</li>
                <li>Encontre profissionais e parceiros.</li>
                <li>Divulgue vagas e encontre talentos.</li>
              </ul>
              <Link href="/cadastro/empresa" className="btn btn-secondary">
                Cadastrar minha empresa
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="proposito">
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
            <Link href="/cadastro" className="btn btn-primary btn-lg">
              Faça parte do Eteron Hub
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
