import { Injectable } from "@nestjs/common";
import type { PasswordResetToken as PasswordResetTokenRecord } from "@prisma/client";
import { PrismaService } from "../../../infra/prisma/prisma.service";
import { PasswordResetTokenRepository } from "../application/ports/password-reset-token-repository.port";
import {
  PasswordResetToken,
  RecoverableAccountKind,
} from "../domain/password-reset-token";

@Injectable()
export class PrismaPasswordResetTokenRepository implements PasswordResetTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(token: PasswordResetToken): Promise<void> {
    await this.prisma.passwordResetToken.create({
      data: {
        id: token.id,
        tokenHash: token.tokenHash,
        accountRole: token.accountKind,
        accountId: token.accountId,
        expiresAt: token.expiresAt,
        usedAt: token.usedAt,
        createdAt: token.createdAt,
      },
    });
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordResetToken | null> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });
    return record ? this.toDomain(record) : null;
  }

  async markUsed(id: string, now: Date): Promise<boolean> {
    // invariant: o filtro usedAt = null faz do UPDATE a trava — o Postgres
    // serializa as duas escritas e a segunda encontra 0 linhas.
    const { count } = await this.prisma.passwordResetToken.updateMany({
      where: { id, usedAt: null },
      data: { usedAt: now },
    });
    return count === 1;
  }

  async invalidatePendingFor(
    accountKind: RecoverableAccountKind,
    accountId: string,
    now: Date,
  ): Promise<void> {
    await this.prisma.passwordResetToken.updateMany({
      where: { accountRole: accountKind, accountId, usedAt: null },
      data: { usedAt: now },
    });
  }

  private toDomain(record: PasswordResetTokenRecord): PasswordResetToken {
    return PasswordResetToken.restore({
      id: record.id,
      tokenHash: record.tokenHash,
      accountKind: record.accountRole === "COMPANY" ? "COMPANY" : "WORKER",
      accountId: record.accountId,
      expiresAt: record.expiresAt,
      usedAt: record.usedAt,
      createdAt: record.createdAt,
    });
  }
}
