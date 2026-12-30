"use client";

import { useId, useState, type FormEvent } from "react";
import { Notice } from "@/components/ui/feedback";
import { FormField } from "@/components/ui/FormField";
import { ApiError, describeError } from "@/lib/api/http";
import { sendContactMessage } from "@/lib/api/public";
import { isEmail, toFieldErrors, type FieldErrors } from "@/lib/validation";
import { PillButton } from "./Pill";

/** On top of the shared field look: darker, roomier and square-cornered like the cards. */
const FIELD = "field rounded-lg! border-2! bg-bg/40! px-5! py-3.5!";

const EMPTY = { name: "", email: "", subject: "", message: "" };
type Values = typeof EMPTY;

function validate(values: Values): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!isEmail(values.email.trim())) errors.email = "Enter an email address like name@example.com.";
  if (values.message.trim().length < 10) errors.message = "Write at least 10 characters.";
  return errors;
}

export function ContactForm() {
  const id = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const bind = (name: keyof Values) => ({
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => ({ ...current, [name]: "" }));
      if (status === "sent") setStatus("idle");
    },
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const found = validate(values);
    setErrors(found);
    setFailure(null);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("sending");
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim() || null,
        message: values.message.trim(),
      });
      setValues(EMPTY);
      setStatus("sent");
    } catch (error) {
      if (error instanceof ApiError) setErrors(toFieldErrors(error.errors));
      setFailure(describeError(error));
      setStatus("idle");
    }
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id={`${id}-name`} label="Your name" hideLabel required error={errors.name}>
          {(props) => <input {...props} {...bind("name")} className={FIELD} placeholder="Your name" autoComplete="name" maxLength={150} required />}
        </FormField>
        <FormField id={`${id}-email`} label="Your email" hideLabel required error={errors.email}>
          {(props) => <input {...props} {...bind("email")} type="email" className={FIELD} placeholder="Your email" autoComplete="email" required />}
        </FormField>
      </div>
      <FormField id={`${id}-subject`} label="Subject" hideLabel error={errors.subject}>
        {(props) => <input {...props} {...bind("subject")} className={FIELD} placeholder="Subject (optional)" maxLength={200} />}
      </FormField>
      <FormField id={`${id}-message`} label="Your message" hideLabel required error={errors.message}>
        {(props) => <textarea {...props} {...bind("message")} className={`${FIELD} min-h-44`} placeholder="Your message" rows={6} maxLength={10000} required />}
      </FormField>
      {failure && <Notice tone="error">{failure}</Notice>}
      {status === "sent" && <Notice tone="success">Thank you. Your message has been received.</Notice>}
      <PillButton type="submit" busy={status === "sending"} className="w-full">
        {status === "sending" ? "Sending" : "Send message"}
      </PillButton>
    </form>
  );
}
