const {
  app,
  BrowserWindow,
  Menu,
  ShareMenu,
  Tray,
  dialog,
  globalShortcut,
  ipcMain,
  nativeImage,
  powerMonitor,
  screen,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');

// Store data in standard macOS Application Support/Three Things (uses three-things-data.json, separate from legacy files)
const customDataDir =
  process.env.THREE_THINGS_DATA_DIR ||
  path.join(app.getPath('appData'), 'Three Things');
fs.mkdirSync(customDataDir, { recursive: true });
app.setPath('userData', customDataDir);

const DATA_FILE = path.join(customDataDir, 'three-things-data.json');
const BACKUP_FILE = path.join(customDataDir, 'three-things-data.bak.json');
const BOUNDS_FILE = path.join(customDataDir, 'window-state.json');
const MINI_BOUNDS_FILE = path.join(customDataDir, 'mini-window-state.json');

let mainWindow = null;
let miniWindow = null;
let popoverWindow = null;
let tray = null;
let lastPopoverBlurAt = 0;
let isQuitting = false;
let currentMode = 'all';
let currentMiniLayout = 'bar';
let currentMiniSurface = 'glass';
let savedNormalBounds = null;
let savedMiniPositions = {};
let writeQueue = Promise.resolve();
let trayRefreshInterval = null;

function atomicWriteJson(filePath, payload, backupPath) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  const data = JSON.stringify(payload, null, 2) + '\n';
  fs.writeFileSync(tmpPath, data, 'utf8');
  if (backupPath && fs.existsSync(filePath)) {
    try {
      fs.copyFileSync(filePath, backupPath);
    } catch {
      // Keep write resilient even if backup copy fails
    }
  }
  fs.renameSync(tmpPath, filePath);
}

function readJsonSafe(filePath, fallbackPath) {
  for (const candidate of [filePath, fallbackPath]) {
    if (!candidate || !fs.existsSync(candidate)) continue;
    try {
      return JSON.parse(fs.readFileSync(candidate, 'utf8'));
    } catch {
      // Fall through to backup
    }
  }
  return null;
}

function clampBoundsToWorkArea(bounds) {
  const display = screen.getDisplayMatching(bounds);
  const area = display.workArea;
  const width = Math.min(Math.max(bounds.width, 360), area.width);
  const height = Math.min(Math.max(bounds.height, 300), area.height);
  const x = Math.min(Math.max(bounds.x, area.x), area.x + area.width - width);
  const y = Math.min(Math.max(bounds.y, area.y), area.y + area.height - height);
  return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
}

function loadWindowBounds() {
  const saved = readJsonSafe(BOUNDS_FILE);
  if (saved && typeof saved.width === 'number' && typeof saved.height === 'number') {
    return clampBoundsToWorkArea(saved);
  }
  const area = screen.getPrimaryDisplay().workArea;
  const width = Math.min(820, area.width - 80);
  const height = Math.min(680, area.height - 80);
  return {
    x: Math.round(area.x + (area.width - width) / 2),
    y: Math.round(area.y + (area.height - height) / 2),
    width,
    height,
  };
}

function saveWindowBounds(bounds) {
  try {
    atomicWriteJson(BOUNDS_FILE, bounds);
  } catch {
    // Non-fatal
  }
}

function sendMenuCommand(command) {
  if (command === 'view-mini') {
    applyViewModeGeometry('mini', currentMiniLayout, currentMiniSurface);
    return;
  }
  if (command === 'view-all' || command === 'view-focus') {
    applyViewModeGeometry(command === 'view-focus' ? 'focus' : 'all');
  }
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (miniWindow && !miniWindow.isDestroyed() && miniWindow.isVisible()) {
    miniWindow.hide();
  }
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
  mainWindow.webContents.send('menu:command', command);
}

function saveMiniPosition(layout, bounds) {
  savedMiniPositions[layout] = { x: bounds.x, y: bounds.y, width: bounds.width };
  try {
    atomicWriteJson(MINI_BOUNDS_FILE, savedMiniPositions);
  } catch {
    // Non-fatal
  }
}

function applyMiniVibrancy(surface) {
  currentMiniSurface = surface === 'scene' ? 'scene' : 'glass';
  if (!miniWindow || miniWindow.isDestroyed() || process.platform !== 'darwin') return;
  try {
    miniWindow.setVibrancy(currentMiniSurface === 'glass' ? 'hud' : null);
  } catch {
    // Non-fatal on older macOS builds
  }
}

