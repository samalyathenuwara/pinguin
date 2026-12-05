import { createReadStream, realpathSync, statSync } from "node:fs";
import path from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

const PUBLIC = new Set(["landing", "design-system", "brand"]);

export function resolvePublic(root, urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (pathname.includes("\0")) return null;
  const rel = pathname === "/" ? "landing/index.html" : pathname.replace(/^\/+/, "");
  const parts = rel.split("/").filter(Boolean);
  if (parts.length === 0 || !PUBLIC.has(parts[0])) return null;
  if (parts.some((part) => part.startsWith("."))) return null;
  const abs = path.resolve(root, rel);
  const rootWithSep = root.endsWith(path.sep) ? root : root + path.sep;
  if (abs !== root && !abs.startsWith(rootWithSep)) return null;
  let stat;
  try {
    stat = statSync(abs);
  } catch {
    return null;
  }
  try {
    const realRoot = realpathSync(root);
    const real = realpathSync(abs);
    const realRootWithSep = realRoot.endsWith(path.sep) ? realRoot : realRoot + path.sep;
    if (real !== realRoot && !real.startsWith(realRootWithSep)) return null;
  } catch {
    return null;
  }
  if (stat.isDirectory()) {
    const index = path.join(abs, "index.html");
    try {
      const indexStat = statSync(index);
      if (!indexStat.isFile()) return null;
      return index;
    } catch {
      return null;
    }
  }
  if (!stat.isFile()) return null;
  return abs;
}

export function serveStatic(req, res, root, urlPath) {
  const file = resolvePublic(root, urlPath);
  if (!file) {
    res.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    });
    res.end(req.method === "HEAD" ? undefined : "Not found");
    return;
  }
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": file.endsWith(".html") ? "no-cache" : "public, max-age=3600",
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end();
  });
  stream.pipe(res);
}
