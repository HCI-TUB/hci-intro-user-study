// Serve the built site from the same kind of sub-path used by GitHub Pages.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, extname, sep } from "node:path";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const mount = "/consent-gauntlet/";
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

export async function staticFile(pathname) {
  if (pathname.startsWith(mount)) {
    const part = pathname.slice(mount.length) || "index.html";
    const file = resolve(root, part);
    if (file.startsWith(resolve(root) + sep) && types[extname(file)]) {
      try {
        return { status: 200, contentType: types[extname(file)], body: await readFile(file) };
      } catch {
        // A missing build asset should surface as a 404 in the browser test.
      }
    }
  }
  return { status: 404, contentType: "text/plain", body: "Not found" };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createServer(async (request, response) => {
    const result = await staticFile(new URL(request.url, "http://127.0.0.1").pathname);
    response.writeHead(result.status, { "Content-Type": result.contentType });
    response.end(result.body);
  }).listen(4175, "127.0.0.1");
}
