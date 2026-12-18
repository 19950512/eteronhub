import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";
import { OTHER_OPTION_MAX_LENGTH } from "../../../shared-kernel/domain/other-option";
import { VALUE_CHAIN_AREAS } from "../../../shared-kernel/domain/value-chain-area";

export class UpdateCompanyProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nomeFantasia?: string | null;

  @IsOptional()
  @IsString()
  sector?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2)
  state?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  whatsapp?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  services?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(VALUE_CHAIN_AREAS.length)
  @IsString({ each: true })
  areas?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(OTHER_OPTION_MAX_LENGTH)
  areaOther?: string | null;

  @IsOptional()
  @IsBoolean()
  publicProfile?: boolean;
}
