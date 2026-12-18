import { Module } from "@nestjs/common";
import { CompanyModule } from "../modules/company/company.module";
import { WorkerModule } from "../modules/worker/worker.module";
import { AuthController } from "./auth.controller";
import { LoginUseCase } from "./login.use-case";

@Module({
  imports: [CompanyModule, WorkerModule],
  controllers: [AuthController],
  providers: [LoginUseCase],
})
export class AuthModule {}
