import { Module } from "@nestjs/common";
import { CompanyModule } from "../company/company.module";
import { WorkerModule } from "../worker/worker.module";
import { AccountRecoveryController } from "./account-recovery.controller";
import { PASSWORD_RESET_TOKEN_REPOSITORY } from "./account-recovery.tokens";
import { RequestPasswordResetUseCase } from "./application/use-cases/request-password-reset.use-case";
import { ResetPasswordUseCase } from "./application/use-cases/reset-password.use-case";
import { PrismaPasswordResetTokenRepository } from "./infra/prisma-password-reset-token.repository";

@Module({
  imports: [CompanyModule, WorkerModule],
  controllers: [AccountRecoveryController],
  providers: [
    {
      provide: PASSWORD_RESET_TOKEN_REPOSITORY,
      useClass: PrismaPasswordResetTokenRepository,
    },
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
  ],
})
export class AccountRecoveryModule {}
