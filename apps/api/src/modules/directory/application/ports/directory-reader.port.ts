import { Page } from "../../../../shared-kernel/application/page";
import { ValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";

export interface DirectoryFilter {
  area?: ValueChainArea;
  state?: string;
  search?: string;
  page: number;
  pageSize: number;
}

// invariant: só dados que o titular escolheu mostrar ao ligar o perfil público.
// invariant: CPF, e-mail e telefone do profissional nunca entram aqui.
// invariant: CNPJ, WhatsApp e site da empresa também não; contato só sai no desbloqueio pago (docs/01).
export interface PublicProfessional {
  id: string;
  name: string;
  headline: string;
  areas: ValueChainArea[];
  areaOther: string | null;
  city: string;
  state: string;
  bio: string | null;
  segments: string[];
  segmentOther: string | null;
  softwares: { name: string; version: string | null }[];
  memberSince: Date;
}

export interface PublicCompany {
  id: string;
  name: string;
  sector: string | null;
  areas: ValueChainArea[];
  areaOther: string | null;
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
