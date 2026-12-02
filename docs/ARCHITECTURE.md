# Architecture

How IQC Station is put together, and why.

## Overview

IQC Station is a **pack of single-file apps** that share one CSV format. An inspector
logs units on the floor; the resulting CSV flows into the dashboard, the editor and
the template builder without any database or server in between.

```
Template Builder ──▶ presets (.json) ──▶ Line Tracker ──▶ session (.csv) ──┬──▶ Admin Dashboard
                                                                           ├──▶ CSV Component Editor
                                                                           └──▶ IQC Report (paste → Sheets)
```

## Design decisions

| Decision | Choice | Reason |
|---|---|---|
| App format | Single HTML file | Portable, no build step, runs offline |
| UI layer | Vanilla JS, or inline React via Babel | Zero install; opens from a file:// URL |
| Styling | Inline CSS variables | Self-contained; light/dark via `prefers-color-scheme` |
| Data exchange | One CSV format | Output of one app is input to the next |
| Local persistence | `localStorage` (browser) / `data.json` via IPC (Electron) | No backend needed |
| Desktop packaging | Electron + electron-builder | Cross-platform installer, native file dialogs |

## Storage model

**Browser:** state lives in `localStorage`. Keys in use include
`iqc_line_templates` (Template Builder) and per-app checkpoint/preset keys.

**Electron:** the renderer has no Node access (`nodeIntegration: false`,
`contextIsolation: true`). The page talks to the main process over IPC, exposed as
`window.IQC` by `preload.js`:

```
app.html (renderer)
  └─ window.IQC.save(data)          ← exposed by preload.js
       └─ ipcRenderer.invoke('iqc-save', data)
            └─ ipcMain.handle('iqc-save', …)   ← main.js
                 └─ fs.writeFileSync(dataFile)
```

Writable paths always come from `app.getPath('userData')` in the **main** process —
`__dirname` in a packaged app resolves inside the read-only `.asar` archive.

## The shared CSV format

See `CLAUDE.md` for the exact header, component-cell and summary-block spec. Key
gotcha: the date is written `dd-MM-yyyy`, which must be normalised to ISO before
any `new Date(...)` call or the dashboard's trend charts silently render empty.

## The apps

### Line Tracker (`apps/line-tracker.html`)
Real-time floor logger. One operator logs units with the keyboard (Enter = pass,
F = fail with reason buttons, S = switch component, P = pause, Backspace = undo).
Auto-saves a checkpoint to `localStorage` on every unit, so a tab/browser/computer
crash never loses a session; a saved CSV can also be dropped back in to resume on
another computer. Exports the shared CSV on session end.

### Admin Dashboard (`apps/admin-dashboard.html`)
Drop in one or more Line Tracker CSVs to get analytics: pass-rate and throughput
trends, per-component and per-inspector views, a defect heatmap, a peer-comparison
performance view (component-aware — pass rate reflects incoming batch quality, not
just inspector skill), and a day planner that assigns components to available
inspectors with casual target cards and a printable checklist.

Outlier handling: per-component 5th-percentile gap floor + IQR upper fence, so a
long break or a bathroom trip doesn't distort the units-per-hour figures.

### CSV Component Editor (`apps/csv-component-editor.html`)
Drop a session CSV to group it by component for cleanup: rename a part code or name,
rename or delete a defect reason across all matching rows, review per-component
timing stats. Re-exports in the same CSV format.

### Template Builder (`apps/template-builder.html`)
Build and manage failure-reason templates (presets) that the Line Tracker loads, so
inspectors tap a consistent set of reasons instead of free-typing. Exports the
`iqc_presets` JSON format.

## Privacy & compliance notes

- Inspector identifiers in stored data are **pseudonymous, not anonymous** — a name
  or initials can re-identify a person, so the data is treated as personal data.
- Real inspection CSVs, exports and backups are **gitignored** and never committed.
- Performance views use **soft, peer-comparison language** and flag that a below-team
  result may reflect the batch or component assigned, not the inspector.

## Extending

The repo is structured so a fifth app drops in without touching the others, as long
as it reads/writes the shared CSV format. A 3D room-visualisation app (shelves,
benches, office assets, inventory stock-check) belongs in a `room/` folder on the
same contract.
