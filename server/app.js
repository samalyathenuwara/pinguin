import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createChatHandler, resolveApiBase, resolveEffort, resolveModel } from "./chat.js";
import { serveStatic } from "./static.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(payload);
}

export function createApp(options = {}) {
  const model = resolveModel(options.model);
  const reasoningEffort = resolveEffort(options.reasoningEffort);
  const apiBase = resolveApiBase(options.apiBase);
  const apiKey = String(options.apiKey ?? "").trim();
  const root = options.root ?? ROOT;
  const handleChat = createChatHandler({
    ...options,
    apiKey,
    model,
    reasoningEffort,
    apiBase,
  });

  return function app(req, res) {
    let url;
    try {
      url = new URL(req.url || "/", "http://127.0.0.1");
    } catch {
      sendJson(res, 400, { error: "Bad request.", code: "bad_request" });
      return;
    }

    if (url.pathname === "/api/health") {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.setHeader("Allow", "GET, HEAD");
        sendJson(res, 405, { error: "Use GET.", code: "method" });
        return;
      }
      const body = { ok: true, assistant: "pinguin", configured: Boolean(apiKey), model };
      if (req.method === "HEAD") {
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        });
        res.end();
        return;
      }
      sendJson(res, 200, body);
      return;
    }

    if (url.pathname === "/api/chat") {
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Use POST.", code: "method" });
        return;
      }
      handleChat(req, res).catch((err) => {
        options.log?.(`chat handler failed: ${err?.name || "error"}`);
        if (!res.headersSent) sendJson(res, 500, { error: "Something went wrong. Try again.", code: "internal" });
        else if (!res.writableEnded) res.end();
      });
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      sendJson(res, 405, { error: "Not found.", code: "method" });
      return;
    }
    serveStatic(req, res, root, url.pathname);
  };
}

export function startServer(options = {}) {
  const app = createApp(options);
  const server = http.createServer(app);
  const host = options.host ?? "127.0.0.1";
  const port = options.port ?? 0;
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      const addr = server.address();
      resolve({
        server,
        port: addr.port,
        url: `http://127.0.0.1:${addr.port}`,
        close: () =>
          new Promise((done) => {
            server.closeAllConnections?.();
            server.close(() => done());
          }),
      });
    });
  });
}