function computeMiniBounds(targetLayout) {
  const base = savedNormalBounds || (mainWindow && !mainWindow.isDestroyed() ? mainWindow.getBounds() : loadWindowBounds());
  const display = screen.getDisplayMatching(base);
  const area = display.workArea;
  const remembered = savedMiniPositions[targetLayout];

  if (targetLayout === 'card') {
    const width = 348;
    const height = 216;
    const x =
      typeof remembered?.x === 'number'
        ? Math.min(Math.max(remembered.x, area.x + 12), area.x + area.width - width - 12)
        : area.x + area.width - width - 24;
    const y =
      typeof remembered?.y === 'number'
        ? Math.min(Math.max(remembered.y, area.y + 12), area.y + area.height - height - 12)
        : area.y + 24;
    return { x: Math.round(x), y: Math.round(y), width, height, minW: 310, minH: 196, maxW: 440, maxH: 272 };
  }

  const width =
    typeof remembered?.width === 'number'
      ? Math.min(Math.max(remembered.width, 520), Math.min(940, area.width - 32))
      : Math.min(Math.max(base.width, 660), Math.min(760, area.width - 40));
  const height = 88;
  const x =
    typeof remembered?.x === 'number'
      ? Math.min(Math.max(remembered.x, area.x + 12), area.x + area.width - width - 12)
      : Math.round(area.x + (area.width - width) / 2);
  const y =
    typeof remembered?.y === 'number'
      ? Math.min(Math.max(remembered.y, area.y + 12), area.y + area.height - height - 12)
      : area.y + 20;
  return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height, minW: 480, minH: 82, maxW: 1200, maxH: 112 };
}

function ensureMiniWindow(targetLayout = currentMiniLayout, targetSurface = currentMiniSurface) {
  if (miniWindow && !miniWindow.isDestroyed()) return miniWindow;

  const dims = computeMiniBounds(targetLayout);
  const isMac = process.platform === 'darwin';

  miniWindow = new BrowserWindow({
    x: dims.x,
    y: dims.y,
    width: dims.width,
    height: dims.height,
    minWidth: dims.minW,
    minHeight: dims.minH,
    maxWidth: dims.maxW,
    maxHeight: dims.maxH,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    vibrancy: isMac && targetSurface === 'glass' ? 'hud' : undefined,
    visualEffectState: isMac ? 'active' : undefined,
    roundedCorners: true,
    hasShadow: true,
    alwaysOnTop: true,
    fullscreenable: false,
    maximizable: false,
    minimizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  miniWindow.setAlwaysOnTop(true, 'floating');

  if (process.env.VITE_DEV_URL) {
    miniWindow.loadURL(`${process.env.VITE_DEV_URL}?mini=1`);
  } else {
    miniWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'), {
      query: { mini: '1' },
    });
  }

  const persistMini = () => {
    if (!miniWindow || miniWindow.isDestroyed() || !miniWindow.isVisible()) return;
    saveMiniPosition(currentMiniLayout, miniWindow.getBounds());
  };
  miniWindow.on('moved', persistMini);
  miniWindow.on('resized', persistMini);

  miniWindow.on('close', (e) => {
    if (isQuitting) return;
    e.preventDefault();
    miniWindow.hide();
    currentMode = 'all';
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('menu:command', 'view-all');
      mainWindow.show();
      mainWindow.focus();
    }
  });

  return miniWindow;
}

function applyViewModeGeometry(mode, miniLayout = currentMiniLayout, miniSurface = currentMiniSurface) {
  const targetLayout = miniLayout === 'card' ? 'card' : 'bar';
  const targetSurface = miniSurface === 'scene' ? 'scene' : 'glass';

  if (mode === 'mini') {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isFullScreen()) {
        mainWindow.setFullScreen(false);
      }
      if (mainWindow.isVisible()) {
        savedNormalBounds = mainWindow.getBounds();
        saveWindowBounds(savedNormalBounds);
        mainWindow.hide();
      }
    }

    const wasOpen = Boolean(miniWindow && !miniWindow.isDestroyed() && miniWindow.isVisible());
    if (wasOpen && targetLayout !== currentMiniLayout) {
      saveMiniPosition(currentMiniLayout, miniWindow.getBounds());
    }

    const win = ensureMiniWindow(targetLayout, targetSurface);
    currentMiniLayout = targetLayout;
    applyMiniVibrancy(targetSurface);

    const dims = computeMiniBounds(targetLayout);
    win.setMinimumSize(dims.minW, dims.minH);
    win.setMaximumSize(dims.maxW, dims.maxH);
    win.setBounds({ x: dims.x, y: dims.y, width: dims.width, height: dims.height }, false);
    if (process.env.THREE_THINGS_HIDDEN !== '1') {
      win.show();
      win.focus();
    }
    currentMode = 'mini';
    return;
  }

  // Returning to 'all' or 'focus'
  if (miniWindow && !miniWindow.isDestroyed() && miniWindow.isVisible()) {
    saveMiniPosition(currentMiniLayout, miniWindow.getBounds());
    miniWindow.hide();
  }

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setMaximumSize(0, 0);
    mainWindow.setMinimumSize(360, mode === 'focus' ? 420 : 300);
    if (currentMode === 'mini' && savedNormalBounds) {
      mainWindow.setBounds(clampBoundsToWorkArea(savedNormalBounds), false);
    }
    if (process.env.THREE_THINGS_HIDDEN !== '1') {
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  }
  currentMode = mode;
}

function buildAppMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              { label: 'Settings…', accelerator: 'CmdOrCtrl+,', click: () => sendMenuCommand('open-settings') },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: 'File',
      submenu: [
        { label: 'Command Menu…', accelerator: 'CmdOrCtrl+K', click: () => sendMenuCommand('command-palette') },
        { label: 'Share / Export These Three…', accelerator: 'CmdOrCtrl+Shift+S', click: () => sendMenuCommand('open-share') },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { label: 'All Three', click: () => sendMenuCommand('view-all') },
        { label: 'Focus Mode', accelerator: 'CmdOrCtrl+Shift+F', click: () => sendMenuCommand('view-focus') },
        { label: 'Mini HUD', accelerator: 'CmdOrCtrl+M', click: () => sendMenuCommand('view-mini') },
        { type: 'separator' },
        { label: 'Background…', click: () => sendMenuCommand('open-backgrounds') },
        { label: 'Toggle Always on Top', accelerator: 'CmdOrCtrl+Shift+T', click: () => sendMenuCommand('toggle-pin') },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Replay Welcome', click: () => sendMenuCommand('replay-intro') },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function getLocalTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function updateTrayTitleFromStore(storeData) {
  if (!tray || process.platform !== 'darwin' || !storeData || typeof storeData !== 'object') return;
  try {
    const space = storeData.activeSpace === 'work' ? 'work' : 'personal';
    const key = `${space}:today:${getLocalTodayKey()}`;
    const items = storeData.lists && Array.isArray(storeData.lists[key]) ? storeData.lists[key] : [];
    const filled = items.filter((i) => i && typeof i.text === 'string' && i.text.trim().length > 0).length;
    const completed = items.filter(
      (i) => i && typeof i.text === 'string' && i.text.trim().length > 0 && i.done
    ).length;
    if (filled === 0) {
      tray.setTitle('');
    } else if (filled === 3 && completed === 3) {
      tray.setTitle(' ✓', { fontType: 'monospacedDigit' });
    } else {
      tray.setTitle(` ${completed}/${filled}`, { fontType: 'monospacedDigit' });
    }
  } catch {
    tray.setTitle('');
  }
}

function ensurePopoverWindow() {
  if (popoverWindow && !popoverWindow.isDestroyed()) return popoverWindow;
  popoverWindow = new BrowserWindow({
    width: 344,
    height: 274,
    show: false,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: true,
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.platform === 'darwin') {
    popoverWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  }

  if (process.env.VITE_DEV_URL) {
    popoverWindow.loadURL(`${process.env.VITE_DEV_URL}?popover=1`);
  } else {
    popoverWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'), {
      query: { popover: '1' },
    });
  }

  popoverWindow.on('blur', () => {
    lastPopoverBlurAt = Date.now();
    if (popoverWindow && !popoverWindow.isDestroyed()) {
      popoverWindow.hide();
    }
  });

  return popoverWindow;
}

function togglePopover() {
  const win = ensurePopoverWindow();
  if (win.isVisible()) {
    win.hide();
    return;
  }
  if (Date.now() - lastPopoverBlurAt < 180) {
    return;
  }

  const popWidth = 344;
  const popHeight = 274;
  const trayBounds = tray ? tray.getBounds() : null;
  const display = trayBounds
    ? screen.getDisplayNearestPoint({ x: trayBounds.x, y: trayBounds.y })
    : screen.getPrimaryDisplay();
  const area = display.workArea;

  const rawX = trayBounds
    ? Math.round(trayBounds.x + trayBounds.width / 2 - popWidth / 2)
    : Math.round(area.x + area.width - popWidth - 16);
  const x = Math.min(Math.max(rawX, area.x + 8), area.x + area.width - popWidth - 8);
  const y = trayBounds ? Math.round(trayBounds.y + trayBounds.height + 6) : area.y + 8;

  win.setPosition(x, y, false);
  win.show();
  win.focus();
}

