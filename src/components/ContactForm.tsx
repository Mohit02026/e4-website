"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useId, useState } from "react";
import emailjs from "@emailjs/browser";
import {
  EMAILJS_PUBLIC_KEY,
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
  isEmailJsConfigured,
} from "@/lib/emailjs";

/**
 * Field names are `yourname` / `youremail` / `field` / `checkbox` to match the
 * previous site exactly. Those are the variable names its EmailJS template
 * resolves, because the old page used `sendForm`, which derives params from the
 * input `name` attributes. Renaming them would deliver emails with blank values.
 *
 * maxlength mirrors the original markup (256 / 256 / 5000).
 */
const schema = z.object({
  yourname: z.string().trim().min(1, "This field is required.").max(256),
  youremail: z
    .string()
    .trim()
    .min(1, "This field is required.")
    .email("Please enter a valid email.")
    .max(256),
  field: z.string().trim().min(1, "This field is required.").max(5000),
  checkbox: z.literal(true, {
    error: "This field is required.",
  }),
  // Honeypot. Hidden from real users so it must stay empty. Only stops bots
  // that execute JS and fill every field, but it costs nothing.
  company: z.string().max(0).optional(),
});

type FormData = z.infer<typeof schema>;

export default function ContactForm({ compact = false }: { compact?: boolean }) {
  /* The form renders twice on some pages (inline and in the footer CTA), so ids
     have to be unique per instance or the labels would point at the wrong
     inputs — `useId` is what makes htmlFor safe here. */
  const fieldId = useId();
  const id = (name: string) => `${fieldId}-${name}`;
  const errorId = (name: string) => `${fieldId}-${name}-error`;

  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setErrorMessage(null);

    if (!isEmailJsConfigured()) {
      setErrorMessage("The form is not configured. Please email us directly.");
      setStatus("error");
      return;
    }

    try {
      /* `send` rather than `sendForm`: it takes the validated, trimmed values
         instead of re-reading the DOM, needs no ref, and keeps the honeypot out
         of the payload. The keys are exactly the params `sendForm` would have
         produced, so the existing template is unaffected. */
      await emailjs.send(
        EMAILJS_SERVICE_ID!,
        EMAILJS_TEMPLATE_ID!,
        {
          yourname: data.yourname,
          youremail: data.youremail,
          field: data.field,
          checkbox: "Yes",
        },
        {
          publicKey: EMAILJS_PUBLIC_KEY!,
          // There is no server in this path, so these are the only limits
          // available: refuse headless browsers, and throttle repeat sends
          // from the same visitor.
          blockHeadless: true,
          limitRate: { throttle: 60_000 },
        },
      );

      setStatus("success");
      reset();
    } catch (error) {
      // EmailJS rejects with { status, text }. Surface nothing from it beyond a
      // generic line — it can echo account detail — but keep the real reason in
      // the console for debugging.
      console.error("EmailJS error:", error);
      setErrorMessage(
        "Could not send your message. Please try again or email us directly.",
      );
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      // The form is replaced rather than added to, so without a live region a
      // screen reader gets no announcement that anything happened.
      <div className="max-w-md py-8" role="status" aria-live="polite">
        <h3 className="mb-2 text-2xl font-medium">Thank you</h3>
        <p className="text-text-muted">
          Your form was submitted successfully. We will get back to you as soon
          as possible.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full border-b border-current/20 bg-transparent py-3 text-base outline-none placeholder:text-current/40 focus:border-current/60 transition-colors";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="w-full max-w-md"
    >
      <div className={compact ? "space-y-4" : "space-y-6"}>
        <div aria-hidden="true" className="absolute left-[-9999px] w-px overflow-hidden">
          <input
            {...register("company")}
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Labels are visually hidden, not absent. The design carries the field
            names in placeholders, but a placeholder is not an accessible name
            and it disappears the moment someone starts typing — so a screen
            reader user filling this in had nothing to go on, and neither did
            anyone who looked away mid-answer. */}
        <div>
          <label htmlFor={id("yourname")} className="sr-only">
            Name
          </label>
          <input
            {...register("yourname")}
            id={id("yourname")}
            type="text"
            placeholder="Name"
            maxLength={256}
            autoComplete="name"
            aria-required="true"
            aria-invalid={errors.yourname ? true : undefined}
            aria-describedby={errors.yourname ? errorId("yourname") : undefined}
            className={inputClass}
          />
          {errors.yourname && (
            <p id={errorId("yourname")} role="alert" className="mt-1 text-xs text-[#ff7171]">
              {errors.yourname.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={id("youremail")} className="sr-only">
            Email
          </label>
          <input
            {...register("youremail")}
            id={id("youremail")}
            type="email"
            placeholder="Email"
            maxLength={256}
            autoComplete="email"
            aria-required="true"
            aria-invalid={errors.youremail ? true : undefined}
            aria-describedby={errors.youremail ? errorId("youremail") : undefined}
            className={inputClass}
          />
          {errors.youremail && (
            <p id={errorId("youremail")} role="alert" className="mt-1 text-xs text-[#ff7171]">
              {errors.youremail.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={id("field")} className="sr-only">
            Message
          </label>
          <textarea
            {...register("field")}
            id={id("field")}
            placeholder="Message"
            rows={compact ? 3 : 4}
            maxLength={5000}
            aria-required="true"
            aria-invalid={errors.field ? true : undefined}
            aria-describedby={errors.field ? errorId("field") : undefined}
            className={`${inputClass} resize-none`}
          />
          {errors.field && (
            <p id={errorId("field")} role="alert" className="mt-1 text-xs text-[#ff7171]">
              {errors.field.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={id("checkbox")} className="flex items-start gap-3 text-sm">
            <input
              {...register("checkbox")}
              id={id("checkbox")}
              type="checkbox"
              aria-required="true"
              aria-invalid={errors.checkbox ? true : undefined}
              aria-describedby={errors.checkbox ? errorId("checkbox") : undefined}
              className="mt-1 h-4 w-4 shrink-0 accent-current"
            />
            <span>
              You agree to our{" "}
              <a href="/legals/privacy-policy" className="underline underline-offset-2">
                privacy policy.
              </a>
            </span>
          </label>
          {errors.checkbox && (
            <p id={errorId("checkbox")} role="alert" className="mt-1 text-xs text-[#ff7171]">
              {errors.checkbox.message}
            </p>
          )}
        </div>

        {status === "error" && (
          <p role="alert" className="text-sm text-[#ff7171]">
            {errorMessage ?? "Something went wrong while submitting the form."}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="group relative mt-2 inline-block overflow-hidden bg-current px-10 py-4 text-sm font-medium tracking-wide text-bg transition-opacity disabled:opacity-60"
        >
          {isSubmitting ? "Please wait..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
