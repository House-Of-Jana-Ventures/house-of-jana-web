"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import { site } from "@/content/site";
import { completeSignUp, sendSignInCode, verifySignInCode } from "@/lib/session/actions";
import { EMPTY } from "@/lib/shop/messages";
import { Field, FormNote, SubmitButton } from "./form-bits";

/** Where to go after signing in, and an item waiting to be added, carried through the steps. */
interface Carry {
  next: string;
  add: string;
}

type Step = "email" | "code" | "profile";

const STEP_TITLE: Record<Step, string> = {
  email: "Your email",
  code: "The code",
  profile: "Your details",
};

/**
 * The shop's one way in (owner, 2026-11-27, as in HairCraft): an email,
 * then the 6-digit code we email, and, for a new customer, name and phone
 * as the last step. Each step slides in softly.
 */
export function EmailSignIn(carry: Carry) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [signupToken, setSignupToken] = useState("");
  const [devCode, setDevCode] = useState<string | undefined>();
  const [note, setNote] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const [pending, start] = useTransition();
  const reduced = useReducedMotion();
  const id = useId();
  const codeRef = useRef<HTMLInputElement>(null);

  // The countdown before another code may be asked for.
  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const send = () =>
    start(async () => {
      setNote(null);
      const sent = await sendSignInCode(email);
      if (!sent.ok) {
        setNote(sent.message ?? "The code couldn't be sent.");
        return;
      }
      setDevCode(sent.devCode);
      setWait(sent.resendIn ?? 30);
      setCode("");
      setStep("code");
      window.setTimeout(() => codeRef.current?.focus(), 250);
    });

  const verify = () =>
    start(async () => {
      setNote(null);
      // A known customer is signed in and sent on (the action redirects).
      const checked = await verifySignInCode(email, code, carry.next, carry.add);
      if (!checked.ok) {
        setNote(checked.message ?? "That code didn't work.");
        return;
      }
      setSignupToken(checked.signupToken ?? "");
      setStep("profile");
    });

  const slide = reduced
    ? {}
    : {
        initial: { opacity: 0, x: 24, filter: "blur(4px)" },
        animate: { opacity: 1, x: 0, filter: "blur(0px)" },
        exit: { opacity: 0, x: -24, filter: "blur(4px)" },
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
      };
  const steps: Step[] = ["email", "code", "profile"];

  return (
    <div>
      <ol aria-label="Steps" className="mb-8 grid grid-cols-3 gap-3">
        {steps.map((s, i) => {
          const done = steps.indexOf(step) > i;
          const current = s === step;
          return (
            <li key={s} aria-current={current ? "step" : undefined} className="flex flex-col gap-2">
              <span className="relative h-0.5 overflow-hidden bg-jh-line">
                <motion.span
                  className="absolute inset-y-0 left-0 bg-jh-bright"
                  initial={false}
                  animate={{ width: done || current ? "100%" : "0%" }}
                  transition={{ duration: reduced ? 0 : 0.5, ease: "easeOut" }}
                />
              </span>
              <span className={current ? "text-[0.6875rem] text-jh-navy" : "text-[0.6875rem] text-jh-ink"}>
                0{i + 1} · {STEP_TITLE[s]}
              </span>
            </li>
          );
        })}
      </ol>

      {note ? (
        <p role="alert" className="mb-6 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {note}
        </p>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        {step === "email" ? (
          <motion.form
            key="email"
            {...slide}
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex flex-col"
          >
            <label htmlFor={`${id}-email`} className="text-xs text-jh-navy">
              Email
            </label>
            <input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field mt-2.5"
            />
            <p className="mt-3 text-[0.6875rem] text-jh-ink">
              We’ll email you a 6-digit code. No password needed.
            </p>
            <button type="submit" disabled={pending} aria-busy={pending} className="btn-navy mt-8 h-[50px] w-full">
              {pending ? "Sending…" : "Email me a code"}
            </button>
          </motion.form>
        ) : step === "code" ? (
          <motion.form
            key="code"
            {...slide}
            onSubmit={(e) => {
              e.preventDefault();
              verify();
            }}
            className="flex flex-col"
          >
            <p role="status" className="text-sm text-jh-ink">
              We sent a code to <span className="text-jh-navy">{email.trim()}</span>. It works for 10 minutes.
            </p>
            {devCode ? (
              <p className="mt-3 bg-jh-light px-3 py-2 text-xs text-jh-navy">
                Test server (no email is sent): your code is <strong className="font-semibold tracking-widest">{devCode}</strong>
              </p>
            ) : null}
            <label htmlFor={`${id}-code`} className="mt-7 text-xs text-jh-navy">
              6-digit code
            </label>
            <input
              ref={codeRef}
              id={`${id}-code`}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={7}
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
              className="field mt-2.5 text-center font-heading text-2xl tracking-[0.5em]"
            />
            <button type="submit" disabled={pending || code.length !== 6} aria-busy={pending} className="btn-navy mt-8 h-[50px] w-full">
              {pending ? "Checking…" : "Continue"}
            </button>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setNote(null);
                  setStep("email");
                }}
                className="text-jh-navy hover:underline"
              >
                Use another email
              </button>
              <button
                type="button"
                disabled={wait > 0 || pending}
                onClick={send}
                className="text-jh-navy hover:underline disabled:text-jh-ink disabled:no-underline"
              >
                {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div key="profile" {...slide}>
            <ProfileStep carry={carry} signupToken={signupToken} email={email.trim()} />
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-10 text-xs whitespace-pre text-jh-ink">
        {"Need help?  "}
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:underline">
          Chat on WhatsApp
        </a>
        {"  ↗"}
      </p>
    </div>
  );
}

/** The last step for a new customer: name and phone (company optional). */
function ProfileStep({ carry, signupToken, email }: { carry: Carry; signupToken: string; email: string }) {
  const [state, action] = useActionState(completeSignUp, EMPTY);
  return (
    <form action={action} className="flex flex-col">
      <input type="hidden" name="signupToken" value={signupToken} />
      <input type="hidden" name="next" value={carry.next} />
      <input type="hidden" name="add" value={carry.add} />
      <p className="text-sm text-jh-ink">
        Welcome! <span className="text-jh-navy">{email}</span> is new to us. One last step:
      </p>
      <div className="mt-6">
        <FormNote state={state} />
      </div>
      <div className="mt-2 grid gap-x-6 gap-y-6 sm:grid-cols-2">
        <Field name="firstName" label="First name" autoComplete="given-name" placeholder="First name" state={state} />
        <Field name="lastName" label="Last name" autoComplete="family-name" placeholder="Last name" optional state={state} />
        <Field
          name="phone"
          label="Phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="Country code + number"
          hint="An Indian mobile, or another number with its country code."
          state={state}
        />
        <Field name="companyName" label="Company" autoComplete="organization" placeholder="Business name" optional state={state} />
      </div>
      <SubmitButton className="mt-10">Create my account</SubmitButton>
      <p className="mt-6 text-[0.6875rem] text-jh-ink">No approval needed. You’re signed in straight away.</p>
    </form>
  );
}
