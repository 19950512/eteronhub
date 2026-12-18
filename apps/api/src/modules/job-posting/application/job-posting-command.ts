import { CreditAmount } from "../../../shared-kernel/domain/credit-amount.vo";
import { ContactInfo } from "../domain/contact-info.vo";
import { JobPostingDraftInput } from "../domain/job-posting.entity";
import { parseOpportunityKind } from "../domain/opportunity-kind";
import { SalaryRange } from "../domain/salary-range.vo";

export interface JobPostingCommand {
  kind?: string;
  title: string;
  description: string;
  requirements: string;
  salaryMinCents?: number | null;
  salaryMaxCents?: number | null;
  location: string;
  contactEmail?: string;
  contactPhone?: string;
  contactApplicationUrl?: string;
  unlockCost: number;
}

export function toJobPostingDraft(command: JobPostingCommand): JobPostingDraftInput {
  return {
    kind: parseOpportunityKind(command.kind ?? "JOB"),
    title: command.title,
    description: command.description,
    requirements: command.requirements,
    salaryRange: SalaryRange.optional(command.salaryMinCents, command.salaryMaxCents),
    location: command.location,
    contactInfo: ContactInfo.create({
      email: command.contactEmail,
      phone: command.contactPhone,
      applicationUrl: command.contactApplicationUrl,
    }),
    unlockCost: CreditAmount.of(command.unlockCost),
  };
}
