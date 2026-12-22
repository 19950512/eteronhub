import { randomUUID } from "node:crypto";
import {
  ConflictError,
  ValidationError,
} from "../../../shared-kernel/domain/domain-error";
import { BrazilianState } from "../../../shared-kernel/domain/brazilian-state.vo";
import { Cpf } from "../../../shared-kernel/domain/cpf.vo";
import {
  DELETED_ACCOUNT_NAME,
  DELETED_ACCOUNT_PASSWORD_HASH,
  deletedAccountEmail,
} from "../../../shared-kernel/domain/deleted-account";
import { Email } from "../../../shared-kernel/domain/email.vo";
import { normalizeOtherOption } from "../../../shared-kernel/domain/other-option";
import { PhoneNumber } from "../../../shared-kernel/domain/phone-number.vo";
import { ValueChainArea } from "../../../shared-kernel/domain/value-chain-area";
import { WorkerSegment } from "./worker-segment";
import { WorkerSoftware } from "./worker-software.vo";

export type WorkerStatus = "ACTIVE" | "SUSPENDED" | "DELETED";

export class WorkerAlreadySuspendedError extends ConflictError {}
export class WorkerNotSuspendedError extends ConflictError {}
export class InvalidWorkerProfileError extends ValidationError {}
export class WorkerAccountDeletedError extends ConflictError {}

export const WORKER_BIO_MAX_LENGTH = 2000;
export const WORKER_MAX_SEGMENTS = 15;
export const WORKER_MAX_SOFTWARES = 20;
export const WORKER_HEADLINE_MAX_LENGTH = 80;
const CITY_MAX_LENGTH = 100;

export interface WorkerProps {
  id: string;
  cpf: Cpf;
  nome: string;
  email: Email;
  passwordHash: string;
  status: WorkerStatus;
  phone: PhoneNumber | null;
  bio: string | null;
  segments: WorkerSegment[];
  segmentOther: string | null;
  softwares: WorkerSoftware[];
  headline: string | null;
  areas: ValueChainArea[];
  areaOther: string | null;
  city: string | null;
  state: BrazilianState | null;
  publicProfile: boolean;
  createdAt: Date;
  deletedAt?: Date | null;
}

export interface WorkerProfileInput {
  phone: PhoneNumber | null;
  bio: string | null;
  segments: WorkerSegment[];
  segmentOther?: string | null;
  softwares: WorkerSoftware[];
  headline?: string | null;
  areas?: ValueChainArea[];
  areaOther?: string | null;
  city?: string | null;
  state?: BrazilianState | null;
  publicProfile?: boolean;
}

export interface WorkerProfileView {
  id: string;
  nome: string;
  cpf: string;
  email: string;
  phone: string | null;
  bio: string | null;
  segments: WorkerSegment[];
  segmentOther: string | null;
  softwares: { name: string; version: string | null }[];
  headline: string | null;
  areas: ValueChainArea[];
  areaOther: string | null;
  city: string | null;
  state: string | null;
  publicProfile: boolean;
  createdAt: Date;
}

export class Worker {
  private constructor(private readonly props: WorkerProps) {}

  static register(input: {
    cpf: Cpf;
    nome: string;
    email: Email;
    passwordHash: string;
  }): Worker {
    return new Worker({
      id: randomUUID(),
      cpf: input.cpf,
      nome: input.nome,
      email: input.email,
      passwordHash: input.passwordHash,
      status: "ACTIVE",
      phone: null,
      bio: null,
      segments: [],
      segmentOther: null,
      softwares: [],
      headline: null,
      areas: [],
      areaOther: null,
      city: null,
      state: null,
      publicProfile: false,
      createdAt: new Date(),
    });
  }

  static restore(props: WorkerProps): Worker {
    return new Worker(props);
  }

  updateProfile(input: WorkerProfileInput): void {
    const bio = input.bio?.trim() || null;
    if (bio && bio.length > WORKER_BIO_MAX_LENGTH) {
      throw new InvalidWorkerProfileError(
        `"Sobre mim" deve ter no máximo ${WORKER_BIO_MAX_LENGTH} caracteres`,
      );
    }

    const segments = [...new Set(input.segments)];
    if (segments.length > WORKER_MAX_SEGMENTS) {
      throw new InvalidWorkerProfileError(
        `Selecione no máximo ${WORKER_MAX_SEGMENTS} segmentos de atuação`,
      );
    }

    const segmentOther = normalizeOtherOption({
      selected: segments.includes("OUTRO"),
      text: input.segmentOther,
      label: "o outro segmento de atuação",
    });

    if (input.softwares.length > WORKER_MAX_SOFTWARES) {
      throw new InvalidWorkerProfileError(
        `Informe no máximo ${WORKER_MAX_SOFTWARES} sistemas`,
      );
    }
    input.softwares.forEach((software, index) => {
      if (
        input.softwares
          .slice(0, index)
          .some((previous) => previous.isSameSoftware(software))
      ) {
        throw new InvalidWorkerProfileError(`Sistema repetido: ${software.name}`);
      }
    });

    const headline = input.headline?.trim().replace(/\s+/g, " ") || null;
    if (headline && headline.length > WORKER_HEADLINE_MAX_LENGTH) {
      throw new InvalidWorkerProfileError(
        `Especialidade deve ter no máximo ${WORKER_HEADLINE_MAX_LENGTH} caracteres`,
      );
    }

    const city = input.city?.trim().replace(/\s+/g, " ") || null;
    const state = input.state ?? null;
    if (city && city.length > CITY_MAX_LENGTH) {
      throw new InvalidWorkerProfileError(
        `Cidade deve ter no máximo ${CITY_MAX_LENGTH} caracteres`,
      );
    }
    if (Boolean(city) !== Boolean(state)) {
      throw new InvalidWorkerProfileError("Informe a cidade e a UF juntas");
    }

    const areas = [...new Set(input.areas ?? [])];
    const areaOther = normalizeOtherOption({
      selected: areas.includes("OUTROS"),
      text: input.areaOther,
      label: "a outra área de atuação",
    });
    const publicProfile = input.publicProfile ?? false;
    // invariant: perfil público sem esses dados viraria um card vazio no
    // diretório — e sem cidade/UF o filtro por região não acha ninguém.
    if (publicProfile && (!headline || areas.length === 0 || !city)) {
      throw new InvalidWorkerProfileError(
        "Para deixar o perfil público, informe especialidade, área de atuação, cidade e UF",
      );
    }

    this.props.phone = input.phone;
    this.props.bio = bio;
    this.props.segments = segments;
    this.props.segmentOther = segmentOther;
    this.props.softwares = [...input.softwares];
    this.props.headline = headline;
    this.props.areas = areas;
    this.props.areaOther = areaOther;
    this.props.city = city;
    this.props.state = state;
    this.props.publicProfile = publicProfile;
  }

