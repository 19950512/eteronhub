import { randomUUID } from "node:crypto";
import {
  ConflictError,
  ValidationError,
} from "../../../shared-kernel/domain/domain-error";
import { CreditAmount } from "../../../shared-kernel/domain/credit-amount.vo";
import { ContactInfo } from "./contact-info.vo";
import { JobPostingOwner, JobPostingOwnerRole } from "./job-posting-owner";
import { OpportunityKind } from "./opportunity-kind";
import { SalaryRange } from "./salary-range.vo";

export type JobPostingStatus =
  "DRAFT" | "IN_MODERATION" | "PUBLISHED" | "REJECTED" | "CLOSED" | "EXPIRED";

export class InvalidJobPostingStateError extends ConflictError {}
export class MissingRejectionReasonError extends ValidationError {}
export class MissingSalaryRangeError extends ValidationError {}

export interface JobPostingDraftInput {
  kind: OpportunityKind;
  title: string;
  description: string;
  requirements: string;
  salaryRange: SalaryRange | null;
  location: string;
  contactInfo: ContactInfo;
  unlockCost: CreditAmount;
}

export interface JobPostingProps extends JobPostingDraftInput {
  id: string;
  owner: JobPostingOwner;
  status: JobPostingStatus;
  rejectionReason: string | null;
  publishedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
}

// invariant: publishedBy diz só se quem publica é empresa ou profissional. O id,
// o nome e o contato de quem publica ficam fora daqui até o desbloqueio.
export interface JobPostingPublicView {
  id: string;
  kind: OpportunityKind;
  publishedBy: JobPostingOwnerRole;
  title: string;
  description: string;
  requirements: string;
  salaryRangeCents: { min: number; max: number } | null;
  location: string;
  unlockCost: number;
  publishedAt: Date | null;
  expiresAt: Date | null;
}

export interface JobPostingContactView {
  email: string | null;
  phone: string | null;
  applicationUrl: string | null;
}

export interface JobPostingInternalView extends JobPostingPublicView {
  ownerId: string;
  status: JobPostingStatus;
  contactInfo: JobPostingContactView;
  rejectionReason: string | null;
  createdAt: Date;
}

export interface JobPostingUnlockedView extends JobPostingPublicView {
  publisherName: string;
  isOwner: boolean;
  contactInfo: JobPostingContactView;
}

function validDraft(input: JobPostingDraftInput): JobPostingDraftInput {
  // invariant: vaga de emprego sempre mostra a faixa salarial; serviço e
  // parceria podem ficar "a combinar".
  if (input.kind === "JOB" && !input.salaryRange) {
    throw new MissingSalaryRangeError("Informe a faixa salarial da vaga");
  }
  return {
    kind: input.kind,
    title: input.title,
    description: input.description,
    requirements: input.requirements,
    salaryRange: input.salaryRange,
    location: input.location,
    contactInfo: input.contactInfo,
    unlockCost: input.unlockCost,
  };
}

export class JobPosting {
  private constructor(private readonly props: JobPostingProps) {}

  static create(owner: JobPostingOwner, input: JobPostingDraftInput): JobPosting {
    return new JobPosting({
      id: randomUUID(),
      owner: { role: owner.role, id: owner.id },
      ...validDraft(input),
      status: "DRAFT",
      rejectionReason: null,
      publishedAt: null,
      expiresAt: null,
      createdAt: new Date(),
    });
  }

  static restore(props: JobPostingProps): JobPosting {
    return new JobPosting(props);
  }

  isOwnedBy(owner: JobPostingOwner): boolean {
    return this.props.owner.role === owner.role && this.props.owner.id === owner.id;
  }

  // why: a reprovada também é editável — o motivo volta para quem publicou
  // justamente para corrigir e reenviar (Termos de Uso, item 5).
  updateDraft(input: JobPostingDraftInput): void {
    if (this.props.status !== "DRAFT" && this.props.status !== "REJECTED") {
      throw new InvalidJobPostingStateError(
        `Não é possível editar uma oportunidade com status ${this.props.status}`,
      );
    }
    Object.assign(this.props, validDraft(input));
  }

