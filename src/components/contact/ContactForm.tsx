"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { sendContact } from "./actions";
import {
  LIMITS,
  SUBJECTS,
  validateContact,
  type ContactState,
  type ContactValues,
  type Field,
  type FieldError,
} from "./contact-schema";

gsap.registerPlugin(useGSAP);

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground";
const INPUT =
  "w-full rounded-[10px] border bg-background px-3.5 text-[15px] text-foreground placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-200 outline-none focus:border-primary/70 focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]";

const EMPTY: ContactValues = { firstName: "", lastName: "", email: "", subject: "", message: "" };
const INITIAL: ContactState = { status: "idle" };

function Spinner() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4 animate-spin" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4 transition-transform duration-200 group-hover/send:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Success({ onReset }: { onReset: () => void }) {
  const t = useTranslations("Contact");
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      const tl = gsap.timeline();
      tl.from(root.current, { autoAlpha: 0, y: 12, scale: 0.98, duration: 0.45, ease: "power3.out" })
        .fromTo("[data-check=ring]", { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(2)" }, "-=0.2")
        .fromTo("[data-check=mark]", { strokeDashoffset: 24 }, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, "-=0.15")
        .from("[data-check=text]", { autoAlpha: 0, y: 8, duration: 0.4, ease: "power3.out", stagger: 0.08 }, "-=0.2");
    },
    { scope: root },
  );

  return (
    <div ref={root} role="status" className="flex min-h-[420px] flex-col items-start justify-center gap-5 p-6 sm:p-8">
      <span data-check="ring" className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path data-check="mark" d="M5 12.5 10 17 19 7.5" strokeDasharray="24" />
        </svg>
      </span>
      <div>
        <p data-check="text" className="font-sans text-[1.6rem] font-bold leading-[1.15] tracking-[-0.02em]">
          {t("success.title")}
        </p>
        <p data-check="text" className="mt-2 max-w-[42ch] text-[15px] leading-[1.55] text-body">
          {t("success.body")}
        </p>
      </div>
      <button
        data-check="text"
        type="button"
        onClick={onReset}
        className={`inline-flex h-11 items-center rounded-[10px] border border-foreground/20 px-4 text-[14px] font-medium transition-colors hover:border-foreground/40 ${FOCUS}`}
      >
        {t("success.again")}
      </button>
    </div>
  );
}

export function ContactForm() {
  const t = useTranslations("Contact");
  const [state, dispatch, pending] = useActionState(sendContact, INITIAL);
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [clientErrors, setErrors] = useState<Partial<Record<Field, FieldError>>>({});
  const [touched, setTouched] = useState(false);
  // The server answer this view already moved past (edited after errors / sent another).
  const [handled, setHandled] = useState<ContactState | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const fresh = state !== handled;
  const done = state.status === "success" && fresh;
  const errors = state.status === "invalid" && fresh ? state.errors : clientErrors;

  const set = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    setHandled(state);
    if (touched) setErrors(validateContact(trimmed(next)));
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    const found = validateContact(trimmed(values));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      gsap.fromTo(form.current, { x: -6 }, { x: 0, duration: 0.4, ease: "elastic.out(1.2, 0.3)" });
      return;
    }
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched(false);
    setHandled(state);
  };

  if (done) return <Success onReset={reset} />;

  const fieldProps = (field: Field) => ({
    id: `contact-${field}`,
    name: field,
    value: values[field],
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
    className: `${INPUT} ${errors[field] ? "border-red-400/70" : "border-border hover:border-foreground/25"}`,
  });

  const errorText = (field: Field) =>
    errors[field] ? (
      <p id={`contact-${field}-error`} className="mt-1.5 text-[13px] text-red-400">
        {t(`errors.${errors[field]}`)}
      </p>
    ) : null;

  return (
    <form ref={form} noValidate onSubmit={onSubmit} className="relative flex flex-col gap-5 p-5 sm:p-7" aria-describedby="contact-status">
      {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {(["firstName", "lastName"] as const).map((field) => (
          <div key={field} data-contact="field">
            <label htmlFor={`contact-${field}`} className={LABEL}>
              {t(`fields.${field}`)}
            </label>
            <input
              {...fieldProps(field)}
              type="text"
              autoComplete={field === "firstName" ? "given-name" : "family-name"}
              maxLength={LIMITS.name}
              placeholder={t(`placeholders.${field}`)}
              onChange={(e) => set(field, e.target.value)}
              className={`${fieldProps(field).className} mt-2 h-12`}
            />
            {errorText(field)}
          </div>
        ))}
      </div>

      <div data-contact="field">
        <label htmlFor="contact-email" className={LABEL}>
          {t("fields.email")}
        </label>
        <input
          {...fieldProps("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={LIMITS.email}
          placeholder={t("placeholders.email")}
          onChange={(e) => set("email", e.target.value)}
          className={`${fieldProps("email").className} mt-2 h-12`}
        />
        {errorText("email")}
      </div>

      <fieldset data-contact="field" aria-describedby={errors.subject ? "contact-subject-error" : undefined}>
        <legend className={LABEL}>{t("fields.subject")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SUBJECTS.map((subject) => {
            const active = values.subject === subject;
            return (
              <label
                key={subject}
                className={`relative inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-[background-color,border-color,color,transform] duration-200 motion-safe:active:scale-[0.97] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-foreground/85 hover:border-foreground/30"
                }`}
              >
                <input
                  type="radio"
                  name="subject"
                  value={subject}
                  checked={active}
                  onChange={() => set("subject", subject)}
                  className="sr-only"
                />
                {t(`subjects.${subject}`)}
              </label>
            );
          })}
        </div>
        {errors.subject && (
          <p id="contact-subject-error" className="mt-1.5 text-[13px] text-red-400">
            {t(`errors.${errors.subject}`)}
          </p>
        )}
      </fieldset>

      <div data-contact="field">
        <div className="flex items-baseline justify-between">
          <label htmlFor="contact-message" className={LABEL}>
            {t("fields.message")}
          </label>
          <span aria-hidden className="font-mono text-[11px] text-muted-foreground">
            {values.message.length}/{LIMITS.messageMax}
          </span>
        </div>
        <textarea
          {...fieldProps("message")}
          rows={5}
          maxLength={LIMITS.messageMax}
          placeholder={t("placeholders.message")}
          onChange={(e) => set("message", e.target.value)}
          className={`${fieldProps("message").className} mt-2 min-h-[140px] resize-y py-3 leading-[1.55]`}
        />
        {errorText("message")}
      </div>

      <div data-contact="field" className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p id="contact-status" aria-live="polite" className="text-[13px] leading-[1.5] text-muted-foreground">
          {state.status === "error" ? <span className="text-red-400">{t("errors.send")}</span> : t("privacy")}
        </p>
        <button
          type="submit"
          disabled={pending}
          className={`group/send relative inline-flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-[filter,transform] duration-200 hover:brightness-110 motion-safe:active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 ${FOCUS}`}
        >
          {pending && (
            <span aria-hidden className="absolute inset-0 -translate-x-full animate-[contact-shimmer_1.1s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/35 to-transparent" />
          )}
          {pending ? <Spinner /> : null}
          {pending ? t("sending") : t("send")}
          {!pending && <ArrowRightIcon />}
        </button>
      </div>
    </form>
  );
}

function trimmed(v: ContactValues): ContactValues {
  return {
    firstName: v.firstName.trim(),
    lastName: v.lastName.trim(),
    email: v.email.trim(),
    subject: v.subject,
    message: v.message.trim(),
  };
}
