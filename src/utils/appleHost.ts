type Handler<T> = { postMessage(value: T): void };

declare global {
  interface Window {
    initialPlannerStore?: string;
    webkit?: {
      messageHandlers: {
        exportFile?: Handler<{ filename: string; content: string }>;
        shareText?: Handler<string>;
        miniWindow?: Handler<'all' | 'card'>;
        pinWindow?: Handler<boolean>;
        persistStore?: Handler<string>;
        quitApp?: Handler<boolean>;
      };
    };
  }
}

export function isAppleWebKitHost(): boolean {
  return Boolean(window.webkit?.messageHandlers?.persistStore);
}

export function canPinWindow(): boolean {
  return Boolean(
    window.threeThingsBridge?.setAlwaysOnTop || window.webkit?.messageHandlers?.pinWindow
  );
}

export function canQuitApp(): boolean {
  return Boolean(
    window.threeThingsBridge?.quitApp || window.webkit?.messageHandlers?.quitApp
  );
}

export function quitAppNative(): void {
  if (window.threeThingsBridge?.quitApp) {
    void window.threeThingsBridge.quitApp();
    return;
  }
  window.webkit?.messageHandlers?.quitApp?.postMessage(true);
}

export async function saveExportFile(
  filename: string,
  content: string,
  mime: string
): Promise<{ ok: boolean; canceled?: boolean; message: string }> {
  if (window.threeThingsBridge) {
    const res = await window.threeThingsBridge.saveTextFile(filename, content);
    if (res.canceled) return { ok: false, canceled: true, message: '' };
    return {
      ok: Boolean(res.ok),
      message: res.ok ? `Saved to ${res.path || filename}` : 'Could not save file.',
    };
  }

  const appleExport = window.webkit?.messageHandlers?.exportFile;
  if (appleExport) {
    appleExport.postMessage({ filename, content });
    return { ok: true, message: 'Choose where to save the file.' };
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return { ok: true, message: `Downloaded ${filename}` };
}

export async function shareTextNative(text: string): Promise<boolean> {
  if (window.threeThingsBridge) {
    const res = await window.threeThingsBridge.shareText(text);
    if (res.ok) return true;
  }
  const appleShare = window.webkit?.messageHandlers?.shareText;
  if (appleShare) {
    appleShare.postMessage(text);
    return true;
  }
  return false;
}
