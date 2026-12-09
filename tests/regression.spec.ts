import { test, expect, Page } from "@playwright/test";

// Regression tests for the PRG live site, mapped to the manual cases in
// tests/manual-test-cases.md (TC-xxx). Read-only: no form is submitted, no
// account is created, no sign-in is performed. Cookie/language choices only
// touch this test browser's own localStorage.

test.beforeEach(async ({ page }) => {
  // This VM's test browser cannot reach the internet (its proxy CONNECT
  // always fails), so Supabase auth calls from the page would hang and
  // the homepage would stay on "Loading..." forever. Abort them so the
  // app falls through to the public site immediately, exactly as it does
  // for a logged-out visitor on the live site.
  await page.route("**://*.supabase.co/**", (route) => route.abort());
  // Start every test in English (main language) when no language has been
  // chosen yet. Do NOT overwrite a stored choice: the "language is
  // remembered" test relies on the choice surviving a reload.
  await page.addInitScript(() => {
    try {
      if (!localStorage.getItem("prg-language")) localStorage.setItem("prg-language", "en");
    } catch {}
  });
});

async function dismissCookieBanner(page: Page) {
  const banner = page.getByRole("dialog", { name: "Cookie consent" });
  if (await banner.isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Decline", exact: true }).click();
    await expect(banner).toBeHidden();
  }
}

test("TC-002 header nav: all 10 items visible at desktop width", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav).toBeVisible();
  for (const item of [
    "Home",
    "About Us",
    "Our Services",
    "Industries",
    "Countries",
    "Resources",
    "Employers",
    "Job Seekers",
    "Open Jobs",
    "Contact Us",
  ]) {
    // Non-exact: dropdown buttons render the label plus a "⌄" arrow.
    await expect(nav.getByText(item).first()).toBeVisible();
  }
});

test("TC-002 services tabs: all 6 tabs fully visible, none cut off", async ({ page }) => {
  await page.goto("services/");
  await dismissCookieBanner(page);
  const tablist = page.getByRole("tablist", { name: "Employer services" });
  await expect(tablist).toBeVisible();
  const strip = await tablist.boundingBox();
  expect(strip).not.toBeNull();
  for (const tab of [
    "Bulk Manpower Recruitment",
    "Skilled Workforce Recruitment",
    "Semi-Skilled Workforce",
    "Unskilled Workforce",
    "Project-Based Recruitment",
    "International Manpower Supply",
  ]) {
    const el = tablist.getByRole("tab", { name: new RegExp(tab) });
    await expect(el).toBeVisible();
    const box = await el.boundingBox();
    expect(box).not.toBeNull();
    // The whole tab must sit inside the tab strip (not cut off at the edge).
    expect(box!.x).toBeGreaterThanOrEqual(strip!.x - 1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(strip!.x + strip!.width + 1);
  }
});

test("TC-048 cookie banner: first visit shows cookie banner, install banner stays hidden", async ({ page }) => {
  // Fresh context = first visit: no cookie choice, no install dismissal.
  await page.goto("./");
  await expect(
    page.getByRole("dialog", { name: "Cookie consent" })
  ).toBeVisible();
  await expect(page.getByText("We value your privacy")).toBeVisible();
  // The install banner must NOT appear while the cookie banner is up
  // (it used to sit exactly on top of it on mobile/tablet).
  await expect(
    page.getByRole("region", { name: "Install PRG app" })
  ).toHaveCount(0);
});

test("TC-048 cookie choice is remembered after reload", async ({ page }) => {
  await page.goto("./");
  const banner = page.getByRole("dialog", { name: "Cookie consent" });
  await expect(banner).toBeVisible();
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(banner).toBeHidden();
  await page.reload();
  await expect(banner).toHaveCount(0);
});

test("TC-jobs Live Jobs page shows the honest empty state", async ({ page }) => {
  await page.goto("jobs/");
  await dismissCookieBanner(page);
  await expect(
    page.getByText("No open positions listed right now")
  ).toBeVisible();
});

test("TC-016 quick-apply: empty submit is blocked by required-field validation", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  const form = page.locator("#quick-apply");
  await form.scrollIntoViewIfNeeded();
  await form.locator("button[type='submit']").click();
  // Native required validation: the name field must report invalid,
  // and the form must not submit.
  const nameValid = await page.evaluate(
    () => (document.getElementById("quickFullName") as HTMLInputElement).validity.valid
  );
  expect(nameValid).toBe(false);
});

