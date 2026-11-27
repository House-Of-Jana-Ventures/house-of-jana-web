"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword, register, resetPassword, signIn } from "@/lib/session/actions";
import { EMPTY } from "@/lib/shop/messages";
import { site } from "@/content/site";
import { Field, FormNote, SubmitButton } from "./form-bits";

const PASSWORD_HINT = "At least 8 characters, with one letter and one number.";

/** Where to go after signing in, and an item waiting to be added, carried between the sign-in pages. */
interface Carry {
  next: string;
  add: string;
}

const carried = ({ next, add }: Carry) =>
  `?next=${encodeURIComponent(next)}${add ? `&add=${encodeURIComponent(add)}` : ""}`;

function Hidden({ next, add }: Carry) {
  return (
    <>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="add" value={add} />
    </>
  );
}

export function SignInForm(carry: Carry) {
  const [state, action] = useActionState(signIn, EMPTY);
  return (
    <form action={action} className="flex flex-col">
      <Hidden {...carry} />
      <FormNote state={state} />
      <div className="flex flex-col gap-7">
        <Field name="email" label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" state={state} />
        <Field name="password" label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" state={state} />
      </div>
      <Link href="/forgot-password" className="mt-4 self-end text-xs text-jh-navy hover:underline">
        Forgot password?
      </Link>
      <SubmitButton className="mt-8">Sign in</SubmitButton>
      <p className="mt-7 text-[0.8125rem] whitespace-pre text-jh-navy">
        {"New to Jana?  "}
        <Link href={`/register${carried(carry)}`} className="hover:underline">
          Create an account
        </Link>
        {"  ↗"}
      </p>
      <p className="mt-10 text-xs whitespace-pre text-jh-ink">
        {"Need help?  "}
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:underline">
          Chat on WhatsApp
        </a>
        {"  ↗"}
      </p>
    </form>
  );
}

export function RegisterForm(carry: Carry) {
  const [state, action] = useActionState(register, EMPTY);
  return (
    <form action={action} className="flex flex-col">
      <Hidden {...carry} />
      <FormNote state={state} />
      <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
        <Field name="firstName" label="First name" autoComplete="given-name" placeholder="First name" state={state} />
        <Field name="lastName" label="Last name" autoComplete="family-name" placeholder="Last name" optional state={state} />
        <Field name="email" label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" className="sm:col-span-2" state={state} />
        <Field name="phone" label="Phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="Country code + number" state={state} />
        <Field name="companyName" label="Company" autoComplete="organization" placeholder="Business name" optional state={state} />
        <Field name="password" label="Password" type="password" autoComplete="new-password" placeholder="Create password" state={state} />
        <Field name="confirmPassword" label="Password again" type="password" autoComplete="new-password" placeholder="Repeat password" state={state} />
      </div>
      <p className="mt-5 text-[0.6875rem] text-jh-ink">{PASSWORD_HINT}</p>
      <SubmitButton className="mt-10">Create account</SubmitButton>
      <p className="mt-7 text-[0.8125rem] whitespace-pre text-jh-navy">
        {"Already have an account?  "}
        <Link href={`/sign-in${carried(carry)}`} className="hover:underline">
          Sign in
        </Link>
        {"  ↗"}
      </p>
      <p className="mt-9 text-[0.6875rem] text-jh-ink">No approval needed. You’re signed in straight away.</p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, EMPTY);
  if (state.ok) return <FormNote state={state} />;
  return (
    <form action={action} className="flex flex-col gap-6">
      <FormNote state={state} />
      <Field name="email" label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" state={state} />
      <SubmitButton className="mt-5">Email me a link</SubmitButton>
      <Link href="/sign-in" className="link-arrow mt-4 whitespace-pre">
        {"Back to sign in  ↗"}
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, EMPTY);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <FormNote state={state} />
      {state.errors?.token || state.message?.startsWith("This link") ? (
        <Link href="/forgot-password" className="text-sm font-semibold text-jh-deep hover:underline">
          Ask for a new link
        </Link>
      ) : null}
      <Field name="newPassword" label="New password" type="password" autoComplete="new-password" state={state} hint={PASSWORD_HINT} />
      <Field name="confirmPassword" label="New password again" type="password" autoComplete="new-password" state={state} />
      <SubmitButton>Save the new password</SubmitButton>
    </form>
  );
}
