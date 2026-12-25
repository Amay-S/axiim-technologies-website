"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { site } from "@content/site";
import {
  contactSchema,
  NOT_SURE,
  serviceFromQuery,
  type ContactField,
  type ContactState,
  type ContactValues,
} from "@/lib/contact-schema";

/** public/contact.php. Without JavaScript the browser posts straight to it. */
const ACTION = "/contact.php";
const noop = () => () => {};

export function ContactForm({ services }: { services: { slug: string; title: string }[] }) {
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [state, setResult] = useState<ContactState>({ status: "idle" });
  const sentHeading = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", company: "", service: NOT_SURE, message: "" },
  });

  useEffect(() => {
    const service = serviceFromQuery(window.location.search);
    if (service) setValue("service", service);
  }, [setValue]);

  useEffect(() => {
    if (state.status === "sent") sentHeading.current?.focus();
  }, [state.status]);

  const submit = handleSubmit(async (_values, event) => {
    const form = event?.target as HTMLFormElement;
    setResult({ status: "idle" });
    let next: ContactState;
    try {
      const res = await fetch(ACTION, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(35_000), // A dead connection must not leave the form waiting.
      });
      next = (await res.json()) as ContactState;
      if (!next.status) throw new Error("Unexpected answer");
    } catch {
      next = { status: "failed" }; // Offline, or the server could not be reached.
    }
    if (next.status === "invalid") {
      Object.entries(next.errors ?? {}).forEach(([f, message], i) =>
        setError(f as ContactField, { message }, { shouldFocus: i === 0 }),
      );
    }
    if (next.status === "sent") reset();
    setResult(next);
  });

  if (state.status === "sent") {
    return (
      <div className="mt-8 border-t-2 border-action pt-7" role="status">
        <h3 ref={sentHeading} tabIndex={-1} className="type-section outline-none">
          Thanks. Your message is on its way.
        </h3>
        <p className="type-lead measure mt-4 text-muted">
          We reply within 1 business day. We have also sent a short confirmation to your email.
        </p>
        <button type="button" className="button button-secondary mt-8" onClick={() => setResult({ status: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  const error = (f: ContactField) => errors[f]?.message;
  const control = (f: ContactField) => ({
    id: f,
    "aria-invalid": error(f) ? true : undefined,
    "aria-describedby": error(f) ? `${f}-error` : undefined,
    className: "field-control",
    ...register(f),
  });

  return (
    <form
      action={ACTION}
      method="post"
      onSubmit={submit}
      noValidate={hydrated}
      className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2"
    >
      <Field name="name" label="Name" error={error("name")}>
        <input type="text" autoComplete="name" required {...control("name")} />
      </Field>
      <Field name="email" label="Work email" error={error("email")}>
        <input type="email" autoComplete="email" inputMode="email" required {...control("email")} />
      </Field>
      <Field name="company" label="Company" hint="optional" error={error("company")}>
        <input type="text" autoComplete="organization" {...control("company")} />
      </Field>
      <Field name="service" label="What do you need help with?" error={error("service")}>
        <span className="relative block">
          <select {...control("service")} className="field-control appearance-none pr-10">
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
            <option value={NOT_SURE}>Not sure yet</option>
          </select>
          <svg
            className="pointer-events-none absolute top-1/2 right-4 -mt-1"
            width="12"
            height="8"
            viewBox="0 0 12 8"
            fill="none"
            aria-hidden="true"
          >
            <path d="m1 1 5 5 5-5" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
      </Field>
      <Field name="message" label="Message" error={error("message")} className="sm:col-span-2">
        <textarea rows={6} required {...control("message")} />
      </Field>

      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Leave this field empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="sm:col-span-2">
        <div role="alert">
          {(state.status === "failed" || state.status === "limited") && (
            <div className="mb-6 border-l-4 border-danger bg-surface p-5">
              <p className="font-bold text-danger">
                {state.status === "limited"
                  ? "That is a lot of messages in a short time."
                  : "Your message did not send."}
              </p>
              <p className="mt-1">
                What you typed is still here.{" "}
                {state.status === "limited" ? "Wait a few minutes and try again" : "Try again"}, or email{" "}
                <a className="text-link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>{" "}
                or call{" "}
                <a className="text-link whitespace-nowrap" href={site.phone.href}>
                  {site.phone.label}
                </a>
                .
              </p>
              {process.env.NODE_ENV === "development" && (
                <p className="mt-3 font-mono text-sm">
                  Development only: contact.php does not run under npm run dev. Use npm run preview.
                </p>
              )}
            </div>
          )}
        </div>
        <button
          type="submit"
          className="button button-primary w-full sm:w-auto sm:min-w-52"
          aria-disabled={isSubmitting}
        >
          {isSubmitting ? "Sending…" : "Send message"}
        </button>
        <span className="sr-only" role="status">
          {isSubmitting ? "Sending your message" : ""}
        </span>
        <p className="mt-5 max-w-[52ch] text-base text-muted">
          We use your details only to reply to you. Read our{" "}
          <a href="/privacy/" className="text-link">
            privacy page
          </a>
          .
        </p>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  hint,
  error,
  className = "",
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
        {hint && <span className="font-normal text-muted"> ({hint})</span>}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-2 text-base font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
