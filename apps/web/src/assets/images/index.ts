import type { StaticImageData } from "next/image";
import beamLift from "./beam-lift.jpg";
import draftingTable from "./drafting-table.jpg";
import girderYard from "./girder-yard.jpg";
import grindingSparks from "./grinding-sparks.jpg";
import steelAssembly from "./steel-assembly.jpg";
import steelBridge from "./steel-bridge.jpg";
import steelDepot from "./steel-depot.jpg";
import steelDome from "./steel-dome.jpg";
import steelFraming from "./steel-framing.jpg";
import welderSparks from "./welder-sparks.jpg";
import weldingFrame from "./welding-frame.jpg";

export interface MarketImage {
  src: StaticImageData;
  alt: string;
  credit: {
    author: string;
    license: "Domínio público" | "CC0" | "CC BY 2.0" | "CC BY 4.0";
    licenseUrl?: string;
    sourceUrl: string;
  };
}

const CC_BY_2 = "https://creativecommons.org/licenses/by/2.0/deed.pt-br";
const CC_BY_4 = "https://creativecommons.org/licenses/by/4.0/deed.pt-br";
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br";

// invariant: toda imagem exibida no site vem deste módulo, para que a página
// /creditos-de-imagens liste autoria e licença de todas (exigência da CC BY).
const baseImages = {
  welderSparks: {
    src: welderSparks,
    alt: "Soldador com máscara de proteção trabalhando em uma peça metálica, com faíscas no ar",
    credit: {
      author: "Airman 1st Class David Owsianka (U.S. Air Force)",
      license: "Domínio público",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Sparks_fly_at_metal_tech_150623-F-CB366-073.jpg",
    },
  },
  weldingFrame: {
    src: weldingFrame,
    alt: "Soldador agachado unindo perfis metálicos de uma estrutura em uma oficina",
    credit: {
      author: "U.S. Air Force",
      license: "Domínio público",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Let_the_sparks_fly_(13313009905).jpg",
    },
  },
  grindingSparks: {
    src: grindingSparks,
    alt: "Profissional com equipamento de proteção usando esmerilhadeira em tubulação metálica",
    credit: {
      author: "PEO ACWA",
      license: "CC BY 2.0",
      licenseUrl: CC_BY_2,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Blue_Grass_Chemical_Agent-Destruction_Pilot_Plant_Welders_(33835411935).jpg",
    },
  },
  steelFraming: {
    src: steelFraming,
    alt: "Vigas de aço de uma estrutura metálica montadas em sequência, com pórtico rolante ao fundo",
    credit: {
      author: "MassDOT",
      license: "Domínio público",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:New_Structural_Steel_Framing-_Span_10_(15775857463).jpg",
    },
  },
  steelAssembly: {
    src: steelAssembly,
    alt: "Montagem de vigas e pilares de aço no interior de uma obra",
    credit: {
      author: "MTA Capital Construction Mega Projects",
      license: "CC BY 2.0",
      licenseUrl: CC_BY_2,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Structural_steel_beam_and_joist_installation_in_the_future_LIRR_Concourse._(CH014B,_9-11-2017)_(37071902632).jpg",
    },
  },
  steelDome: {
    src: steelDome,
    alt: "Estrutura metálica treliçada de uma enorme cúpula em montagem no alto de uma montanha, cercada por guindastes",
    credit: {
      author: "ESO/G. Vecchia",
      license: "CC BY 4.0",
      licenseUrl: CC_BY_4,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Coming_soon,_the_ELT_dome_(dji-0652).jpg",
    },
  },
  draftingTable: {
    src: draftingTable,
    alt: "Esquadros e transferidor sobre uma prancha de desenho técnico em uma mesa de projeto",
    credit: {
      author: "Sergey Zolkin",
      license: "CC0",
      licenseUrl: CC0,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Architectural_drawings_(Unsplash).jpg",
    },
  },
  girderYard: {
    src: girderYard,
    alt: "Pátio de fabricação com grandes vigas de aço soldadas sob um pórtico metálico",
    credit: {
      author: "Autor desconhecido / Bundesanstalt für Wasserbau",
      license: "CC BY 4.0",
      licenseUrl: CC_BY_4,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Trogst%C3%BCtze_f%C3%BCr_Schiffshebewerk_L%C3%BCneburg-Elbe-Seitenkanal_1972_-_1974_HBdia02709.jpg",
    },
  },
  beamLift: {
    src: beamLift,
    alt: "Guindaste içando uma viga de aço sobre os pórticos de um galpão em montagem",
    credit: {
      author: "PEO ACWA",
      license: "CC BY 2.0",
      licenseUrl: CC_BY_2,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Blue_Grass_Chemical_Agent-Destruction_Pilot_Plant_Container_Handling_Building_(15293794257).jpg",
    },
  },
  steelDepot: {
    src: steelDepot,
    alt: "Ponte rolante descarregando barras de aço de uma carreta em um depósito coberto",
    credit: {
      author: "Rolf Obermaier",
      license: "Domínio público",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bridge_crane_-_puente_grua.jpg",
    },
  },
  steelBridge: {
    src: steelBridge,
    alt: "Vista por baixo de uma grande ponte de aço, com torres treliçadas e arcos metálicos",
    credit: {
      author: "Valor Kopeny",
      license: "CC0",
      licenseUrl: CC0,
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Steel_Bridge_Below_(Unsplash).jpg",
    },
  },
} satisfies Record<string, MarketImage>;

// invariant: cada papel da home aponta para uma foto de baseImages — a página
// /creditos-de-imagens lista baseImages, então nenhuma foto fica sem crédito.
export const marketImages = {
  ...baseImages,
  hero: baseImages.steelDome,
  engineering: baseImages.draftingTable,
  fabrication: baseImages.girderYard,
  project: baseImages.steelBridge,
  erection: baseImages.beamLift,
  talent: baseImages.welderSparks,
  supply: baseImages.steelDepot,
} satisfies Record<string, MarketImage>;

export const creditedImages: MarketImage[] = Object.values(baseImages);
