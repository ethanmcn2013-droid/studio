import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The public home page, landing v3 (Design canvas, October 2026).
// `?theme=` settles the theme the same way the device setting does, so each
// test says which surface it is looking at instead of inheriting the runner's.
const DARK = "/?theme=dark";
const LIGHT = "/?theme=light";

const DESK = { width: 1440, height: 900 } as const;
const PHONE = { width: 390, height: 844 } as const;

// The width sweep the page is held to, with a landscape phone.
const SWEEP = [
  { width: 320, height: 720 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 641, height: 960 },
  { width: 768, height: 1024 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
] as const;

const SECTIONS = ["venues", "timeline", "reach", "pricing", "waitlist"] as const;

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  return errors;
}

/** The runtime marks the page root once it has hydrated. */
async function ready(page: Page) {
  await expect(page.locator(".ss[data-ready]")).toBeAttached({ timeout: 30_000 });
}

test.describe("the home page, landing v3", () => {
  test.describe.configure({ timeout: 90_000 });

  test("carries its own header, one main, every section and the footer", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Project management for weddings.");
    for (const id of SECTIONS) await expect(page.locator(`#${id}`), id).toBeAttached();
    await expect(page.getByRole("contentinfo")).toContainText("Signal Studio Limited");
    // Every in-page link has somewhere to land.
    const orphans = await page.locator('a[href^="#"]').evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")!).filter((href) => href !== "#" && !document.getElementById(href.slice(1))),
    );
    expect(orphans).toEqual([]);
    // Nothing opens a new tab or links into the app.
    await expect(page.locator('a[target="_blank"], a[href*="app.signalstudio.ie"]')).toHaveCount(0);
  });

  test("takes its theme from the address or the device, with no hydration mismatch", async ({ browser }) => {
    for (const [route, scheme, dark] of [
      [DARK, "light", true],
      [LIGHT, "dark", false],
      ["/", "dark", true],
      ["/", "light", false],
    ] as const) {
      const context = await browser.newContext({ viewport: DESK, colorScheme: scheme });
      const page = await context.newPage();
      const errors = collectPageErrors(page);
      await page.goto(route);
      await ready(page);
      await expect(page.locator(".ss"), `${route} on a ${scheme} device`).toHaveClass(dark ? /(^| )dark( |$)/ : /^(?!.*\bdark\b)/);
      expect(errors, `${route} on a ${scheme} device`).toEqual([]);
      await context.close();
    }
  });

  test("the hero's messages arrive as their place is reached, then fold into the board on their own", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    // Below the ink hero, the board's place holds the messages until it is reached; the board waits out of sight.
    const messages = page.locator(".hm");
    await expect(messages).toBeVisible();
    await expect(page.locator(".win")).toBeHidden();
    await expect(messages).toHaveAttribute("data-scene", "waiting");
    await page.locator("#sample").scrollIntoViewIfNeeded();
    await expect(messages).toHaveAttribute("data-scene", "pile", { timeout: 10_000 });
    // The deck's twelve, in its three looks: a phone's own messages, group chats and email.
    await expect(page.locator(".hm-b.is-in")).toHaveCount(12);
    for (const look of ["im", "wa", "mail", "call"]) await expect(page.locator(`.hm-b.hm-${look}`).first()).toBeVisible();
    // No more scrolling: the fold comes by itself.
    await expect(messages).toHaveAttribute("data-scene", "rest", { timeout: 10_000 });
    // At rest the board is the one the server sent: the scene leaves nothing on it.
    await expect(messages).toBeHidden();
    await expect(page.locator(".win")).toBeVisible();
    await expect(page.locator("#hm-boot")).toHaveCount(0);
    const left = await page
      .locator(".win, .win-wrap, .win-cap")
      .evaluateAll((parts) => parts.map((part) => part.getAttribute("style") ?? ""));
    expect(left).toEqual(["", "", ""]);
    expect(errors).toEqual([]);
  });

  test("nothing pins: each deck scene sits in the page, whole, and plays as it is reached", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    for (const [id, at] of [["timeline", "1"], ["reach", "2"]] as const) {
      const scene = page.locator(`#${id}`);
      await scene.scrollIntoViewIfNeeded();
      await expect(scene.locator(".m-stage")).toHaveCSS("position", "static");
      // Every station shown at once: the timeline's page and phone together, the map lit.
      await expect(scene).toHaveAttribute("data-at", at);
      await expect(scene).not.toHaveAttribute("data-station", /./);
    }
    expect(errors).toEqual([]);
  });

  test("the keyboard gets the board at once", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    await page.keyboard.press("Tab");
    await expect(page.locator(".hm")).toHaveAttribute("data-scene", "rest");
    await expect(page.locator(".win")).toBeVisible();
    await expect(page.locator("#hm-boot")).toHaveCount(0);
  });

  test("the sample board ticks, says so, and Undo puts the card back", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    // The board arrives as the hero's messages fold into it, once it is scrolled to.
    await page.locator("#sample").scrollIntoViewIfNeeded();
    await expect(page.locator(".hm")).toHaveAttribute("data-scene", "rest", { timeout: 10_000 });
    const tick = page.getByRole("button", { name: "Mark done: Agree the winter price list" });
    await tick.click();
    await expect(page.locator(".tdone")).toContainText("59 done");
    await expect(page.getByText("Agree the winter price list marked done.", { exact: false })).toBeAttached();
    await page.locator(".win-toast").getByRole("button", { name: /Undo/ }).click();
    await expect(page.locator(".tdone")).toContainText("58 done");
    await expect(page.getByRole("button", { name: "Mark done: Agree the winter price list" })).toBeFocused();
  });

  test("the sample board is as large as the page allows, words and cards together", async ({ page }) => {
    for (const size of [DESK, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(size);
      await page.goto(`${LIGHT}&rest`);
      await ready(page);
      const { width, height, title } = await page.locator(".win").evaluate((win) => {
        const r = win.getBoundingClientRect();
        const t = win.querySelector(".tk-t")!.getBoundingClientRect();
        return { width: r.width, height: r.height, title: t.height };
      });
      // Scaled as a whole from its own 1152 by 640: wider than before, the same shape, and its words larger.
      expect(width).toBeGreaterThan(1200);
      expect(width / height).toBeCloseTo(1152 / 640, 2);
      expect(title).toBeGreaterThan(17);
      // Under the header, the board and its caption fit the screen.
      const cap = await page.locator(".win-cap").boundingBox();
      expect(height + (cap?.height ?? 0) + 72).toBeLessThan(size.height);
    }
  });

  test("once at rest, the board plays its working moment by itself, then it is the reader's", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    await page.locator("#sample").scrollIntoViewIfNeeded();
    await expect(page.locator(".hm")).toHaveAttribute("data-scene", "rest", { timeout: 10_000 });
    const counts = page.locator(".win .col-t .n");
    // A step of the tasting is ticked off and the winter menu is signed off; then the work moves along the board a
    // column at a time: the seating plan to To check, the tonic and olives to Waiting, the welcome sign to In progress.
    await expect(page.locator(".prog-n").first()).toHaveText("3/5", { timeout: 4000 });
    await expect(page.locator(".tdone")).toContainText("59 done", { timeout: 4000 });
    const landed = page.locator('[data-card="c13"]');
    await expect(landed).toBeVisible({ timeout: 8000 });
    await expect(landed).toContainText("Mara replied");
    await expect(page.locator('[data-card="c7"]')).toBeHidden();
    await expect(page.locator('[data-card="c15"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-card="c15"]')).toContainText("Waiting on the wine merchant");
    await expect(page.locator('[data-card="c4"]')).toBeHidden();
    await expect(page.locator('[data-card="c14"]')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-card="c2"]')).toBeHidden();
    await expect(counts).toHaveText(["22", "7", "5", "4"]);
    // No column ever holds more than it has room for.
    for (const col of await page.locator(".win .col").all())
      expect(await col.evaluate((c) => c.scrollHeight <= c.clientHeight + 1)).toBe(true);
    // Then the first card invites a tick, and nothing of the moment is left on the board.
    await expect(page.locator(".win .tk.cue")).toHaveCount(1, { timeout: 6000 });
    await expect(page.locator(".bl-ghost")).toHaveCount(0);
    const left = await page
      .locator(".win, .win-wrap, .win-cap")
      .evaluateAll((parts) => parts.map((part) => part.getAttribute("style") ?? ""));
    expect(left).toEqual(["", "", ""]);
    // The moved card is the reader's like any other: it ticks, and Undo puts it back where it landed.
    await page.getByRole("button", { name: "Mark done: Approve the seating plan" }).click();
    await expect(page.locator(".tdone")).toContainText("60 done");
    await page.locator(".win-toast").getByRole("button", { name: /Undo/ }).click();
    await expect(landed).toBeVisible();
    await expect(page.locator(".tdone")).toContainText("59 done");
    expect(errors).toEqual([]);
  });

  test("a press on the board ends its moment for good", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    await page.locator("#sample").scrollIntoViewIfNeeded();
    await expect(page.locator(".hm")).toHaveAttribute("data-scene", "rest", { timeout: 10_000 });
    await page.locator('[data-card="c11"] .tk-t').hover();
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(9000);
    // The reader's own tick and nothing else: the seating plan is still waiting on Mara, and nothing has moved.
    await expect(page.locator(".tdone")).toContainText("59 done");
    await expect(page.locator('[data-card="c10"]')).toBeVisible();
    for (const id of ["c13", "c14", "c15"]) await expect(page.locator(`[data-card="${id}"]`)).toBeHidden();
    await expect(page.locator('[data-card="c7"]')).toContainText("Waiting on Mara");
  });

  test("the waitlist checks the address before it sends anything", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    const posts: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST") posts.push(request.url());
    });
    await page.locator(".hero-form button[type=submit]").click();
    await expect(page.locator("#hero-email")).toBeFocused();
    await expect(page.locator("#hero-email")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#hero-msg")).toContainText("Enter your email address");
    await page.locator("#wl-email").fill("not-an-address");
    await page.locator(".wl-form button[type=submit]").click();
    await expect(page.locator("#wl-email")).toBeFocused();
    await expect(page.locator("#wl-msg")).toContainText("looks incomplete");
    expect(posts).toEqual([]);
  });

  test("the 'What do you run?' choice is one radio group with arrow keys", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    const group = page.getByRole("radiogroup", { name: /What do you run\?/ });
    await expect(group.getByRole("radio")).toHaveCount(2);
    await group.getByRole("radio", { name: "A wedding venue" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(group.getByRole("radio", { name: "Something else" })).toBeFocused();
    await expect(group.getByRole("radio", { name: "Something else" })).toHaveAttribute("aria-checked", "true");
    await expect(group.locator('[tabindex="0"]')).toHaveCount(1);
  });

  test("uses plain language without jargon", async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    const text = (await page.locator(".ss").innerText()).toLowerCase();
    for (const word of ["sprint", "stakeholder", "kanban", "synergy", "supercharge", "seamless", "milestone", "unlimited"]) {
      expect(text.includes(word), `"${word}" appears on the page`).toBe(false);
    }
    expect(text.includes("—"), "an em dash appears on the page").toBe(false);
    expect(text.includes("!"), "an exclamation mark appears on the page").toBe(false);
  });

  test("never scrolls sideways, at any width, in either theme", async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of [DARK, LIGHT]) {
      for (const viewport of SWEEP) {
        await page.setViewportSize(viewport);
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${route} at ${viewport.width}`).toBe(0);
      }
    }
  });

  test("has no accessibility violation, dark or light, desktop or phone", async ({ page }) => {
    test.setTimeout(180_000);
    // Reduced motion is the settled page: every section revealed, nothing mid-scene.
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of [DARK, LIGHT]) {
      for (const viewport of [DESK, PHONE]) {
        await page.setViewportSize(viewport);
        await page.goto(route);
        await ready(page);
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(
          result.violations.map(
            (violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`,
          ),
          `${route} at ${viewport.width}`,
        ).toEqual([]);
      }
    }
  });

  test("reduced motion plays nothing by itself", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(DESK);
    await page.goto(LIGHT);
    await ready(page);
    await page.locator("#venues").scrollIntoViewIfNeeded();
    // The venue's gift films load but do not start: each waits, still, with Play under it.
    await expect(page.locator("#venues")).toHaveAttribute("data-scene", "rest", { timeout: 1000 });
    await expect(page.locator("#venues .m-stage")).toHaveCSS("position", "static");
    await expect(page.locator("#venues .gf-film")).toHaveCount(2);
    for (const film of await page.locator("#venues .gf-film").all()) {
      await expect(film).toHaveAttribute("data-film", "still");
      await expect(film.locator(".gf-play")).toHaveText(/^Play the (venue's|couple's) film$/);
      await expect(film.locator(".gf-play")).not.toHaveAttribute("aria-pressed", /.*/);
    }
    // Nothing on the board is being cued, and the hero shows the board itself, not its messages.
    await expect(page.locator(".win .tk.cue")).toHaveCount(0);
    await expect(page.locator("#hm-boot")).toHaveCount(0);
    await expect(page.locator(".prog-n").first()).toHaveText("2/5");
    for (const id of ["c13", "c14", "c15"]) await expect(page.locator(`[data-card="${id}"]`)).toBeHidden();
    await expect(page.locator(".hm")).toBeHidden();
    await expect(page.locator(".win")).toBeVisible();
  });

  test("stays free of console, page and request errors from top to bottom", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize(DESK);
    for (const route of [DARK, LIGHT]) {
      await page.goto(route);
      await ready(page);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 700) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(120);
      }
    }
    expect(errors).toEqual([]);
  });
});
