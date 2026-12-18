import { Body, Controller, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AUTH_THROTTLE } from "../infra/http/rate-limits";
import { LoginDto } from "./dto/login.dto";
import { LoginOutput, LoginUseCase } from "./login.use-case";

@Controller("auth")
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Throttle(AUTH_THROTTLE)
  @Post("login")
  async login(@Body() dto: LoginDto): Promise<LoginOutput> {
    return this.loginUseCase.execute(dto);
  }
}
