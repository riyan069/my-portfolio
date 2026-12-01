"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { validateContact, LIMITS, type ContactErrors } from "@/lib/contact";
import { person } from "@/content/site";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function ContactForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      message: String(fd.get("message") ?? ""),
      company: String(fd.get("company") ?? ""),
      startedAt: startedAt.current,
    };
    const found = validateContact(data);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as Array<keyof ContactErrors>)[0];
    if (firstInvalid) {
      haptic([10, 30, 10]);
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: ContactErrors };
      if (res.ok && json.ok) {
        haptic([6, 40, 6]);
        setStatus({ kind: "sent" });
        formRef.current?.reset();
      } else {
        if (json.errors) setErrors(json.errors);
        setStatus({ kind: "error", message: json.error ?? "Something went wrong. Please email me directly." });
      }
    } catch {
      setStatus({ kind: "error", message: "Network error. Please email me directly." });
    }
  };

  const field =
    "mt-2 block w-full rounded-xl border bg-bg-elev px-4 py-3 text-[1rem] text-fg placeholder:text-subtle/70 transition-colors focus:border-accent focus:outline-none";

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
      aria-describedby="form-status"
    >
      <div className="mb-6 flex items-center justify-between font-mono text-[0.72rem] text-subtle">
        <span>
          <span className="text-accent">POST</span> /api/contact
        </span>
        <span>application/json</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="font-mono text-[0.72rem] text-muted">
            name
          </label>
          <input
            id="cf-name"
            name="name"
            autoComplete="name"
            maxLength={LIMITS.name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "cf-name-err" : undefined}
            className={cn(field, errors.name ? "border-accent" : "border-line")}
          />
          {errors.name && (
            <p id="cf-name-err" className="mt-1.5 text-sm text-accent">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="cf-email" className="font-mono text-[0.72rem] text-muted">
            email
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={LIMITS.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "cf-email-err" : undefined}
            className={cn(field, errors.email ? "border-accent" : "border-line")}
          />
          {errors.email && (
            <p id="cf-email-err" className="mt-1.5 text-sm text-accent">
              {errors.email}
            </p>
          )}
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor="cf-message" className="font-mono text-[0.72rem] text-muted">
          message
        </label>
        <textarea
          id="cf-message"
          name="message"
          rows={5}
          maxLength={LIMITS.message}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
          className={cn(field, "resize-y", errors.message ? "border-accent" : "border-line")}
        />
        {errors.message && (
          <p id="cf-message-err" className="mt-1.5 text-sm text-accent">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot: invisible to people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="cf-company">Company</label>
        <input id="cf-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p id="form-status" role="status" aria-live="polite" className="font-mono text-[0.75rem] text-subtle">
          {status.kind === "sending" && "→ sending…"}
          {status.kind === "sent" && <span className="text-ok">← 202 Accepted · thanks, I&apos;ll reply soon.</span>}
          {status.kind === "error" && (
            <span className="text-accent">
              {status.message}{" "}
              <a className="underline" href={`mailto:${person.email}`}>
                Email me
              </a>
            </span>
          )}
        </p>
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-fg transition-[filter,transform] hover:brightness-110 active:scale-95 disabled:opacity-60"
        >
          {status.kind === "sending" ? "Sending…" : "Send message"}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
