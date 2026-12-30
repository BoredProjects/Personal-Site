import type { Page } from "@playwright/test";

/** Opens the home page without contacting other sites, and waits until it is interactive. */
export async function openHome(page: Page) {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
  await page.goto("/");
  // The glow is drawn by the page's effect, so it shows that React has taken over
  await page.waitForFunction(() => document.querySelector<HTMLElement>(".mouse-bg")?.style.background);
}