function buildTray() {
  if (process.platform !== 'darwin') return;
  const iconPath = path.join(__dirname, 'MenuTemplate.png');
  if (!fs.existsSync(iconPath)) return;
  const img = nativeImage.createFromPath(iconPath);
  img.setTemplateImage(true);
  tray = new Tray(img);
  tray.setToolTip('Three Things (⌘⇧3)');
  updateTrayTitleFromStore(readJsonSafe(DATA_FILE, BACKUP_FILE));

  tray.on('click', () => togglePopover());
  tray.on('right-click', () => {
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Quick Menu Bar View (⌘⇧3)', click: () => togglePopover() },
      { label: 'Open Full Window', click: () => sendMenuCommand('view-all') },
      { label: 'Open Glass Mini HUD (⌘M)', click: () => sendMenuCommand('view-mini') },
      { type: 'separator' },
      { label: 'Focus Mode', click: () => sendMenuCommand('view-focus') },
      { type: 'separator' },
      { label: 'Quit Three Things', click: () => { isQuitting = true; app.quit(); } },
    ]);
    tray.popUpContextMenu(contextMenu);
  });
}

function createWindow() {
  const initialBounds = loadWindowBounds();
  savedNormalBounds = initialBounds;

  const savedStore = readJsonSafe(DATA_FILE, BACKUP_FILE);
  if (savedStore?.appearance?.miniLayout === 'card') currentMiniLayout = 'card';
  if (savedStore?.appearance?.miniSurface === 'scene') currentMiniSurface = 'scene';

  mainWindow = new BrowserWindow({
    ...initialBounds,
    minWidth: 360,
    minHeight: 300,
    show: false,
    backgroundColor: '#192836',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 16, y: 15 },
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.env.VITE_DEV_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    if (process.env.THREE_THINGS_HIDDEN === '1') return;
    const loginSettings =
      process.platform === 'darwin' ? app.getLoginItemSettings() : { wasOpenedAsHidden: false };
    if (loginSettings.wasOpenedAsHidden) return;
    mainWindow.show();
  });

  const savedMinis = readJsonSafe(MINI_BOUNDS_FILE);
  if (savedMinis && typeof savedMinis === 'object') {
    savedMiniPositions = savedMinis;
  }

  const persistWindowGeometry = () => {
    if (!mainWindow || mainWindow.isDestroyed() || mainWindow.isFullScreen() || !mainWindow.isVisible()) return;
    savedNormalBounds = mainWindow.getBounds();
    saveWindowBounds(savedNormalBounds);
  };

  mainWindow.on('resized', persistWindowGeometry);
  mainWindow.on('moved', persistWindowGeometry);

  // Native macOS red-close hides instead of quitting, exiting full screen safely first
  mainWindow.on('close', (e) => {
    if (isQuitting || process.platform !== 'darwin') return;
    e.preventDefault();
    if (mainWindow.isFullScreen()) {
      mainWindow.once('leave-full-screen', () => {
        if (!isQuitting && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.hide();
        }
      });
      mainWindow.setFullScreen(false);
    } else {
      mainWindow.hide();
    }
  });
}

// IPC handlers
ipcMain.handle('store:load', () => readJsonSafe(DATA_FILE, BACKUP_FILE));
ipcMain.handle('store:data-path', () => DATA_FILE);

ipcMain.handle('store:save', (event, storeData) => {
  updateTrayTitleFromStore(storeData);
  // Broadcast live changes across all sibling windows (main <-> mini HUD <-> menu bar popover)
  for (const win of [mainWindow, miniWindow, popoverWindow]) {
    if (win && !win.isDestroyed() && win.webContents.id !== event.sender.id) {
      win.webContents.send('store:updated', storeData);
    }
  }
  const job = writeQueue.then(() => {
    atomicWriteJson(DATA_FILE, storeData, BACKUP_FILE);
    return { ok: true };
  });
  writeQueue = job.catch(() => {});
  return job.catch((err) => ({ ok: false, error: err?.message || 'Write failed' }));
});

