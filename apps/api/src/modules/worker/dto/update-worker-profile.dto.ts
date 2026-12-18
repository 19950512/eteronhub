import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from "class-validator";
import { OTHER_OPTION_MAX_LENGTH } from "../../../shared-kernel/domain/other-option";
import { VALUE_CHAIN_AREAS } from "../../../shared-kernel/domain/value-chain-area";

export class WorkerSoftwareDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  version?: string | null;
}

export class UpdateWorkerProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  segments?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(OTHER_OPTION_MAX_LENGTH)
  segmentOther?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => WorkerSoftwareDto)
  softwares?: WorkerSoftwareDto[];

  @IsOptional()
  @IsString()
  @MaxLength(80)
  headline?: string | null;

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
  @IsString()
  @MaxLength(100)
  city?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2)
  state?: string | null;

  @IsOptional()
  @IsBoolean()
  publicProfile?: boolean;
}
