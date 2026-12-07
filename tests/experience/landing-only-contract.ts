import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { LANDING_ONLY_PAGES, LANDING_ONLY_SECTIONS } from "../../src/lib/landing-only";

/** The retained page contracts resume when the temporary public boundary is removed. */
export function landingOnlyPageContract(subject: string, paths: string[]) {
  test.describe(`${subject}, temporary landing-only boundary`, () => {
    test.describe.configure({ timeout: 90_000 });
    for (const path of paths) {
      for (const width of [390, 1440]) {
        test(`${path} returns 302 and receives the usable landing page at ${width}px`, async ({ page, request }) => {
          // A path with a section on the landing page lands on that section.
          const section = LANDING_ONLY_SECTIONS.find(id => path === `/${id}`);
          const redirect = await request.get(path, { maxRedirects: 0 });
          expect(redirect.status()).toBe(302);
          expect(redirect.headers().location).toBe(section ? `/#${section}` : "/");
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path);
          expect(new URL(page.url()).pathname).toBe("/");
          expect(new URL(page.url()).hash).toBe(section ? `#${section}` : "");
          await expect(page.locator(".ss[data-ready]")).toBeAttached({ timeout: 30_000 });
          await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
          await expect(page.getByRole("heading", { level: 1 })).toHaveText("Project management for weddings.");
          await expect(page.locator(".hero-form")).toBeVisible();
          if (section) await expect(page.locator(`#${section}`)).toBeInViewport();
          else await expect(page.locator("#hero-email")).toBeInViewport();
          await expect(page.locator(".hero-form button[type=submit]")).toHaveText("Join the waitlist");
          // The only pages the landing page may link to are the two it serves.
          const secondary = await page.locator('a[href^="/"]').evaluateAll(links => links.map(link => link.getAttribute("href")).filter(href => href !== "/" && !href?.startsWith("/#")));
          expect(secondary.filter(href => !(LANDING_ONLY_PAGES as readonly (string | null)[]).includes(href))).toEqual([]);
          for (const asset of ["/icon", "/icon1", "/icon2", "/icon3", "/icon4", "/apple-icon"]) {
            const response = await request.get(asset, { maxRedirects: 0 });
            expect(response.status(), asset).toBe(200);
            expect(response.headers()["content-type"], asset).toContain("image/png");
            expect((await response.body()).subarray(0, 8), asset).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
          }
          const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
          expect(audit.violations).toEqual([]);
        });
      }
    }
  });
}