ipcMain.handle('window:open-main', (_event, mode) => {
  if (popoverWindow && !popoverWindow.isDestroyed()) {
    popoverWindow.hide();
  }
  if (mode === 'mini') {
    applyViewModeGeometry('mini', currentMiniLayout, currentMiniSurface);
    return;
  }
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
  }
  applyViewModeGeometry(mode === 'focus' ? 'focus' : 'all');
  if (mode === 'focus' || mode === 'all') {
    mainWindow.webContents.send('menu:command', mode === 'focus' ? 'view-focus' : 'view-all');
  }
});

ipcMain.handle('popover:hide', () => {
  if (popoverWindow && !popoverWindow.isDestroyed()) {
    popoverWindow.hide();
  }
});

ipcMain.handle('window:set-view-mode', (_event, mode, miniLayout, miniSurface) => {
  applyViewModeGeometry(mode, miniLayout, miniSurface);
});

ipcMain.handle('window:set-mini-surface', (_event, surface) => {
  applyMiniVibrancy(surface);
});

ipcMain.handle('window:set-always-on-top', (event, enabled) => {
  const target =
    miniWindow && !miniWindow.isDestroyed() && event.sender.id === miniWindow.webContents.id
      ? miniWindow
      : mainWindow;
  if (!target || target.isDestroyed()) return false;
  const flag = Boolean(enabled);
  target.setAlwaysOnTop(flag, flag ? 'floating' : 'normal');
  return target.isAlwaysOnTop();
});

ipcMain.handle('window:get-always-on-top', (event) => {
  const target =
    miniWindow && !miniWindow.isDestroyed() && event.sender.id === miniWindow.webContents.id
      ? miniWindow
      : mainWindow;
  if (!target || target.isDestroyed()) return false;
  return target.isAlwaysOnTop();
});

ipcMain.handle('app:get-login-item', () => {
  if (process.platform !== 'darwin' && process.platform !== 'win32') return false;
  try {
    return Boolean(app.getLoginItemSettings().openAtLogin);
  } catch {
    return false;
  }
});

ipcMain.handle('app:set-login-item', (_event, enabled) => {
  if (process.platform !== 'darwin' && process.platform !== 'win32') return false;
  try {
    const flag = Boolean(enabled);
    app.setLoginItemSettings({ openAtLogin: flag, openAsHidden: flag });
    return Boolean(app.getLoginItemSettings().openAtLogin);
  } catch {
    return false;
  }
});

ipcMain.handle('file:save-text', async (_event, { defaultFilename, content }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultFilename || 'three-things.txt',
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  fs.writeFileSync(filePath, String(content || ''), 'utf8');
  return { ok: true, path: filePath };
});

ipcMain.handle('share:text', (_event, text) => {
  if (process.platform === 'darwin' && ShareMenu) {
    const shareMenu = new ShareMenu({ texts: [String(text || '')] });
    shareMenu.popup({ window: mainWindow });
    return { ok: true };
  }
  return { ok: false };
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (currentMode === 'mini' && miniWindow && !miniWindow.isDestroyed()) {
      miniWindow.show();
      miniWindow.focus();
      return;
    }
    if (!mainWindow) return;
    if (!mainWindow.isVisible()) mainWindow.show();
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    if (process.platform === 'darwin' && app.dock) {
      const dockIcon = path.join(__dirname, 'icon.png');
      if (fs.existsSync(dockIcon)) app.dock.setIcon(dockIcon);
    }
    buildAppMenu();
    buildTray();
    createWindow();
    if (process.platform === 'darwin') {
      ensurePopoverWindow();
      ensureMiniWindow(currentMiniLayout, currentMiniSurface);
      try {
        globalShortcut.register('CommandOrControl+Shift+3', () => togglePopover());
      } catch {
        // Non-fatal if shortcut is already claimed
      }
      // Refresh Menu Bar counter cleanly across midnight & sleep/wake
      trayRefreshInterval = setInterval(() => {
        updateTrayTitleFromStore(readJsonSafe(DATA_FILE, BACKUP_FILE));
      }, 60_000);
      powerMonitor.on('resume', () => {
        updateTrayTitleFromStore(readJsonSafe(DATA_FILE, BACKUP_FILE));
      });
    }
  });

  app.on('will-quit', () => {
    if (trayRefreshInterval) clearInterval(trayRefreshInterval);
    globalShortcut.unregisterAll();
  });

  app.on('before-quit', () => {
    isQuitting = true;
  });

  app.on('activate', () => {
    if (currentMode === 'mini' && miniWindow && !miniWindow.isDestroyed()) {
      miniWindow.show();
      miniWindow.focus();
      return;
    }
    if (!mainWindow || mainWindow.isDestroyed()) {
      createWindow();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
