import { EmailMessage, Mailer } from "../application/mailer.port";

export class InMemoryMailer implements Mailer {
  readonly sent: EmailMessage[] = [];

  async send(message: EmailMessage): Promise<void> {
    this.sent.push(message);
  }
}
