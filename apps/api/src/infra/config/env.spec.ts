import {
  InvalidEnvironmentError,
  loadEnv,
  loadMailConfig,
  loadObjectStorageConfig,
  loadWebAppUrl,
  requireJwtSecret,
} from "./env";

const STRONG_SECRET = "a".repeat(48);
const PRODUCTION_BASE = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://x",
  JWT_SECRET: STRONG_SECRET,
  CORS_ORIGIN: "https://app.eteronhub.com",
};

function problemsOf(fn: () => unknown): string[] {
  try {
    fn();
  } catch (error) {
    if (error instanceof InvalidEnvironmentError) return error.problems;
    throw error;
  }
  return [];
}

describe("loadEnv", () => {
  it("aceita uma configuração de produção completa", () => {
    expect(loadEnv({ ...PRODUCTION_BASE, TRUST_PROXY_HOPS: "1" })).toEqual({
      port: 3000,
      jwtSecret: STRONG_SECRET,
      corsOrigins: ["https://app.eteronhub.com"],
      trustProxyHops: 1,
    });
  });

  it("recusa subir sem JWT_SECRET, mesmo fora de produção", () => {
    expect(problemsOf(() => loadEnv({ DATABASE_URL: "postgresql://x" }))).toContain(
      "JWT_SECRET não configurado",
    );
    expect(() => requireJwtSecret({})).toThrow(InvalidEnvironmentError);
  });

  it("em produção recusa segredos curtos", () => {
    expect(
      problemsOf(() => loadEnv({ ...PRODUCTION_BASE, JWT_SECRET: "curto" })),
    ).toContain("JWT_SECRET precisa ter ao menos 32 caracteres em produção");
  });

  it.each([{ NODE_ENV: "production" }, { NODE_ENV: undefined }, { NODE_ENV: "prod" }])(
    "recusa o segredo de exemplo mesmo com %p (deploy que esqueceu NODE_ENV)",
    (overrides) => {
      const problems = problemsOf(() =>
        loadEnv({
          ...PRODUCTION_BASE,
          ...overrides,
          JWT_SECRET: "change-me-in-production",
        }),
      );
      expect(problems).toContain("JWT_SECRET ainda é o valor de exemplo");
    },
  );

  it("fora de produção aceita segredo curto e usa o CORS de desenvolvimento", () => {
    const env = loadEnv({ DATABASE_URL: "postgresql://x", JWT_SECRET: "segredo-local" });
    expect(env.corsOrigins).toEqual(["http://localhost:3002"]);
    expect(env.trustProxyHops).toBe(0);
  });

  it.each([
    "*",
    "http://localhost:3002",
    "https://app.eteronhub.com,http://127.0.0.1:3000",
  ])("em produção recusa CORS_ORIGIN %p", (corsOrigin) => {
    expect(
      problemsOf(() => loadEnv({ ...PRODUCTION_BASE, CORS_ORIGIN: corsOrigin })),
    ).toContain("CORS_ORIGIN não pode conter '*' nem localhost em produção");
  });

  it("em produção exige CORS_ORIGIN e DATABASE_URL", () => {
    const problems = problemsOf(() =>
      loadEnv({ NODE_ENV: "production", JWT_SECRET: STRONG_SECRET }),
    );
    expect(problems).toEqual(
      expect.arrayContaining([
        "CORS_ORIGIN não configurado",
        "DATABASE_URL não configurada",
      ]),
    );
  });

  it("recusa TRUST_PROXY_HOPS inválido", () => {
    expect(
      problemsOf(() => loadEnv({ ...PRODUCTION_BASE, TRUST_PROXY_HOPS: "-1" })),
    ).toContain("TRUST_PROXY_HOPS inválido: -1");
  });
});

