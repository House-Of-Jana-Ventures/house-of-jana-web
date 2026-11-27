"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import type { Cart } from "@/lib/cart/types";
import { internationalPhone } from "@/lib/checkout/address";
import { formValues, toFormState, type FormState } from "@/lib/shop/messages";
import {
  clearedCookies,
  cartCookie,
  REFRESH_COOKIE,
  safeNext,
  secureCookies,
  sessionCookies,
  type TokenPair,
} from "./cookies";
import { getSession } from "./session";
import { parsePendingAdd, withAdded } from "./pending-add";

/** The header (in the root layout) shows who is signed in: after signing in or out, everything is drawn again. */
const redrawAll = () => revalidatePath("/", "layout");

async function keep(tokens: TokenPair) {
  const jar = await cookies();
  for (const cookie of sessionCookies(tokens, secureCookies(), Date.now())) jar.set(cookie.name, cookie.value, cookie.options);
}

/**
 * After signing in or registering: the item the buyer wanted to add before
 * signing in goes into the cart, and the cart badge is brought up to date.
 * Returns whether an item was added.
 */
async function settleCart(token: string, pending: string): Promise<boolean> {
  const add = parsePendingAdd(pending);
  let cart: Cart | null = null;
  let added = false;
  if (add) {
    try {
      cart = await api<Cart>("/cart/items", { method: "POST", token, body: add });
      added = true;
    } catch {
      // Sold out or switched off meanwhile: the product page shows why.
    }
  }
  cart ??= await api<Cart>("/cart", { token }).catch(() => null);
  if (cart) {
    const cookie = cartCookie(cart.itemCount, secureCookies());
    (await cookies()).set(cookie.name, cookie.value, cookie.options);
  }
  return added;
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const session = await getSession();
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  if (session && refreshToken) {
    await api("/auth/logout", { method: "POST", token: session.token, body: { refreshToken } }).catch(() => undefined);
  }
  for (const cookie of clearedCookies(secureCookies())) jar.set(cookie.name, cookie.value, cookie.options);
  redrawAll();
  redirect("/shop");
}

// ── Sign-in by email code: the shop's one way in (owner, 2026-11-27) ────

export interface CodeSent {
  ok: boolean;
  message?: string;
  /** Seconds before another code may be asked for. */
  resendIn?: number;
  /** Only on test servers that can't send email: the code itself. */
  devCode?: string;
}

/** Step 1: email a 6-digit code. */
export async function sendSignInCode(emailInput: string): Promise<CodeSent> {
  const email = emailInput.trim();
  if (!email) return { ok: false, message: "Enter your email." };
  try {
    const sent = await api<{ resendInSeconds: number; devCode?: string }>("/auth/email/send", {
      method: "POST",
      body: { email },
    });
    return { ok: true, resendIn: sent.resendInSeconds, devCode: sent.devCode };
  } catch (error) {
    return { ok: false, message: toFormState(error).message ?? "The code couldn't be sent. Try again." };
  }
}

export interface CodeChecked {
  ok: boolean;
  message?: string;
  /** A new email: the last step (name and phone) needs this. */
  signupToken?: string;
}

/** Step 2: check the code. A known customer is signed in and sent on; a new one gets a sign-up token. */
export async function verifySignInCode(
  emailInput: string,
  codeInput: string,
  next: string,
  pending: string,
): Promise<CodeChecked> {
  const email = emailInput.trim();
  const code = codeInput.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) return { ok: false, message: "Enter the 6 digits from the email." };
  let result: { needsProfile: boolean; session: TokenPair | null; signupToken: string | null };
  try {
    result = await api("/auth/email/verify", { method: "POST", body: { email, code } });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      return { ok: false, message: "This email belongs to a staff account. Sign in at the admin panel." };
    return { ok: false, message: toFormState(error).message ?? "That code didn't work. Try again." };
  }
  if (result.needsProfile || !result.session) return { ok: true, signupToken: result.signupToken ?? "" };
  await keep(result.session);
  const added = await settleCart(result.session.accessToken, pending);
  redrawAll();
  redirect(withAdded(safeNext(next), added));
}

const PROFILE_FIELDS = ["firstName", "lastName", "phone", "companyName"] as const;

/** Step 3 (new customers): name and phone, then the account and a session. */
export async function completeSignUp(_: FormState, form: FormData): Promise<FormState> {
  const values = formValues(form, PROFILE_FIELDS);
  if (!values.firstName.trim()) return { ok: false, errors: { firstName: ["Enter your first name."] }, values };
  if (!values.phone.trim()) return { ok: false, errors: { phone: ["Enter a phone number."] }, values };
  const optional = (value: string) => (value.trim() ? value.trim() : undefined);
  let tokens: TokenPair;
  try {
    tokens = await api<TokenPair>("/auth/email/complete", {
      method: "POST",
      body: {
        signupToken: String(form.get("signupToken") ?? ""),
        firstName: values.firstName.trim(),
        lastName: optional(values.lastName),
        phone: internationalPhone(values.phone),
        companyName: optional(values.companyName),
      },
    });
  } catch (error) {
    return toFormState(error, values);
  }
  await keep(tokens);
  const added = await settleCart(tokens.accessToken, String(form.get("add") ?? ""));
  redrawAll();
  redirect(withAdded(safeNext(String(form.get("next") ?? "")), added));
}
