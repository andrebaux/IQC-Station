# IQC Station

**A zero-install toolkit for an Incoming Quality Control inspection station — log inspections, turn them into analytics, and plan the day, all from single HTML files.**

Built for the real workflow of an electronics IQC bench: an inspector logs incoming
parts pass/fail in real time, and that one CSV flows into a dashboard, a data cleaner,
and a day planner — no server, no database, no install.

> **Privacy note:** All data in this repo is **synthetic**. `samples/sample_session.csv`
> contains made-up parts, suppliers and results in the app's real format. Real
> inspection data, exports and backups are gitignored and never committed.

## Problem & purpose

Incoming quality control on a factory floor is often run on paper or a shared
spreadsheet: slow to fill in, easy to mis-key, and impossible to analyse later.
IQC Station replaces that with a fast keyboard-driven logger and a set of tools that
read each other's output, so an inspection session becomes structured, analysable
data the moment it's logged — while still running fully offline on a locked-down
factory PC.

## Key features

- **Real-time logging** — keyboard-first floor logger (Enter = pass, F = fail with
  reason, undo, pause, component switch). Auto-checkpoints every unit, so a crash or
  a closed browser never loses a session; resume on another PC by re-dropping the CSV.
- **Analytics dashboard** — drop in session CSVs for pass-rate and throughput trends,
  per-component and per-inspector breakdowns, a defect heatmap, a component-aware
  peer-comparison performance view, and a printable day planner.
- **Data cleaning** — rename part codes, consolidate or delete defect reasons across a
  whole session, review per-component timing.
- **Reusable templates** — build consistent failure-reason presets the logger loads.
- **Robust by design** — outlier filtering on timing (percentile floor + IQR), CSV
  formula-injection hardening, HTML-escaping, and pseudonymous (not falsely
  "anonymous") handling of inspector data.

## Architecture at a glance

Plain **HTML + vanilla JS / inline React + inline CSS**. Each app in `apps/` is one
self-contained file that opens from a `file://` URL — no build step. An optional
**Electron** wrapper (`desktop/`) packages the logger as a native Windows/Mac app with
local file storage over a secure IPC bridge (`contextIsolation: true`,
`nodeIntegration: false`). The apps interoperate through one shared CSV format, so the
output of one is the input of the next. Full design notes in
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

```
apps/
  line-tracker.html          Real-time floor inspection logger
  admin-dashboard.html       Analytics + day planner (reads session CSVs)
  csv-component-editor.html  Clean / edit a saved session CSV
  template-builder.html      Build failure-reason templates
desktop/                     Electron wrapper (main.js · preload.js · package.json)
samples/sample_session.csv   Synthetic data in the shared CSV format
docs/ARCHITECTURE.md         Design decisions, storage model, CSV contract
```

### Built with Claude

The apps were designed and iterated with **Claude** (Anthropic) as a pair-programmer —
used for implementation, refactoring, and a structured correctness/privacy review pass
(CSV injection, XSS escaping, date-parsing edge cases, pseudonymisation). The result is
hand-reviewed, dependency-free code.

## Quick start

**Browser (no install):**

1. Open any file in `apps/` directly in a modern browser.
2. In the Admin Dashboard, drop in `samples/sample_session.csv` to see analytics on the
   synthetic data.

**Desktop app:**

```bash
cd desktop
npm install
npm start          # run in dev
npm run build-win  # or build-mac — produces an installer in desktop/dist/
```

**Optional integrations:** copy `.env.example` to `.env` and fill it in. The apps run
fully offline without any of these — they're only for optionally syncing exported CSVs.

## Roadmap

- `room/` — a 3D room-visualisation app (shelves, benches, office assets, inventory
  stock-check with batch tracking) that rides the same CSV/zone contract. Drop-in.
- Supplier scorecards and batch-trend views in the dashboard.

## License

[MIT](LICENSE) — replace the copyright holder with your name.
