import { Inject, Injectable } from "@nestjs/common";
import { BrazilianState } from "../../../../shared-kernel/domain/brazilian-state.vo";
import { PhoneNumber } from "../../../../shared-kernel/domain/phone-number.vo";
import { parseValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";
import { WORKER_REPOSITORY } from "../../worker.tokens";
import { WorkerProfileView } from "../../domain/worker.entity";
import { parseWorkerSegment } from "../../domain/worker-segment";
import { WorkerSoftware } from "../../domain/worker-software.vo";
import { WorkerNotFoundError } from "../errors";
import { WorkerRepository } from "../ports/worker-repository.port";

// invariant: substituição completa do perfil — campo ausente significa "limpar".
export interface UpdateWorkerProfileInput {
  phone?: string | null;
  bio?: string | null;
  segments?: string[];
  segmentOther?: string | null;
  softwares?: { name: string; version?: string | null }[];
  headline?: string | null;
  areas?: string[];
  areaOther?: string | null;
  city?: string | null;
  state?: string | null;
  publicProfile?: boolean;
}

function present(value: string | null | undefined): value is string {
  return Boolean(value?.trim());
}

@Injectable()
export class UpdateWorkerProfileUseCase {
  constructor(
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
  ) {}

  async execute(
    workerId: string,
    input: UpdateWorkerProfileInput,
  ): Promise<WorkerProfileView> {
    const worker = await this.workerRepository.findById(workerId);
    if (!worker) {
      throw new WorkerNotFoundError(`Profissional não encontrado: ${workerId}`);
    }

    worker.updateProfile({
      phone: input.phone?.trim() ? PhoneNumber.create(input.phone) : null,
      bio: input.bio ?? null,
      segments: (input.segments ?? []).map(parseWorkerSegment),
      segmentOther: input.segmentOther ?? null,
      softwares: (input.softwares ?? []).map((software) =>
        WorkerSoftware.create(software),
      ),
      headline: input.headline ?? null,
      areas: (input.areas ?? []).map(parseValueChainArea),
      areaOther: input.areaOther ?? null,
      city: input.city ?? null,
      state: present(input.state) ? BrazilianState.create(input.state) : null,
      publicProfile: input.publicProfile ?? false,
    });

    await this.workerRepository.save(worker);
    return worker.toProfileView();
  }
}
