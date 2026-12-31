"use client";

import React, { useCallback, useMemo, useState } from "react";
import { OptimizedImage } from "@/components/shared/OptimizedImage";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { MailChannelIcon, WhatsAppIcon } from "@/components/contact/ContactChannelIcons";
import { INPUT_CLASS, FORM_ERROR_CLASS } from "@/components/cms/contact-form-styles";
import { useSubmitInquiry } from "@/components/cms/useSubmitInquiry";
import type { PackagePrefill } from "@/modules/creative/creative-enquiry.package-prefill";
import {
  DELIVERABLE_LABELS,
  GENRE_LABELS,
  LANGUAGE_LABELS,
  PROJECT_TYPE_CARDS,
  PROJECT_PURPOSE_LABELS,
  TECHNIQUE_LABELS,
} from "@/modules/creative/creative-enquiry.options";
import {
  ANIMATION_TECHNIQUES,
  DELIVERABLE_OPTIONS,
  GENRE_OPTIONS,
  LANGUAGE_OPTIONS,
  NOT_SURE,
  PROJECT_PURPOSES,
  type CreativeEnquiryWizardState,
  type CreativeFieldKey,
  type CreativeProjectType,
} from "@/modules/creative/creative-enquiry.types";
import { fieldsForProjectType, shouldShowGenreField } from "@/modules/creative/creative-enquiry.fields";
import {
  buildSubmissionPayload,
  defaultWizardBrief,
  validateStep1,
  validateStep2,
  validateStep3,
} from "@/modules/creative/creative-enquiry.schema";
import { allowedBudgetModes } from "@/modules/creative/creative-enquiry.fields";
import { BUDGET_MODE_LABELS } from "@/modules/creative/creative-enquiry.budget";
import { formatStatedBudgetSummary } from "@/modules/creative/creative-enquiry.budget";
import { enquiryArtForProject, packageBannerArt } from "@/modules/creative/creative-enquiry.visuals";
import { PROJECT_TYPE_LABELS } from "@/modules/creative/creative-enquiry.options";
import {
  CreativeEnquiryArtColumn,
  CreativeEnquiryArtStrip,
} from "@/components/services/CreativeEnquiryArtColumn";

type Step = 1 | 2 | 3;

const NOT_SURE_OPT = { value: NOT_SURE, label: "Not sure yet" };

function scrollToFirstEnquiryError(errors: Record<string, string>) {
  const contactIds = new Set(["name", "email", "phone"]);
  for (const key of Object.keys(errors)) {
    const el = document.getElementById(
      contactIds.has(key) ? `creative-${key}` : `creative-field-${key}`,
    );
    if (!el) continue;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const focusable = el.querySelector<HTMLElement>("input, select, textarea, button.filter-chip");
    (focusable ?? el).focus?.();
    return;
  }
}

