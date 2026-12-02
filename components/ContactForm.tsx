"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setFeedback(null);

    const form = event.currentTarget;
    const values = new FormData(form);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          topic: values.get("topic"),
          message: values.get("message"),
          website: values.get("website"),
        }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Your message could not be sent. Please try again.",
        );
      }

      form.reset();
      setFeedback({
        kind: "success",
        message: "Thanks for getting in touch. Your message has been sent.",
      });
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Your message could not be sent. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submitMessage} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-slate-200">
            Your name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            className="h-12 w-full rounded-lg border border-hairline bg-obsidian px-3 text-base text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-slate-200">
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            className="h-12 w-full rounded-lg border border-hairline bg-obsidian px-3 text-base text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-topic" className="mb-2 block text-sm font-semibold text-slate-200">
          What can we help with?
        </label>
        <select
          id="contact-topic"
          name="topic"
          defaultValue="General question"
          className="h-12 w-full rounded-lg border border-hairline bg-obsidian px-3 text-base text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        >
          <option>General question</option>
          <option>Product feedback</option>
          <option>Billing question</option>
          <option>Privacy request</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-slate-200">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          className="w-full resize-y rounded-lg border border-hairline bg-obsidian px-3 py-3 text-base leading-relaxed text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>
      <div aria-hidden="true" className="absolute h-px w-px overflow-hidden opacity-0">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-xs leading-relaxed text-slate-500">
        We use the details you provide to respond to your request. See our{" "}
        <a href="/privacy" className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-200">
          Privacy Policy
        </a>{" "}
        for details.
      </p>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-emerald-400 px-6 text-sm font-bold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
      {feedback && (
        <p
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`text-sm leading-relaxed ${
            feedback.kind === "error" ? "text-rose-300" : "text-emerald-300"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </form>
  );
}
