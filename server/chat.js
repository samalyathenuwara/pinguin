import { SYSTEM_PROMPT } from "./prompt.js";

export const DEFAULT_MODEL = "grok-4.7";

export const DEFAULT_LIMITS = {
  maxMessageChars: 2000,
  maxMessages: 20,
  maxTotalChars: 12000,
  maxBodyBytes: 48 * 1024,
  windowMs: 10 * 60 * 1000,
  maxPerWindow: 20,
  maxConcurrent: 2,
  maxTokens: 700,
  upstreamTimeoutMs: 120_000,
};

const EFFORTS = new Set(["low", "medium", "high", "xhigh"]);
const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;

export function resolveModel(value) {
  const model = String(value ?? "").trim() || DEFAULT_MODEL;
  if (!MODEL_RE.test(model)) {
    throw new Error("XAI_MODEL must be a model id such as grok-4.7.");
  }
  return model;
}

export function resolveEffort(value) {
  const effort = String(value ?? "").trim().toLowerCase() || "low";
  if (!EFFORTS.has(effort)) {
    throw new Error("XAI_REASONING_EFFORT must be low, medium, high, or xhigh.");
  }
  return effort;
}

export function resolveApiBase(value) {
  const raw = String(value ?? "").trim() || "https://api.x.ai/v1";
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("XAI_API_BASE is not a URL.");
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const allowed = url.protocol === "https:" || (url.protocol === "http:" && local);
  if (!allowed) throw new Error("XAI_API_BASE must be https, or http on localhost.");
  if (url.username || url.password) throw new Error("XAI_API_BASE must not include credentials.");
  return raw.replace(/\/+$/, "");
}

export function clientIp(req, trustProxy) {
  if (trustProxy) {
    const fwd = req.headers["x-forwarded-for"];
    if (typeof fwd === "string" && fwd.trim()) {
      return fwd.split(",")[0].trim().slice(0, 80) || "unknown";
    }
  }
  return req.socket?.remoteAddress || "unknown";
}

export function validateMessages(input, limits = DEFAULT_LIMITS) {
  if (!Array.isArray(input) || input.length === 0) {
    return { ok: false, error: "Send a message.", code: "empty" };
  }
  if (input.length > limits.maxMessages) {
    return { ok: false, error: "This chat is full. Start a new one.", code: "too_many" };
  }
  const messages = [];
  let total = 0;
  for (let i = 0; i < input.length; i++) {
    const message = input[i];
    if (!message || typeof message !== "object" || typeof message.content !== "string") {
      return { ok: false, error: "Each message needs text.", code: "bad_shape" };
    }
    if (message.role !== "user" && message.role !== "assistant") {
      return { ok: false, error: "Only user and assistant messages are accepted.", code: "bad_role" };
    }
    const expected = i % 2 === 0 ? "user" : "assistant";
    if (message.role !== expected) {
      return { ok: false, error: "Messages must alternate, starting with the user.", code: "bad_order" };
    }
    const content = message.content.replaceAll("\0", "").trim();
    if (!content) return { ok: false, error: "Send a message.", code: "empty" };
    if (content.length > limits.maxMessageChars) {
      return {
        ok: false,
        error: `Keep each message under ${limits.maxMessageChars} characters.`,
        code: "too_long",
      };
    }
    total += content.length;
    if (total > limits.maxTotalChars) {
      return { ok: false, error: "This chat is too long. Start a new one.", code: "too_long" };
    }
    messages.push({ role: message.role, content });
  }
  if (messages.at(-1).role !== "user") {
    return { ok: false, error: "The latest message must be from the user.", code: "bad_order" };
  }
  return { ok: true, messages };
}

