import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const routes = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/download.html", "download.html"],
  ["/assets/cover.jpg", "assets/cover.jpg"],
]);
const port = Number(process.env.PORT || 4400);
const host = process.env.HOST || "127.0.0.1";
createServer(async (req, res) => {
  try {
    const file = routes.get(new URL(req.url, "http://localhost").pathname);
    if (!file) throw Error("missing");
    const bytes = await readFile(new URL(file, root));
    res.writeHead(200, {
      "Content-Type": file.endsWith(".jpg") ? "image/jpeg" : "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, host, () => console.log(`BITI · http://${host}:${port}/`));
