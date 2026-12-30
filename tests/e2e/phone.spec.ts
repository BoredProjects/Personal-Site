import { expect, test } from "@playwright/test";
import { SECTIONS } from "../../app/sections";
import { openHome } from "./helpers";

test("the page does not scroll sideways", async ({ page }) => {
  await openHome(page);
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra).toBe(0);
});

// The top of the page was once above where scrolling could reach
for (const section of SECTIONS) {
  test(`the name and menu can be reached with ${section.title} open`, async ({ page }) => {
    await openHome(page);
    await page.getByRole("button", { name: section.title }).tap();
    await expect(page.locator(".screen-container").nth(1)).toContainText(
      section.kind === "resume" ? "Download Resume" : section.title,
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    const top = await page.locator(".intro-name").evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);
  });
}