export function createLimiter({ windowMs, maxPerWindow, maxConcurrent, now = Date.now } = DEFAULT_LIMITS) {
  const hits = new Map();
  const inflight = new Map();

  function prune(ip, t) {
    const list = (hits.get(ip) || []).filter((ts) => t - ts < windowMs);
    if (list.length) hits.set(ip, list);
    else hits.delete(ip);
    return list;
  }

  return {
    penalize(ip) {
      const t = now();
      const list = prune(ip, t);
      list.push(t);
      hits.set(ip, list);
      if (hits.size > 10000) hits.delete(hits.keys().next().value);
    },
    tryEnter(ip) {
      const t = now();
      const list = prune(ip, t);
      if (list.length >= maxPerWindow) {
        const retryAfter = Math.max(1, Math.ceil((list[0] + windowMs - t) / 1000));
        return { ok: false, retryAfter };
      }
      const current = inflight.get(ip) || 0;
      if (current >= maxConcurrent) return { ok: false, retryAfter: 1 };
      list.push(t);
      hits.set(ip, list);
      inflight.set(ip, current + 1);
      return { ok: true };
    },
    leave(ip) {
      const current = inflight.get(ip) || 0;
      if (current <= 1) inflight.delete(ip);
      else inflight.set(ip, current - 1);
    },
  };
}

function httpError(status, error, code) {
  const err = new Error(error);
  err.status = status;
  err.code = code;
  return err;
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let failed = false;
    req.on("data", (chunk) => {
      if (failed) return;
      size += chunk.length;
      if (size > limit) {
        failed = true;
        reject(httpError(413, "That message is too large.", "too_large"));
        req.pause();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (failed) return;
      const text = Buffer.concat(chunks).toString("utf8");
      if (!text.trim()) {
        reject(httpError(400, "Send a message.", "empty"));
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(httpError(400, "Send a message as JSON.", "bad_json"));
      }
    });
    req.on("error", (err) => {
      if (!failed) reject(err);
    });
  });
}

function sendJson(res, status, body, extra = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extra,
  });
  res.end(payload);
}

function writeEvent(res, obj) {
  res.write(`data: ${JSON.stringify(obj)}\n\n`);
}

// Pull visible answer text out of an OpenAI-style chat.completion.chunk.
// Reasoning summaries stay on the server; only delta.content is returned.
export function contentFromChunk(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return null;
  const data = trimmed.slice(5).trim();
  if (!data) return null;
  if (data === "[DONE]") return { done: true };
  let json;
  try {
    json = JSON.parse(data);
  } catch {
    return null;
  }
  if (json.error) {
    const err = new Error("upstream");
    err.code = "upstream_stream";
    throw err;
  }
  const content = json.choices?.[0]?.delta?.content;
  if (typeof content !== "string" || content.length === 0) return null;
  return { delta: content };
}

