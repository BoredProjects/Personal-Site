import { expect, test } from "@playwright/test";
import { SITE_URL } from "../../app/lib/site";
import { PROJECTS } from "../../app/projects";
import { SECTIONS } from "../../app/sections";
import { openHome } from "./helpers";

const PROJECTS_TITLE = SECTIONS.find((s) => s.kind === "projects")!.title;

test("every section opens without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openHome(page);
  const content = page.locator(".screen-container").nth(1);

  for (const section of SECTIONS) {
    await page.getByRole("button", { name: section.title }).click();
    if (section.kind === "projects") await expect(content.locator(".project-card--active")).toBeVisible();
    else if (section.kind === "resume") await expect(content.getByLabel("Resume")).toBeVisible();
    else await expect(content.getByRole("heading", { name: section.title })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("project images load", async ({ page }) => {
  await openHome(page);
  await page.getByRole("button", { name: PROJECTS_TITLE }).click();
  await expect(page.locator(".project-card--active")).toBeVisible();
  for (const image of await page.locator(".card-image").all()) {
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
});

test("the glow follows the mouse", async ({ page }) => {
  await openHome(page);
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 4, height / 2);
  await expect
    .poll(() => page.locator(".mouse-bg").evaluate((el) => el.style.background))
    .toMatch(/at 2[45](\.\d+)?% (49|50)(\.\d+)?%/);
});

test("project links redirect", async ({ request }) => {
  for (const project of PROJECTS) {
    // maxRedirects: 0 checks the address without visiting the project's site
    const response = await request.get(`/go/${project.slug}`, { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe(project.link || "/");
  }
});

test("both resume links end at the PDF", async ({ request }) => {
  for (const url of ["/resume/download", "/resume/open"]) {
    const response = await request.get(url);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");
  }
});

test("the link preview image is a 1200x630 PNG", async ({ page, request }) => {
  await openHome(page);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/opengraph-image/);
  const png = await (await request.get("/opengraph-image")).body();
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("robots.txt and the sitemap are served", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /go/");
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${SITE_URL}</loc>`);
});

test("other Umami pages are not served from this site", async ({ request }) => {
  expect((await request.get("/_rs/login")).status()).toBe(404);
});

test("the glow returns to its normal size after a click", async ({ page }) => {
  await openHome(page);
  await page.mouse.move(300, 300);
  const glow = () => page.locator(".mouse-bg").evaluate((el) => el.style.background);
  const atRest = await glow();
  await page.mouse.down();
  await page.mouse.up();
  expect(await glow()).not.toBe(atRest);
  await expect.poll(glow).toBe(atRest);
});

test("the resume page's download button looks like a button", async ({ page }) => {
  await openHome(page);
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.locator(".resume-download-btn")).toHaveCSS("background-color", "rgb(255, 165, 0)");
});

test.describe("layout", () => {
  test("project descriptions are shown in full, with the active card centered", async ({ page }) => {
    await openHome(page);
    await page.getByRole("button", { name: PROJECTS_TITLE }).click();
    for (let i = 0; i < PROJECTS.length; i++) {
      await page.getByRole("button", { name: `Go to project ${i + 1}` }).click();
      const card = page.locator(".project-card--active");
      await expect(card.locator("h3")).toHaveText(PROJECTS[i].title);

      // Text that doesn't fit makes the scroll height larger than the visible height
      const cutOff = await card.evaluate((el) =>
        [el, ...el.querySelectorAll(".card-body, .card-desc")].some((e) => e.scrollHeight > e.clientHeight + 1),
      );
      expect(cutOff).toBe(false);

      const middle = (el: Element) => {
        const box = el.getBoundingClientRect();
        return box.left + box.width / 2;
      };
      const trackMiddle = await page.locator(".carousel-track").evaluate(middle);
      await expect.poll(async () => Math.abs((await card.evaluate(middle)) - trackMiddle)).toBeLessThan(2);
    }
  });

  test("all of the Experience text can be read on a laptop", async ({ page }) => {
    await openHome(page);
    await page.getByRole("button", { name: "Experience" }).click();
    const text = page.locator(".page-body-content p");
    await expect(text).toContainText("CoderKids");
    // Scroll down like a visitor would; the end of the text should come into view
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width * 0.75, height / 2);
    await page.mouse.wheel(0, 5000);
    await page.waitForTimeout(500);
    const bottom = await text.evaluate((el) => el.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(height + 1); // 1px of slack for rounding
  });

  test("the projects heading has enough contrast in light mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openHome(page);
    await page.getByRole("button", { name: PROJECTS_TITLE }).click();
    const ratio = await page.locator(".carousel-heading").evaluate((heading) => {
      const luminance = (color: string) => {
        const [r, g, b] = color.match(/[\d.]+/g)!.map((v) => {
          const c = Number(v) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const text = luminance(getComputedStyle(heading).color);
      const background = luminance(getComputedStyle(document.body).backgroundColor);
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(3); // WCAG AA for large text
  });
});
