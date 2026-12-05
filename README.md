<p align="center">
  <img alt="p!nguin" src="docs/media/banner.png" width="640" />
</p>

<p align="center">
  <b>Your vaccine fridge just failed. Pinguin already has a plan.</b>
  <br />
  A rescue layer for vaccine fridges, on the monitor the clinic already owns.
  <br />
  Grokathon 2026 · Vaccine cold chain
</p>

<p align="center">
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white&labelColor=20232a" />
  <img alt="xAI Grok" src="https://img.shields.io/badge/xAI-Grok-000000?style=flat-square&logo=x&logoColor=white&labelColor=20232a" />
  <img alt="HTML, CSS, JavaScript" src="https://img.shields.io/badge/HTML%20%C2%B7%20CSS%20%C2%B7%20JS-no%20build%20step-24b99f?style=flat-square&labelColor=20232a" />
  <img alt="Render" src="https://img.shields.io/badge/Render-blueprint-46E3B7?style=flat-square&logo=render&logoColor=black&labelColor=20232a" />
  <img alt="Tests: 17 passing" src="https://img.shields.io/badge/tests-17%20passing-4c9a2a?style=flat-square&labelColor=2b3137" />
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-4c9a2a?style=flat-square&labelColor=2b3137" />
</p>

<p align="center">
  <a href="https://pinguin-j5ou.onrender.com"><b>Live site</b></a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#ask-pinguin">Ask Pinguin</a> ·
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="design-system/">Design system</a>
</p>

<p align="center"><sub>The live site runs on a free Render instance: the first visit after it idles can take about 30 seconds to wake up.</sub></p>

<p align="center">
  <img alt="Scrolling through the Pinguin landing page: the hero, one night with a failing fridge, and the four steps" src="docs/media/demo.gif" width="880" />
</p>

