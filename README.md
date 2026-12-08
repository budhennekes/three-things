# Three Things

**Three things. Not everything.**

A calm, keyboard-first macOS desktop app for choosing the three priorities that matter today, this week, and this month—with separate **Personal** and **Work** spaces, a continuous **notes** page, a quiet **Past** history drawer, a floating **Mini** bar/card, and a **macOS Menu Bar** quick view (`⌘⇧3`).

Everything stays **local on your Mac**—no accounts, no cloud sync, no subscriptions, no tracking.

## Download for Mac (Apple Silicon)

1. Go to the [latest Release](https://github.com/budhennekes/three-things/releases/latest) and download **`ThreeThings-1.0.0-preview.1-mac-arm64.zip`**.
2. Unzip it and drag **`Three Things.app`** into your **Applications** folder.
3. **First time opening (unsigned preview build):** macOS may say Apple cannot verify the developer. Right-click **`Three Things.app`** → click **Open** → click **Open** again. *(On macOS Sequoia, if it blocks the first launch, go to **System Settings → Privacy & Security** and click **Open Anyway**.)*

## Highlights

- **Three priorities per horizon:** `today.`, `this week.`, `this month.`, plus one continuous freeform `notes` page. Every new day starts blank; past days stay preserved.
- **Personal & Work spaces:** Independent sets of three priorities with a smooth keyboard switch (`⌘1` / `⌘2`).
- **15 curated backgrounds:** 8 photographs (including **Horizon**, **Dunes**, **Pasture**, **Highland**, **Beacon**, **Ripples**, **Pine Quiet**, and **Cobalt Glow**), 3 daylight paintings (**Summer Meadow**, **Coastal Terrace**, **Quiet Lake**), and 4 tactile solids (**Graphite**, **Paper**, **Sage**, **Sky**).
- **Floating Mini mode (`⌘M`):** Auto-floats Always on Top as either a slim horizontal ribbon bar or a compact corner card, inline editable.
- **macOS Menu Bar popover (`⌘⇧3`):** Check off or jot down today's three from anywhere on your Mac, with a live `1/3` / `✓` indicator in the menu bar.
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
