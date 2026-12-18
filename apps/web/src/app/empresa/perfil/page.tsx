"use client";

import { Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "../../../components/ui/alert";
import { Field } from "../../../components/ui/field";
import { PrivacyPanel } from "../../../components/legal/privacy-panel";
import {
  AreaPicker,
  PublicProfileToggle,
} from "../../../components/profile/public-profile-fields";
import { PageHeader } from "../../../components/ui/page-header";
import { Spinner } from "../../../components/ui/spinner";
import { ApiRequestError } from "../../../lib/api/client";
import {
  CompanyProfile,
  getCompanyProfile,
  updateCompanyProfile,
} from "../../../lib/api/profile";
import { useAuth } from "../../../lib/auth/auth-context";
import { RequireRole } from "../../../lib/auth/require-role";
import { formatPhone } from "../../../lib/format";
import { BRAZILIAN_STATES, COMPANY_SECTOR_LABELS } from "../../../lib/profile-options";

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiRequestError ? err.message : fallback;
}

interface FormState {
  nomeFantasia: string;
  sector: string;
  city: string;
  state: string;
  whatsapp: string;
  website: string;
  description: string;
  services: string;
  areas: string[];
  areaOther: string;
  publicProfile: boolean;
}

const DESCRIPTION_MAX_LENGTH = 2000;

