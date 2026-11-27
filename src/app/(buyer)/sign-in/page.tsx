import type { Metadata } from "next";
import { Suspense } from "react";
import { EmailSignIn } from "@/components/account/auth-forms";
import { TradeAuthLayout } from "@/components/account/auth-layout";
import { parsePendingAdd } from "@/lib/session/pending-add";

export const metadata: Metadata = { title: "Sign in" };

const PANEL = {
  panelTitle: (
    <>
      Good business
      <br />
      starts with trust.
    </>
  ),
  panelText: (
    <>
      Order direct. Follow every order.
      <br />
      Build something beautiful.
    </>
  ),
  eyebrow: "Welcome",
  title: "Sign in",
};

/**
 * The shop's one way in (owner, 2026-11-27): an email and the code we
 * send to it, for new and returning customers alike; new customers add
 * their name and phone as the last step.
 */
export default function SignInPage(props: PageProps<"/sign-in">) {
  return (
    <Suspense fallback={<TradeAuthLayout {...PANEL}>{null}</TradeAuthLayout>}>
      <SignIn {...props} />
    </Suspense>
  );
}

async function SignIn({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const add = parsePendingAdd(one(params.add)) ? one(params.add) : "";
  const note = one(params.note);
  return (
    <TradeAuthLayout
      {...PANEL}
      intro={
        note === "signed-out-everywhere" ? (
          <p role="status" className="bg-jh-light px-4 py-3 text-jh-navy">
            You&apos;re signed out on every device.
          </p>
        ) : add ? (
          "Sign in or create an account to order. Your item goes into the cart straight after."
        ) : (
          "New or returning, just use your email: we’ll send you a code."
        )
      }
    >
      <EmailSignIn next={one(params.next)} add={add} />
    </TradeAuthLayout>
  );
}
