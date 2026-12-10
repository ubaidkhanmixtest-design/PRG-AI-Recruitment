# PRG Website — Manual Test Cases

Live site: https://ubaidkhanmixtest-design.github.io/PRG-AI-Recruitment/

**Rules for testing**
- Do not use real candidate/employer data. Use clearly marked test data only.
- Cases marked **Test account needed: Yes** need a dedicated test employer/candidate/staff account. Never test with a real person's account.
- Record result as Pass / Fail / Blocked, with screenshot for every Fail.

| ID | Module | Test case | Steps | Expected result | Test account needed |
|---|---|---|---|---|---|
| TC-001 | Homepage | Homepage loads | Open live site URL | Homepage loads, hero heading "Connecting Global Talent with Leading Employers" visible (redesign headline 2026-12-11), tagline "GLOBAL WORKFORCE SOLUTIONS" above it, four worker photo slots + city skyline + globe in the hero, no blank/Loading screen stuck | No |
| TC-002 | Homepage | Main navigation | Click Home, About Us, Our Services, Industries, Employers, Job Seekers, Contact Us | Each link scrolls/opens correct section, no broken link | No |
| TC-003 | Homepage | Hero CTAs | Click "SUBMIT MANPOWER DEMAND", then back; click "EXPLORE OUR SERVICES" | Demand form section opens; services section opens | No |
| TC-004 | Homepage | Images | Scroll full homepage | Hero, sectors, vision/mission and workforce photos load, no broken image icons | No |
| TC-005 | Homepage | Footer links | Click Privacy Policy, Terms, Employer Login, Candidate Portal, Staff Login in footer | Correct section/page/modal opens for each | No |
| TC-006 | Language | Language selector opens | Click globe (🌐 EN) at top | Dropdown opens, "English (Main)" pinned at top, language search box visible | No |
| TC-007 | Language | Switch to Urdu | Select اردو (Urdu) | Whole site becomes Urdu, layout RTL, selector shows UR, deep sections (services/process/footer) also Urdu | No |
| TC-008 | Language | Switch to Arabic | Select العربية (Arabic) | Whole site becomes Arabic, layout RTL, selector shows AR | No |
| TC-009 | Language | Back to English (Main) | Open selector, click "English (Main)" | Full English restored, LTR layout, selector shows EN | No |
| TC-010 | Language | Language remembered | Select Urdu, reload page | Site stays Urdu after reload; switch back to English (Main) after test | No |
| TC-011 | Language | Language search | Open selector, type "Turk" in search | Turkish (Türkçe) appears; select it, site becomes Turkish | No |
| TC-012 | Countries | View All Countries opens | Click "View All Countries (55)" | Modal opens with grouped countries (Gulf, Europe, Asia, Africa) and search box | No |
| TC-013 | Countries | Country search | In modal search "Saudi" | Saudi Arabia shown; search "Bulgaria" shows Bulgaria | No |
| TC-014 | Countries | Country search no result | Search "zzzz" | No crash, empty/no-result state shown | No |
| TC-015 | Countries | Close modal | Press Escape / click close | Modal closes, homepage usable | No |
| TC-016 | Employer Demand Form | Empty form validation | Open demand form, click Next/Submit with empty fields | Validation errors shown, form not submitted | No |
| TC-017 | Employer Demand Form | Invalid email | Enter invalid email (e.g. "abc") in business email, continue | Email validation error shown | No |
| TC-018 | Employer Demand Form | Multiple positions | Fill step 1, in step 2 add a second job position, then remove it | Position add/remove works, counts update | No |
| TC-019 | Employer Demand Form | Step navigation | Fill valid test data, move Next through all 5 steps, then Back | Each step shows correct fields, entered data retained | No |
| TC-020 | Employer Demand Form | Review step | Reach Review & Submit step with test data | All entered details shown correctly in review (do not submit unless test submission approved) | No |
| TC-021 | Employer Demand Form | Test submission | Submit clearly marked TEST demand | Confirmation with Demand Reference (PRG-YYYYMMDD-XXXXXX) shown; appears in staff Demand Inbox | Yes (staff, to verify inbox) |
| TC-022 | Candidate Registration | Empty form validation | Open candidate registration, submit empty | Required-field errors shown, not submitted | No |
| TC-023 | Candidate Registration | Invalid phone/email | Enter invalid phone and email, submit | Validation errors shown | No |
| TC-024 | Candidate Registration | Readiness checklist | Tick checklist items | Progress percentage updates | No |
| TC-025 | Candidate Registration | Test submission | Submit clearly marked TEST candidate | Success message shown; appears in staff Candidate Inbox | Yes (staff, to verify inbox) |
| TC-026 | Employer Portal | Portal page loads | Open /employer-portal | Register/Sign in screen loads, language selector visible | No |
| TC-027 | Employer Portal | Register validation | Submit register form empty / weak password | Validation errors shown, account not created | No |
| TC-028 | Employer Portal | Register + email confirm | Register test employer, open confirmation email, confirm | Account confirmed, can sign in | Yes (test employer) |
| TC-029 | Employer Portal | Login/logout | Sign in test employer, then sign out | Dashboard opens after login; sign out returns to login screen | Yes (test employer) |
| TC-030 | Employer Portal | Submit demand | Submit test demand from portal | Demand saved with reference, status "Submitted", visible in own list only | Yes (test employer) |
| TC-031 | Employer Portal | Upload document | Upload small PDF/image to demand | Upload succeeds; file listed; oversized/wrong-type file rejected | Yes (test employer) |
| TC-032 | Employer Portal | Data isolation | Sign in as second test employer | First employer's demands/documents not visible | Yes (2 test employers) |
| TC-033 | Candidate Portal | Portal page loads | Open /candidate-portal | Register/Sign in screen loads | No |
| TC-034 | Candidate Portal | Register + email confirm | Register test candidate, confirm email | Account confirmed, can sign in | Yes (test candidate) |
| TC-035 | Candidate Portal | Profile + CV upload | Fill profile, upload test CV (PDF) | Profile saves, CV upload succeeds; wrong type rejected | Yes (test candidate) |
| TC-036 | Candidate Portal | Apply / express interest | Submit application/interest | Application saved with status, visible in own list | Yes (test candidate) |
| TC-037 | Candidate Portal | Data isolation | Sign in as second test candidate | First candidate's profile/CV/applications not visible | Yes (2 test candidates) |
| TC-038 | Portal Security | Wrong-portal account | Sign in employer account in Candidate Portal (and reverse) | Clear message account belongs to other portal, no access | Yes (test employer + candidate) |
| TC-039 | Portal Security | Staff notes hidden | Staff adds note/status change in Portal Inbox; check portal view | Employer/candidate does NOT see staff notes; sees status and staff reply | Yes (staff + test portal account) |
| TC-040 | Staff Login | Staff login modal | Click Staff Login | Sign-in-only modal opens (no public Create account) | No |
| TC-041 | Staff Login | Wrong password | Enter wrong staff password | Error shown, dashboard not opened | No |
| TC-042 | Staff Login | Staff dashboard | Sign in with staff account | Dashboard loads with employers/candidates/inboxes | Yes (staff) |
| TC-043 | Staff Login | Portal user blocked from staff | Sign in portal account, try staff dashboard | "Staff Access Only" screen, no staff data | Yes (test portal account) |
| TC-044 | Install App | Install button/modal | Click Install App (desktop + mobile header) | English install modal opens with Android/iPhone steps, Close works | No |
| TC-045 | Install App | PWA install | On Android Chrome / iPhone Safari follow steps | App icon added, opens standalone | No |
| TC-046 | Mobile | Mobile layout | Open site on phone / 390px width | No horizontal scroll, menu opens, sticky Hire/Register buttons visible | No |
| TC-047 | Mobile | Mobile language + countries | On mobile switch Urdu, open View All Countries | Urdu RTL correct, modal fits screen, search works | No |
| TC-048 | Regression | Console errors | Open homepage + portals with browser console | No red console errors on load | No |

## Automation
Read-only Playwright smoke tests: `tests/smoke.spec.ts`
Run: `npm run test:smoke` (first time: `npx playwright install chromium`)