export async function readUpstreamDeltas(body, { onDelta, signal }) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (!signal?.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const piece = contentFromChunk(line);
        if (piece?.delta) onDelta(piece.delta);
      }
    }
    buffer += decoder.decode();
    if (!signal?.aborted && buffer.trim()) {
      const piece = contentFromChunk(buffer);
      if (piece?.delta) onDelta(piece.delta);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export function createChatHandler(options) {
  const limits = { ...DEFAULT_LIMITS, ...options.limits };
  const apiKey = String(options.apiKey ?? "").trim();
  const model = options.model ?? resolveModel(options.modelId);
  const reasoningEffort = options.reasoningEffort ?? "low";
  const apiBase = options.apiBase ?? "https://api.x.ai/v1";
  const systemPrompt = options.systemPrompt ?? SYSTEM_PROMPT;
  const fetchImpl = options.fetchImpl ?? fetch;
  const trustProxy = Boolean(options.trustProxy);
  const limiter = options.limiter ?? createLimiter(limits);
  const log = options.log ?? ((msg) => console.error(`[pinguin] ${msg}`));

  return async function handleChat(req, res) {
    const ip = clientIp(req, trustProxy);
    const type = String(req.headers["content-type"] || "");
    if (type && !type.includes("application/json")) {
      limiter.penalize(ip);
      sendJson(res, 415, { error: "Send JSON.", code: "bad_type" });
      return;
    }

    let payload;
    try {
      payload = await readBody(req, limits.maxBodyBytes);
    } catch (err) {
      limiter.penalize(ip);
      sendJson(res, err.status || 400, {
        error: err.status ? err.message : "Send a message.",
        code: err.code || "bad_request",
      });
      return;
    }

    const check = validateMessages(payload?.messages, limits);
    if (!check.ok) {
      limiter.penalize(ip);
      sendJson(res, 400, { error: check.error, code: check.code });
      return;
    }

    const gate = limiter.tryEnter(ip);
    if (!gate.ok) {
      sendJson(
        res,
        429,
        { error: "Too many messages. Wait a moment and try again.", code: "rate_limited" },
        { "Retry-After": String(gate.retryAfter) },
      );
      return;
    }

    const clientGone = new AbortController();
    const onClose = () => {
      if (!res.writableEnded) clientGone.abort();
    };

    let headersSent = false;
    try {
      if (!apiKey) {
        sendJson(res, 503, {
          error: "Pinguin is not configured. Add XAI_API_KEY to the server environment and restart.",
          code: "not_configured",
        });
        return;
      }

      res.on("close", onClose);
      const signal = AbortSignal.any([AbortSignal.timeout(limits.upstreamTimeoutMs), clientGone.signal]);
      const upstream = await fetchImpl(`${apiBase}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          model,
          stream: true,
          reasoning_effort: reasoningEffort,
          max_tokens: limits.maxTokens,
          messages: [{ role: "system", content: systemPrompt }, ...check.messages],
        }),
        signal,
      });

      if (clientGone.signal.aborted) return;

      if (!upstream.ok) {
        // Classify only. The provider body is never forwarded: it can echo the request.
        let hint = "";
        try {
          hint = (await upstream.text()).slice(0, 400);
        } catch {
          hint = "";
        }
        log(`upstream status ${upstream.status}`);
        const auth = upstream.status === 401 || upstream.status === 403 || /api key/i.test(hint);
        const code = auth ? "upstream_auth" : "upstream";
        const error =
          code === "upstream_auth"
            ? "The server's xAI key was rejected. Check XAI_API_KEY."
            : "Pinguin couldn't reach the assistant. Try again in a moment.";
        sendJson(res, 502, { error, code });
        return;
      }

      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
        "X-Content-Type-Options": "nosniff",
      });
      res.flushHeaders?.();
      res.socket?.setNoDelay?.(true);
      headersSent = true;
      const beat = setInterval(() => {
        if (!res.writableEnded) res.write(`: ping\n\n`);
      }, 15000);

      try {
        const upstreamType = upstream.headers.get("content-type") || "";
        if (!upstreamType.includes("text/event-stream")) {
          const json = await upstream.json();
          const text = json.choices?.[0]?.message?.content;
          if (typeof text === "string" && text) writeEvent(res, { delta: text });
        } else {
          await readUpstreamDeltas(upstream.body, {
            signal,
            onDelta: (delta) => writeEvent(res, { delta }),
          });
        }
        if (!res.writableEnded && !clientGone.signal.aborted) writeEvent(res, { done: true });
      } catch (err) {
        if (!clientGone.signal.aborted && !res.writableEnded) {
          const timedOut = err?.name === "TimeoutError" || signal.aborted;
          log(timedOut ? "upstream timed out" : "upstream stream failed");
          writeEvent(res, {
            error: timedOut
              ? "The reply took too long. Try again."
              : "The reply stopped early. Try again.",
          });
        }
      } finally {
        clearInterval(beat);
        if (!res.writableEnded) res.end();
      }
    } catch (err) {
      if (clientGone.signal.aborted) return;
      if (!headersSent && !res.writableEnded) {
        const timedOut = err?.name === "TimeoutError";
        log(timedOut ? "upstream timed out" : "upstream unreachable");
        sendJson(res, 502, {
          error: timedOut
            ? "The reply took too long. Try again."
            : "Pinguin couldn't reach the assistant. Try again in a moment.",
          code: timedOut ? "timeout" : "upstream_unreachable",
        });
      }
    } finally {
      res.off?.("close", onClose);
      limiter.leave(ip);
    }
  };
}
