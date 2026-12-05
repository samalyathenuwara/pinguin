import path from "node:path";
import { fileURLToPath } from "node:url";
import { startServer } from "./app.js";
import { loadEnv } from "./env.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function intEnv(name, fallback, min, max) {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) {
    console.error(`${name} must be an integer from ${min} to ${max}.`);
    process.exit(1);
  }
  return n;
}

loadEnv(path.join(ROOT, ".env"));

const host = process.env.HOST || "127.0.0.1";
const port = intEnv("PORT", 3000, 0, 65535);
const apiKey = process.env.XAI_API_KEY || "";

try {
  const { url } = await startServer({
    host,
    port,
    apiKey,
    model: process.env.XAI_MODEL,
    reasoningEffort: process.env.XAI_REASONING_EFFORT,
    apiBase: process.env.XAI_API_BASE,
    trustProxy: process.env.TRUST_PROXY === "1",
    limits: {
      maxPerWindow: intEnv("CHAT_RATE_LIMIT", 20, 1, 1000),
      windowMs: intEnv("CHAT_RATE_WINDOW_SEC", 600, 1, 86400) * 1000,
      maxConcurrent: intEnv("CHAT_MAX_CONCURRENT", 2, 1, 50),
    },
  });
  const shown = host === "0.0.0.0" || host === "::" ? `http://localhost:${port}` : url;
  console.log(`Pinguin listening on ${shown}`);
  if (apiKey.trim()) console.log(`Chat model: ${(process.env.XAI_MODEL || "grok-4.7").trim() || "grok-4.7"}`);
  else console.log("Chat is off until XAI_API_KEY is set. The rest of the site still works.");
} catch (err) {
  console.error(err?.message || err);
  process.exit(1);
}
