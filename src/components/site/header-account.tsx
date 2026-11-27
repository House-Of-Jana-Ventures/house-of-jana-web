import Link from "next/link";
import { signOut } from "@/lib/session/actions";
import { getSession } from "@/lib/session/session";

const LINK =
  "flex h-11 items-center px-2 text-[0.8125rem] whitespace-nowrap text-jh-navy hover:text-jh-deep focus-visible:outline-2 focus-visible:outline-jh-bright";

/**
 * The header's personal part, as in the Figma design: "Sign in" (or the
 * first name, with My account, orders and Sign out) and "Cart (n)". Read
 * from the session cookies only (no API call), so every page stays fast.
 */
export async function HeaderAccount() {
  const session = await getSession();
  const count = session?.cartCount ?? 0;
  const cart = (
    <Link
      href="/cart"
      className={LINK}
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "piece" : "pieces"}` : "Cart"}
    >
      Cart ({count > 999 ? "999+" : count})
    </Link>
  );
  if (!session) {
    return (
      <div className="flex items-center gap-1 lg:gap-3">
        <Link href="/sign-in" className={LINK}>
          Sign in
        </Link>
        {cart}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1 lg:gap-3">
      <details className="group relative">
        <summary
          role="button"
          aria-label={`Account menu${session.firstName ? ` for ${session.firstName}` : ""}`}
          className={`${LINK} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
        >
          <span aria-hidden className="max-w-28 truncate">
            {session.firstName || "Account"}
          </span>
        </summary>
        <div className="absolute right-0 z-40 mt-2 w-52 rounded-[4px] bg-white p-2 shadow-lg ring-1 ring-jh-line">
          <p className="px-3 py-2 text-xs text-jh-ink">Signed in{session.firstName ? ` as ${session.firstName}` : ""}</p>
          <Link href="/account" className="block px-3 py-2 text-sm hover:bg-jh-light">
            My account
          </Link>
          <Link href="/account/orders" className="block px-3 py-2 text-sm hover:bg-jh-light">
            My orders
          </Link>
          <Link href="/cart" className="block px-3 py-2 text-sm hover:bg-jh-light">
            Cart
          </Link>
          <form action={signOut}>
            <button type="submit" className="w-full px-3 py-2 text-left text-sm hover:bg-jh-light">
              Sign out
            </button>
          </form>
        </div>
      </details>
      {cart}
    </div>
  );
}
