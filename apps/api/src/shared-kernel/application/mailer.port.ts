export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

// invariant: send nunca rejeita — falha de envio é registrada no log pelo
// adaptador. E-mail é aviso, não parte da transação: um SMTP fora do ar não
// pode desfazer um cadastro nem revelar se um e-mail tem conta.
export interface Mailer {
  send(message: EmailMessage): Promise<void>;
}
