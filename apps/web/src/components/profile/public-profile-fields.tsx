import Link from "next/link";
import { VALUE_CHAIN_AREAS } from "../../lib/profile-options";
import { Field } from "../ui/field";

interface AreaSelectProps {
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}

export function AreaSelect({ value, onChange, hint }: AreaSelectProps): JSX.Element {
  return (
    <Field id="area" label="Área na cadeia da construção metálica" hint={hint} optional>
      <select
        id="area"
        value={value}
        aria-describedby={hint ? "area-hint" : undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Selecione a área</option>
        {VALUE_CHAIN_AREAS.map((area) => (
          <option key={area.code} value={area.code}>
            {area.label}
          </option>
        ))}
      </select>
    </Field>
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
      "nome, especialidade, área, cidade/UF, apresentação, segmentos, softwares e seus projetos",
    hidden: "CPF, e-mail e telefone",
  },
  COMPANY: {
    shown:
      "nome, setor, área, cidade/UF, apresentação, produtos e serviços e seus projetos",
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
