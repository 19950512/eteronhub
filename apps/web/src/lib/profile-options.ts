// invariant: os códigos espelham os enums WorkerSegment e CompanySector do
// Prisma (apps/api) — a API rejeita qualquer código fora dessas listas.
export const WORKER_SEGMENT_LABELS: Record<string, string> = {
  TORRES: "Torres",
  GALPOES: "Galpões",
  ESTRUTURAS_RESIDENCIAIS: "Estruturas residenciais",
  ESTRUTURAS_COMERCIAIS: "Estruturas comerciais",
  ESTRUTURAS_INDUSTRIAIS: "Estruturas industriais",
  EDIFICIOS_ANDARES_MULTIPLOS: "Edifícios de andares múltiplos",
  LIGHT_STEEL_FRAME: "Light Steel Frame",
  PONTES_VIADUTOS: "Pontes e viadutos",
  PASSARELAS: "Passarelas",
  PLATAFORMAS: "Plataformas",
  MEZANINO: "Mezanino",
  ESCADAS_CORRIMAOS: "Escadas e corrimãos",
  PORTOES_GRADES: "Portões e grades",
  COBERTURA_METALICA: "Cobertura metálica",
  ESTRUTURAS_ESPACIAIS: "Estruturas espaciais",
  FACHADAS_ESQUADRIAS: "Fachadas e esquadrias",
  REFORCO_ESTRUTURAL: "Reforço e recuperação estrutural",
  SILOS_TANQUES: "Silos e tanques",
  PIPE_RACKS: "Pipe racks e suportes",
  TUBULACAO: "Tubulação",
  CALDEIRARIA: "Caldeiraria",
  PONTES_ROLANTES: "Pontes rolantes e equipamentos",
  MONTAGEM_INDUSTRIAL: "Montagem industrial",
  MANUTENCAO_INDUSTRIAL: "Manutenção industrial",
  ENERGIA_SOLAR: "Estruturas para energia solar",
  AGRONEGOCIO: "Agronegócio",
  MINERACAO_SIDERURGIA: "Mineração e siderurgia",
  NAVAL_OFFSHORE: "Naval e offshore",
  EVENTOS_TEMPORARIAS: "Estruturas temporárias e eventos",
  OUTRO: "Outros",
};

export const OTHER_SEGMENT = "OUTRO";
export const OTHER_OPTION_MAX_LENGTH = 80;

export const WORKER_MAX_SEGMENTS = 15;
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
    code: "GESTAO_OBRAS",
    label: "Gestão e planejamento de obras",
    short: "Gestão de obras",
    detail: "Coordenadores, planejadores e gestores de contrato.",
  },
  {
    code: "INSPECAO_QUALIDADE",
    label: "Inspeção, qualidade e segurança",
    short: "Qualidade",
    detail: "Inspetores de solda, ensaios e segurança do trabalho.",
  },
  {
    code: "PINTURA_GALVANIZACAO",
    label: "Pintura, jateamento e galvanização",
    short: "Pintura e galvanização",
    detail: "Tratamento de superfície e proteção contra corrosão e fogo.",
  },
  {
    code: "TRANSPORTE_ICAMENTO",
    label: "Transporte e içamento",
    short: "Transporte e içamento",
    detail: "Logística, guindastes, munck e rigging.",
  },
  {
    code: "FORNECEDORES",
    label: "Fornecedores",
    short: "Fornecedores",
    detail: "Distribuidores de aço, materiais, máquinas e equipamentos.",
  },
  {
    code: "COMERCIAL",
    label: "Comercial e orçamentos",
    short: "Comercial",
    detail: "Vendas técnicas, orçamentistas e representantes.",
  },
  {
    code: "TECNOLOGIA",
    label: "Tecnologia e serviços",
    short: "Tecnologia",
    detail: "Sistemas, automação e serviços especializados.",
  },
  {
    code: "CONSULTORIA_ENSINO",
    label: "Consultoria, ensino e treinamento",
    short: "Ensino e consultoria",
    detail: "Professores, instrutores, pesquisadores e consultores.",
  },
  {
    code: "OUTROS",
    label: "Outros",
    short: "Outros",
    detail: "Outras especialidades da cadeia.",
  },
] as const;

export type ValueChainArea = (typeof VALUE_CHAIN_AREAS)[number]["code"];

export const OTHER_AREA = "OUTROS";

export const VALUE_CHAIN_AREA_LABELS: Record<string, string> = Object.fromEntries(
  VALUE_CHAIN_AREAS.map((area) => [area.code, area.label]),
);

const VALUE_CHAIN_AREA_SHORT_LABELS: Record<string, string> = Object.fromEntries(
  VALUE_CHAIN_AREAS.map((area) => [area.code, area.short]),
);

function withOther(
  codes: string[],
  otherCode: string,
  otherText: string | null,
  labels: Record<string, string>,
): string[] {
  return codes.map((code) =>
    code === otherCode && otherText ? otherText : (labels[code] ?? code),
  );
}

export function areaLabels(areas: string[], areaOther: string | null): string[] {
  return withOther(areas, OTHER_AREA, areaOther, VALUE_CHAIN_AREA_LABELS);
}

export function areaSummary(
  areas: string[],
  areaOther: string | null,
  limit = 2,
): string {
  const labels = withOther(areas, OTHER_AREA, areaOther, VALUE_CHAIN_AREA_SHORT_LABELS);
  const hidden = labels.length - limit;
  const visible = labels.slice(0, limit).join(" · ");
  return hidden > 0 ? `${visible} +${hidden}` : visible;
}

export function segmentLabels(segments: string[], segmentOther: string | null): string[] {
  return withOther(segments, OTHER_SEGMENT, segmentOther, WORKER_SEGMENT_LABELS);
}

export const PROJECT_MAX_PHOTOS = 8;
