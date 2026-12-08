# Three Things

**Three things. Not everything.**

A calm, keyboard-first macOS desktop app for choosing the three priorities that matter today, this week, and this month—with separate **Personal** and **Work** spaces, continuous **notes**, a quiet **Past** history drawer, a floating **Mini** bar/card, and a **macOS Menu Bar** quick view (`⌘⇧3`).

Everything stays **local on your Mac**—no accounts, no cloud sync, no subscriptions, no tracking.

<p align="center">
  <img src="screenshots/horizon-main.png" alt="Three Things main screen on Horizon background" width="760" />
</p>

## Download for Mac (Apple Silicon)

**[Download Three Things 1.0.0 Preview 1 (.zip)](https://github.com/budhennekes/three-things/releases/download/v1.0.0-preview.1/ThreeThings-1.0.0-preview.1-mac-arm64.zip)** · [View all releases](https://github.com/budhennekes/three-things/releases/latest)

1. Download and unzip **`ThreeThings-1.0.0-preview.1-mac-arm64.zip`**.
2. Drag **`Three Things.app`** into your **Applications** folder.
3. **First time opening (unsigned preview build):** macOS may say Apple cannot verify the developer. Right-click **`Three Things.app`** → click **Open** → click **Open** again. *(On macOS Sequoia, if it blocks the first launch, go to **System Settings → Privacy & Security**, scroll down, and click **Open Anyway**.)*

## A look inside

| Daylight Paintings (Summer Meadow) | Ambient Light (Cobalt Glow) |
| :---: | :---: |
| <img src="screenshots/summer-meadow.png" alt="Three Things on Summer Meadow daylight painting" width="400" /> | <img src="screenshots/cobalt-glow.png" alt="Three Things on Cobalt Glow ambient light" width="400" /> |

| Quiet Past History & 14-Day Rhythm (`⌘H`) | Completion Ritual ("Well done.") |
| :---: | :---: |
| <img src="screenshots/past-history.png" alt="Past drawer with 14-day three-bar rhythm" width="400" /> | <img src="screenshots/completed-ritual.png" alt="All three completed with gouache painting" width="400" /> |

<p align="center">
  <img src="screenshots/menubar-popover.png" alt="Three Things macOS Menu Bar quick popover" width="340" /><br />
  <sub><strong>Menu Bar quick view (<code>⌘⇧3</code>)</strong> — check off or jot down today's three from any app.</sub>
</p>

## Highlights

- **Three priorities per horizon:** `today.`, `this week.`, `this month.`, plus one continuous freeform `notes` page. Every new day starts blank; past days stay preserved.
- **Personal & Work spaces:** Independent sets of three priorities with a smooth keyboard switch (`⌘1` / `⌘2`).
- **15 curated backgrounds:** 8 photographs (**Horizon**, **Dunes**, **Pasture**, **Highland**, **Beacon**, **Ripples**, **Pine Quiet**, **Cobalt Glow**), 3 daylight paintings (**Summer Meadow**, **Coastal Terrace**, **Quiet Lake**), and 4 tactile solids (**Graphite**, **Paper**, **Sage**, **Sky**).
- **Floating Mini mode (`⌘M`):** Auto-floats Always on Top as either a slim horizontal ribbon bar or a compact corner card, inline editable.
- **macOS Menu Bar popover (`⌘⇧3`):** Check off or jot down today's three from anywhere on your Mac, with a live `1/3` / `✓` counter in the menu bar.
- **Quiet Past drawer (`⌘H`):** 14-day Three-Bar Rhythm strip and searchable saved history—no streaks, no scores.
- **Safe local backups:** Atomic JSON writes on disk plus one-click Backup, non-overwriting Restore, and privacy-bounded Share / export.

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `⌘K` | Command menu (jump anywhere) |
| `⌘⇧3` | Toggle Menu Bar quick popover from any app |
| `⌘1` / `⌘2` | Switch Personal / Work |
| `⌘⇧F` | Focus mode (single priority) |
| `⌘M` | Toggle floating Mini bar / corner card |
| `⌘H` | Open Past history drawer |
| `⌘[` / `⌘]` | Previous / next day, week, or month |
| `⌘T` | Back to today |
| `⌘⇧T` | Toggle Always on Top |
| `⌘Enter` | Mark focused priority complete |
| `⌥↑` / `⌥↓` | Reorder priority |
| `Esc` | Expand from Mini / Focus or close dialogs |

## Run from source

```bash
npm install
npm start
```

### Build Mac release zip

```bash
npm run lint
npm test
npm run package:mac
```

## License

MIT
