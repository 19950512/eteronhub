import { IsEmail, IsIn, IsInt, IsOptional, IsString, IsUrl, Min } from "class-validator";
import { OPPORTUNITY_KINDS, OpportunityKind } from "../domain/opportunity-kind";

export class JobPostingDto {
  @IsOptional()
  @IsIn(OPPORTUNITY_KINDS)
  kind?: OpportunityKind;

  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsString()
  requirements!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMinCents?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMaxCents?: number | null;

  @IsString()
  location!: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsUrl()
  contactApplicationUrl?: string;

  @IsInt()
  @Min(0)
  unlockCost!: number;
}
