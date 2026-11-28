"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck, Loader2, Send } from "lucide-react";
import Input from "@/components/ui/Input";
import { buttonClasses } from "@/components/ui/Button";
import {
  CONTACT_MESSAGE_MAX,
  CONTACT_MESSAGE_MIN,
  CONTACT_NAME_MAX,
  CONTACT_TOPICS,
  type ContactTopic,
} from "@/lib/contactShared";

interface ContactFormProps {
  /** Preselected topic (e.g. "payment" when opened from /support). */
  defaultTopic: ContactTopic | null;
  /** Prefilled from the account when logged in. */
  defaultName: string;
  defaultEmail: string;
  /** Page the form was opened from, for context in the Inbox. */
  source: string | null;
}

type Field = "topic" | "name" | "email" | "message";
type FieldErrors = Partial<Record<Field, string>>;

interface Sent {
  reference: string;
  email: string;
  confirmationEmail: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm({
  defaultTopic,
  defaultName,
  defaultEmail,
  source,
}: ContactFormProps) {
  const [topic, setTopic] = useState<ContactTopic | null>(defaultTopic);
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState("");
  // Honeypot: hidden from people; bots that fill every field give themselves away.
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  // When the form appeared — a submit a split second later is a bot.
  const openedAtRef = useRef(0);
  const doneHeadingRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    openedAtRef.current = performance.now();
  }, []);

  // Screen readers / keyboards land on the confirmation once it shows.
  useEffect(() => {
    if (sent) doneHeadingRef.current?.focus();
  }, [sent]);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!topic) next.topic = "Pick what your message is about.";
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email so we can reply.";
    const length = message.trim().length;
    if (length < CONTACT_MESSAGE_MIN) {
      next.message = `Please write a little more (at least ${CONTACT_MESSAGE_MIN} characters).`;
    }
    return next;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const found = validate();
    setErrors(found);
    setFormError(null);
    const first = (["topic", "message", "email"] as Field[]).find((f) => found[f]);
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          name: name.trim() || undefined,
          email: email.trim(),
          message: message.trim(),
          source: source ?? undefined,
          website,
          elapsedMs: Math.round(performance.now() - openedAtRef.current),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setSent({
          reference: data.reference,
          email: email.trim(),
          confirmationEmail: !!data.confirmationEmail,
        });
      } else if (res.status === 429) {
        setFormError("You've sent a few messages already — please try again in a little while.");
      } else if (res.status === 400 && Array.isArray(data.errors)) {
        const fromServer: FieldErrors = {};
        for (const err of data.errors as { field: string; message: string }[]) {
          if (["topic", "name", "email", "message"].includes(err.field))
            fromServer[err.field as Field] = err.message;
        }
        setErrors(fromServer);
        if (Object.keys(fromServer).length === 0)
          setFormError(data.message || "Please check the form and try again.");
      } else {
        setFormError(data.message || "Couldn't send your message. Please try again.");
      }
    } catch {
      setFormError("Couldn't reach DoonMeet — check your internet and try again.");
    } finally {
      setSending(false);
    }
  }

  function startOver() {
    setSent(null);
    setMessage("");
    setErrors({});
    setFormError(null);
    openedAtRef.current = performance.now();
  }

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-[20px] bg-primary-soft p-6 text-center"
      >
        <CircleCheck size={40} className="text-primary-fg" aria-hidden="true" />
        <p ref={doneHeadingRef} tabIndex={-1} className="mt-2 text-lg font-bold outline-none">
          Message sent — thank you!
        </p>
        <p className="mt-1 text-[15px] text-muted">
          We&apos;ll reply to{" "}
          <strong className="font-semibold break-all text-text">{sent.email}</strong>, usually
          within a few days.
          {sent.confirmationEmail && " We've also emailed you a confirmation."}
        </p>
        <p className="mt-3 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-text">
          Reference {sent.reference}
        </p>
        <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/" className={buttonClasses("primary", "md", "sm:w-auto")}>
            Back to home
          </Link>
          <button
            type="button"
            onClick={startOver}
            className={buttonClasses("ghost", "md", "sm:w-auto")}
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const activeTopic = CONTACT_TOPICS.find((t) => t.value === topic);
  const messageDescribedBy = errors.message ? "contact-message-error" : "contact-message-count";

  return (
    <form onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-5">
      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">What&apos;s it about?</legend>
        <div
          id="contact-topic"
          tabIndex={-1}
          className="grid grid-cols-2 gap-2 outline-none"
          aria-describedby={errors.topic ? "contact-topic-error" : undefined}
        >
          {CONTACT_TOPICS.map((t) => {
            const active = topic === t.value;
            return (
              <label
                key={t.value}
                className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-[14px] border-[1.5px] px-3 py-2 text-[15px] leading-tight font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-fg ${
                  active
                    ? "border-primary bg-primary-soft text-text"
                    : "border-border bg-surface text-text hover:bg-surface-2"
                }`}
              >
                <input
                  type="radio"
                  name="topic"
                  value={t.value}
                  checked={active}
                  onChange={() => {
                    setTopic(t.value);
                    setErrors((prev) => ({ ...prev, topic: undefined }));
                  }}
                  className="sr-only"
                />
                <span aria-hidden="true">{t.emoji}</span>
                <span>{t.label}</span>
              </label>
            );
          })}
        </div>
        {errors.topic && (
          <p id="contact-topic-error" className="mt-1.5 text-sm text-danger">
            {errors.topic}
          </p>
        )}
      </fieldset>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-[15px] font-semibold">
          Your message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
          }}
          rows={6}
          maxLength={CONTACT_MESSAGE_MAX}
          placeholder={activeTopic?.hint ?? "Write your message…"}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={messageDescribedBy}
          className={`min-h-36 w-full resize-y rounded-[14px] border-[1.5px] bg-surface-2 px-4 py-3 text-base leading-relaxed text-text outline-none placeholder:text-muted focus:border-primary focus:bg-surface ${
            errors.message ? "border-danger" : "border-transparent"
          }`}
        />
        <div className="mt-1 flex items-start justify-between gap-3 text-sm">
          {errors.message ? (
            <p id="contact-message-error" className="text-danger">
              {errors.message}
            </p>
          ) : (
            <span />
          )}
          <span id="contact-message-count" className="shrink-0 text-muted tabular-nums">
            {message.length}/{CONTACT_MESSAGE_MAX}
          </span>
        </div>
      </div>

      <Input
        id="contact-name"
        label="Your name (optional)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={CONTACT_NAME_MAX}
        autoComplete="name"
        error={errors.name}
      />

      <Input
        id="contact-email"
        label="Your email"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
        }}
        maxLength={254}
        error={errors.email}
        hint="We'll only use it to reply to you."
      />

      {/* Honeypot — off-screen, skipped by keyboards and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-[14px] bg-danger/10 px-4 py-3 text-[15px] font-medium text-danger"
        >
          {formError}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={sending}
          className={buttonClasses("primary", "lg", "w-full")}
        >
          {sending ? (
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <Send size={18} aria-hidden="true" />
          )}
          {sending ? "Sending…" : "Send message"}
        </button>
        <p className="mt-2 text-center text-sm text-muted">
          We only use your details to reply. See our{" "}
          <Link href="/privacy" className="font-semibold underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
