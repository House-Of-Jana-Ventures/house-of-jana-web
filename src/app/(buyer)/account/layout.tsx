import { Suspense, type ReactNode } from "react";
import { AccountNav } from "@/components/account/account-nav";
import { getSession } from "@/lib/session/session";

/**
 * My account. Signed in: the sections on the left (tabs on phones), the
 * page on the right. Signed out: the page alone (My account shows the
 * Figma design's invitation to sign in; the others send to sign-in).
 */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="wrap pt-10 pb-16">
      <Suspense fallback={<div className="min-h-[50vh]" />}>
        <Shell>{children}</Shell>
      </Suspense>
    </div>
  );
}

async function Shell({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) return <>{children}</>;
  return (
    <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
      <div className="min-w-0 lg:sticky lg:top-36 lg:self-start">
        <p className="eyebrow mb-4 hidden lg:block">Your business at Jana</p>
        <Suspense fallback={<div className="h-10" />}>
          <AccountNav />
        </Suspense>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
