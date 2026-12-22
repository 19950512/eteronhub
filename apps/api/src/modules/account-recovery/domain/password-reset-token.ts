import { createHash, randomBytes, randomUUID } from "node:crypto";
import { ValidationError } from "../../../shared-kernel/domain/domain-error";

export type RecoverableAccountKind = "WORKER" | "COMPANY";

export const PASSWORD_RESET_TTL_MINUTES = 60;

export class InvalidPasswordResetTokenError extends ValidationError {
  constructor() {
    super(
      "Este link de redefinição de senha é inválido, já foi usado ou expirou. Peça um novo.",
    );
  }
}

export interface PasswordResetTokenProps {
  id: string;
  tokenHash: string;
  accountKind: RecoverableAccountKind;
  accountId: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export class PasswordResetToken {
  private constructor(private readonly props: PasswordResetTokenProps) {}

  // why: só o hash do segredo fica guardado — quem lê o banco (backup, acesso
  // indevido) não consegue usar um link de redefinição pendente.
  static issue(input: {
    accountKind: RecoverableAccountKind;
    accountId: string;
    now: Date;
  }): { token: PasswordResetToken; secret: string } {
    const secret = randomBytes(32).toString("base64url");
    const token = new PasswordResetToken({
      id: randomUUID(),
      tokenHash: PasswordResetToken.hashSecret(secret),
      accountKind: input.accountKind,
      accountId: input.accountId,
      expiresAt: new Date(input.now.getTime() + PASSWORD_RESET_TTL_MINUTES * 60_000),
      usedAt: null,
      createdAt: input.now,
    });
    return { token, secret };
  }

  // why: SHA-256 basta — o segredo tem 256 bits aleatórios, não é senha
  // escolhida por pessoa; bcrypt só deixaria a busca por hash impossível.
  static hashSecret(secret: string): string {
    return createHash("sha256").update(secret).digest("hex");
  }

  static restore(props: PasswordResetTokenProps): PasswordResetToken {
    return new PasswordResetToken(props);
  }

  ensureUsableAt(now: Date): void {
    if (this.props.usedAt || this.props.expiresAt.getTime() <= now.getTime()) {
      throw new InvalidPasswordResetTokenError();
    }
  }

  get id(): string {
    return this.props.id;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get accountKind(): RecoverableAccountKind {
    return this.props.accountKind;
  }

  get accountId(): string {
    return this.props.accountId;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get usedAt(): Date | null {
    return this.props.usedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }
}
