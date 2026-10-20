"use client";

import { useState, type FormEvent } from "react";
import { postPublicApi, PublicApiError } from "@/lib/api";

interface ContactSubmissionResponse {
  success: true;
  message: string;
}

const initialForm = {
  name: "",
  email: "",
  phoneNumber: "",
  company: "",
  service: "",
  subject: "",
  message: "",
  website: "",
};

export function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (submitting) return;

    setSubmitting(true);

    try {
      const result = await postPublicApi<ContactSubmissionResponse>(
        "/api/contact-inquiries",
        form,
      );

      setForm(initialForm);
      setFeedback({
        type: "success",
        message: result.message || "Your message has been received.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof PublicApiError
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass =
    "mt-2 w-full rounded-xl border border-[var(--site-border)] " +
    "bg-[var(--site-background)] px-4 py-3 text-sm " +
    "text-[var(--site-foreground)] outline-none transition " +
    "focus:border-[var(--site-primary)] focus:ring-2 " +
    "focus:ring-[var(--site-primary)]/15";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Full name *
          <input
            className={fieldClass}
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium">
          Email address *
          <input
            className={fieldClass}
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          WhatsApp number
          <input
            className={fieldClass}
            type="tel"
            name="phoneNumber"
            autoComplete="tel"
            inputMode="tel"
            maxLength={25}
            placeholder="+8801XXXXXXXXX"
            value={form.phoneNumber}
            onChange={(event) => updateField("phoneNumber", event.target.value)}
            aria-describedby="contact-phone-hint"
          />
          <span
            id="contact-phone-hint"
            className="mt-1 block text-xs font-normal text-[var(--site-muted)]"
          >
            Include your country code if you would like us to contact you on
            WhatsApp.
          </span>
        </label>

        <label className="block text-sm font-medium">
          Company
          <input
            className={fieldClass}
            name="company"
            autoComplete="organization"
            maxLength={150}
            value={form.company}
            onChange={(event) => updateField("company", event.target.value)}
          />
        </label>
      </div>

      <label className="block text-sm font-medium">
        Service
        <select
          className={fieldClass}
          name="service"
          value={form.service}
          onChange={(event) => updateField("service", event.target.value)}
        >
          <option value="">Select a service</option>
          <option value="Web Development">Web Development</option>
          <option value="E-commerce">E-commerce</option>
          <option value="Custom Software">Custom Software</option>
          <option value="Business Automation">Business Automation</option>
          <option value="Other">Other</option>
        </select>
      </label>

      <label className="block text-sm font-medium">
        Subject
        <input
          className={fieldClass}
          name="subject"
          maxLength={200}
          value={form.subject}
          onChange={(event) => updateField("subject", event.target.value)}
        />
      </label>

      <label className="block text-sm font-medium">
        Tell us about your project *
        <textarea
          className={`${fieldClass} min-h-36 resize-y`}
          name="message"
          rows={5}
          maxLength={5000}
          required
          value={form.message}
          onChange={(event) => updateField("message", event.target.value)}
        />
      </label>

      <div
        aria-hidden="true"
        className="absolute -left-[10000px] h-px w-px overflow-hidden"
      >
        <label>
          Leave this field empty
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => updateField("website", event.target.value)}
          />
        </label>
      </div>

      {feedback ? (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "success"
              ? "text-sm text-emerald-700"
              : "text-sm text-red-600"
          }
        >
          {feedback.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--site-primary)] px-6 py-3 text-sm font-semibold text-[var(--site-primary-foreground)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Send Inquiry"}
      </button>
    </form>
  );
}
