import { ValidationError } from "../../../shared-kernel/domain/domain-error";
import { Money } from "../../../shared-kernel/domain/money.vo";

export class InvalidSalaryRangeError extends ValidationError {}

export class SalaryRange {
  private constructor(
    private readonly min: Money,
    private readonly max: Money,
  ) {}

  static create(minCents: number, maxCents: number): SalaryRange {
    const min = Money.fromCents(minCents);
    const max = Money.fromCents(maxCents);
    if (!max.isGreaterThanOrEqual(min)) {
      throw new InvalidSalaryRangeError(
        "O valor máximo deve ser maior ou igual ao mínimo",
      );
    }
    return new SalaryRange(min, max);
  }

  static optional(
    minCents: number | null | undefined,
    maxCents: number | null | undefined,
  ): SalaryRange | null {
    const min = minCents ?? null;
    const max = maxCents ?? null;
    if (min === null && max === null) return null;
    if (min === null || max === null) {
      throw new InvalidSalaryRangeError(
        "Informe o valor mínimo e o máximo, ou deixe os dois em branco",
      );
    }
    return SalaryRange.create(min, max);
  }

  get minValue(): Money {
    return this.min;
  }

  get maxValue(): Money {
    return this.max;
  }
}
