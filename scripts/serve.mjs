import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { roomHandler } from "./rooms.mjs";
const root = new URL("../", import.meta.url);
const routes = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/download.html", "download.html"],
  ["/assets/cover.jpg", "assets/cover.jpg"],
  ["/assets/quick.jpg", "assets/quick.jpg"],
]);
const port = Number(process.env.PORT || 4400);
const host = process.env.HOST || "127.0.0.1";
export function gameServer() {
  const room = roomHandler();
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const path = url.pathname;
      const attachment = path === "/index.html" && url.searchParams.get("offline") === "1";
      if (path === "/api/room") return room(req, res);
      const file = routes.get(path);
      if (!file) throw Error("missing");
      let bytes = await readFile(new URL(file, root));
      if (
        path === "/" ||
        (path === "/index.html" &&
          !attachment &&
          (req.headers["sec-fetch-dest"] === "document" || url.searchParams.has("lang")))
      )
        bytes = Buffer.from(
          bytes.toString().replace("<head>", '<head><meta name="biti-live" content="api/room">'),
        );
      res.writeHead(200, {
        "Content-Type": file.endsWith(".jpg") ? "image/jpeg" : "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        ...(attachment ? { "Content-Disposition": 'attachment; filename="BITI.html"' } : {}),
        "X-Content-Type-Options": "nosniff",
      });
      res.end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  gameServer().listen(port, host, () => console.log(`BITI · http://${host}:${port}/`));
