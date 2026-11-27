import type { Metadata } from "next";
import { signOutEverywhere } from "@/lib/account/actions";

export const metadata: Metadata = { title: "Signing in" };

/** How this account signs in (a code by email, no password), and signing out everywhere. */
export default function SecurityPage() {
  return (
    <>
      <h1 className="text-[2.5rem] text-jh-navy">Signing in</h1>
      <div className="mt-8 flex flex-col gap-6">
        <section aria-labelledby="code-title" className="bg-jh-light px-6 py-6">
          <h2 id="code-title" className="text-2xl text-jh-navy">
            A code by email
          </h2>
          <p className="mt-3 max-w-xl text-sm text-jh-ink">
            There&apos;s no password to remember: each time you sign in, we email you a 6-digit code.
          </p>
        </section>
        <section aria-labelledby="everywhere-title" className="border border-jh-line px-6 py-6">
          <h2 id="everywhere-title" className="text-2xl text-jh-navy">
            Sign out everywhere
          </h2>
          <p className="mt-3 mb-5 max-w-xl text-sm text-jh-ink">
            For example after using a shared computer. You&apos;ll need to sign in again on every device, this one too.
          </p>
          <form action={signOutEverywhere}>
            <button type="submit" className="btn-pale">
              Sign out everywhere
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