When a vaccine fridge fails at 2 AM, the monitor does its job: it beeps, or sends an
alarm to a phone on a nightstand. Then the clinic reaches for a binder. A federal audit
of 45 Vaccines for Children (VFC) providers found that 76% had vaccine out of range for
at least 5 cumulative hours in a two-week check
([HHS-OIG, 2012](https://oig.hhs.gov/reports/all/2012/vaccines-for-children-program-vulnerabilities-in-vaccine-management)).
When a loss is the clinic's fault, state programs make it replace every dose with
vaccine it buys itself.

**Pinguin is a rescue layer that plugs into the fridge monitor a clinic already owns.**
When a unit starts to warm, it finds a named owner, books a repair tech, lines up backup
cold storage for staff to move the doses, and drafts the report.

## One night, one fridge

![Friday, 11:40 PM: the Unit B compressor fails with 412 doses inside. With Pinguin, the doses are safe by 1:10 AM after 18 minutes out of range.](docs/media/the-night.png)

Friday, 11:40 PM at a sample clinic: the Unit B compressor is about to quit with 412
doses inside. The red trace is the fridge. The green trace is the doses, moved to backup
storage and back in range by 1:10 AM after 18 minutes out of range. Nobody lost a
weekend.

## How it works

| | Step | What Pinguin does |
| :---: | --- | --- |
| <img src="design-system/assets/Mascot/pinguin-ping.svg" width="64" alt="" /> | **Alert**<br/>Hear it early | Reads the logger the clinic already owns and flags a rising trend minutes before the fridge leaves 2–8 °C, not after. |
| <img src="design-system/assets/Mascot/pinguin-alert.svg" width="64" alt="" /> | **Dispatch**<br/>Wake a human | Works down the clinic's people ladder until one named person owns the event, and books the clinic's preferred repair vendor, with a contracted backup. |
| <img src="design-system/assets/Mascot/pinguin-calm.svg" width="64" alt="" /> | **Rescue**<br/>Protect the doses | Reserves on-site backup or a partner site that has said yes, then gives staff a checklist and a pick list by lot. Staff move the doses; Pinguin never touches them. |
| <img src="design-system/assets/Mascot/pinguin-resolved.svg" width="64" alt="" /> | **File**<br/>File the paperwork | Grok drafts the CDC troubleshooting record and the state VFC report from the logged data. Staff review and sign. |

| Alert | Dispatch |
| --- | --- |
| ![Alert: warming 0.4 °C a minute, leaves range in about 8 minutes](docs/media/step-1.png) | ![Dispatch: Nurse M. Ruiz answered, repair tech booked](docs/media/step-2.png) |
| **Rescue** | **File** |
| ![Rescue: spare space found at a partner clinic 1.2 miles away](docs/media/step-3.png) | ![File: draft report ready to sign](docs/media/step-4.png) |

```mermaid
flowchart LR
    L["Fridge logger<br/>the clinic already owns"] --> A
    subgraph P[Pinguin]
        A["Alert<br/>trend, not threshold"] --> D["Dispatch<br/>people ladder + repair vendor"]
        D --> R["Rescue<br/>backup storage + pick list"]
        R --> F["File<br/>Grok drafts the report"]
    end
    D --> N["Named owner<br/>answers 'on it'"]
    D --> T["Repair tech<br/>booked"]
    R --> S["Backup fridge or<br/>partner clinic"]
    F --> V["State VFC report<br/>staff review and sign"]
```

### One hour, three tracks

![The first hour: people, repair and cold storage run in parallel, each with a named owner](docs/media/playbook.png)

People, repair and cold storage run in parallel, and every job has one named owner. The
minute marks are targets to drill, not CDC-mandated minutes.

## Why not another monitor

Data loggers and cloud monitors are good at noticing a warm fridge, and every VFC clinic
is already required to have one. None we found owns what happens next.

| At 2 AM a clinic needs | Data loggers | Pinguin |
| --- | --- | --- |
| Know the fridge is failing | Yes | Yes, read from your logger, before it leaves range |
| A human who acts | An alarm to whoever sees it | Calls down the ladder until one person says "on it" |
| A repair tech | You call around | Booked with the unit's history |
| Somewhere cold for the doses | You figure it out | Backup or partner site reserved, pick list ready |
| Paperwork for the state | Typed up the next day | Drafted from the event, ready to sign |

## Who it's for

U.S. clinics enrolled in Vaccines for Children: about 38,000 sites, each required to keep
a continuous digital data logger and a written emergency plan, and each audited. The
steps after an excursion are already written down by
[CDC](https://www.cdc.gov/vaccines/hcp/storage-handling/temp-monitoring.html); Pinguin
runs them.

**First pilot: Baltimore, 3 to 5 clinic sites, 90 days.** We set up each site's people
ladder, backup storage and repair vendors on the monitor it already has, then run a
Friday-night drill and measure time to owner, accepted repair ETA and receiving site
confirmed.

## Ask Pinguin

<img align="right" src="docs/media/ask-pinguin.png" width="300" alt="The Ask Pinguin chat panel: suggested questions about a fridge that left 2 to 8 °C" />

Health workers can open **Ask Pinguin** on the landing page and talk through the next
step of a cold-chain event: who to call, what to write down, and how to keep the doses
cold. It runs on xAI's Grok through our own Node server, which holds the API key, streams
the reply, and rate-limits each client.

Pinguin in this chat is decision support. It is not a clinician, and it does not decide
whether a dose is still usable.

<br clear="right" />

## What runs today

| Part | Status |
| --- | --- |
| Landing page with the scroll story and the night demo | Built and [live](https://pinguin-j5ou.onrender.com) ([`landing/`](landing/)) |
| Ask Pinguin chat, Node server, xAI Grok streaming | Built, 17 tests ([`server/`](server/)) |
| Design system and brand | Built ([`design-system/`](design-system/), [`brand/`](brand/)) |
| Logger connectors, dispatch, rescue and report drafting | Designed; the night demo uses a sample clinic and sample numbers |

## Run it locally

Node.js 20 or newer.

```bash
cp .env.example .env      # set XAI_API_KEY for the chat
npm start                 # http://localhost:3000
npm test                  # 17 tests, no network calls
```

Without `XAI_API_KEY` the site still loads and the chat says it is not connected.
One-click deploy: [`render.yaml`](render.yaml) (Render → New → Blueprint).

## Repo

| Folder | What lives there |
| --- | --- |
| [`landing/`](landing/) | The landing page and the Ask Pinguin widget |
| [`server/`](server/) | The Node server: static site, `POST /api/chat`, `GET /api/health`, tests |
| [`design-system/`](design-system/) | Tokens, components, logos and the mascot set |
| [`brand/`](brand/) | Brand board, design tokens, the p!nguin wordmark |
| [`docs/media/`](docs/media/) | README images and the demo GIF |

## Team

Built at Grokathon 2026.

| | |
| --- | --- |
| **Samalya Thenuwara** | [@samalyathenuwara](https://github.com/samalyathenuwara) |
| **Jillian Jacobsmeyer** | [@jillianjacobsmeyer](https://github.com/jillianjacobsmeyer) |
| **Ye Yint Phone Pyae** | [@yyppyae](https://github.com/yyppyae) |

## Ask Pinguin: server details

The widget posts to `POST /api/chat`. The server calls the xAI Chat Completions API and streams the reply back; the API key stays in the server environment. `npm start` reads `.env` from the project root, and a variable already set in the environment wins over the file. Without `XAI_API_KEY`, `GET /api/health` reports `"configured": false` and a chat message returns HTTP 503 with `code: "not_configured"`. `npm test` covers validation, streaming, the missing-key path and the static pages, and does not call xAI.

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

[MIT](LICENSE)
