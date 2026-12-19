// Rebuild the social image from the first case and its actual portraits.
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const root = fileURLToPath(new URL("../", import.meta.url));
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await p.route("**/*", (r) => r.fulfill({ path: root + "index.html" }));
  await p.goto("https://game.test/?lang=en#case-1");
  await p.evaluate(() => document.fonts.ready);
  const script = await build({
    stdin: {
      contents: `
 import {drawTicket} from "./web/postcard.js";
 import {ticketBook} from "./src/night-tickets.mjs";
 import {campaign} from "./src/night-cases.mjs";
 const book=ticketBook(),tr=(pt,en)=>en;
 window.cover=drawTicket(campaign(tr,book)[0],book,tr,location.href,{wide:true}).then(c=>c.toDataURL("image/jpeg",.94));`,
      resolveDir: root,
    },
    bundle: true,
    write: false,
  });
  await p.addScriptTag({ content: script.outputFiles[0].text });
  const data = await p.evaluate(() => window.cover);
  const bytes = Buffer.from(data.split(",")[1], "base64");
  await writeFile(root + "assets/cover.jpg", bytes);
  console.log("Created 1200 × 630 cover,", bytes.length, "bytes");
} finally {
  await browser.close();
}
