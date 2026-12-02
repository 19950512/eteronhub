export const SITE_NAME = "Eteron Hub";
export const SITE_TAGLINE = "Conexões que constroem.";
export const SITE_HEADLINE = "O mundo da estrutura metálica se encontra aqui";
export const SITE_DESCRIPTION =
  "Conecte-se com profissionais e empresas da construção metálica, da engenharia à montagem. Crie seu perfil, apresente sua empresa e descubra novas oportunidades no setor.";

// why: Open Graph exige URL absoluta; sem a variável usamos o domínio de produção
// (deploy/vps/docker-compose.yml) para o preview no WhatsApp nunca apontar para localhost.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://eteronhub.com.br";

export const THEME_COLOR_LIGHT = "#f4f1ea";
export const THEME_COLOR_DARK = "#151311";
export const BRAND_INK = "#0e1319";