test("TC-022 candidate form: empty submit is blocked by required-field validation", async ({ page }) => {
  // The full candidate form lives on /job-seekers/, not the homepage.
  await page.goto("job-seekers/");
  await dismissCookieBanner(page);
  await expect(page.locator("#candidateFullName")).toBeVisible();
  const submit = page.getByRole("button", { name: "Register as Candidate" });
  await submit.scrollIntoViewIfNeeded();
  await submit.click();
  const nameValid = await page.evaluate(
    () => (document.getElementById("candidateFullName") as HTMLInputElement).validity.valid
  );
  expect(nameValid).toBe(false);
});

test("TC-016 demand form: Continue with empty fields stays on step 1", async ({ page }) => {
  await page.goto("employers/");
  await dismissCookieBanner(page);
  await page.getByRole("button", { name: /Continue/ }).first().click();
  // Still on the first step (Company Information), not advanced.
  await expect(page.getByText("Company Information").first()).toBeVisible();
  await expect(page).toHaveURL(/employers/);
});

test("TC-014 countries modal: nonsense search shows no results and no crash", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  await page
    .getByRole("button", { name: /View All Countries \(\d+\)/ })
    .first()
    .click();
  await expect(page.locator("#all-countries-title")).toBeVisible();
  const search = page.getByPlaceholder(/Search country/i);
  await search.fill("zzzz");
  // Scope to the modal: the homepage behind it also lists these countries.
  const modal = page.getByRole("dialog", { name: /All Countries/ });
  await expect(modal.getByText("Saudi Arabia")).toHaveCount(0);
  await expect(page.locator("#all-countries-title")).toBeVisible();
  await page.keyboard.press("Escape");
});

test("TC-044 install modal: header Install App opens steps, Escape closes", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  await page.getByRole("button", { name: "Install App" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Install PRG App" });
  await expect(dialog).toBeVisible();
  // iPhone step text; the Android step mentions it differently, so match
  // the exact iOS wording inside the dialog.
  await expect(dialog.getByText("Tap “Add to Home Screen”.", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("TC-040 staff login: sign-in only, no public create-account button", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  await page.getByText("Staff Login").first().click();
  await expect(
    page.getByRole("button", { name: "Sign in securely" })
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /create account/i })
  ).toHaveCount(0);
});

test("TC-010 language is remembered after reload", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  await page.getByRole("button", { name: /language/i }).first().click();
  await page.getByRole("option", { name: /Urdu/ }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  // Restore English for the next test.
  await page.getByRole("button", { name: /زبان|language/i }).first().click();
  await page.getByText("English (Main)").click();
  await expect(page.locator("html")).not.toHaveAttribute("dir", "rtl");
});

test("TC-011 language search finds Turkish", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  await page.getByRole("button", { name: /language/i }).first().click();
  const search = page.getByPlaceholder(/search/i).first();
  await search.fill("Turk");
  await expect(page.getByRole("option", { name: /Türkçe/ })).toBeVisible();
});

test("TC-046 mobile 390px: no horizontal scroll, hamburger menu opens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await dismissCookieBanner(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Toggle menu" }).click();
  // Scope to the mobile nav: the desktop nav (hidden at 390px) has the
  // same link labels, so an unscoped lookup would match the hidden one.
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav.getByText("Home", { exact: true })).toBeVisible();
  await expect(mobileNav.getByText("Contact Us", { exact: true })).toBeVisible();
});

test("TC-005 footer: official email and policy links present, floating buttons do not overlap", async ({ page }) => {
  await page.goto("./");
  await dismissCookieBanner(page);
  await expect(page.getByText("info@prg.com.pk").first()).toBeVisible();
  await expect(page.getByText("Privacy Policy").first()).toBeVisible();
  const apply = page.getByLabel("Apply now — quick candidate form");
  const email = page.getByLabel("Email PRG");
  const whatsapp = page.getByLabel("Chat with PRG on WhatsApp");
  await expect(apply).toBeVisible();
  await expect(email).toBeVisible();
  await expect(whatsapp).toBeVisible();
  const boxes = await Promise.all([
    apply.boundingBox(),
    email.boundingBox(),
    whatsapp.boundingBox(),
  ]);
  // No two floating buttons may intersect.
  const intersects = (a: { x: number; y: number; width: number; height: number } | null, b: { x: number; y: number; width: number; height: number } | null) =>
    !!a && !!b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(intersects(boxes[0], boxes[1])).toBe(false);
  expect(intersects(boxes[0], boxes[2])).toBe(false);
  expect(intersects(boxes[1], boxes[2])).toBe(false);
});
