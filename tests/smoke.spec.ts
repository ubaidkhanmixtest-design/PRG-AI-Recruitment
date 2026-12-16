import { test, expect, Page } from "@playwright/test";

// Read-only smoke tests. No form submission, no account creation, no sign-in.

// The header's "Employer Login" button only shows at 2xl width (1536px+),
// so run these at a 1920px desktop viewport, like the laptop the site is
// checked on. (The nav itself shows from xl/1280px.)
test.use({ viewport: { width: 1920, height: 1080 } });

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    // Ignore failed resource loads: this VM's test browser cannot reach
    // the internet at all (its proxy CONNECT always fails), so external
    // assets (fonts, flags, images) fail here but load fine on the live
    // site. Real JS errors still fail the test.
    if (/Failed to load resource|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED/.test(msg.text())) return;
    errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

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

test("homepage loads with hero and no console errors", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("./");
  await expect(
    page.getByRole("heading", {
      // Redesign headline (2026-12-11): "Connecting Global Talent with Leading Employers".
      name: /Connecting Global Talent with Leading Employers/i,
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
      // Redesign headline (2026-12-11): "Connecting Global Talent with Leading Employers".
      name: /Connecting Global Talent with Leading Employers/i,
    })
  ).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("dir", "rtl");
});

test("View All Countries modal opens and search filters", async ({ page }) => {
  await page.goto("./");
  // 89 countries live since Dec 2026 (was 55 when the test was written; India removed Dec 2026 — PRG does not recruit for India).
  await expect(
    page.getByRole("button", { name: /View All Countries \(89\)/ }).first()
  ).toBeVisible();
  await page
    .getByRole("button", { name: /View All Countries \(\d+\)/ })
    .first()
    .click();
  await expect(page.locator("#all-countries-title")).toBeVisible();
  const search = page.getByPlaceholder(/Search country/i);
  await search.fill("Saudi");
  // Scope to the modal: the homepage behind it also lists these countries.
  const modal = page.getByRole("dialog", { name: /All Countries/ });
  await expect(modal.getByText("Saudi Arabia").first()).toBeVisible();
  await search.fill("Bulgaria");
  await expect(modal.getByText("Bulgaria").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#all-countries-title")).toBeHidden();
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

test("transportation & logistics industry page loads with its roles and banner", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("industries/transportation-logistics/");
  await expect(page.getByRole("heading", { name: /Transportation & Logistics Manpower/i })).toBeVisible();
  await expect(page.getByText("Truck and Bus Drivers")).toBeVisible();
  await expect(page.getByText("Crane Operators")).toBeVisible();
  await expect(page.getByText("Cargo and Container Handling Staff")).toBeVisible();
  await expect(page.getByAltText(/Transportation and logistics workforce/i)).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("oil & gas and healthcare industry pages load with roles and banners", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("industries/oil-gas/");
  await expect(page.getByRole("heading", { name: /Oil & Gas Manpower/i })).toBeVisible();
  await expect(page.getByText("Roustabouts and Roughnecks")).toBeVisible();
  await expect(page.getByAltText(/Oil and gas workforce/i)).toBeVisible();
  await page.goto("industries/healthcare/");
  await expect(page.getByRole("heading", { name: /Healthcare Manpower/i })).toBeVisible();
  await expect(page.getByText("Registered Nurses and Staff Nurses")).toBeVisible();
  await expect(page.getByAltText(/Healthcare workforce/i)).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("all seven remaining industry pages load with banners", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  const banners: Array<[string, RegExp]> = [
    ["construction", /Construction workforce/i],
    ["manufacturing", /Manufacturing workforce/i],
    ["hospitality", /Hospitality workforce/i],
    ["engineering", /Engineering workforce/i],
    ["technical-workforce", /Technical workforce/i],
    ["industrial-projects", /Industrial projects workforce/i],
    ["general-workforce", /Skilled and general workforce/i],
  ];
  for (const [slug, alt] of banners) {
    await page.goto(`industries/${slug}/`);
    await expect(page.getByAltText(alt)).toBeVisible();
  }
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("industries page cards open the industry detail page on tap", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("industries/");
  await page.getByRole("link", { name: /Construction Site-ready trades/ }).click();
  await expect(page).toHaveURL(/industries\/construction\/?$/);
  await expect(page.getByRole("heading", { name: /Construction Manpower/i })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("industries/");
  await page.getByRole("link", { name: /Healthcare Nurses, technicians/ }).click();
  await expect(page).toHaveURL(/industries\/healthcare\/?$/);
  await expect(page.getByRole("heading", { name: /Healthcare Manpower/i })).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("homepage WhatsApp Channel follow button and footer icon link to the channel", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("");
  const follow = page.getByRole("link", { name: /Follow on WhatsApp/i });
  await expect(follow).toBeVisible();
  await expect(follow).toHaveAttribute("href", "https://whatsapp.com/channel/0029Vb6mAImE50UkJCPxxM3u");
  await expect(page.getByRole("link", { name: "PRG WhatsApp Channel" })).toHaveAttribute("href", "https://whatsapp.com/channel/0029Vb6mAImE50UkJCPxxM3u");
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("homepage industries preview shows seven featured sectors", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("");
  const preview = page.locator("#industries-preview");
  await expect(preview.getByRole("heading", { name: "Industries we serve" })).toBeVisible();
  for (const slug of ["construction", "manufacturing", "hospitality", "engineering", "transportation-logistics", "oil-gas", "healthcare"]) {
    await expect(preview.locator(`a[href*="/industries/${slug}"]`)).toBeVisible();
  }
  await expect(preview.getByText("Transportation & Logistics")).toBeVisible();
  await expect(preview.getByText("Oil & Gas")).toBeVisible();
  await expect(preview.getByText("Healthcare")).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("homepage milestones section shows real dated milestones", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("");
  const milestones = page.locator("#milestones");
  await expect(milestones.getByRole("heading", { name: "Milestones so far" })).toBeVisible();
  for (const title of [
    "New Website Design Launched",
    "Transportation & Logistics Added",
    "Protector Stamp Guide Published",
    "89 Destination Countries",
    "Employer & Candidate Portals Live",
  ]) {
    await expect(milestones.getByText(title)).toBeVisible();
  }
  await expect(milestones.locator('a[href*="/resources/protector-stamp-pakistan/"]')).toBeVisible();
  await expect(milestones.locator('a[href*="/countries"]')).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("homepage candidate help section shows steps, documents and safety", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("");
  const help = page.locator("#candidate-help");
  await expect(help.getByRole("heading", { name: "How it works for job seekers" })).toBeVisible();
  for (const title of [
    "Register in 30 seconds",
    "Screening & interview",
    "Medical examination",
    "Visa & Protector stamp",
    "Ticket & deployment",
    "Documents to keep ready",
    "Stay safe — read this first",
  ]) {
    await expect(help.getByText(title, { exact: true })).toBeVisible();
  }
  await expect(help.locator('a[href*="/resources/protector-stamp-pakistan/"]')).toBeVisible();
  await expect(help.locator('a[href="#quick-apply"]')).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("Wafid medical guide page loads with booking, fees and result steps", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("resources/wafid-gamca-medical-pakistan/");
  await expect(page.getByRole("heading", { name: /Wafid \(GAMCA\) Medical for Gulf Jobs/ })).toBeVisible();
  await expect(page.getByText(/Rs 24,000 to Rs 28,000/).first()).toBeVisible();
  await expect(page.getByText(/valid for 60 days/).first()).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});

test("Gulf work visa guide page loads with country steps", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("resources/gulf-work-visa-process-pakistan/");
  await expect(page.getByRole("heading", { name: /Gulf Work Visa Process from Pakistan/ })).toBeVisible();
  await expect(page.getByText(/the employer applies, not you/).first()).toBeVisible();
  await expect(page.getByText(/Tasheer/).first()).toBeVisible();
  expect(errors, `console errors: ${errors.join(" | ")}`).toEqual([]);
});
