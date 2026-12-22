const KNOWN_PLACEHOLDER_SECRETS = new Set([
  "change-me-in-production",
  "dev-secret-change-me",
]);
const MIN_PRODUCTION_SECRET_LENGTH = 32;
const DEV_CORS_ORIGIN = "http://localhost:3002";

export interface AppEnv {
  port: number;
  jwtSecret: string;
  corsOrigins: string[];
  trustProxyHops: number;
}

type EnvSource = Record<string, string | undefined>;

export class InvalidEnvironmentError extends Error {
  constructor(readonly problems: string[]) {
    super(`Configuração de ambiente inválida:\n- ${problems.join("\n- ")}`);
    this.name = "InvalidEnvironmentError";
  }
}

function isProduction(source: EnvSource): boolean {
  return source.NODE_ENV === "production";
}

function jwtSecretProblems(source: EnvSource): string[] {
  const secret = source.JWT_SECRET;
  if (!secret) {
    return ["JWT_SECRET não configurado"];
  }
  // why: o valor de exemplo é público; recusá-lo só com NODE_ENV=production
  // deixaria um deploy que esqueceu NODE_ENV aceitando token de ADMIN forjado.
  if (KNOWN_PLACEHOLDER_SECRETS.has(secret)) {
    return ["JWT_SECRET ainda é o valor de exemplo"];
  }
  if (!isProduction(source)) {
    return [];
  }
  const problems: string[] = [];
  if (secret.length < MIN_PRODUCTION_SECRET_LENGTH) {
    problems.push(
      `JWT_SECRET precisa ter ao menos ${MIN_PRODUCTION_SECRET_LENGTH} caracteres em produção`,
    );
  }
  return problems;
}

// invariant: nunca há segredo de JWT padrão — sem JWT_SECRET a API não sobe,
// porque um segredo conhecido permite forjar token de ADMIN.
export function requireJwtSecret(source: EnvSource = process.env): string {
  const problems = jwtSecretProblems(source);
  if (problems.length > 0) {
    throw new InvalidEnvironmentError(problems);
  }
  return source.JWT_SECRET as string;
}

export type ObjectStorageConfig =
  | {
      kind: "s3";
      endpoint: string | null;
      region: string;
      bucket: string;
      accessKeyId: string;
      secretAccessKey: string;
      publicBaseUrl: string;
    }
  | { kind: "local"; root: string; publicBaseUrl: string }
  | { kind: "unavailable" };

const S3_REQUIRED_VARS = [
  "STORAGE_S3_BUCKET",
  "STORAGE_S3_ACCESS_KEY_ID",
  "STORAGE_S3_SECRET_ACCESS_KEY",
  "STORAGE_PUBLIC_BASE_URL",
] as const;

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

// invariant: em produção o disco só é usado por escolha explícita, com as duas
// variáveis. LOCAL_UPLOADS_DIR precisa ser um volume persistente: sem volume, as
// fotos somem no próximo deploy (ver deploy/vps/docker-compose.yml).
function productionDiskStorage(source: EnvSource): ObjectStorageConfig {
  const root = source.LOCAL_UPLOADS_DIR;
  const publicUrl = source.API_PUBLIC_URL;
  if (!root && !publicUrl) {
    return { kind: "unavailable" };
  }
  if (!root || !publicUrl) {
    throw new InvalidEnvironmentError([
      "Fotos em disco exigem LOCAL_UPLOADS_DIR e API_PUBLIC_URL juntas em produção",
    ]);
  }
  if (!publicUrl.startsWith("https://")) {
    throw new InvalidEnvironmentError(["API_PUBLIC_URL precisa ser https em produção"]);
  }
  return { kind: "local", root, publicBaseUrl: trimTrailingSlash(publicUrl) };
}

// invariant: configuração parcial do R2/S3 derruba a API na subida — melhor do
// que descobrir no primeiro envio de foto que falta a chave secreta.
export function loadObjectStorageConfig(
  source: EnvSource = process.env,
): ObjectStorageConfig {
  const missing = S3_REQUIRED_VARS.filter((name) => !source[name]);
  if (missing.length === 0) {
    return {
      kind: "s3",
      endpoint: source.STORAGE_S3_ENDPOINT || null,
      region: source.STORAGE_S3_REGION || "auto",
      bucket: source.STORAGE_S3_BUCKET as string,
      accessKeyId: source.STORAGE_S3_ACCESS_KEY_ID as string,
      secretAccessKey: source.STORAGE_S3_SECRET_ACCESS_KEY as string,
      publicBaseUrl: trimTrailingSlash(source.STORAGE_PUBLIC_BASE_URL as string),
    };
  }
  if (missing.length < S3_REQUIRED_VARS.length) {
    throw new InvalidEnvironmentError([
      `Armazenamento de fotos configurado pela metade; faltam: ${missing.join(", ")}`,
    ]);
  }
  if (isProduction(source)) {
    return productionDiskStorage(source);
  }
  return {
    kind: "local",
    root: source.LOCAL_UPLOADS_DIR || "uploads",
    publicBaseUrl: trimTrailingSlash(
      source.API_PUBLIC_URL || `http://localhost:${source.PORT ?? 3000}`,
    ),
  };
}

