import { EmailMessage } from "./mailer.port";

export type AccountKind = "WORKER" | "COMPANY";

const ACCOUNT_LABEL: Record<AccountKind, string> = {
  WORKER: "profissional",
  COMPANY: "empresa",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<body style="margin:0;padding:24px;background:#f3f6f7;font-family:Arial,Helvetica,sans-serif;color:#122630">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:32px">
    <p style="margin:0 0 24px;font-weight:700;font-size:18px">EteronHub</p>
    <h1 style="margin:0 0 16px;font-size:22px">${escapeHtml(title)}</h1>
    ${body}
    <p style="margin:32px 0 0;font-size:12px;color:#5b6d76">
      Você recebeu este e-mail porque ele foi usado em uma conta no EteronHub.
      Dúvidas? Responda para contato@eteronhub.com.br.
    </p>
  </div>
</body>
</html>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#f2a900;color:#122630;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:6px">${escapeHtml(label)}</a></p>`;
}

export function registrationConfirmationEmail(input: {
  to: string;
  name: string;
  kind: AccountKind;
  webAppUrl: string;
}): EmailMessage {
  const loginUrl = `${input.webAppUrl}/login`;
  const label = ACCOUNT_LABEL[input.kind];
  const title = "Seu cadastro no EteronHub foi confirmado";
  const intro =
    input.kind === "WORKER"
      ? "Complete seu perfil para aparecer para empresas e acompanhar as oportunidades do setor."
      : "Complete o perfil da empresa para ser encontrada e divulgar oportunidades.";

  return {
    to: input.to,
    subject: title,
    text: [
      `Olá, ${input.name}!`,
      "",
      `Sua conta de ${label} no EteronHub foi criada com este e-mail.`,
      intro,
      "",
      `Entrar: ${loginUrl}`,
      "",
      "Se não foi você quem fez este cadastro, responda este e-mail para contato@eteronhub.com.br.",
    ].join("\n"),
    html: layout(
      title,
      `<p>Olá, ${escapeHtml(input.name)}!</p>
    <p>Sua conta de ${label} no EteronHub foi criada com este e-mail. ${escapeHtml(intro)}</p>
    ${button(loginUrl, "Entrar no EteronHub")}
    <p style="font-size:14px;color:#5b6d76">Se não foi você quem fez este cadastro, responda para contato@eteronhub.com.br.</p>`,
    ),
  };
}

export interface PasswordResetLink {
  kind: AccountKind;
  url: string;
}

export function passwordResetEmail(input: {
  to: string;
  links: PasswordResetLink[];
  validForMinutes: number;
}): EmailMessage {
  const title = "Redefinição de senha";
  const single = input.links.length === 1;
  const lines = input.links.map((link) =>
    single ? link.url : `Conta de ${ACCOUNT_LABEL[link.kind]}: ${link.url}`,
  );
  const buttons = input.links
    .map((link) =>
      button(
        link.url,
        single
          ? "Criar nova senha"
          : `Nova senha da conta de ${ACCOUNT_LABEL[link.kind]}`,
      ),
    )
    .join("\n    ");

  return {
    to: input.to,
    subject: "Redefina sua senha do EteronHub",
    text: [
      "Recebemos um pedido para redefinir a senha da sua conta no EteronHub.",
      "",
      single
        ? "Para criar uma nova senha, acesse:"
        : "Este e-mail tem duas contas. Escolha qual:",
      ...lines,
      "",
      `O link vale por ${input.validForMinutes} minutos e só pode ser usado uma vez.`,
      "Se não foi você quem pediu, ignore este e-mail: sua senha continua a mesma.",
    ].join("\n"),
    html: layout(
      title,
      `<p>Recebemos um pedido para redefinir a senha da sua conta no EteronHub.</p>
    ${single ? "" : "<p>Este e-mail tem uma conta de profissional e uma de empresa. Escolha qual:</p>"}
    ${buttons}
    <p style="font-size:14px;color:#5b6d76">O link vale por ${input.validForMinutes} minutos e só pode ser usado uma vez. Se não foi você quem pediu, ignore este e-mail: sua senha continua a mesma.</p>`,
    ),
  };
}
