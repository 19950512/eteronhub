"use client";

import { Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { JobPostingFormInput, OpportunityKind } from "../../lib/api/job-postings";
import { OPPORTUNITY_KINDS } from "../../lib/opportunity-options";
import { Alert } from "../ui/alert";
import { Field } from "../ui/field";
import { Spinner } from "../ui/spinner";

interface OpportunityFormProps {
  initialValues?: Partial<JobPostingFormInput>;
  defaultKind: OpportunityKind;
  submitLabel: string;
  onSubmit: (input: JobPostingFormInput) => Promise<void>;
}

const COPY: Record<
  OpportunityKind,
  { title: string; description: string; requirements: string; amount: string }
> = {
  JOB: {
    title: "Ex.: Detalhista sênior de estruturas metálicas",
    description: "Atividades, jornada, benefícios e tipo de contratação.",
    requirements:
      "Experiência, certificações (ex.: NR-34, NR-35) e sistemas que precisa dominar.",
    amount: "Faixa salarial",
  },
  SERVICE: {
    title: "Ex.: Detalhamento de galpão de 800 m² em Tekla",
    description: "O que precisa ser feito, o tamanho do serviço e o prazo.",
    requirements: "Experiência, sistemas, equipamentos ou documentação necessários.",
    amount: "Valor do serviço",
  },
  PARTNERSHIP: {
    title: "Ex.: Parceria para montagem de mezaninos na região de Campinas",
    description: "O que você faz, o que procura e como imagina dividir o trabalho.",
    requirements: "O que o parceiro precisa ter: equipe, equipamentos, experiência.",
    amount: "Valor estimado",
  },
};

function toReais(cents: number | null | undefined): string {
  return cents === undefined || cents === null
    ? ""
    : (cents / 100).toLocaleString("pt-BR", {
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
      });
}

// why: no Brasil "3.500,00" é o jeito comum de escrever; Number("3.500") leria 3,5.
export function toCents(reais: string): number | null {
  const text = reais.trim().replace(/^R\$\s*/, "");
  if (!text) return null;
  const normalized = /,\d{1,2}$/.test(text)
    ? text.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(text)
      ? text.replace(/\./g, "")
      : text;
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : NaN;
}

export function OpportunityForm({
  initialValues,
  defaultKind,
  submitLabel,
  onSubmit,
}: OpportunityFormProps): JSX.Element {
  const [kind, setKind] = useState<OpportunityKind>(initialValues?.kind ?? defaultKind);
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [requirements, setRequirements] = useState(initialValues?.requirements ?? "");
  const [location, setLocation] = useState(initialValues?.location ?? "");
  const [amountMin, setAmountMin] = useState(toReais(initialValues?.salaryMinCents));
  const [amountMax, setAmountMax] = useState(toReais(initialValues?.salaryMaxCents));
  const [unlockCost, setUnlockCost] = useState(String(initialValues?.unlockCost ?? 10));
  const [contactEmail, setContactEmail] = useState(initialValues?.contactEmail ?? "");
  const [contactPhone, setContactPhone] = useState(initialValues?.contactPhone ?? "");
  const [contactApplicationUrl, setContactApplicationUrl] = useState(
    initialValues?.contactApplicationUrl ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isJob = kind === "JOB";
  const copy = COPY[kind];
  const selectedKind = OPPORTUNITY_KINDS.find((option) => option.code === kind);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError(null);
    const salaryMinCents = toCents(amountMin);
    const salaryMaxCents = toCents(amountMax);
    if (Number.isNaN(salaryMinCents) || Number.isNaN(salaryMaxCents)) {
      setError("Escreva os valores em reais, por exemplo 3.500 ou 3.500,00.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        kind,
        title,
        description,
        requirements,
        location,
        salaryMinCents,
        salaryMaxCents,
        unlockCost: Number(unlockCost),
        contactEmail: contactEmail || undefined,
        contactPhone: contactPhone || undefined,
        contactApplicationUrl: contactApplicationUrl || undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível salvar a oportunidade",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">O que você procura?</legend>
        <div className="segmented" role="radiogroup" aria-label="Tipo de oportunidade">
          {OPPORTUNITY_KINDS.map((option) => (
            <button
              key={option.code}
              type="button"
              role="radio"
              aria-checked={kind === option.code}
              className="segmented-option"
              onClick={() => setKind(option.code)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {selectedKind && <p className="hint">{selectedKind.hint}</p>}
        <Field id="title" label="Título" hint={copy.title}>
          <input
            id="title"
            required
            aria-describedby="title-hint"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <Field id="description" label="Descrição" hint={copy.description}>
          <textarea
            id="description"
            required
            rows={5}
            aria-describedby="description-hint"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Field id="requirements" label="Requisitos" hint={copy.requirements}>
          <textarea
            id="requirements"
            required
            rows={4}
            aria-describedby="requirements-hint"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
          />
        </Field>
        <Field
          id="location"
          label="Localização"
          hint="Cidade e estado, a região da obra ou “Remoto”."
        >
          <input
            id="location"
            required
            autoComplete="address-level2"
            aria-describedby="location-hint"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </Field>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">{copy.amount}</legend>
        {!isJob && (
          <p className="hint">
            Deixe os dois em branco para aparecer como “Valor a combinar”.
          </p>
        )}
        <div className="field-row">
          <Field id="amountMin" label="De" optional={!isJob}>
            <div className="input-group">
              <span className="input-affix" aria-hidden="true">
                R$
              </span>
              <input
                id="amountMin"
                inputMode="decimal"
                placeholder="0,00"
                required={isJob}
                value={amountMin}
                onChange={(e) => setAmountMin(e.target.value)}
              />
            </div>
          </Field>
          <Field id="amountMax" label="Até" optional={!isJob}>
            <div className="input-group">
              <span className="input-affix" aria-hidden="true">
                R$
              </span>
              <input
                id="amountMax"
                inputMode="decimal"
                placeholder="0,00"
                required={isJob}
                value={amountMax}
                onChange={(e) => setAmountMax(e.target.value)}
              />
            </div>
          </Field>
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Contato</legend>
        <p className="hint" style={{ marginTop: "calc(-1 * var(--space-2))" }}>
          Informe ao menos um meio de contato. Seu nome e o contato só aparecem para quem
          desbloquear a oportunidade. Não escreva telefone nem e-mail na descrição.
        </p>
        <Field id="contactEmail" label="E-mail de contato" optional>
          <input
            id="contactEmail"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
        </Field>
        <Field id="contactPhone" label="Telefone / WhatsApp" optional>
          <input
            id="contactPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(00) 00000-0000"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
        </Field>
        <Field id="contactApplicationUrl" label="Link para contato" optional>
          <input
            id="contactApplicationUrl"
            inputMode="url"
            placeholder="https://"
            value={contactApplicationUrl}
            onChange={(e) => setContactApplicationUrl(e.target.value)}
          />
        </Field>
        <Field
          id="unlockCost"
          label="Custo de desbloqueio (créditos)"
          hint="Quantos créditos o profissional usa para ver o seu contato."
        >
          <input
            id="unlockCost"
            type="number"
            inputMode="numeric"
            min={0}
            required
            aria-describedby="unlockCost-hint"
            value={unlockCost}
            onChange={(e) => setUnlockCost(e.target.value)}
          />
        </Field>
      </fieldset>

      {error && <Alert tone="error">{error}</Alert>}

      <button className="btn btn-primary btn-lg" type="submit" disabled={submitting}>
        {submitting ? <Spinner /> : <Save aria-hidden="true" />}
        {submitting ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