export function CreativeAnimationEnquiryForm({
  sourcePath,
  initialServiceSlug,
  packagePrefill,
  onStepChange,
  layout = "default",
}: {
  sourcePath: string;
  initialServiceSlug?: string;
  packagePrefill?: PackagePrefill | null;
  onStepChange?: (step: Step) => void;
  /** Homepage card: wizard only, no side art column */
  layout?: "default" | "embedded";
}) {
  const [step, setStep] = useState<Step>(1);
  const [projectType, setProjectType] = useState<CreativeProjectType | null>(
    packagePrefill ? "full_animation_production" : null,
  );
  const [brief, setBrief] = useState(defaultWizardBrief);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredContact, setPreferredContact] = useState<"email" | "whatsapp">("email");
  const [companyOrChannel, setCompanyOrChannel] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const serviceSlug = initialServiceSlug ?? packagePrefill?.contactService;
  const youtubePackageId = packagePrefill?.packageId;

  const goStep = useCallback(
    (s: Step) => {
      setStep(s);
      onStepChange?.(s);
    },
    [onStepChange],
  );

  const art = useMemo(() => enquiryArtForProject(projectType, step), [projectType, step]);
  const packageArt = packagePrefill ? packageBannerArt(packagePrefill.packageId) : null;

  const { submit, error, submitting, receiptId, clearReceipt } = useSubmitInquiry({
    inquiryTypeForAnalytics: "animation",
    metadata: { studio: "creative", sourcePath },
  });

  const setBriefField = (key: CreativeFieldKey, value: string | string[]) => {
    setBrief((b) => ({ ...b, [key]: value }));
  };

  const onSelectProjectType = (pt: CreativeProjectType) => {
    setProjectType(pt);
    setBrief(defaultWizardBrief());
    setFieldErrors({});
  };

  const budgetSummary = formatStatedBudgetSummary(
    String(brief.budgetMode ?? ""),
    String(brief.budgetRate ?? ""),
    String(brief.budgetAmount ?? ""),
    String(brief.videoCount ?? ""),
    String(brief.runtimePerVideo ?? ""),
    String(brief.storyCount ?? ""),
    String(brief.scriptCount ?? ""),
    String(brief.episodeCount ?? ""),
    String(brief.characterCount ?? ""),
  );

  if (receiptId) {
    return (
      <div
        role="status"
        className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-6 py-8"
        aria-live="polite"
      >
        <CheckCircle2 className="h-8 w-8 text-[var(--accent-creative)]" aria-hidden="true" />
        <h3 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">Brief received</h3>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Your brief is received. We&apos;ll review the scope and contact you about pricing, timeline and next steps.
        </p>
        <p className="mt-3 font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">Reference: {receiptId}</p>
        <button
          type="button"
          onClick={clearReceipt}
          className="mt-5 text-sm font-medium text-[var(--accent-creative-ink)] hover:underline"
        >
          Submit another brief
        </button>
      </div>
    );
  }

  const stepHint =
    step === 1
      ? "Step 1 of 3 — What do you need?"
      : step === 2
        ? "Step 2 of 3 — Requirements and budget"
        : "Step 3 of 3 — Contact and review";

  const embedded = layout === "embedded";

  return (
    <div>
      <p className="sr-only">{stepHint}</p>
      {embedded ? null : <CreativeEnquiryArtStrip art={art} />}
      <div className={embedded ? "" : "lg:grid lg:grid-cols-12 lg:gap-10"}>
        {embedded ? null : (
          <div className="lg:col-span-4">
            {packagePrefill && packageArt ? (
              <div className="relative mb-6 hidden overflow-hidden rounded-xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] lg:block">
                <PackageBannerImage art={packageArt} />
                <div className="relative z-10 p-4">
                  <p className="text-xs font-medium text-[var(--accent-creative-ink)]">YouTube package selected</p>
                  <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                    {packagePrefill.name} — {packagePrefill.priceLabel}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">List price — not a quote until we confirm scope.</p>
                </div>
              </div>
            ) : null}
            <CreativeEnquiryArtColumn art={art} />
          </div>
        )}
        <div className={embedded ? "" : "lg:col-span-8"}>
          {packagePrefill ? (
            <p className="mb-4 rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-3 py-2 text-sm text-[var(--text-secondary)] lg:hidden">
              Package: <strong className="text-[var(--text-primary)]">{packagePrefill.name}</strong> ({packagePrefill.priceLabel})
            </p>
          ) : null}

          {error ? (
            <div role="alert" className={`mb-4 ${FORM_ERROR_CLASS}`}>
              {error}
            </div>
          ) : null}

          {step === 1 ? (
            <Step1ProjectType
              projectType={projectType}
              onSelect={onSelectProjectType}
              errors={fieldErrors}
              onContinue={() => {
                const err = validateStep1(projectType);
                if (err) {
                  setFieldErrors({ projectType: err });
                  return;
                }
                goStep(2);
              }}
            />
          ) : null}

          {step === 2 && projectType ? (
            <Step2Fields
              projectType={projectType}
              brief={brief}
              setBriefField={setBriefField}
              errors={fieldErrors}
              budgetSummary={budgetSummary}
              name={name}
              email={email}
              phone={phone}
              preferredContact={preferredContact}
              companyOrChannel={companyOrChannel}
              additionalNotes={additionalNotes}
              website={website}
              setName={setName}
              setEmail={setEmail}
              setPhone={setPhone}
              setPreferredContact={setPreferredContact}
              setCompanyOrChannel={setCompanyOrChannel}
              setAdditionalNotes={setAdditionalNotes}
              setWebsite={setWebsite}
              onBack={() => goStep(1)}
              onContinue={() => {
                const errs = {
                  ...validateStep2(projectType, brief),
                  ...validateStep3({ name, email, phone, preferredContact }),
                };
                setFieldErrors(errs);
                if (Object.keys(errs).length > 0) {
                  scrollToFirstEnquiryError(errs);
                  return;
                }
                goStep(3);
              }}
            />
          ) : null}

          {step === 3 && projectType ? (
            <Step3ContactReview
              projectType={projectType}
              brief={brief}
              name={name}
              email={email}
              phone={phone}
              preferredContact={preferredContact}
              companyOrChannel={companyOrChannel}
              additionalNotes={additionalNotes}
              website={website}
              budgetSummary={budgetSummary}
              errors={fieldErrors}
              submitting={submitting}
              onEditStep={(s) => goStep(s)}
              onBack={() => goStep(2)}
              setName={setName}
              setEmail={setEmail}
              setPhone={setPhone}
              setPreferredContact={setPreferredContact}
              setCompanyOrChannel={setCompanyOrChannel}
              setAdditionalNotes={setAdditionalNotes}
              setWebsite={setWebsite}
              onSubmit={async (e) => {
                e.preventDefault();
                const errs = {
                  ...validateStep2(projectType, brief),
                  ...validateStep3({ name, email, phone, preferredContact }),
                };
                setFieldErrors(errs);
                if (Object.keys(errs).length > 0) {
                  scrollToFirstEnquiryError(errs);
                  return;
                }
                const state: CreativeEnquiryWizardState & { sourcePath: string } = {
                  projectType,
                  brief,
                  name,
                  email,
                  phone,
                  preferredContact,
                  companyOrChannel,
                  additionalNotes,
                  serviceSlug,
                  youtubePackageId,
                  sourcePath,
                };
                const body = buildSubmissionPayload(state);
                await submit({ ...body, website, metadata: body.metadata });
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PackageBannerImage({ art }: { art: { src: string; alt: string } }) {
  return (
    <div className="absolute inset-0 opacity-40">
      <OptimizedImage src={art.src} alt="" imageType="carousel" fill className="object-cover object-left" sizes="320px" aria-hidden />
    </div>
  );
}

function Step1ProjectType({
  projectType,
  onSelect,
  onContinue,
  errors,
}: {
  projectType: CreativeProjectType | null;
  onSelect: (pt: CreativeProjectType) => void;
  onContinue: () => void;
  errors: Record<string, string>;
}) {
  return (
    <div>
      <fieldset>
        <legend className="text-sm font-semibold text-[var(--text-primary)]">What do you need?</legend>
        <div
          role="radiogroup"
          aria-label="Project type"
          className="mt-4 grid gap-2 sm:grid-cols-2"
        >
          {PROJECT_TYPE_CARDS.map((card) => {
            const selected = projectType === card.value;
            return (
              <button
                key={card.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelect(card.value)}
                className={`min-h-11 rounded-xl border px-4 py-3 text-left text-sm transition ${
                  selected
                    ? "border-[var(--accent-creative)] bg-[var(--accent-creative-bg)] text-[var(--text-primary)]"
                    : "border-[var(--border-medium)] text-[var(--text-secondary)] hover:border-[var(--border-creative)]"
                }`}
              >
                <span className="font-semibold">{card.label}</span>
                {card.helper ? (
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">{card.helper}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </fieldset>
      {errors.projectType ? (
        <p className="mt-2 text-sm text-red-400" role="alert">
          {errors.projectType}
        </p>
      ) : null}
      <button
        type="button"
        onClick={onContinue}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
      >
        Continue
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function Step2Fields({
  projectType,
  brief,
  setBriefField,
  errors,
  budgetSummary,
  name,
  email,
  phone,
  preferredContact,
  companyOrChannel,
  additionalNotes,
  website,
  setName,
  setEmail,
  setPhone,
  setPreferredContact,
  setCompanyOrChannel,
  setAdditionalNotes,
  setWebsite,
  onBack,
  onContinue,
}: {
  projectType: CreativeProjectType;
  brief: CreativeEnquiryWizardState["brief"];
  setBriefField: (key: CreativeFieldKey, value: string | string[]) => void;
  errors: Record<string, string>;
  budgetSummary: string | null;
  name: string;
  email: string;
  phone: string;
  preferredContact: "email" | "whatsapp";
  companyOrChannel: string;
  additionalNotes: string;
  website: string;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setPhone: (v: string) => void;
  setPreferredContact: (v: "email" | "whatsapp") => void;
  setCompanyOrChannel: (v: string) => void;
  setAdditionalNotes: (v: string) => void;
  setWebsite: (v: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const keys = fieldsForProjectType(projectType);
  const showGenre = shouldShowGenreField({ projectPurpose: String(brief.projectPurpose ?? "") });

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        ← Back
      </button>
      {keys.map((key) => {
        if (key === "genre" && !showGenre) return null;
        if (key === "regionalLanguage" && brief.language !== "regional") return null;
        return (
          <FieldBlock
            key={key}
            fieldKey={key}
            projectType={projectType}
            brief={brief}
            setBriefField={setBriefField}
            error={errors[key]}
          />
        );
      })}
      {budgetSummary ? (
        <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-secondary)]">
          {budgetSummary}
        </p>
      ) : null}
      <EnquiryContactSection
        preferredContact={preferredContact}
        setPreferredContact={setPreferredContact}
        name={name}
        email={email}
        phone={phone}
        errors={errors}
        setName={setName}
        setEmail={setEmail}
        setPhone={setPhone}
        companyOrChannel={companyOrChannel}
        setCompanyOrChannel={setCompanyOrChannel}
        additionalNotes={additionalNotes}
        setAdditionalNotes={setAdditionalNotes}
        website={website}
        setWebsite={setWebsite}
      />
      <button
        type="button"
        onClick={onContinue}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)]"
      >
        Continue to review
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function CreativeEnquiryChipGroup({
  options,
  value,
  onChange,
}: {
  options: readonly { value: string; label: React.ReactNode }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className="filter-chip min-h-11"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function FieldBlock({
  fieldKey,
  projectType,
  brief,
  setBriefField,
  error,
}: {
  fieldKey: CreativeFieldKey;
  projectType: CreativeProjectType;
  brief: CreativeEnquiryWizardState["brief"];
  setBriefField: (key: CreativeFieldKey, value: string | string[]) => void;
  error?: string;
}) {
  const label = FIELD_LABELS[fieldKey] ?? fieldKey.replace(/_/g, " ");
  const strVal = String(brief[fieldKey] ?? "");

  if (fieldKey === "technique") {
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <CreativeEnquiryChipGroup
          value={strVal}
          onChange={(v) => setBriefField("technique", v)}
          options={ANIMATION_TECHNIQUES.map((v) => ({
            value: v,
            label: TECHNIQUE_LABELS[v] ?? v,
          }))}
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "projectPurpose") {
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <CreativeEnquiryChipGroup
          value={strVal}
          onChange={(v) => setBriefField("projectPurpose", v)}
          options={PROJECT_PURPOSES.map((v) => ({
            value: v,
            label: PROJECT_PURPOSE_LABELS[v] ?? v,
          }))}
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "genre") {
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <CreativeEnquiryChipGroup
          value={strVal}
          onChange={(v) => setBriefField("genre", v)}
          options={[...GENRE_OPTIONS.map((v) => ({ value: v, label: GENRE_LABELS[v] ?? v })), NOT_SURE_OPT]}
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "language" || fieldKey === "scriptLanguage") {
    const key = fieldKey;
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <CreativeEnquiryChipGroup
          value={strVal}
          onChange={(v) => setBriefField(key, v)}
          options={[...LANGUAGE_OPTIONS.map((v) => ({ value: v, label: LANGUAGE_LABELS[v] ?? v })), NOT_SURE_OPT]}
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "deliverables") {
    const selected = Array.isArray(brief.deliverables) ? brief.deliverables : [];
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <div className="mt-2 flex flex-wrap gap-2">
          {DELIVERABLE_OPTIONS.map((d) => {
            const on = selected.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = on ? selected.filter((x) => x !== d) : [...selected, d];
                  setBriefField("deliverables", next);
                }}
                className="filter-chip min-h-11"
              >
                {DELIVERABLE_LABELS[d]}
              </button>
            );
          })}
        </div>
      </FieldWrap>
    );
  }
  if (fieldKey === "budgetMode") {
    const modes = allowedBudgetModes(projectType);
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <CreativeEnquiryChipGroup
          value={strVal}
          onChange={(v) => setBriefField("budgetMode", v)}
          options={modes.map((m) => ({
            value: m,
            label: BUDGET_MODE_LABELS[m as keyof typeof BUDGET_MODE_LABELS] ?? m,
          }))}
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "budgetRate" || fieldKey === "budgetAmount") {
    const mode = String(brief.budgetMode ?? "");
    if (fieldKey === "budgetRate" && (!mode.startsWith("per_") || mode === "total_project")) return null;
    if (fieldKey === "budgetAmount" && brief.budgetMode === "help_estimate") return null;
    if (fieldKey === "budgetRate" && brief.budgetMode === "help_estimate") return null;
    if (fieldKey === "budgetRate" && brief.budgetMode === "total_project") return null;
    return (
      <FieldWrap label={fieldKey === "budgetRate" ? "Rate (₹)" : "Amount (₹)"} error={error} fieldId={fieldKey}>
        <input
          type="text"
          inputMode="numeric"
          value={strVal}
          onChange={(e) => setBriefField(fieldKey, e.target.value)}
          className={INPUT_CLASS}
          placeholder="e.g. 5000"
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "referenceLink") {
    return (
      <FieldWrap label={`${label} (optional)`} error={error} fieldId={fieldKey}>
        <input
          type="url"
          value={strVal}
          onChange={(e) => setBriefField("referenceLink", e.target.value)}
          className={INPUT_CLASS}
          placeholder="https://"
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "brandAudienceGoal") {
    if (brief.projectPurpose !== "brand_explainer") return null;
    return (
      <FieldWrap label="What should viewers understand or do after watching?" error={error} fieldId={fieldKey}>
        <textarea
          rows={3}
          value={strVal}
          onChange={(e) => setBriefField("brandAudienceGoal", e.target.value)}
          className={INPUT_CLASS}
        />
      </FieldWrap>
    );
  }
  if (fieldKey === "projectBrief") {
    return (
      <FieldWrap label={label} error={error} fieldId={fieldKey}>
        <textarea
          rows={4}
          value={strVal}
          onChange={(e) => setBriefField("projectBrief", e.target.value)}
          className={INPUT_CLASS}
          placeholder="Describe your idea in a few sentences"
        />
      </FieldWrap>
    );
  }

  return (
    <FieldWrap label={label} error={error} fieldId={fieldKey}>
      <select
        value={strVal === "" ? NOT_SURE : strVal}
        onChange={(e) => setBriefField(fieldKey, e.target.value === NOT_SURE ? NOT_SURE : e.target.value)}
        className={INPUT_CLASS}
      >
        <option value="">Select…</option>
        <option value={NOT_SURE}>{NOT_SURE_OPT.label}</option>
        {TEXT_FIELD_PRESETS[fieldKey]?.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {TEXT_FIELD_PRESETS[fieldKey] ? null : (
        <input
          type="text"
          value={strVal === NOT_SURE ? "" : strVal}
          onChange={(e) => setBriefField(fieldKey, e.target.value)}
          className={`${INPUT_CLASS} mt-2`}
          placeholder="Or type details"
        />
      )}
    </FieldWrap>
  );
}

const FIELD_LABELS: Partial<Record<CreativeFieldKey, string>> = {
  technique: "Animation technique",
  projectPurpose: "What are you making?",
  genre: "Story genre & mood",
  videoCount: "Video count",
  runtimePerVideo: "Runtime per video",
  platform: "Platform",
  deadline: "Deadline",
  deliverables: "Required deliverables",
  referenceStyle: "Reference style",
  clientAssets: "Assets you already have",
  targetAudience: "Target audience",
  ideaStatus: "Idea status",
  targetRuntimeOrWords: "Target runtime or word count",
  storyCount: "Story count",
  storyOutlineStatus: "Story or outline status",
  narrationPreference: "Narration or dialogue preference",
  scriptCount: "Script count",
  ideaOrTheme: "Idea or theme",
  episodeCount: "Episode count",
  narratorOrCharacterVoices: "Narrator or character voices",
  voiceCount: "Voice count (if known)",
  scriptLength: "Script length",
  deliveryDate: "Delivery date",
  characterCount: "Character count",
  artStyle: "Art style",
  turnaroundRig: "Turnaround or rig requirements",
  characterReference: "Reference (optional)",
  sourceFootage: "Source footage you have",
  finalDuration: "Final duration",
  editingNeeds: "Editing needs",
  aspectRatio: "Aspect ratio",
  projectBrief: "Project brief",
  referenceLink: "Reference link",
  budgetMode: "Budget",
  regionalLanguage: "Which regional language?",
};

const TEXT_FIELD_PRESETS: Partial<Record<CreativeFieldKey, string[]>> = {
  videoCount: ["1", "2–4", "5–10", "10+"],
  runtimePerVideo: ["1–3 min", "5–10 min", "15–25 min", "30+ min"],
  platform: ["YouTube", "Instagram", "TV / OTT", "Internal"],
  deadline: ["ASAP", "1 month", "2–3 months", "Flexible"],
  storyCount: ["1", "2–4", "5+"],
  scriptCount: ["1", "2–4", "5+"],
  episodeCount: ["1", "2–6", "10+"],
  characterCount: ["1", "2–5", "6+"],
  aspectRatio: ["16:9", "9:16", "1:1", "Multiple"],
};

function EnquiryContactSection(props: React.ComponentProps<typeof ContactFieldsBlock> & {
  preferredContact: "email" | "whatsapp";
  setPreferredContact: (v: "email" | "whatsapp") => void;
}) {
  const { preferredContact, setPreferredContact, ...contactProps } = props;
  return (
    <div
      id="creative-field-contact"
      className="space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5"
    >
      <p className="text-sm font-semibold text-[var(--text-primary)]">Your contact details</p>
      <p className="text-xs text-[var(--text-muted)]">
        Choose WhatsApp if you want us to reply on your number. Email and phone stay private — not posted on the site.
      </p>
      <fieldset>
        <legend className="text-sm font-medium text-[var(--text-secondary)]">Preferred contact method</legend>
        <CreativeEnquiryChipGroup
          value={preferredContact}
          onChange={(v) => setPreferredContact(v as "email" | "whatsapp")}
          options={[
            {
              value: "email",
              label: (
                <span className="inline-flex items-center gap-2">
                  <MailChannelIcon className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" />
                  Email
                </span>
              ),
            },
            {
              value: "whatsapp",
              label: (
                <span className="inline-flex items-center gap-2">
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[var(--brand-whatsapp)]" />
                  WhatsApp
                </span>
              ),
            },
          ]}
        />
      </fieldset>
      <ContactFieldsBlock {...contactProps} preferredContact={preferredContact} />
    </div>
  );
}

function FieldWrap({
  label,
  error,
  children,
  fieldId,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  fieldId?: string;
}) {
  return (
    <div id={fieldId ? `creative-field-${fieldId}` : undefined}>
      <span className="block text-sm font-medium text-[var(--text-primary)]">{label}</span>
      {children}
      {error ? (
        <p className="mt-1 text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Step3ContactReview({
  projectType,
  brief,
  name,
  email,
  phone,
  preferredContact,
  companyOrChannel,
  additionalNotes,
  website,
  budgetSummary,
  errors,
  submitting,
  onEditStep,
  onBack,
  setName,
  setEmail,
  setPhone,
  setPreferredContact,
  setCompanyOrChannel,
  setAdditionalNotes,
  setWebsite,
  onSubmit,
}: {
  projectType: CreativeProjectType;
  brief: CreativeEnquiryWizardState["brief"];
  name: string;
  email: string;
  phone: string;
  preferredContact: "email" | "whatsapp";
  companyOrChannel: string;
  additionalNotes: string;
  website: string;
  budgetSummary: string | null;
  errors: Record<string, string>;
  submitting: boolean;
  onEditStep: (s: Step) => void;
  onBack: () => void;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setPhone: (v: string) => void;
  setPreferredContact: (v: "email" | "whatsapp") => void;
  setCompanyOrChannel: (v: string) => void;
  setAdditionalNotes: (v: string) => void;
  setWebsite: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form className="space-y-6" onSubmit={onSubmit} noValidate>
      <button type="button" onClick={onBack} className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]">
        ← Back
      </button>
      <ReviewSummary projectType={projectType} brief={brief} budgetSummary={budgetSummary} onEditStep={onEditStep} />
      <EnquiryContactSection
        preferredContact={preferredContact}
        setPreferredContact={setPreferredContact}
        name={name}
        email={email}
        phone={phone}
        errors={errors}
        setName={setName}
        setEmail={setEmail}
        setPhone={setPhone}
        companyOrChannel={companyOrChannel}
        setCompanyOrChannel={setCompanyOrChannel}
        additionalNotes={additionalNotes}
        setAdditionalNotes={setAdditionalNotes}
        website={website}
        setWebsite={setWebsite}
      />
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-5 text-sm font-semibold text-[var(--text-inverse)] disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Request My Quote"}
      </button>
    </form>
  );
}

function ReviewSummary({
  projectType,
  brief,
  budgetSummary,
  onEditStep,
}: {
  projectType: CreativeProjectType;
  brief: CreativeEnquiryWizardState["brief"];
  budgetSummary: string | null;
  onEditStep: (s: Step) => void;
}) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm">
      <ReviewRow label="Service" value={PROJECT_TYPE_LABELS[projectType]}>
        <button type="button" onClick={() => onEditStep(1)} className="text-xs text-[var(--accent-creative-ink)] underline">
          Edit
        </button>
      </ReviewRow>
      {brief.genre ? (
        <ReviewRow label="Genre" value={GENRE_LABELS[String(brief.genre)] ?? String(brief.genre)} />
      ) : null}
      {brief.videoCount ? <ReviewRow label="Videos" value={String(brief.videoCount)} /> : null}
      {brief.runtimePerVideo ? <ReviewRow label="Runtime" value={String(brief.runtimePerVideo)} /> : null}
      {Array.isArray(brief.deliverables) && brief.deliverables.length > 0 ? (
        <ReviewRow
          label="Deliverables"
          value={brief.deliverables.map((d) => DELIVERABLE_LABELS[d] ?? d).join(", ")}
        />
      ) : null}
      {budgetSummary ? <ReviewRow label="Budget" value={budgetSummary} /> : null}
      <ReviewRow label="Details">
        <button type="button" onClick={() => onEditStep(2)} className="text-xs text-[var(--accent-creative-ink)] underline">
          Edit requirements
        </button>
      </ReviewRow>
    </div>
  );
}

function ReviewRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] py-2 last:border-0">
      <span className="text-[var(--text-muted)]">{label}</span>
      <span className="flex items-center gap-2">
        {value ? <span className="text-[var(--text-primary)]">{value}</span> : null}
        {children}
      </span>
    </div>
  );
}

function ContactFieldsBlock(props: {
  name: string;
  email: string;
  phone: string;
  preferredContact: "email" | "whatsapp";
  errors: Record<string, string>;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setPhone: (v: string) => void;
  companyOrChannel: string;
  setCompanyOrChannel: (v: string) => void;
  additionalNotes: string;
  setAdditionalNotes: (v: string) => void;
  website: string;
  setWebsite: (v: string) => void;
}) {
  return (
    <>
      <div>
        <label htmlFor="creative-name" className="text-sm font-medium text-[var(--text-primary)]">
          Name
        </label>
        <input
          id="creative-name"
          required
          minLength={2}
          value={props.name}
          onChange={(e) => props.setName(e.target.value)}
          className={INPUT_CLASS}
          autoComplete="name"
        />
        {props.errors.name ? <p className="mt-1 text-sm text-red-400">{props.errors.name}</p> : null}
      </div>
      <EmailPhoneFields {...props} />
      <div>
        <label htmlFor="creative-channel" className="text-sm font-medium text-[var(--text-primary)]">
          Channel / company <span className="text-xs text-[var(--text-muted)]">(optional)</span>
        </label>
        <input
          id="creative-channel"
          value={props.companyOrChannel}
          onChange={(e) => props.setCompanyOrChannel(e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label htmlFor="creative-notes" className="text-sm font-medium text-[var(--text-primary)]">
          Additional notes <span className="text-xs text-[var(--text-muted)]">(optional)</span>
        </label>
        <textarea
          id="creative-notes"
          rows={3}
          value={props.additionalNotes}
          onChange={(e) => props.setAdditionalNotes(e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <input
        type="text"
        name="website"
        value={props.website}
        onChange={(e) => props.setWebsite(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
    </>
  );
}

function EmailPhoneFields({
  email,
  phone,
  preferredContact,
  errors,
  setEmail,
  setPhone,
}: {
  email: string;
  phone: string;
  preferredContact: "email" | "whatsapp";
  errors: Record<string, string>;
  setEmail: (v: string) => void;
  setPhone: (v: string) => void;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="creative-email" className="text-sm font-medium text-[var(--text-primary)]">
          Email {preferredContact === "email" ? "" : "(optional)"}
        </label>
        <input
          id="creative-email"
          type="email"
          required={preferredContact === "email"}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT_CLASS}
          autoComplete="email"
        />
        {errors.email ? <p className="mt-1 text-sm text-red-400">{errors.email}</p> : null}
      </div>
      <div>
        <label htmlFor="creative-phone" className="text-sm font-medium text-[var(--text-primary)]">
          WhatsApp / phone {preferredContact === "whatsapp" ? "" : "(optional)"}
        </label>
        <input
          id="creative-phone"
          type="tel"
          inputMode="tel"
          required={preferredContact === "whatsapp"}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={INPUT_CLASS}
          autoComplete="tel"
          placeholder="+91 98765 43210"
          maxLength={25}
        />
        {errors.phone ? <p className="mt-1 text-sm text-red-400">{errors.phone}</p> : null}
      </div>
    </div>
  );
}