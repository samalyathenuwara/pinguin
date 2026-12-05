# Pinguin

**Landing page:** [`landing/index.html`](landing/index.html). To view it in a browser, download the file and open it. A one-click live link goes here once GitHub Pages is on.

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

- [`landing/`](landing/): the landing page (single `index.html`, open in a browser)
- [`design-system/`](design-system/): tokens, components and brand assets
- [`brand/`](brand/): the brand board, design tokens and p!nguin wordmark

## License

MIT
