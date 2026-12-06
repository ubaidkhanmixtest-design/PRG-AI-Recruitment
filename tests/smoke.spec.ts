import { test, expect, Page } from "@playwright/test";

// Read-only smoke tests. No form submission, no account creation, no sign-in.

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

test.beforeEach(async ({ page }) => {
  // Start every test in English (main language), regardless of prior choice.
  await page.addInitScript(() => {
    try {
      localStorage.setItem("prg-language", "en");
    } catch {}
  });
});

test("homepage loads with hero and no console errors", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("./");
  await expect(
    page.getByRole("heading", {
      name: /Your Trusted Global Manpower Recruitment Partner/i,
    })
  ).toBeVisible();
  await expect(page.getByText("Employer Login").first()).toBeVisible();
  await expect(page.getByText("Staff Login").first()).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("language switch to Urdu and back to English (Main)", async ({ page }) => {
  await page.goto("./");
  const selector = page.getByRole("button", { name: /language/i }).first();
  await selector.click();
  await expect(page.getByText("English (Main)")).toBeVisible();
  await page.getByRole("option", { name: /Urdu/ }).click();
  // Urdu hero + RTL
  await expect(
    page.getByText("آپ کا قابلِ اعتماد عالمی افرادی قوت بھرتی پارٹنر")
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  // Back to English (Main)
  await page.getByRole("button", { name: /زبان|language/i }).first().click();
  await page.getByText("English (Main)").click();
  await expect(
    page.getByRole("heading", {
      name: /Your Trusted Global Manpower Recruitment Partner/i,
    })
  ).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("dir", "rtl");
});

test("View All Countries modal opens and search filters", async ({ page }) => {
  await page.goto("./");
  await page
    .getByRole("button", { name: /View All Countries \(55\)/ })
    .first()
    .click();
  await expect(page.getByText(/All Countries \(55\)/)).toBeVisible();
  const search = page.getByPlaceholder(/Search country/i);
  await search.fill("Saudi");
  await expect(page.getByText("Saudi Arabia").first()).toBeVisible();
  await search.fill("Bulgaria");
  await expect(page.getByText("Bulgaria").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/All Countries \(55\)/)).toBeHidden();
});

test("employer portal page loads with register/sign-in", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("employer-portal/");
  await expect(page.getByText(/Employer Portal/).first()).toBeVisible();
  await expect(
    page.getByRole("button", { name: /sign in|register/i }).first()
  ).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("candidate portal page loads with register/sign-in", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("candidate-portal/");
  await expect(page.getByText(/Candidate Portal/).first()).toBeVisible();
  await expect(
    page.getByRole("button", { name: /sign in|register/i }).first()
  ).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});
