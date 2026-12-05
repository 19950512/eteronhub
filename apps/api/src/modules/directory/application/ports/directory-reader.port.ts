import { Page } from "../../../../shared-kernel/application/page";
import { ValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";

export interface DirectoryFilter {
  area?: ValueChainArea;
  state?: string;
  search?: string;
  page: number;
  pageSize: number;
}

// invariant: só dados que o titular escolheu mostrar ao ligar o perfil
// público. CPF, e-mail e telefone do trabalhador nunca entram aqui; da
// empresa, nem CNPJ nem contato (WhatsApp, site) — o contato só sai pelo
// desbloqueio pago de uma vaga (docs/01, anonimato da empresa).
export interface PublicProfessional {
  id: string;
  name: string;
  headline: string;
  area: ValueChainArea;
  city: string;
  state: string;
  bio: string | null;
  segments: string[];
  softwares: { name: string; version: string | null }[];
  memberSince: Date;
}

export interface PublicCompany {
  id: string;
  name: string;
  sector: string | null;
  area: ValueChainArea;
  city: string;
  state: string;
  description: string;
  services: string[];
  memberSince: Date;
}

export interface DirectoryReader {
  findProfessionals(filter: DirectoryFilter): Promise<Page<PublicProfessional>>;
  findProfessional(id: string): Promise<PublicProfessional | null>;
  findCompanies(filter: DirectoryFilter): Promise<Page<PublicCompany>>;
  findCompany(id: string): Promise<PublicCompany | null>;
}
