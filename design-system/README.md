# Pinguin design system

Pinguin turns a vaccine fridge failure into a coordinated rescue: it hears the alarm from a clinic's existing monitor, dispatches help and moves the doses. Source of truth for this system: **Ye Yint's brand board** (`brand-board.html` and `design-tokens.css`, Dec 5 2026). Where anything here disagrees with the board, the board wins.

The identity pairs a calm, cool aurora palette with one unmistakable alert mark: the teal exclamation point in the wordmark.

## Name and wordmark

- The company, product and penguin assistant are all **Pinguin** in running text.
- The **logo** is the wordmark **p!nguin**: lowercase Nunito 900 (the only place Nunito is used) with the "!" in `aurora-teal` (mint `#9bf0d0` on dark). The "!" lives in the logo and in the penguin's alert bubble only.
- Logo files: `Logos/pinguin-wordmark.svg` (ink on light) and `Logos/pinguin-aurora.svg` (on a polar sky with aurora bands). Both set the word as live text in Nunito, so outline them before print.
- Directions on the board: rounded primary on frost, teal signal on white, night shift (white with mint "!") on deep blue.

## Principles (from the board)

- **Action before analytics.** Lead with the next step and who owns it; put telemetry behind the action.
- **Urgency with composure.** Warm alert accents sparingly against cool blue surfaces, never the whole interface.
- **Care through clarity.** Calm, legible, focused on the rescue action.
- Promise line: Detect · dispatch · transfer · within 60 minutes.

## Colour: aurora template

| Token | Hex | Role |
| --- | --- | --- |
| `polar-night` | #0B2235 | Anchor ground: dark nav, hero, timers |
| `primary` | #276B89 | Glacial blue: main buttons, links |
| `ice-glow` | #74C8DF | Lines and fills on dark, safe band |
| `aurora-teal` | #24B99F | The "!" signal, secondary fills |
| `boreal-green` | #8FE4BD | Aurora gradients, resolved on dark |
| `snow-mist` | #E1F5F1 | Soft fills, secondary button |
| `alert` | #BD5269 | Critical text and dots |
| `alert-amber` | #FFBD73 | Warm urgent accent, reserved |

Neutrals: `page` #F2F8F8, `surface` white, `ink` #102B3B, `ink-muted` #607B88, `line` #D7E9EB. Teal is never small text on light (2.5:1). `ink-muted` is 4.48:1 on white and 4.17:1 on page: keep it to 15px+ on page or put it on surface.

Aurora gradient: polar sky `#071b30 → #153b52 → #102b3b`, with soft bands of `#24b99f`, `#37d4a4`, `#74c8df`, `#8fe4bd`.

## Type

- **Instrument Sans** for everything in the interface: display headlines (600, tight tracking), titles, body, buttons and labels. No serif.
- **DM Mono** for operational data: times, countdowns, temperatures, route IDs and small uppercase system labels.
- **Nunito 900 is for the p!nguin wordmark only.** Never use it for UI text.

## Shape and space

Radius: `radius-control` 10px (buttons, inputs), `radius-card` 18px, `radius-pill`. Spacing: 4 / 8 / 12 / 16 / 24 / 32.

## Pinguin, the penguin assistant

Website icons are a flat, minimal penguin in four moods: resting, alert, thinking, and happy (`Mascot/pinguin-resting.svg`, `pinguin-alert.svg`, `pinguin-thinking.svg`, `pinguin-happy.svg`). One solid ink silhouette with a white heart-shaped face, white belly, dot eyes and a small ink beak. The teal "!" appears only on alert.

The speech-bubble portraits put the same flat penguin in a round frame: snow mist for calm, soft alert pink for ping, snow mist with a green check for resolved. The alert bubble is the teal "!" from the wordmark.

| State | Asset | When |
| --- | --- | --- |
| Calm | `Mascot/pinguin-calm.svg` | All units in range |
| Ping | `Mascot/pinguin-ping.svg` | Predicted or live excursion |
| Resolved | `Mascot/pinguin-resolved.svg` | Doses safe |

Speaks in first person, briefly; one per view; never makes the clinical call on dose usability.

## Components

Plain HTML + `components/bundle.css` (classes `pg-`): Wordmark, Button, StatusPill, Card (rescue alert), RescueTimer, Kpi, EventLog, Pinguin.
