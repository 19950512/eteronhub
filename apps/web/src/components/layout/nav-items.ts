import {
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  FolderOpen,
  History,
  House,
  ImageUp,
  LayoutDashboard,
  type LucideIcon,
  Plus,
  Search,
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
}

type Audience = Role | "GUEST";

export const NAV_ITEMS: Record<Audience, NavItem[]> = {
  GUEST: [
    { href: "/", label: "Início", icon: House },
    { href: "/profissionais", label: "Profissionais", icon: Users },
    { href: "/empresas", label: "Empresas", icon: Building2 },
    { href: "/projetos", label: "Projetos", icon: FolderOpen },
    { href: "/vagas", label: "Vagas", icon: Search },
  ],
  WORKER: [
    { href: "/vagas", label: "Vagas", icon: Search },
    { href: "/painel", label: "Meu painel", shortLabel: "Painel", icon: LayoutDashboard },
    { href: "/painel/creditos", label: "Créditos", icon: Wallet },
    {
      href: "/painel/desbloqueios",
      label: "Desbloqueios",
      shortLabel: "Histórico",
      icon: History,
    },
    {
      href: "/painel/projetos",
      label: "Meus projetos",
      shortLabel: "Projetos",
      icon: ImageUp,
    },
    {
      href: "/painel/perfil",
      label: "Meu perfil",
      shortLabel: "Perfil",
      icon: UserRound,
    },
  ],
  COMPANY: [
    {
      href: "/empresa",
      label: "Minhas vagas",
      shortLabel: "Minhas vagas",
      icon: BriefcaseBusiness,
    },
    { href: "/empresa/vagas/nova", label: "Nova vaga", icon: Plus },
    {
      href: "/empresa/projetos",
      label: "Projetos",
      shortLabel: "Projetos",
      icon: ImageUp,
    },
    {
      href: "/empresa/perfil",
      label: "Perfil da empresa",
      shortLabel: "Perfil",
      icon: Building2,
    },
  ],
  ADMIN: [
    { href: "/admin", label: "Moderação", icon: ClipboardCheck },
    { href: "/admin/projetos", label: "Projetos", icon: FolderOpen },
    { href: "/admin/contas", label: "Contas", icon: Users },
    { href: "/vagas", label: "Vagas", icon: Search },
  ],
};

export function navItemsFor(role: Role | undefined): NavItem[] {
  return NAV_ITEMS[role ?? "GUEST"];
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
