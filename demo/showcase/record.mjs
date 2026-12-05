// Records the README style tour (docs/showcase.webp). Needs Playwright (npm i -D playwright) and the
// showcase page served: node demo/showcase/site/build.mjs && node demo/showcase/site/serve.mjs
// Then: node demo/showcase/record.mjs <out-dir>, and encode the .webm it writes, e.g.
//   ffmpeg -ss 0.4 -i in.webm -vf "fps=12,scale=900:-1:flags=lanczos" -c:v libwebp -quality 50 -loop 0 -an docs/showcase.webp
import { chromium } from "playwright";
const out = process.argv[2] ?? "demo/showcase/video-raw";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, colorScheme: "dark", recordVideo: { dir: out, size: { width: 1920, height: 1080 } } });
const page = await ctx.newPage();
const t0 = Date.now();
await page.goto("http://localhost:5179/?bar=0&style=fisheye");
await page.evaluate(() => document.fonts.ready);
const wait = (ms) => page.waitForTimeout(ms);
const go = (patch, title, sub) => page.evaluate(([p, t, s]) => { showcase.update(p); showcase.caption(t, s); }, [patch, title, sub]);
const startMark = Date.now() - t0;
await wait(3000);
await go({ style: "fisheye", font: "jakarta" }, "Fisheye", "A rolling 3D word drum"); await wait(5000);
await go({ style: "constellation", font: "jakarta" }, "Stars", "Every phrase becomes a constellation"); await wait(6500);
await go({ style: "garden", font: "jakarta" }, "Flowers", "Roses and vines grow from every word"); await wait(6500);
await go({ style: "codestyle", font: "mono" }, "Code", "Lyrics typed as code"); await wait(5500);
await go({ style: "riot", font: "jakarta" }, "Riot", "Protest poster, words slammed in white"); await wait(5500);
await go({ style: "riso", font: "jakarta" }, "Riso", "Red ink poster, one word in script"); await wait(5500);
await page.evaluate(() => showcase.update({ style: "fisheye" }));
for (const [f, label] of [["bagel","Bagel Fat One"],["shrikhand","Shrikhand"],["marker","Permanent Marker"],["electro","Electroharmonix"],["didoska","Didoska"],["bangers","Bangers"],["samarkan","Samarkan"],["serif","Fraunces"]]) {
  await go({ font: f }, "16 fonts", label); await wait(1500);
}
await go({ font: "jakarta", style: "constellation" }, "Bountiful Lyrics", "Spotify · YouTube Music · Desktop"); await wait(4000);
await ctx.close(); await browser.close();
console.log("trim_ms", startMark);
