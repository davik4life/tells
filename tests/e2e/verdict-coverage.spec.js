// Intent (#120): a clean result that rests on too few checks must not look like a clean pass on the result page.
import { test, expect } from "@playwright/test";

const withVerdict = (page, change) => page.route("**/api/report", async (route) => {
  const response = await route.fetch();
  const report = await response.json();
  report.verdict = { ...report.verdict, ...change };
  await route.fulfill({ response, json: report });
});

const clean = { score: 100, classification: "likely_human", risk: "low", reasons: [] };

test("a clean score on low coverage reads as inconclusive, not as a pass", async ({ page }) => {
  await withVerdict(page, { ...clean, coverage: { level: "low", checked: ["webrtc"], unchecked: ["behavior"] } });
  await page.goto("/");
  await expect(page.locator("#verdictCoverage")).toHaveText(/^Inconclusive\. Evidence coverage: Low\./, { timeout: 20_000 });
  await expect(page.locator("#verdictWord")).toHaveAttribute("data-risk", "medium");
  await expect(page.locator("#verdictTitle")).toHaveText("Not so fast, recruit.");
});

test("a clean score on high coverage names the level and stays a pass", async ({ page }) => {
  await withVerdict(page, { ...clean, coverage: { level: "high", checked: [], unchecked: [] } });
  await page.goto("/");
  await expect(page.locator("#verdictCoverage")).toHaveText("Evidence coverage: High", { timeout: 20_000 });
  await expect(page.locator("#verdictWord")).toHaveAttribute("data-risk", "low");
  await expect(page.locator("#verdictTitle")).toHaveText("At ease. You pass inspection.");
});

test("a report without coverage shows no coverage line", async ({ page }) => {
  await withVerdict(page, { ...clean, coverage: undefined });
  await page.goto("/");
  await expect(page.locator("#verdictWord")).toHaveText("Looks human", { timeout: 20_000 });
  await expect(page.locator("#verdictCoverage")).toBeHidden();
});
