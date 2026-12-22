import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AUTH_THROTTLE } from "../../infra/http/rate-limits";
import { RequestPasswordResetUseCase } from "./application/use-cases/request-password-reset.use-case";
import { ResetPasswordUseCase } from "./application/use-cases/reset-password.use-case";
import { RequestPasswordResetDto, ResetPasswordDto } from "./dto/password-reset.dto";

@Controller("auth/password-reset")
export class AccountRecoveryController {
  constructor(
    private readonly requestPasswordReset: RequestPasswordResetUseCase,
    private readonly resetPassword: ResetPasswordUseCase,
  ) {}

  @Throttle(AUTH_THROTTLE)
  @Post("request")
  @HttpCode(HttpStatus.ACCEPTED)
  async request(@Body() dto: RequestPasswordResetDto): Promise<void> {
    await this.requestPasswordReset.execute({ email: dto.email });
  }

  @Throttle(AUTH_THROTTLE)
  @Post("confirm")
  @HttpCode(HttpStatus.NO_CONTENT)
  async confirm(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.resetPassword.execute({ token: dto.token, password: dto.password });
  }
}