  submitForModeration(): void {
    if (this.props.status !== "DRAFT" && this.props.status !== "REJECTED") {
      throw new InvalidJobPostingStateError(
        `Não é possível submeter para moderação uma oportunidade com status ${this.props.status}`,
      );
    }
    this.props.status = "IN_MODERATION";
    this.props.rejectionReason = null;
  }

  approve(publishedAt: Date, expiresAt: Date): void {
    this.ensureStatus("IN_MODERATION", "aprovar");
    this.props.status = "PUBLISHED";
    this.props.publishedAt = publishedAt;
    this.props.expiresAt = expiresAt;
  }

  reject(reason: string): void {
    this.ensureStatus("IN_MODERATION", "rejeitar");
    if (!reason || reason.trim().length === 0) {
      throw new MissingRejectionReasonError("O motivo da rejeição é obrigatório");
    }
    this.props.status = "REJECTED";
    this.props.rejectionReason = reason;
  }

  close(): void {
    this.ensureStatus("PUBLISHED", "encerrar");
    this.props.status = "CLOSED";
  }

  // why: quem publicou excluiu a conta. Ao contrário de close(), vale para
  // qualquer status ainda aberto (rascunho, moderação, publicada, rejeitada);
  // devolve false se a oportunidade já estava encerrada.
  withdrawForAccountDeletion(): boolean {
    if (this.props.status === "CLOSED" || this.props.status === "EXPIRED") {
      return false;
    }
    this.props.status = "CLOSED";
    return true;
  }

  expire(now: Date): void {
    this.ensureStatus("PUBLISHED", "expirar");
    if (!this.props.expiresAt || now < this.props.expiresAt) {
      throw new InvalidJobPostingStateError(
        "A oportunidade ainda não atingiu a data de expiração",
      );
    }
    this.props.status = "EXPIRED";
  }

  private ensureStatus(expected: JobPostingStatus, action: string): void {
    if (this.props.status !== expected) {
      throw new InvalidJobPostingStateError(
        `Não é possível ${action} uma oportunidade com status ${this.props.status}`,
      );
    }
  }

  toPublicView(): JobPostingPublicView {
    return {
      id: this.props.id,
      kind: this.props.kind,
      publishedBy: this.props.owner.role,
      title: this.props.title,
      description: this.props.description,
      requirements: this.props.requirements,
      salaryRangeCents: this.props.salaryRange
        ? {
            min: this.props.salaryRange.minValue.valueInCents,
            max: this.props.salaryRange.maxValue.valueInCents,
          }
        : null,
      location: this.props.location,
      unlockCost: this.props.unlockCost.value,
      publishedAt: this.props.publishedAt,
      expiresAt: this.props.expiresAt,
    };
  }

  toInternalView(): JobPostingInternalView {
    return {
      ...this.toPublicView(),
      ownerId: this.props.owner.id,
      status: this.props.status,
      contactInfo: this.contactView(),
      rejectionReason: this.props.rejectionReason,
      createdAt: this.props.createdAt,
    };
  }

  // invariant: só o módulo job-unlock chama, depois de confirmar que o
  // profissional desbloqueou esta oportunidade ou é quem a publicou
  // (documento 2, seção 4).
  toUnlockedView(viewer: {
    publisherName: string;
    isOwner: boolean;
  }): JobPostingUnlockedView {
    return {
      ...this.toPublicView(),
      publisherName: viewer.publisherName,
      isOwner: viewer.isOwner,
      contactInfo: this.contactView(),
    };
  }

  private contactView(): JobPostingContactView {
    return {
      email: this.props.contactInfo.email,
      phone: this.props.contactInfo.phone,
      applicationUrl: this.props.contactInfo.applicationUrl,
    };
  }

  get id(): string {
    return this.props.id;
  }

  get owner(): JobPostingOwner {
    return { ...this.props.owner };
  }

  get status(): JobPostingStatus {
    return this.props.status;
  }

  get unlockCost(): CreditAmount {
    return this.props.unlockCost;
  }

  get expiresAt(): Date | null {
    return this.props.expiresAt;
  }
}
