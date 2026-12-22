import { Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import {
  SUPPORT_CONTACT_EMAIL,
  formatSupportWhatsApp,
  supportWhatsAppUrl,
} from "../lib/legal";
import { Logo } from "./brand/logo";

export function Footer(): JSX.Element {
  const whatsAppUrl = supportWhatsAppUrl();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack">
            <span style={{ color: "#fff" }}>
              <Logo />
            </span>
            <p style={{ maxWidth: "36ch" }}>
              O ponto de encontro de profissionais e empresas da construção metálica. Um
              espaço dedicado à conexão, à valorização do trabalho e ao desenvolvimento de
              todo o setor.
            </p>
            <p style={{ color: "#fff", fontWeight: 600 }}>Conexões que constroem.</p>
          </div>
          <div>
            <h2 className="footer-title">Profissionais</h2>
            <ul className="footer-links">
              <li>
                <Link href="/oportunidades">Buscar oportunidades</Link>
              </li>
              <li>
                <Link href="/cadastro/profissional">Criar meu perfil</Link>
              </li>
              <li>
                <Link href="/painel/creditos">Comprar créditos</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Empresas</h2>
            <ul className="footer-links">
              <li>
                <Link href="/cadastro/empresa">Cadastrar minha empresa</Link>
              </li>
              <li>
                <Link href="/empresa/oportunidades/nova">Divulgar uma oportunidade</Link>
              </li>
              <li>
                <Link href="/login">Entrar</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Institucional</h2>
            <ul className="footer-links">
              <li>
                <Link href="/sobre">Sobre o EteronHub</Link>
              </li>
              <li>
                <Link href="/termos-de-uso">Termos de Uso</Link>
              </li>
              <li>
                <Link href="/politica-de-privacidade">Política de Privacidade</Link>
              </li>
              <li>
                <Link href="/creditos-de-imagens">Créditos das imagens</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Fale conosco</h2>
            <ul className="footer-links">
              {whatsAppUrl ? (
                <li>
                  <a
                    className="footer-contact"
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden="true" size={16} />
                    WhatsApp {formatSupportWhatsApp()}
                  </a>
                </li>
              ) : null}
              <li>
                <a className="footer-contact" href={`mailto:${SUPPORT_CONTACT_EMAIL}`}>
                  <Mail aria-hidden="true" size={16} />
                  {SUPPORT_CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} EteronHub. Todos os direitos reservados.
          </span>
        </div>
      </div>
    </footer>
  );
}
