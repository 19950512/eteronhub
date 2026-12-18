import { IsEmail, IsIn, IsOptional, IsString } from "class-validator";

export class LoginDto {
  @IsOptional()
  @IsIn(["COMPANY", "WORKER"])
  role?: "COMPANY" | "WORKER";

  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}
