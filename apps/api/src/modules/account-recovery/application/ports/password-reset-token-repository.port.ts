import {
  PasswordResetToken,
  RecoverableAccountKind,
} from "../../domain/password-reset-token";

export interface PasswordResetTokenRepository {
  save(token: PasswordResetToken): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<PasswordResetToken | null>;
  // invariant: atômico — entre duas chamadas simultâneas com o mesmo token,
  // só uma recebe true. É o que garante o uso único do link.
  markUsed(id: string, now: Date): Promise<boolean>;
  invalidatePendingFor(
    accountKind: RecoverableAccountKind,
    accountId: string,
    now: Date,
  ): Promise<void>;
}