describe("loadObjectStorageConfig", () => {
  const R2 = {
    STORAGE_S3_ENDPOINT: "https://conta.r2.cloudflarestorage.com",
    STORAGE_S3_BUCKET: "eteronhub-fotos",
    STORAGE_S3_ACCESS_KEY_ID: "id",
    STORAGE_S3_SECRET_ACCESS_KEY: "segredo",
    STORAGE_PUBLIC_BASE_URL: "https://fotos.eteronhub.com.br/",
  };

  it("usa o R2/S3 quando tudo está configurado", () => {
    expect(loadObjectStorageConfig({ ...PRODUCTION_BASE, ...R2 })).toMatchObject({
      kind: "s3",
      region: "auto",
      bucket: "eteronhub-fotos",
      publicBaseUrl: "https://fotos.eteronhub.com.br",
    });
  });

  it("recusa configuração pela metade e diz o que falta", () => {
    expect(
      problemsOf(() =>
        loadEnv({ ...PRODUCTION_BASE, STORAGE_S3_BUCKET: "eteronhub-fotos" }),
      ),
    ).toContain(
      "Armazenamento de fotos configurado pela metade; faltam: STORAGE_S3_ACCESS_KEY_ID, STORAGE_S3_SECRET_ACCESS_KEY, STORAGE_PUBLIC_BASE_URL",
    );
  });

  it("em produção sem chaves, desativa o envio de fotos em vez de usar o disco", () => {
    expect(loadObjectStorageConfig(PRODUCTION_BASE)).toEqual({ kind: "unavailable" });
  });

  it("em produção usa o disco só com pasta e URL pública declaradas", () => {
    expect(
      loadObjectStorageConfig({
        ...PRODUCTION_BASE,
        LOCAL_UPLOADS_DIR: "/data/uploads",
        API_PUBLIC_URL: "https://eteronhub.com.br/api/",
      }),
    ).toEqual({
      kind: "local",
      root: "/data/uploads",
      publicBaseUrl: "https://eteronhub.com.br/api",
    });
  });

  it.each([
    { LOCAL_UPLOADS_DIR: "/data/uploads" },
    { API_PUBLIC_URL: "https://eteronhub.com.br/api" },
    { LOCAL_UPLOADS_DIR: "/data/uploads", API_PUBLIC_URL: "http://localhost:3000" },
  ])("em produção recusa disco configurado pela metade ou sem https: %j", (vars) => {
    expect(problemsOf(() => loadEnv({ ...PRODUCTION_BASE, ...vars }))).toHaveLength(1);
  });

  it("prefere o R2/S3 ao disco quando os dois estão configurados", () => {
    expect(
      loadObjectStorageConfig({
        ...PRODUCTION_BASE,
        ...R2,
        LOCAL_UPLOADS_DIR: "/data/uploads",
        API_PUBLIC_URL: "https://eteronhub.com.br/api",
      }).kind,
    ).toBe("s3");
  });

  it("em desenvolvimento sem chaves, usa a pasta local", () => {
    expect(loadObjectStorageConfig({ PORT: "3000" })).toEqual({
      kind: "local",
      root: "uploads",
      publicBaseUrl: "http://localhost:3000",
    });
  });
});

describe("loadMailConfig", () => {
  const SMTP = {
    SMTP_HOST: "smtp.exemplo.com",
    SMTP_USER: "usuario",
    SMTP_PASS: "senha",
    MAIL_FROM: "EteronHub <nao-responda@eteronhub.com.br>",
  };

  it("usa SMTP quando as quatro variáveis estão presentes", () => {
    expect(loadMailConfig({ ...SMTP, SMTP_PORT: "465" })).toEqual({
      kind: "smtp",
      host: "smtp.exemplo.com",
      port: 465,
      secure: true,
      user: "usuario",
      pass: "senha",
      from: "EteronHub <nao-responda@eteronhub.com.br>",
    });
    expect(loadMailConfig(SMTP)).toMatchObject({ port: 587, secure: false });
  });

  it("recusa SMTP pela metade", () => {
    expect(problemsOf(() => loadMailConfig({ SMTP_HOST: "smtp.exemplo.com" }))).toEqual([
      "E-mail (SMTP) configurado pela metade; faltam: SMTP_USER, SMTP_PASS, MAIL_FROM",
    ]);
    expect(problemsOf(() => loadEnv({ ...PRODUCTION_BASE, SMTP_PASS: "x" }))).toContain(
      "E-mail (SMTP) configurado pela metade; faltam: SMTP_HOST, SMTP_USER, MAIL_FROM",
    );
  });

  it("sem SMTP, manda para o log em dev e desliga em produção", () => {
    expect(loadMailConfig({})).toEqual({ kind: "log" });
    expect(loadMailConfig({ NODE_ENV: "production" })).toEqual({ kind: "disabled" });
  });
});

describe("loadWebAppUrl", () => {
  it("prefere WEB_APP_URL e cai na primeira origem do CORS", () => {
    expect(loadWebAppUrl({ WEB_APP_URL: "https://eteronhub.com.br/" })).toBe(
      "https://eteronhub.com.br",
    );
    expect(loadWebAppUrl({ CORS_ORIGIN: "https://a.com, https://b.com" })).toBe(
      "https://a.com",
    );
    expect(loadWebAppUrl({})).toBe("http://localhost:3002");
  });

  it("exige https em produção", () => {
    expect(
      problemsOf(() =>
        loadWebAppUrl({ NODE_ENV: "production", WEB_APP_URL: "http://eteronhub.com.br" }),
      ),
    ).toEqual(["WEB_APP_URL precisa ser https em produção"]);
  });
});
