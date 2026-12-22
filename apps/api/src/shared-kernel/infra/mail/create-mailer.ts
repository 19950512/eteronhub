import { Logger } from "@nestjs/common";
import { createTransport, type Transporter } from "nodemailer";
import { MailConfig } from "../../../infra/config/env";
import { EmailMessage, Mailer } from "../../application/mailer.port";

class SmtpMailer implements Mailer {
  private readonly logger = new Logger("Mailer");

  constructor(
    private readonly transporter: Transporter,
    private readonly from: string,
  ) {}

  async send(message: EmailMessage): Promise<void> {
    try {
      await this.transporter.sendMail({ from: this.from, ...message });
    } catch (error) {
      // hazard: nunca logar o corpo — o e-mail de senha carrega um link que
      // dá acesso à conta enquanto não expira.
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao enviar "${message.subject}": ${reason}`);
    }
  }
}

// hazard: imprime o corpo, com o link de redefinição de senha — só existe fora
// de produção (loadMailConfig nunca devolve "log" com NODE_ENV=production).
class LogMailer implements Mailer {
  private readonly logger = new Logger("Mailer");

  async send(message: EmailMessage): Promise<void> {
    this.logger.log(
      `E-mail (não enviado, SMTP não configurado) para ${message.to}: ${message.subject}\n${message.text}`,
    );
  }
}

class DisabledMailer implements Mailer {
  private readonly logger = new Logger("Mailer");

  async send(message: EmailMessage): Promise<void> {
    this.logger.warn(`SMTP não configurado: "${message.subject}" não foi enviado`);
  }
}

export function createMailer(config: MailConfig): Mailer {
  const logger = new Logger("Mailer");
  switch (config.kind) {
    case "smtp":
      logger.log(`E-mails via ${config.host}:${config.port}`);
      return new SmtpMailer(
        createTransport({
          host: config.host,
          port: config.port,
          secure: config.secure,
          auth: { user: config.user, pass: config.pass },
          // why: sem limite, um SMTP travado prende a conexão por minutos.
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 20_000,
        }),
        config.from,
      );
    case "log":
      logger.log("SMTP não configurado: e-mails vão para o log (desenvolvimento)");
      return new LogMailer();
    case "disabled":
      logger.warn("SMTP não configurado: e-mails de cadastro e de senha desativados");
      return new DisabledMailer();
  }
}
