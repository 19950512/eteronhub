// invariant: os códigos espelham os enums WorkerSegment e CompanySector do
// Prisma (apps/api) — a API rejeita qualquer código fora dessas listas.
export const WORKER_SEGMENT_LABELS: Record<string, string> = {
  TORRES: "Torres",
  GALPOES: "Galpões",
  ESTRUTURAS_RESIDENCIAIS: "Estruturas residenciais",
  ESTRUTURAS_COMERCIAIS: "Estruturas comerciais",
  ESTRUTURAS_INDUSTRIAIS: "Estruturas industriais",
  PONTES_VIADUTOS: "Pontes e viadutos",
  PLATAFORMAS: "Plataformas",
  ESCADAS_CORRIMAOS: "Escadas e corrimãos",
  PORTOES_GRADES: "Portões e grades",
  COBERTURA_METALICA: "Cobertura metálica",
  MEZANINO: "Mezanino",
  TUBULACAO: "Tubulação",
  CALDEIRARIA: "Caldeiraria",
  MONTAGEM_INDUSTRIAL: "Montagem industrial",
  MANUTENCAO_INDUSTRIAL: "Manutenção industrial",
  OUTRO: "Outro",
};

export const WORKER_MAX_SEGMENTS = 10;
export const WORKER_MAX_SOFTWARES = 20;
export const WORKER_BIO_MAX_LENGTH = 2000;

export const COMPANY_SECTOR_LABELS: Record<string, string> = {
  METALURGIA: "Metalurgia",
  ESTRUTURA_METALICA: "Estrutura metálica",
  CALDEIRARIA: "Caldeiraria",
  SOLDAGEM: "Soldagem",
  USINAGEM: "Usinagem",
  FUNDICAO: "Fundição",
  SERRALHERIA: "Serralheria",
  MANUTENCAO_INDUSTRIAL: "Manutenção industrial",
  AUTOMACAO: "Automação",
  OUTROS: "Outros",
};

export const BRAZILIAN_STATES = [
  "AC",
  "AL",
  "AM",
  "AP",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MG",
  "MS",
  "MT",
  "PA",
  "PB",
  "PE",
  "PI",
  "PR",
  "RJ",
  "RN",
  "RO",
  "RR",
  "RS",
  "SC",
  "SE",
  "SP",
  "TO",
];

// invariant: espelha VALUE_CHAIN_AREAS (apps/api/src/shared-kernel/domain/value-chain-area.ts)
// e o enum ValueChainArea do Prisma — a API rejeita qualquer código fora dessa lista.
export const VALUE_CHAIN_AREAS = [
  {
    code: "ENGENHARIA",
    label: "Engenharia e cálculo estrutural",
    short: "Engenharia",
    detail: "Engenheiros, calculistas e consultores.",
  },
  {
    code: "PROJETOS",
    label: "Projetos e detalhamento",
    short: "Projetos",
    detail: "Projetistas, detalhistas, desenhistas e modeladores BIM.",
  },
  {
    code: "FABRICACAO",
    label: "Fabricação",
    short: "Fabricação",
    detail: "Fabricantes, caldeireiros, soldadores e serralheiros.",
  },
  {
    code: "MONTAGEM",
    label: "Montagem e execução",
    short: "Montagem",
    detail: "Montadores, encarregados e equipes de obra.",
  },
  {
    code: "FORNECEDORES",
    label: "Fornecedores",
    short: "Fornecedores",
    detail: "Distribuidores de aço, materiais, máquinas e equipamentos.",
  },
  {
    code: "TECNOLOGIA",
    label: "Tecnologia e serviços",
    short: "Tecnologia",
    detail: "Softwares, consultorias, treinamentos e serviços especializados.",
  },
] as const;

export type ValueChainArea = (typeof VALUE_CHAIN_AREAS)[number]["code"];

export const VALUE_CHAIN_AREA_LABELS: Record<string, string> = Object.fromEntries(
  VALUE_CHAIN_AREAS.map((area) => [area.code, area.label]),
);

export const PROJECT_MAX_PHOTOS = 8;
