import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import {
  loadMailConfig,
  loadObjectStorageConfig,
  loadWebAppUrl,
  requireJwtSecret,
} from "../infra/config/env";
import { PrismaAccountStatusReader } from "../infra/prisma/prisma-account-status.reader";
import { PrismaConsentLog } from "../infra/prisma/prisma-consent-log";
import { BcryptPasswordHasher } from "./infra/bcrypt-password-hasher";
import { JwtAuthTokenService } from "./infra/jwt-auth-token.service";
import { createMailer } from "./infra/mail/create-mailer";
import { createObjectStorage } from "./infra/object-storage/create-object-storage";
import {
  ACCOUNT_STATUS_READER,
  AUTH_TOKEN_SERVICE,
  CONSENT_LOG,
  MAILER,
  OBJECT_STORAGE,
  PASSWORD_HASHER,
  WEB_APP_URL,
} from "./tokens";

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: requireJwtSecret(),
        signOptions: { expiresIn: "1d" },
      }),
    }),
  ],
  providers: [
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    { provide: AUTH_TOKEN_SERVICE, useClass: JwtAuthTokenService },
    { provide: ACCOUNT_STATUS_READER, useClass: PrismaAccountStatusReader },
    { provide: CONSENT_LOG, useClass: PrismaConsentLog },
    {
      provide: OBJECT_STORAGE,
      useFactory: () => createObjectStorage(loadObjectStorageConfig()),
    },
    { provide: MAILER, useFactory: () => createMailer(loadMailConfig()) },
    { provide: WEB_APP_URL, useFactory: () => loadWebAppUrl() },
  ],
  exports: [
    PASSWORD_HASHER,
    AUTH_TOKEN_SERVICE,
    ACCOUNT_STATUS_READER,
    CONSENT_LOG,
    OBJECT_STORAGE,
    MAILER,
    WEB_APP_URL,
    JwtModule,
  ],
})
export class SharedKernelModule {}