  /**
   * Exclusão a pedido do titular (LGPD art. 18, VI): apaga o que identifica a
   * pessoa e encerra o acesso. O id continua, ligado aos pagamentos e
   * desbloqueios, que são registros financeiros de guarda obrigatória.
   */
  deleteAccount(now: Date): void {
    this.ensureNotDeleted();
    // why: o CPF fica — identifica o pagador dos Pix já feitos, que precisam
    // ser guardados por obrigação legal (fiscal/contábil, art. 16, I da LGPD).
    this.props.nome = DELETED_ACCOUNT_NAME;
    this.props.email = deletedAccountEmail(this.props.id);
    this.props.passwordHash = DELETED_ACCOUNT_PASSWORD_HASH;
    this.props.phone = null;
    this.props.bio = null;
    this.props.segments = [];
    this.props.segmentOther = null;
    this.props.softwares = [];
    this.props.headline = null;
    this.props.areas = [];
    this.props.areaOther = null;
    this.props.city = null;
    this.props.state = null;
    this.props.publicProfile = false;
    this.props.status = "DELETED";
    this.props.deletedAt = now;
  }

  suspend(): void {
    this.ensureNotDeleted();
    if (this.props.status === "SUSPENDED") {
      throw new WorkerAlreadySuspendedError("Profissional já está suspenso");
    }
    this.props.status = "SUSPENDED";
  }

  reactivate(): void {
    this.ensureNotDeleted();
    if (this.props.status !== "SUSPENDED") {
      throw new WorkerNotSuspendedError("Profissional não está suspenso");
    }
    this.props.status = "ACTIVE";
  }

  changePassword(passwordHash: string): void {
    this.ensureNotDeleted();
    this.props.passwordHash = passwordHash;
  }

  private ensureNotDeleted(): void {
    if (this.props.status === "DELETED") {
      throw new WorkerAccountDeletedError("Esta conta de profissional foi excluída");
    }
  }

  toProfileView(): WorkerProfileView {
    return {
      id: this.props.id,
      nome: this.props.nome,
      cpf: this.props.cpf.format(),
      email: this.props.email.value,
      phone: this.props.phone?.value ?? null,
      bio: this.props.bio,
      segments: [...this.props.segments],
      segmentOther: this.props.segmentOther,
      softwares: this.props.softwares.map((software) => ({
        name: software.name,
        version: software.version,
      })),
      headline: this.props.headline,
      areas: [...this.props.areas],
      areaOther: this.props.areaOther,
      city: this.props.city,
      state: this.props.state?.value ?? null,
      publicProfile: this.props.publicProfile,
      createdAt: this.props.createdAt,
    };
  }

  get id(): string {
    return this.props.id;
  }

  get cpf(): Cpf {
    return this.props.cpf;
  }

  get nome(): string {
    return this.props.nome;
  }

  get email(): Email {
    return this.props.email;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get status(): WorkerStatus {
    return this.props.status;
  }

  get phone(): PhoneNumber | null {
    return this.props.phone;
  }

  get bio(): string | null {
    return this.props.bio;
  }

  get segments(): readonly WorkerSegment[] {
    return this.props.segments;
  }

  get segmentOther(): string | null {
    return this.props.segmentOther;
  }

  get softwares(): readonly WorkerSoftware[] {
    return this.props.softwares;
  }

  get headline(): string | null {
    return this.props.headline;
  }

  get areas(): readonly ValueChainArea[] {
    return this.props.areas;
  }

  get areaOther(): string | null {
    return this.props.areaOther;
  }

  get city(): string | null {
    return this.props.city;
  }

  get state(): BrazilianState | null {
    return this.props.state;
  }

  get publicProfile(): boolean {
    return this.props.publicProfile;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get deletedAt(): Date | null {
    return this.props.deletedAt ?? null;
  }
}