function parseServices(text: string): string[] {
  return text
    .split(/[\n;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toFormState(profile: CompanyProfile): FormState {
  return {
    nomeFantasia: profile.nomeFantasia ?? "",
    sector: profile.sector ?? "",
    city: profile.city ?? "",
    state: profile.state ?? "",
    whatsapp: formatPhone(profile.whatsapp),
    website: profile.website ?? "",
    description: profile.description ?? "",
    services: profile.services.join("\n"),
    areas: profile.areas,
    areaOther: profile.areaOther ?? "",
    publicProfile: profile.publicProfile,
  };
}

function CompanyProfileForm({ profile }: { profile: CompanyProfile }): JSX.Element {
  const { token } = useAuth();
  const [form, setForm] = useState<FormState>(toFormState(profile));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof FormState>(field: K, value: FormState[K]): void {
    setForm((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await updateCompanyProfile(token, {
        nomeFantasia: form.nomeFantasia.trim() || null,
        sector: form.sector || null,
        city: form.city.trim() || null,
        state: form.state || null,
        whatsapp: form.whatsapp.trim() || null,
        website: form.website.trim() || null,
        description: form.description.trim() || null,
        services: parseServices(form.services),
        areas: form.areas,
        areaOther: form.areaOther.trim() || null,
        publicProfile: form.publicProfile,
      });
      setForm(toFormState(updated));
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err, "Não foi possível salvar o perfil"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">Identificação</legend>
        <Field
          id="nomeFantasia"
          label="Nome fantasia"
          hint="É o nome que aparece no perfil público e para quem desbloqueia uma oportunidade. Sem ele, usamos a razão social."
          optional
        >
          <input
            id="nomeFantasia"
            maxLength={100}
            aria-describedby="nomeFantasia-hint"
            value={form.nomeFantasia}
            onChange={(e) => update("nomeFantasia", e.target.value)}
          />
        </Field>
        <Field id="sector" label="Setor principal" optional>
          <select
            id="sector"
            value={form.sector}
            onChange={(e) => update("sector", e.target.value)}
          >
            <option value="">Selecione o setor</option>
            {Object.entries(COMPANY_SECTOR_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Apresentação ao setor</legend>
        <AreaPicker
          areas={form.areas}
          areaOther={form.areaOther}
          onChange={(next) => {
            setForm((current) => ({ ...current, ...next }));
            setSaved(false);
          }}
        />
        <Field
          id="description"
          label="Sobre a empresa"
          hint={`O que a empresa faz, há quanto tempo, que tipo de obra atende. ${form.description.length}/${DESCRIPTION_MAX_LENGTH}`}
          optional
        >
          <textarea
            id="description"
            rows={5}
            maxLength={DESCRIPTION_MAX_LENGTH}
            aria-describedby="description-hint"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </Field>
        <Field
          id="services"
          label="Produtos e serviços"
          hint="Um por linha, até 20. Ex.: Galpões industriais, Mezaninos, Corte e dobra"
          optional
        >
          <textarea
            id="services"
            rows={4}
            aria-describedby="services-hint"
            value={form.services}
            onChange={(e) => update("services", e.target.value)}
          />
        </Field>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Localização</legend>
        <div className="field-row">
          <Field id="city" label="Cidade" optional>
            <input
              id="city"
              autoComplete="address-level2"
              maxLength={100}
              placeholder="Ex.: São Paulo"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />
          </Field>
          <Field id="state" label="Estado (UF)" optional>
            <select
              id="state"
              value={form.state}
              onChange={(e) => update("state", e.target.value)}
            >
              <option value="">UF</option>
              {BRAZILIAN_STATES.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Contato da empresa</legend>
        <p className="hint">
          O contato nunca aparece no diretório: quem quiser falar com a empresa
          desbloqueia uma oportunidade.
        </p>
        <Field
          id="whatsapp"
          label="WhatsApp"
          hint="Com DDD. Ex.: (11) 98765-4321"
          optional
        >
          <input
            id="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(00) 00000-0000"
            aria-describedby="whatsapp-hint"
            value={form.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value)}
          />
        </Field>
        <Field id="website" label="Site" optional>
          <input
            id="website"
            inputMode="url"
            autoComplete="url"
            placeholder="https://"
            maxLength={200}
            value={form.website}
            onChange={(e) => update("website", e.target.value)}
          />
        </Field>
      </fieldset>

      <PublicProfileToggle
        role="COMPANY"
        checked={form.publicProfile}
        onChange={(checked) => update("publicProfile", checked)}
        publicHref={profile.publicProfile ? `/empresas/${profile.id}` : null}
      />
      {form.publicProfile &&
        (form.areas.length === 0 ||
          !form.city.trim() ||
          !form.state ||
          !form.description.trim()) && (
          <Alert tone="info">
            Para aparecer no diretório, preencha ao menos uma área, cidade, UF e a
            apresentação da empresa.
          </Alert>
        )}

      {error && <Alert tone="error">{error}</Alert>}
      {saved && <Alert tone="success">Perfil atualizado com sucesso.</Alert>}

      <button className="btn btn-primary btn-lg" type="submit" disabled={submitting}>
        {submitting ? <Spinner /> : <Save aria-hidden="true" />}
        {submitting ? "Salvando..." : "Salvar perfil"}
      </button>
    </form>
  );
}

function CompanyProfilePage(): JSX.Element {
  const { token } = useAuth();
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    getCompanyProfile(token)
      .then(setProfile)
      .catch((err: unknown) => setError(errorMessage(err, "Erro ao carregar o perfil")));
  }, [token]);

  return (
    <div className="container container-narrow page">
      <PageHeader
        eyebrow="Área da empresa"
        title="Perfil da empresa"
        description="Apresente a empresa ao setor. Na lista de oportunidades ela continua anônima: o contato que a pessoa recebe ao desbloquear é o informado em cada oportunidade."
      />

      {error && <Alert tone="error">{error}</Alert>}

      {!profile && !error && (
        <div className="card stack" aria-busy="true">
          <span className="skeleton" style={{ height: 20, width: "50%" }} />
          <span className="skeleton" style={{ height: 44 }} />
          <span className="skeleton" style={{ height: 44 }} />
        </div>
      )}

      {profile && (
        <div className="stack-lg">
          <section className="card" aria-labelledby="dados-titulo">
            <h2 id="dados-titulo" className="card-title">
              Dados cadastrais
            </h2>
            <dl className="data-list">
              <div>
                <dt>Razão social</dt>
                <dd>{profile.razaoSocial}</dd>
              </div>
              <div>
                <dt>CNPJ</dt>
                <dd>{profile.cnpj}</dd>
              </div>
              <div>
                <dt>E-mail de acesso</dt>
                <dd>{profile.email}</dd>
              </div>
            </dl>
          </section>

          <section className="card" aria-label="Perfil da empresa">
            <CompanyProfileForm profile={profile} />
          </section>

          <PrivacyPanel role="COMPANY" />
        </div>
      )}
    </div>
  );
}

export default function CompanyProfileRoute(): JSX.Element {
  return (
    <RequireRole role="COMPANY" redirectTo="/login">
      <CompanyProfilePage />
    </RequireRole>
  );
}
