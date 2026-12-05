import { Module } from "@nestjs/common";
import {
  GetCompanyUseCase,
  GetProfessionalUseCase,
  ListCompaniesUseCase,
  ListProfessionalsUseCase,
} from "./application/use-cases/directory.use-cases";
import { DirectoryController } from "./directory.controller";
import { DIRECTORY_READER } from "./directory.tokens";
import { PrismaDirectoryReader } from "./infra/prisma-directory.reader";

@Module({
  controllers: [DirectoryController],
  providers: [
    { provide: DIRECTORY_READER, useClass: PrismaDirectoryReader },
    ListProfessionalsUseCase,
    GetProfessionalUseCase,
    ListCompaniesUseCase,
    GetCompanyUseCase,
  ],
})
export class DirectoryModule {}
