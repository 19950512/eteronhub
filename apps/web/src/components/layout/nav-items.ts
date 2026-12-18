import {
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  FolderOpen,
  Handshake,
  History,
  House,
  ImageUp,
  LayoutDashboard,
  type LucideIcon,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import type { Role } from "../../lib/auth/auth-context";

export interface NavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
  menuOnly?: boolean;
}

type Audience = Role | "GUEST";

const EXPLORE: NavItem[] = [
  { href: "/profissionais", label: "Profissionais", icon: Users, menuOnly: true },
  { href: "/empresas", label: "Empresas", icon: Building2, menuOnly: true },
  { href: "/projetos", label: "Projetos do setor", icon: FolderOpen, menuOnly: true },
];

// why: `menuOnly` deixa a barra do celular e o topo com no máximo 5 destinos; o
// resto fica no menu, que aparece em qualquer tela para quem está logado.
export const NAV_ITEMS: Record<Audience, NavItem[]> = {
  GUEST: [
    { href: "/", label: "Início", icon: House },
    { href: "/profissionais", label: "Profissionais", icon: Users },
    { href: "/empresas", label: "Empresas", icon: Building2 },
    { href: "/projetos", label: "Projetos", icon: FolderOpen },
    { href: "/oportunidades", label: "Oportunidades", icon: BriefcaseBusiness },
  ],
  WORKER: [
    { href: "/painel", label: "Meu painel", shortLabel: "Painel", icon: LayoutDashboard },
    { href: "/oportunidades", label: "Oportunidades", icon: BriefcaseBusiness },
    {
      href: "/painel/projetos",
      label: "Meus projetos",
      shortLabel: "Projetos",
      icon: ImageUp,
    },
    { href: "/painel/creditos", label: "Créditos", icon: Wallet },
    {
      href: "/painel/perfil",
      label: "Meu perfil",
      shortLabel: "Perfil",
      icon: UserRound,
    },
    {
      href: "/painel/oportunidades",
      label: "Minhas oportunidades",
      icon: Handshake,
      menuOnly: true,
    },
    {
      href: "/painel/desbloqueios",
      label: "Desbloqueios",
      icon: History,
      menuOnly: true,
    },
    ...EXPLORE,
  ],
  COMPANY: [
    {
      href: "/empresa",
      label: "Meu painel",
      shortLabel: "Painel",
      icon: LayoutDashboard,
    },
    {
      href: "/empresa/oportunidades",
      label: "Minhas oportunidades",
      shortLabel: "Oportunidades",
      icon: Handshake,
    },
    {
      href: "/empresa/projetos",
      label: "Meus projetos",
      shortLabel: "Projetos",
      icon: ImageUp,
    },
    {
      href: "/empresa/perfil",
      label: "Perfil da empresa",
      shortLabel: "Perfil",
      icon: Building2,
    },
    ...EXPLORE,
    {
      href: "/oportunidades",
      label: "Oportunidades do setor",
      icon: BriefcaseBusiness,
      menuOnly: true,
    },
  ],
  ADMIN: [
    { href: "/admin", label: "Moderação", icon: ClipboardCheck },
    { href: "/admin/projetos", label: "Projetos", icon: FolderOpen },
    { href: "/admin/contas", label: "Contas", icon: Users },
    { href: "/oportunidades", label: "Oportunidades", icon: BriefcaseBusiness },
  ],
};

export function navItemsFor(role: Role | undefined): NavItem[] {
  return NAV_ITEMS[role ?? "GUEST"];
}

export function quickNavItemsFor(role: Role | undefined): NavItem[] {
  return navItemsFor(role).filter((item) => !item.menuOnly);
}

// why: "/painel" não pode ficar ativo em "/painel/creditos" — só rotas sem
// filhos na navegação usam prefixo.
export function isActive(pathname: string, href: string, items: NavItem[]): boolean {
  if (pathname === href) return true;
  if (href === "/") return false;
  const hasChildInNav = items.some(
    (item) => item.href !== href && item.href.startsWith(`${href}/`),
  );
  return !hasChildInNav && pathname.startsWith(`${href}/`);
}
