"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { site } from "@content/site";
import { sendMessage } from "@/app/contact/actions";
import {
  contactSchema,
  NOT_SURE,
  serviceFromQuery,
  type ContactField,
  type ContactState,
  type ContactValues,
} from "@/lib/contact-schema";

const noop = () => () => {};

export function ContactForm({ services }: { services: { slug: string; title: string }[] }) {
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  // Without JavaScript the browser posts straight to the server action and this state
  // comes back with the page. With JavaScript, `result` is used instead.
  const [posted, formAction] = useActionState(sendMessage, { status: "idle" } as ContactState);
  const [result, setResult] = useState<ContactState | null>(null);
  const state = result ?? posted;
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
    defaultValues: {
      name: posted.values?.name ?? "",
      email: posted.values?.email ?? "",
      company: posted.values?.company ?? "",
      service: (posted.values?.service as ContactValues["service"]) ?? NOT_SURE,
      message: posted.values?.message ?? "",
    },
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
      next = await sendMessage({ status: "idle" }, new FormData(form));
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
      <div className="mt-12 border-t-2 border-action pt-7" role="status">
        <h2 ref={sentHeading} tabIndex={-1} className="type-section outline-none">
          Thanks. Your message is on its way.
        </h2>
        <p className="type-lead measure mt-4 text-muted">
          A person on our team will read it and reply within 1 business day. We have also sent a short confirmation to
          your email.
        </p>
        <button type="button" className="button button-secondary mt-8" onClick={() => setResult({ status: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  const error = (f: ContactField) => errors[f]?.message ?? (result ? undefined : posted.errors?.[f]);
  const control = (f: ContactField) => ({
    id: f,
    "aria-invalid": error(f) ? true : undefined,
    "aria-describedby": error(f) ? `${f}-error` : undefined,
    className: "field-control",
    ...register(f),
  });

  return (
    <form
      action={formAction}
      onSubmit={submit}
      noValidate={hydrated}
      className="mt-12 grid gap-x-6 gap-y-7 sm:grid-cols-2"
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
              {state.devNote && <p className="mt-3 font-mono text-sm">Development only: {state.devNote}</p>}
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
          <a href="/privacy" className="text-link">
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
