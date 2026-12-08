const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('threeThingsBridge', {
  isElectron: true,
  platform: process.platform,
  loadStore: () => ipcRenderer.invoke('store:load'),
  saveStore: (store) => ipcRenderer.invoke('store:save', store),
  setViewMode: (mode, miniLayout) =>
    ipcRenderer.invoke('window:set-view-mode', mode, miniLayout),
  setAlwaysOnTop: (enabled) => ipcRenderer.invoke('window:set-always-on-top', enabled),
  getAlwaysOnTop: () => ipcRenderer.invoke('window:get-always-on-top'),
  saveTextFile: (defaultFilename, content) =>
    ipcRenderer.invoke('file:save-text', { defaultFilename, content }),
  shareText: (text) => ipcRenderer.invoke('share:text', text),
  getDataPath: () => ipcRenderer.invoke('store:data-path'),
  openMainWindow: (mode) => ipcRenderer.invoke('window:open-main', mode),
  hidePopover: () => ipcRenderer.invoke('popover:hide'),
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
