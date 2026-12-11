# In Threes

### Pick three things. Finish them. Close the lid feeling good.

Most task apps turn into a museum of things you meant to do three weeks ago. In Threes gives you three blank lines each morning for **today**, **this week**, and **this month**, plus one continuous **notes** page when you need somewhere to think.

Everything saves locally on your Mac in plain JSON. Free, offline, and no account required.

<p align="center">
  <img src="screenshots/horizon-main.png" alt="In Threes main screen on Horizon background" width="760" />
</p>

## Get it for Mac

**[Download In Threes 1.0.0 Preview 6 (.zip)](https://github.com/budhennekes/three-things/releases/download/v1.0.0-preview.6/InThrees-1.0.0-preview.6-mac-arm64.zip)** · Free · Apple Silicon (M1 or later) · [All releases](https://github.com/budhennekes/three-things/releases/latest)

1. Unzip **`InThrees-1.0.0-preview.6-mac-arm64.zip`** and drag **`In Threes.app`** into **Applications**. *(Upgrading from an earlier Three Things preview? Quit it (`⌘Q`) from your Menu Bar first—In Threes automatically copies your existing tasks and notes over on first launch.)*
2. **First launch:** This preview build is not yet notarized by Apple, so macOS will ask once before opening it. Right-click **`In Threes.app`**, click **Open**, and click **Open** again. *(On macOS Sequoia, open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway**.)*

## Why I built it

I wanted one quiet window for the few things I actually planned to finish today. Every to-do app I tried eventually filled up with overdue red badges, nested projects, and guilt from last Tuesday.

In Threes stays small on purpose. Every morning starts blank. Yesterday stays tucked away in your history instead of staring you down at 9 a.m. You pick three priorities, keep them in view while you work, and when all three are checked off, done actually gets to count.

— Bud

## Built for the way a real day goes

**Two spaces, one keystroke apart.** Keep **Personal** (`⌘1`) and **Work** (`⌘2`) completely separate so grocery runs and quarterly reviews never share a screen.

**Keep your three in sight without another tab.** Tap `⌘M` to switch into a frameless **Frosted Glass Mini HUD** (horizontal ribbon bar or 2-line corner card) that floats over whatever you are working on, with a 1-click toggle between translucent macOS Glass and your backdrop Scene. Or press `⌘⇧3` from any app to drop down the **Menu Bar** quick view and check something off in two seconds.

<p align="center">
  <img src="screenshots/mini-glass-bar.png" alt="In Threes floating Frosted Glass Mini HUD bar" width="620" /><br />
  <sub><strong>Floating Frosted Glass Mini HUD (<code>⌘M</code>)</strong>: native macOS translucency, hover-only controls, and instant Glass / Scene or Bar / Card switching.</sub>
</p>

**A calmer backdrop for the screen you stare at all day.** Switch between 8 full-bleed photographs (including **Horizon** and **Cobalt Glow**), 3 daylight watercolor paintings, and 4 textured solids (**Graphite**, **Paper**, **Sage**, **Sky**). Every image ships inside the app and works offline.

| Daylight paintings (Summer Meadow) | Ambient light (Cobalt Glow) |
| :---: | :---: |
| <img src="screenshots/summer-meadow.png" alt="In Threes on Summer Meadow daylight painting" width="400" /> | <img src="screenshots/cobalt-glow.png" alt="In Threes on Cobalt Glow ambient light" width="400" /> |

**See your rhythm without streaks or guilt.** Open the **Past** drawer (`⌘H`) for your cumulative momentum count, a **14-day or 30-day** three-bar rhythm grid, searchable saved history, and 1-click **Today →** to pull any unfinished item into an open slot today.

**Let finishing feel like finishing.** When all three lines are done, the app marks the moment with one of five rotating painterly vignettes (click the artwork to preview the set) and a quiet completion note. Add *"A little extra"* if you have energy left, or stop right there.

| Past history & 30-day rhythm (`⌘H`) | Completion ritual ("Well done.") |
| :---: | :---: |
| <img src="screenshots/past-history.png" alt="Past drawer with 14-day three-bar rhythm" width="400" /> | <img src="screenshots/completed-ritual.png" alt="All three completed with gouache painting" width="400" /> |

<p align="center">
  <img src="screenshots/menubar-popover.png" alt="In Threes macOS Menu Bar quick popover" width="340" /><br />
  <sub><strong>Menu Bar quick view (<code>⌘⇧3</code>)</strong>: check off or jot down today's three from any app, with a live <code>1/3</code> counter in your menu bar.</sub>
</p>

## Keyboard-first from top to bottom

Open the command menu with `⌘K` to jump anywhere without touching the trackpad, or use the shortcuts directly:

| Shortcut | Action |
|---|---|
| `⌘K` | Open command menu |
| `⌘⇧3` | Toggle Menu Bar quick popover from any app |
| `⌘1` / `⌘2` | Switch between Personal and Work |
| `⌘⇧F` | Focus mode (show a single priority) |
| `⌘M` | Toggle floating Mini bar or corner card |
| `⌘H` | Open Past history drawer |
| `⌘[` / `⌘]` | Step to previous or next day, week, or month |
| `⌘T` | Jump back to today |
| `⌘⇧T` | Keep window Always on Top |
| `⌘0` | Reset window size |
| `⌘Enter` | Mark the focused priority complete |
| `⌥↑` / `⌥↓` | Reorder priorities |
| `Esc` | Expand from Mini or Focus, or close dialogs |

## Your data stays yours

Everything you write saves atomically to a local JSON file on your Mac (`~/Library/Application Support/In Threes/`). Export a backup or restore from a file anytime in Settings, or copy a clean plain-text summary of today's list with the Share preview.

## Run from source

```bash
npm install
npm start
```

Build the Mac release zip locally:

```bash
npm run lint
npm test
npm run package:mac
```

## License

MIT · Made by Bud Hennekes
