"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
const emptyForm = { name: "", email: "", message: "", budget: "", website: "" };
// 16px nos campos evita o zoom automático do iOS.
const fieldClass =
  "w-full rounded-xl border border-ui-line bg-ui-surface px-3.5 py-3 text-base text-ui-fg placeholder:text-ui-muted";
const labelClass = "block text-xs text-ui-muted";
export default function ContactForm() {
  const t = useTranslations("Contact.form");
  const contact = useTranslations("Contact");
  const [status, setStatus] = useState<
    "idle" | "sending" | "accepted" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (status !== "sending") setStatus("idle");
  };
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending" || status === "accepted" || status === "success")
      return;
    setStatus("sending");
    setErrorMessage("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(20000),
      });
      const data = (await response.json()) as {
        error?: string;
        status?: string;
      };
      if (!response.ok)
        throw new Error(
          t(
            data.error === "submission-unknown"
              ? "unknown"
              : data.error === "rate-limited"
                ? "rateLimited"
                : data.error === "contact-not-configured"
                  ? "notConfigured"
                  : "error",
          ),
        );
      if (data.status !== "delivered" && data.status !== "accepted")
        throw new Error(t("error"));
      setStatus(data.status === "delivered" ? "success" : "accepted");
    } catch (error) {
      setErrorMessage(
        error instanceof Error &&
          !["TimeoutError", "TypeError", "AbortError"].includes(error.name)
          ? error.message
          : t("unknown"),
      );
      setStatus("error");
    }
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      aria-busy={status === "sending"}
      aria-describedby="required-hint contact-privacy"
    >
      <p id="required-hint" className="m-0 text-xs text-ui-muted">
        {t("requiredHint")}
      </p>
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={handleChange}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <fieldset
        disabled={status === "sending"}
        className="m-0 flex flex-col gap-4 border-0 p-0 disabled:opacity-70"
      >
        <div className="flex flex-col gap-1.5">
          <label className={labelClass} htmlFor="name">
            {t("name")}
          </label>
          <input
            id="name"
            type="text"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
            placeholder={t("namePlaceholder")}
            minLength={2}
            maxLength={100}
            required
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass} htmlFor="email">
            {t("email")}
          </label>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder={t("emailPlaceholder")}
            maxLength={160}
            required
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass} htmlFor="message">
            {t("message")}
          </label>
          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder={t("messagePlaceholder")}
            minLength={10}
            maxLength={5000}
            required
            className={`${fieldClass} min-h-36 resize-y`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass} htmlFor="budget">
            {t("budget")}
          </label>
          <input
            id="budget"
            type="text"
            name="budget"
            value={form.budget}
            onChange={handleChange}
            placeholder={t("budgetPlaceholder")}
            maxLength={100}
            aria-describedby="budget-hint"
            className={fieldClass}
          />
          <p id="budget-hint" className="m-0 text-xs leading-[18px] text-ui-muted">
            {t("budgetHint")}
          </p>
        </div>
      </fieldset>
      <p id="contact-privacy" className="m-0 text-xs leading-[18px] text-ui-muted">
        {contact("privacy")}
      </p>
      <button
        type="submit"
        disabled={
          status === "sending" || status === "accepted" || status === "success"
        }
        className="app-pill w-full border-0 font-[inherit] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? t("sending") : t("submit")}
      </button>
      <div aria-live="polite" aria-atomic="true">
        {status === "accepted" || status === "success" ? (
          <p className="m-0 rounded-xl bg-ui-surface p-4 text-xs leading-[18px]">
            {t(status)}
          </p>
        ) : null}
      </div>
      {status === "error" && (
        <p role="alert" className="m-0 rounded-xl border border-ui-line bg-ui-surface p-4 text-xs leading-[18px]">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
