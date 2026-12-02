# CLAUDE.md — working context for AI assistants

Context for Claude Code (or any AI pair-programmer) working in this repo.

## What this is

**IQC Station** — a set of browser-based tools for an **Incoming Quality Control**
inspection station. Inspectors log pass/fail results unit-by-unit during incoming
inspection; the tools turn those logs into reports, analytics and a day plan.

Everything is **plain HTML + vanilla JS (or inline React via Babel) + inline CSS**.
No build step, no bundler, no server. Each file in `apps/` opens standalone in any
modern browser. `desktop/` is an optional Electron wrapper for one of them.

## Repo layout

```
apps/                     Single-file browser apps (open directly)
  line-tracker.html         Real-time floor inspection logger
  admin-dashboard.html      Analytics dashboard (drop in Line Tracker CSVs)
  csv-component-editor.html Clean / edit a saved session CSV
  template-builder.html     Build failure-reason templates for the Line Tracker
desktop/                  Electron wrapper (main.js, preload.js, package.json)
samples/sample_session.csv  Synthetic data in the shared CSV format
docs/ARCHITECTURE.md      Design decisions, storage model, CSV contract
```

## The shared CSV format (the contract between all apps)

All apps read/write the same CSV so output from one is input to another:

- **Header:** `Unit #,Local Time,Component,Result,Fail Reason,Gap (s),Gap (ms),Fail Detect (s),Notes`
- **Component cell:** `[code] name` — code is the first token.
- **Summary block** below the log rows (key,value): `Tester`, `Date` (written `dd-MM-yyyy`),
  `Total`, `Passed`, `Failed`, per-reason fail counts, `Avg gap (ms)`, `Units per hour`,
  `Fastest (ms)`, `Slowest (ms)`, `Avg fail detect (ms)`, `Gaps over 10 min (excluded)`.
- **Filename:** `[CompCode] [Tester] [ddmmyy].csv`

## Conventions & guardrails

- **No external deps** except fonts and (for React apps) React/Babel from a CDN.
  Keep each app self-contained.
- **Date parsing:** the CSV date is `dd-MM-yyyy`. `new Date("24-06-2026")` is invalid —
  convert to ISO before constructing a `Date`, or trend charts render empty.
- **Escaping:** HTML-escape any user string rendered into markup; prefix CSV cells
  starting with `= + - @` (and tab/CR) with `'` to prevent formula injection.
- **Privacy:** results are pseudonymous, not anonymous. Don't label stored inspector
  identifiers as "anonymous". Keep real inspection data out of git (see `.gitignore`).
- **Don't break working features.** Prefer small, surgical edits. After a change,
  syntax-check the extracted `<script>` and confirm existing functions still exist.

## Running

- Browser: open any file in `apps/` directly.
- Desktop: `cd desktop && npm install && npm start` (or `npm run build-win`).
