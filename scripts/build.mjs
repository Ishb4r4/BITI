import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { build, transform } from "esbuild";
import { makeDownload } from "./download.mjs";
import { seal } from "../web/night-art.js";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (name) => readFile(join(root, name), "utf8");
const url = "https://ishb4r4.github.io/BITI/";
async function face(name, family) {
  const path = join(root, "node_modules/@fontsource-variable", name);
  const file = await readFile(join(path, "files", name + "-latin-wght-normal.woff2"));
  const info = await readFile(join(path, "LICENSE"), "utf8");
  return `/*! ${name}\n${info.replaceAll("*/", "* /")} */
 @font-face{font-family:"${family}";font-weight:100 900;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${file.toString("base64")}) format("woff2")}`;
}
const loadFonts = () => Promise.all([face("inter-tight", "Inter Tight"), face("fraunces", "Fraunces")]);
export async function makeGame(fonts = null) {
  fonts ??= await loadFonts();
  // Put the playable case before the four campaign-only illustrations. The
  // browser can start on a partial response and the saved file stays portable.
  const sheets = await Promise.all(
    [1, 2, 3, 4].map(async (index) => {
      const bytes = await readFile(join(root, "assets/story/part-" + index + ".webp"));
      return `<script id="biti-sheet-${index - 1}" type="application/octet-stream">data:image/webp;base64,${bytes.toString("base64")}</script>`;
    }),
  );
  const js = await build({
    absWorkingDir: root,
    entryPoints: ["web/night.js"],
    bundle: true,
    minify: true,
    write: false,
    format: "iife",
    platform: "browser",
    target: ["chrome100", "safari16", "firefox104"],
    charset: "utf8",
    legalComments: "inline",
    define: { __PUBLIC_URL__: JSON.stringify(url) },
  });
  const css = await transform(
    (
      await Promise.all(
        [
          "web/night.css",
          "web/bluff.css",
          "web/repair.css",
          "web/opening.css",
          "web/club.css",
          "web/school.css",
          "web/platform.css",
          "web/atlas.css",
          "web/trail.css",
          "web/stamps.css",
          "web/lantern-light.css",
          "web/afterparty.css",
          "web/cinema.css",
          "web/postcards.css",
        ].map(read),
      )
    ).join("\n"),
    { loader: "css", minify: true, charset: "utf8", target: ["chrome100", "safari16", "firefox104"] },
  );

  const title = "BITI · The 15 lanterns";
  const description =
    "Find a missing cake with Biti. Follow 450 clues through 150 mysteries in 15 places. Play offline, in English or Portuguese.";
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#111632"><meta name="color-scheme" content="dark">
<title>${title}</title><meta name="description" content="${description}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(seal)}">
<meta property="og:type" content="website"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${url}assets/quick.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Three passengers each have a speech bubble and a suitcase. Which one shows two different pictures?">
<meta name="twitter:card" content="summary_large_image">
<style>${fonts.join("\n")}\n${css.code}</style>
</head><body>
<div id="scenery" aria-hidden="true"></div>
<header id="top"></header>
<main id="main"></main>
<footer id="extras"></footer>
<div id="announcer" role="status" class="sr"></div>
<dialog id="sheet" aria-labelledby="sheet-title"></dialog>
<noscript>Ative o JavaScript para jogar. Enable JavaScript to play.</noscript>
<script>${js.outputFiles[0].text.replaceAll(/<\/script/gi, "<\\/script")}</script>
${sheets.join("\n")}
</body></html>`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fonts = await loadFonts();
  const result = await makeGame(fonts);
  const offline = makeDownload(fonts, Buffer.byteLength(result));
  const dest = join(root, "index.html");
  if (process.argv.includes("--check")) {
    if ((await read("index.html")) !== result) throw Error("index.html is stale. Run npm run build.");
    if ((await read("download.html")) !== offline) throw Error("download.html is stale. Run npm run build.");
  } else {
    await writeFile(dest, result);
    await writeFile(join(root, "download.html"), offline);
  }
  console.log("BITI ·", Buffer.byteLength(result), "bytes · self-contained");
}
