const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('threeThingsBridge', {
  isElectron: true,
  platform: process.platform,
  loadStore: () => ipcRenderer.invoke('store:load'),
  saveStore: (store) => ipcRenderer.invoke('store:save', store),
  setViewMode: (mode, miniLayout, miniSurface) =>
    ipcRenderer.invoke('window:set-view-mode', mode, miniLayout, miniSurface),
  setMiniSurface: (surface) => ipcRenderer.invoke('window:set-mini-surface', surface),
  setAlwaysOnTop: (enabled) => ipcRenderer.invoke('window:set-always-on-top', enabled),
  getAlwaysOnTop: () => ipcRenderer.invoke('window:get-always-on-top'),
  getLoginItem: () => ipcRenderer.invoke('app:get-login-item'),
  setLoginItem: (enabled) => ipcRenderer.invoke('app:set-login-item', enabled),
  saveTextFile: (defaultFilename, content) =>
    ipcRenderer.invoke('file:save-text', { defaultFilename, content }),
  shareText: (text) => ipcRenderer.invoke('share:text', text),
  getDataPath: () => ipcRenderer.invoke('store:data-path'),
  openMainWindow: (mode) => ipcRenderer.invoke('window:open-main', mode),
  hidePopover: () => ipcRenderer.invoke('popover:hide'),
  quitApp: () => ipcRenderer.invoke('app:quit'),
  onStoreUpdated: (listener) => {
    const handler = (_event, store) => listener(store);
    ipcRenderer.on('store:updated', handler);
    return () => ipcRenderer.removeListener('store:updated', handler);
  },
  onMenuCommand: (listener) => {
    const handler = (_event, command) => listener(command);
    ipcRenderer.on('menu:command', handler);
    return () => ipcRenderer.removeListener('menu:command', handler);
  },
});
