import { test, expect } from "@playwright/test";
import { monitorLanguages } from "../monitor-languages";
/**
 * The widgets as other sites show them (/embed/...): framed by a page of another origin, with the code people copied. Their
 * addresses stand in articles we cannot edit, so each must answer, say something, fit its frame and set no cookies.
 */
const origin = "https://www.israelvotes.org", host = "https://embedding-page.example/";
test.skip(!!process.env.PLATFORM_MONITOR_BROWSER_ORIGIN && process.env.PLATFORM_MONITOR_BROWSER_ORIGIN !== origin, "The production addresses only.");

const code = (path: string, script: boolean) => `<iframe src="${origin}${path}" width="100%" height="1020" style="border:0"></iframe>${script ? `<script async src="${origin}/embed.js"></script>` : ""}`;
/** The first code we gave out for the two older widgets had no script and a fixed height; it is on other sites today. */
const OLD = ["/embed/grid", "/embed/deadlines"];
const NEW = ["/embed/moment/today", "/embed/moment/2021-06-13", "/embed/vote/latest", "/embed/party/raam", "/embed/countdown/budget", "/embed/seats/now", "/embed/count/budget"];

for (const [name, paths, script] of [["older", OLD, false], ["newer", NEW, true]] as const) for (const locale of monitorLanguages()) {
  test(`${name} widgets in ${locale}, framed by another site`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: locale === "en" ? 700 : 360, height: 900 } });
    try {
      const page = await context.newPage(), prefix = locale === "en" ? "" : `/${locale}`;
      for (const path of paths) {
        const at = prefix + path;
        await page.route(host, (route) => route.fulfill({ contentType: "text/html", body: `<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0">${code(at, script)}` }));
        const [answer] = await Promise.all([page.waitForResponse((r) => r.url() === origin + at, { timeout: 20000 }), page.goto(host)]);
        expect(answer.status(), at).toBe(200);
        const box = page.frameLocator("iframe").locator(".embed-page");
        await expect(box.locator(".embed-foot"), at).toBeVisible();
        expect((await box.innerText()).length, at).toBeGreaterThan(80);
        const tall = async () => Math.ceil((await box.boundingBox())!.height), frame = async () => (await page.locator("iframe").boundingBox())!.height;
        if (script) await expect.poll(async () => Math.abs((await frame()) - (await tall())), { message: at }).toBeLessThan(3);
        else expect(await tall(), at).toBeLessThanOrEqual(1020);
        expect(await box.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), at).toBe(true);
        await page.unroute(host);
      }
      expect(await context.cookies()).toEqual([]);
    } finally { await context.close(); }
  });
}
