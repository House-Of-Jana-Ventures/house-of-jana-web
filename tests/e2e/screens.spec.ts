import { test } from "@playwright/test";

/** Not a check: saves screenshots of every page for review (SCREENSHOTS=<folder>). */
test.skip(!process.env.SCREENSHOTS, "screenshots only on request");

const PAGES = [
  ["home", "/"],
  ["shop", "/shop"],
  ["category", "/shop/hair-extensions"],
  ["product", "/shop/p/bulk-hair"],
  ["about", "/about"],
  ["wholesale", "/wholesale"],
  ["hair-guide", "/hair-guide"],
  ["contact", "/contact"],
  ["sign-in", "/sign-in"],
  ["register", "/register"],
  ["forgot", "/forgot-password"],
  ["cart", "/cart"],
  ["account", "/account"],
] as const;

test("page screenshots", async ({ page }) => {
  test.setTimeout(240_000);
  const dir = process.env.SCREENSHOTS!;
  await page.addInitScript(() => sessionStorage.setItem("jh-contact-sent", "1"));
  for (const [width, tag] of [
    [1440, "d"],
    [390, "m"],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    for (const [name, path] of PAGES) {
      await page.goto(path);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${dir}/${name}-${tag}.png`, fullPage: true });
    }
  }
});
