import Link from "next/link";
import {
  OTHER_AREA,
  OTHER_OPTION_MAX_LENGTH,
  VALUE_CHAIN_AREAS,
} from "../../lib/profile-options";
import { Field } from "../ui/field";

interface OtherOptionFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

// invariant: o texto é obrigatório porque a API recusa "Outros" sem descrição
// (normalizeOtherOption em apps/api/src/shared-kernel/domain/other-option.ts).
export function OtherOptionField({
  id,
  label,
  placeholder,
  value,
  onChange,
}: OtherOptionFieldProps): JSX.Element {
  return (
    <Field id={id} label={label}>
      <input
        id={id}
        required
        maxLength={OTHER_OPTION_MAX_LENGTH}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

interface AreaPickerProps {
  areas: string[];
  areaOther: string;
  onChange: (next: { areas: string[]; areaOther: string }) => void;
}

export function AreaPicker({ areas, areaOther, onChange }: AreaPickerProps): JSX.Element {
  function toggle(code: string): void {
    onChange({
      areas: areas.includes(code)
        ? areas.filter((item) => item !== code)
        : [...areas, code],
      areaOther,
    });
  }

  return (
    <div className="stack-sm" role="group" aria-labelledby="areas-titulo">
      <p className="label" id="areas-titulo">
        Áreas na cadeia da construção metálica
        <span className="label-optional"> (pode marcar mais de uma)</span>
      </p>
      <div className="cluster">
        {VALUE_CHAIN_AREAS.map((area) => (
          <button
            key={area.code}
            type="button"
            className="chip chip-toggle"
            aria-pressed={areas.includes(area.code)}
            title={area.detail}
            onClick={() => toggle(area.code)}
          >
            {area.label}
          </button>
        ))}
      </div>
      {areas.includes(OTHER_AREA) && (
        <OtherOptionField
          id="areaOther"
          label="Qual é a sua área?"
          placeholder="Ex.: Protensão de estruturas"
          value={areaOther}
          onChange={(text) => onChange({ areas, areaOther: text })}
        />
      )}
    </div>
  );
}

interface PublicProfileToggleProps {
  role: "WORKER" | "COMPANY";
  checked: boolean;
  onChange: (checked: boolean) => void;
  publicHref: string | null;
}

// invariant: a lista do que aparece precisa bater com o que o diretório da API
// devolve (PublicProfessional / PublicCompany em apps/api/src/modules/directory).
const VISIBLE: Record<
  PublicProfileToggleProps["role"],
  { shown: string; hidden: string }
> = {
  WORKER: {
    shown:
      "nome, especialidade, áreas, cidade/UF, apresentação, segmentos, sistemas e seus projetos",
    hidden: "CPF, e-mail e telefone",
  },
  COMPANY: {
    shown:
      "nome, setor, áreas, cidade/UF, apresentação, produtos e serviços e seus projetos",
    hidden: "CNPJ, e-mail, WhatsApp e site",
  },
};

export function PublicProfileToggle({
  role,
  checked,
  onChange,
  publicHref,
}: PublicProfileToggleProps): JSX.Element {
  const visible = VISIBLE[role];
  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">Visibilidade</legend>
      <label className="check">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>
          {role === "WORKER"
            ? "Mostrar meu perfil no diretório público de profissionais"
            : "Mostrar a empresa no diretório público de empresas"}
        </span>
      </label>
      <p className="hint">
        Qualquer visitante (e o Google) passa a ver: {visible.shown}. Nunca aparecem:{" "}
        {visible.hidden}. Você pode desligar quando quiser — o perfil e os projetos saem
        do ar na hora.
      </p>
      {checked && publicHref && (
        <p className="text-sm">
          <Link href={publicHref}>Ver como o perfil aparece para o público</Link>
        </p>
      )}
    </fieldset>
  );
}
