# Pinguin

**Landing page:** [`landing/index.html`](landing/index.html). To view it in a browser, download the file and open it. A one-click live link goes here once GitHub Pages is on. Chat needs the server below.

**Your monitor tells you the fridge died. Pinguin tells you what to do in the next 60 minutes.**

Grokathon 2026 · Vaccine cold chain

When a vaccine fridge fails at 2 AM, the monitor does its job: it beeps, or sends an alarm to a phone on a nightstand. Then the clinic reaches for a binder. A federal audit of 45 Vaccines for Children (VFC) providers found that 76% had vaccine out of range for at least 5 cumulative hours in a two-week check ([HHS-OIG, 2012](https://oig.hhs.gov/reports/all/2012/vaccines-for-children-program-vulnerabilities-in-vaccine-management)). When a loss is the clinic's fault, state programs make it replace every dose with vaccine it buys itself.

**Pinguin is a rescue layer that plugs into the data logger a clinic already owns.** When a unit starts to warm, it runs four steps:

| Step | What Pinguin does |
| --- | --- |
| **Alert** | Reads the trend, not just the threshold, so the warning comes while there is still time. Texts, calls and escalates until a named person replies "on it". |
| **Dispatch** | Sends the coordinator in and opens a repair ticket with the clinic's service company, with the unit's model and temperature history attached. |
| **Rescue** | Finds the backup unit that is cold and has room, builds a pick list by shelf, product and lot, and has staff tick each one off as it moves. |
| **File** | Fills the excursion worksheet from the event itself (times, temperatures, lots, funding source, actions). One tap to sign. |

## Why not another monitor

Data loggers and cloud monitors are good at noticing a warm fridge, and every VFC clinic is already required to have one. None we found books a repair, moves the doses, or files the state report. Pinguin starts where they stop, so it works alongside them instead of replacing them.

## Who it's for

U.S. clinics enrolled in Vaccines for Children: about 38,000 sites, each required to keep a continuous digital data logger and a written emergency plan, and each audited. The steps after an excursion are already written down by [CDC](https://www.cdc.gov/vaccines/hcp/storage-handling/temp-monitoring.html); Pinguin runs them.

## Team

| | |
| --- | --- |
| **Samalya Thenuwara** | [@samalyathenuwara](https://github.com/samalyathenuwara) |
| **Jillian Jacobsmeyer** | [@jillianjacobsmeyer](https://github.com/jillianjacobsmeyer) |
| **Ye Yint Phone Pyae** | [@yyppyae](https://github.com/yyppyae) |

## In this repo

- [`landing/`](landing/): the landing page, including the Ask Pinguin chat
- [`server/`](server/): the Node server that serves the site and calls xAI
- [`design-system/`](design-system/): tokens, components and brand assets
- [`brand/`](brand/): the brand board, design tokens and p!nguin wordmark

## Chat with Pinguin

Health workers can open **Ask Pinguin** on the landing page and talk through the next step of a cold-chain event. The widget posts to `POST /api/chat` on this server. The server calls the xAI Chat Completions API and streams the reply back. The API key stays in the server environment.

Pinguin in this chat is decision support. It is not a clinician, and it does not decide whether a dose is still usable.

### Setup

Node.js 20 or newer.

```bash
cp .env.example .env
# set XAI_API_KEY in .env
npm start
```

Open the URL it prints, usually http://localhost:3000. `npm start` reads `.env` from the project root. A variable that is already set in the environment wins over the file.

Without `XAI_API_KEY`, the page still loads. Health check reports `"configured": false`, and a chat message returns HTTP 503 with `code: "not_configured"`. The widget says the assistant is not connected.

Check the wiring:

```bash
npm run lint
npm test
```

`npm test` covers validation, streaming, the missing-key path, and the static pages. It does not call xAI. To try a live reply, set a real key and ask in the widget.

### Environment

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `XAI_API_KEY` | for chat | empty | Server-side key from the [xAI console](https://console.x.ai). Never put this in client code or commit it. |
| `XAI_MODEL` | no | `grok-4.7` | Chat Completions model id. `grok-4.7` is the current flagship for chat (xAI docs, November 2026). |
| `XAI_REASONING_EFFORT` | no | `low` | `low`, `medium`, `high`, or `xhigh`. grok-4.7 always reasons; `low` keeps a rescue chat responsive. |
| `XAI_API_BASE` | no | `https://api.x.ai/v1` | Override only for an OpenAI-compatible Chat Completions endpoint. |
| `PORT` | no | `3000` | |
| `HOST` | no | `127.0.0.1` | Set to `0.0.0.0` when the process must listen beyond localhost. |
| `TRUST_PROXY` | no | unset | Set to `1` so rate limits use the first `X-Forwarded-For` hop. Leave unset to use the socket address. |
| `CHAT_RATE_LIMIT` | no | `20` | Messages allowed per IP per window. |
| `CHAT_RATE_WINDOW_SEC` | no | `600` | Length of that window. |
| `CHAT_MAX_CONCURRENT` | no | `2` | In-flight replies per IP. |

### Deployment

Run `npm start` on a host that can keep a Node process up and can reach `api.x.ai`. Put `XAI_API_KEY` in the host's secret store. Static hosting (GitHub Pages, an S3 website) can still serve `landing/index.html`, but chat will say the server is unavailable.

The rate limit is in memory. It resets on restart and is not shared across processes.

xAI documents Chat Completions as a legacy endpoint and recommends the Responses API for new work. This server uses Chat Completions, which is what the widget was built against: `POST https://api.x.ai/v1/chat/completions` with `stream: true`. Change `XAI_MODEL` if you pin a different id.

Behind a reverse proxy, turn buffering off for `/api/chat` so tokens arrive as they are generated, and allow the reply a couple of minutes (the model thinks before the first word):

```nginx
location /api/chat {
  proxy_buffering off;
  proxy_read_timeout 150s;
}
```

Set `TRUST_PROXY=1` when that proxy sends `X-Forwarded-For`.

### What the server refuses

- A message over 2,000 characters, more than 20 turns, or 12,000 characters of history
- A body over 48 KB, or anything that is not JSON
- A client-supplied `system` message (the server sets the only system prompt)
- More than 20 chats per 10 minutes per IP, or more than 2 at once

Replies are capped at 700 completion tokens. The browser renders assistant text as text, with only `**bold**` turned into emphasis.

## License

MIT
