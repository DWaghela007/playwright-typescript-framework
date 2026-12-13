# Playwright + TypeScript E2E Framework

[![Playwright Tests](https://github.com/DWaghela007/playwright-typescript-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/DWaghela007/playwright-typescript-framework/actions/workflows/playwright.yml)
[![Live test report](https://img.shields.io/badge/Live_report-GitHub_Pages-2EAD33?logo=playwright&logoColor=white)](https://dwaghela007.github.io/playwright-typescript-framework/)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Browsers](https://img.shields.io/badge/Browsers-Chromium_·_Firefox_·_WebKit_·_Mobile-555)

A production-style end-to-end test framework built the way I set up automation for real teams:
readable specs, reusable page objects, data-driven coverage, cross-browser CI and a published report.

It tests **[Sauce Demo](https://www.saucedemo.com)**, a public e-commerce app built for automation practice.

**▶ [Open the latest test report](https://dwaghela007.github.io/playwright-typescript-framework/)**, published automatically by CI after every run.

---

## At a glance

| | |
| --- | --- |
| **Coverage** | Login & session security · product catalog & sorting · cart · checkout & order maths |
| **Scale** | 26 scenarios × 4 browser projects = 104 test runs per pipeline |
| **Stability** | Verified with `--repeat-each=3` across all browsers: 313 / 313 passed, 0 flaky |
| **Pipeline** | Every push, every PR, nightly regression at 03:30 UTC, and on demand |

## The latest run, as a garden

Every CI run also grows a **[Test Garden](https://github.com/DWaghela007/test-garden)**: one flower per test, one bed per browser. Passing tests bloom, failures wilt, flaky tests flicker, and known defects carry a ladybug.

<a href="https://dwaghela007.github.io/playwright-typescript-framework/garden.gif"><img src="https://dwaghela007.github.io/playwright-typescript-framework/garden.png" width="100%" alt="Test Garden of the latest CI run: one flower bed per browser, blooming flowers for passing tests and ladybugs on the documented known defects." /></a>

<sub>Updated automatically by CI. Click for the animated version.</sub>

## The forecast, night after night

A run tells you about today. The **[Test Weather Station](https://github.com/DWaghela007/test-weather-station)** logs every run on main and turns the trend into weather: flaky tests bring clouds, failures bring rain. It forecasts tomorrow's chance of rain and names the tests most likely to turn flaky next. The log lives on the [`weather-data`](https://github.com/DWaghela007/playwright-typescript-framework/tree/weather-data) branch.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://dwaghela007.github.io/playwright-typescript-framework/weather/weather-dark.svg" />
  <img src="https://dwaghela007.github.io/playwright-typescript-framework/weather/weather-light.svg" width="100%" alt="Live weather card for this framework, redrawn after every CI run: today's weather, tomorrow's forecast with a chance of rain, a flaky-test watch list and a 14-day strip." />
</picture>

## The road to production

Every finished run is also redrawn as a **[Pipeline Metro Map](https://github.com/DWaghela007/pipeline-metro-map)**. Each job is a line and each step is a station, with its time underneath. The train either arrives at *Deploy pages* or stops at the red signal of the first failed step, and the slowest stop is circled. A [second workflow](.github/workflows/metro-map.yml) draws it once the tests finish and keeps it on the [`pipeline-map`](https://github.com/DWaghela007/playwright-typescript-framework/tree/pipeline-map) branch.

<a href="https://github.com/DWaghela007/playwright-typescript-framework/actions/workflows/playwright.yml"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/DWaghela007/playwright-typescript-framework/pipeline-map/metro-dark.svg" />
  <img src="https://raw.githubusercontent.com/DWaghela007/playwright-typescript-framework/pipeline-map/metro-light.svg" width="100%" alt="Live metro map of the latest CI run: the E2E line through checkout, installs, type check, the cross-browser test run and the reports, then an interchange to the Publish report line, with step times and the slowest stop circled." />
</picture></a>

## What this demonstrates

- **Page Object Model** with **custom fixtures**: specs receive ready-made pages (`loginPage`, `cartPage`, …), so tests read like test cases.
- **Data-driven testing**: negative login cases, checkout validation and sort orders are tables, not copy-pasted tests.
- **Authenticate once, reuse everywhere**: a setup project logs in and saves the session; all browsers start already signed in.
- **Business-logic assertions**: checkout verifies *item total + 8% tax = grand total* from first principles, not by copying the UI's numbers.
- **Test tagging**: `@smoke`, `@regression`, `@critical`, `@e2e`, `@security`, `@known-defect` for targeted runs.
- **Known-defect tracking**: the app ships deliberate bugs. They are documented as `test.fail()` with a `defect` annotation, so the suite stays green while a bug exists and alerts the team the moment it is fixed.
- **Flake-resistant by design** (see below): outcome-verified actions instead of sleeps or blind retries.
- **CI/CD**: GitHub Actions with type-checking, retries with traces on CI, report artifacts, and the HTML report deployed to GitHub Pages.

## Engineering for zero flakiness

While stress-testing the suite, WebKit occasionally failed under parallel load. Instead of adding sleeps or retries, I traced each failure to its root cause:

| Symptom (from traces) | Root cause | Fix |
| --- | --- | --- |
| Removed cart item "came back" | After a page load, the app restores the cart from `localStorage` in a React effect, overwriting an early action | `settle()` waits two animation frames after load, the point where React has flushed its effects |
| "First Name is required" after typing it | The form re-rendered and discarded typed input | `fillVerified()` checks each value stuck before submitting |
| Menu click silently ignored | Early click dropped; the "visible" check was not proof the menu opened | `clickUntil()` retries only until a real outcome is observed (`aria-hidden="false"`) |
| A known-defect test passed on Firefox | It checked images before any rendered: zero images counted as "all unique" | Guard assertion on the expected count first |

The last one matters most: **a test that passes when it should not is worse than a failing one.**

## Project structure

```
├── .github/workflows/playwright.yml   # CI: test → publish report to GitHub Pages
├── data/                              # Test data: users, products, customers
├── fixtures/                          # Custom fixtures + saved-session path
├── pages/                             # Page objects: Login, Inventory, Cart, Checkout
├── tests/
│   ├── auth.setup.ts                  # Logs in once, saves session
│   ├── login.spec.ts                  # Valid/invalid login, logout, protected routes
│   ├── inventory.spec.ts              # Catalog, 4 sort orders, cart badge, product detail
│   ├── cart.spec.ts                   # Contents, persistence, removal, navigation
│   ├── checkout.spec.ts               # E2E purchase, order maths, validation, cancel
│   └── known-defects.spec.ts          # Documented app bugs (test.fail)
├── utils/                             # Outcome-verified actions, money & id helpers
└── playwright.config.ts               # Projects, reporters, retries, traces
```

## Run it locally

```bash
npm ci
npx playwright install

npm test                  # everything, all browsers
npm run test:smoke        # @smoke only
npm run test:regression   # @regression only
npm run test:chromium     # one browser
npm run test:headed       # watch it run
npm run test:ui           # Playwright UI mode
npm run report            # open the last HTML report
```

> The Sauce Demo accounts (`standard_user` / `secret_sauce`, etc.) are public demo credentials shown on the site itself.
> The password can be overridden with the `SAUCE_PASSWORD` environment variable, as you would with CI secrets.

## Test design

| Area | Scenarios |
| --- | --- |
| **Login** | Valid login · locked-out user · wrong password · empty username · empty password · logout ends session · protected pages redirect |
| **Catalog** | All products have name & price · sort A→Z, Z→A, price ↑, price ↓ · add/remove updates badge · detail page matches catalog price |
| **Cart** | Shows added items · survives reload · removal updates list & badge · continue shopping keeps cart |
| **Checkout** | Full purchase journey (with steps) · subtotal/tax/total maths · first name / last name / postcode required · cancel keeps items |
| **Known defects** | `problem_user`: identical product images · sort dropdown has no effect |

---

Built by **[Dhaval Vaghela](https://github.com/DWaghela007)**, QA Manager · PSM I · ISTQB CTFL.
