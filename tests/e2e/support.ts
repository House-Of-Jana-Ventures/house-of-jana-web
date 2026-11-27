import { expect, type Page } from "@playwright/test";

/** The test API and its super admin, set up by scripts/e2e.mjs (jana_test only). */
export const API = process.env.API_URL ?? "http://localhost:4101/api/v1";
const QC = { email: "qc.shop@test.local", password: "QcShop2026pass" };

/** A signed-in admin call to the test API (for what JA2's screens will do: shipping quotes). */
export async function asAdmin<T>(method: string, path: string, body?: unknown): Promise<T> {
  const login = await fetch(`${API}/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(QC),
  });
  const token = (await login.json()).data.accessToken as string;
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(json)}`);
  return json.data as T;
}

/** A new buyer each run, so tests don't depend on each other. */
export function buyer(name: string) {
  return { firstName: name, email: `${name.toLowerCase()}.${Date.now()}@test.local` };
}

/**
 * The code on the page: the test API sends no email, so the sign-in page
 * shows it ("Test server … your code is 123456").
 */
export async function shownCode(page: Page): Promise<string> {
  const note = page.getByText(/your code is/);
  await expect(note).toBeVisible();
  return (await note.textContent())!.match(/\d{6}/)![0];
}

/** On the sign-in page: the email, then the code. Stops before the last step (new) or once signed in (known). */
export async function enterEmailAndCode(page: Page, email: string) {
  await field(page, "Email").fill(email);
  await page.getByRole("button", { name: "Email me a code" }).click();
  const code = await shownCode(page);
  await field(page, "6-digit code").fill(code);
  await page.getByRole("button", { name: "Continue" }).click();
}

/** A new buyer signs up on the sign-in page: email, code, then name and phone (the last step). */
export async function fillRegistration(page: Page, who: ReturnType<typeof buyer>, phone = "9812345678") {
  await expect(page).toHaveURL(/\/sign-in/);
  await enterEmailAndCode(page, who.email);
  await field(page, "First name").fill(who.firstName);
  await field(page, "Phone").fill(phone);
  await page.getByRole("button", { name: "Create my account" }).click();
  // Signed in once the page has moved on.
  await expect(page).not.toHaveURL(/\/sign-in/);
}

/** Picks Straight · 18 in (made to order, ₹6,000 / ₹5,200) and a quantity. */
export async function chooseStraight18(page: Page, quantity: number) {
  await page.goto("/shop/p/bulk-hair");
  await page.locator("label").filter({ hasText: /^Straight/ }).click();
  await page.locator("label").filter({ hasText: /^18 in/ }).click();
  await expect(page.getByText("Made to order, ships in about 14 days")).toBeVisible();
  await field(page, /Quantity/).fill(String(quantity));
}

/**
 * A form field by its label, on the page in view. Next keeps recently
 * visited pages mounted but hidden, so the sign-in page's Email box can sit
 * (invisible) beside the register page's.
 */
export function field(page: Page, label: string | RegExp, options?: { exact?: boolean }) {
  return page.getByLabel(label, options).filter({ visible: true });
}