export type MailConfig =
  | {
      kind: "smtp";
      host: string;
      port: number;
      secure: boolean;
      user: string;
      pass: string;
      from: string;
    }
  | { kind: "log" }
  | { kind: "disabled" };

const SMTP_REQUIRED_VARS = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "MAIL_FROM"] as const;

// invariant: SMTP configurado pela metade derruba a API na subida. Sem nenhuma
// variável, em dev os e-mails vão para o log; em produção não são enviados (o
// cadastro funciona, mas a recuperação de senha fica sem e-mail).
export function loadMailConfig(source: EnvSource = process.env): MailConfig {
  const missing = SMTP_REQUIRED_VARS.filter((name) => !source[name]);
  if (missing.length === SMTP_REQUIRED_VARS.length) {
    return isProduction(source) ? { kind: "disabled" } : { kind: "log" };
  }
  if (missing.length > 0) {
    throw new InvalidEnvironmentError([
      `E-mail (SMTP) configurado pela metade; faltam: ${missing.join(", ")}`,
    ]);
  }
  const port = Number(source.SMTP_PORT ?? 587);
  if (!Number.isInteger(port) || port <= 0) {
    throw new InvalidEnvironmentError([`SMTP_PORT inválida: ${source.SMTP_PORT}`]);
  }
  return {
    kind: "smtp",
    host: source.SMTP_HOST as string,
    port,
    // why: 465 é TLS implícito; 587/25 começam em texto e sobem com STARTTLS.
    secure: port === 465,
    user: source.SMTP_USER as string,
    pass: source.SMTP_PASS as string,
    from: source.MAIL_FROM as string,
  };
}

// why: os links dos e-mails (entrar, redefinir senha) apontam para o site, não
// para a API. Sem WEB_APP_URL vale a primeira origem do CORS, que em produção
// já é o domínio do site (deploy/vps/docker-compose.yml).
export function loadWebAppUrl(source: EnvSource = process.env): string {
  const firstCorsOrigin = (source.CORS_ORIGIN ?? "").split(",")[0]?.trim();
  const url = source.WEB_APP_URL || firstCorsOrigin || DEV_CORS_ORIGIN;
  if (isProduction(source) && !url.startsWith("https://")) {
    throw new InvalidEnvironmentError(["WEB_APP_URL precisa ser https em produção"]);
  }
  return trimTrailingSlash(url);
}

export function loadEnv(source: EnvSource = process.env): AppEnv {
  const problems: string[] = [];

  if (!source.DATABASE_URL) {
    problems.push("DATABASE_URL não configurada");
  }
  problems.push(...jwtSecretProblems(source));

  const corsOrigins = (
    source.CORS_ORIGIN ?? (isProduction(source) ? "" : DEV_CORS_ORIGIN)
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (isProduction(source)) {
    if (corsOrigins.length === 0) {
      problems.push("CORS_ORIGIN não configurado");
    }
    if (
      corsOrigins.some(
        (origin) => origin === "*" || /\/\/(localhost|127\.0\.0\.1)(:|$)/.test(origin),
      )
    ) {
      problems.push("CORS_ORIGIN não pode conter '*' nem localhost em produção");
    }
  }

  const port = Number(source.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) {
    problems.push(`PORT inválida: ${source.PORT}`);
  }

  const trustProxyHops = Number(source.TRUST_PROXY_HOPS ?? 0);
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
    problems.push(`TRUST_PROXY_HOPS inválido: ${source.TRUST_PROXY_HOPS}`);
  }

  for (const load of [loadObjectStorageConfig, loadMailConfig, loadWebAppUrl]) {
    try {
      load(source);
    } catch (error) {
      if (!(error instanceof InvalidEnvironmentError)) throw error;
      problems.push(...error.problems);
    }
  }

  if (problems.length > 0) {
    throw new InvalidEnvironmentError(problems);
  }

  return { port, jwtSecret: source.JWT_SECRET as string, corsOrigins, trustProxyHops };
}
