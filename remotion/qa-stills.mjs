// Visual QA (used by scripts/qa_stills.py): bundle once, open ONE browser, render many stills at half size.
// usage: node qa-stills.mjs <remotionDir> <slug> <outDir> <frame> [<frame> ...]   (env: REMOTION_BROWSER, REMOTION_GL)
import path from "node:path";
import { createRequire } from "node:module";
const [remotionDir, slug, outDir, ...frames] = process.argv.slice(2);
const require = createRequire(path.join(remotionDir, "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition, openBrowser } = require("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.join(remotionDir, "src/index.ts"), publicDir: path.join(remotionDir, "public") });
const browser = await openBrowser("chrome", { browserExecutable: process.env.REMOTION_BROWSER, chromiumOptions: { gl: process.env.REMOTION_GL || "swangle" } });
const inputProps = { slug };
const composition = await selectComposition({ serveUrl, id: "Episode", inputProps, puppeteerInstance: browser, browserExecutable: process.env.REMOTION_BROWSER, chromiumOptions: { gl: process.env.REMOTION_GL || "swangle" } });
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({ serveUrl, composition, inputProps, frame: Number(f), output: path.join(outDir, `f${String(f).padStart(4, "0")}.png`), puppeteerInstance: browser, chromiumOptions: { gl: process.env.REMOTION_GL || "swangle" }, scale: 0.5 });
  console.log(`frame ${f} ${Date.now() - t0}ms`);
}
await browser.close({ silent: true });
