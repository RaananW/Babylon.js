import { expect, test } from "@playwright/test";
import { getGlobalConfig } from "@tools/test-tools";

const snapshot = process.env.SNAPSHOT ? "?snapshot=" + process.env.SNAPSHOT : "";
const cdnPort = ":" + (process.env.CDN_PORT || 1337);
const nextUrl = process.env.PLAYGROUND_BASE_URL
    ? process.env.PLAYGROUND_BASE_URL.replace(/\/?$/, "/") + "next/index.html" + snapshot
    : getGlobalConfig().baseUrl.replace(cdnPort, ":" + (process.env.PLAYGROUND_NEXT_PORT || 1339)) + "/next/index.html" + snapshot;

test("Playground resolver worker loads with the preview", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(nextUrl, { waitUntil: "load" });

    await expect(page.getByTestId("playground-next-welcome")).toBeVisible({ timeout: 30000 });
    await expect.poll(async () => page.evaluate(() => performance.getEntriesByType("resource").some((entry) => entry.name.includes("compiler.worker")))).toBe(true);
    const workerUrl = await page.evaluate(() => performance.getEntriesByType("resource").find((entry) => entry.name.includes("compiler.worker"))!.name);
    const compilation = await page.evaluate(async (url) => {
        const worker = new Worker(url, { type: "module" });
        try {
            return await new Promise<{ modules?: Record<string, string>; sourceMaps?: Record<string, string>; error?: { message: string } }>((resolve) => {
                worker.onmessage = (event) => resolve(event.data);
                worker.postMessage({ id: 1, files: { "index.ts": "const answer: number = 42; export { answer };" } });
            });
        } finally {
            worker.terminate();
        }
    }, workerUrl);

    expect(compilation.error).toBeUndefined();
    expect(compilation.modules?.["index.ts"]).toContain("const answer = 42");
    expect(compilation.sourceMaps?.["index.ts"]).toContain('"version":3');
    expect(errors).toEqual([]);
});
