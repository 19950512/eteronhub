import { IsEmail, IsString, MaxLength } from "class-validator";

export class RequestPasswordResetDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

export class ResetPasswordDto {
  @IsString()
  @MaxLength(200)
  token!: string;

  @IsString()
  @MaxLength(200)
  password!: string;
}
