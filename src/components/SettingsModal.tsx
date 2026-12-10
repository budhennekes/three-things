import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AppearanceSettings, ThreeThingsStore } from '../types/threeThings';
import {
  createBackupPayload,
  formatReadableJournal,
  mergeBackupNonOverwriting,
  toLocalDateKey,
} from '../utils/threeThings';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  store: ThreeThingsStore;
  dataPath: string | null;
  onRestoreStore: (nextStore: ThreeThingsStore) => void;
  onUpdateAppearance: (patch: Partial<AppearanceSettings>) => void;
  onToggleAlwaysOnTop: () => void;
  onOpenBackgrounds: () => void;
  onReplayWelcome: () => void;
}

export function SettingsModal({
  open,
  onClose,
  store,
  dataPath,
  onRestoreStore,
  onUpdateAppearance,
  onToggleAlwaysOnTop,
  onOpenBackgrounds,
  onReplayWelcome,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [openAtLogin, setOpenAtLogin] = useState<boolean>(false);

  useEffect(() => {
    if (!open) {
      setStatus(null);
      return;
    }
    if (window.threeThingsBridge?.getLoginItem) {
      void window.threeThingsBridge.getLoginItem().then((val) => setOpenAtLogin(Boolean(val)));
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const downloadFile = async (filename: string, content: string, mime: string) => {
    if (window.threeThingsBridge) {
      const res = await window.threeThingsBridge.saveTextFile(filename, content);
      if (res.canceled) return;
      setStatus({ tone: 'info', text: res.ok ? `Saved to ${res.path || filename}` : 'Could not save file.' });
      return;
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
    setStatus({ tone: 'info', text: `Downloaded ${filename}` });
  };

  const handleBackup = () => {
    const payload = createBackupPayload(store);
    void downloadFile(
      `three-things-backup-${toLocalDateKey(new Date())}.json`,
      JSON.stringify(payload, null, 2) + '\n',
      'application/json;charset=utf-8'
    );
  };

  const handleExportText = () => {
    void downloadFile(
      `three-things-export-${toLocalDateKey(new Date())}.txt`,
      formatReadableJournal(store),
      'text/plain;charset=utf-8'
    );
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = mergeBackupNonOverwriting(store, parsed);
      onRestoreStore(res.store);
      const parts: string[] = [];
      if (res.addedLists > 0) parts.push(`added ${res.addedLists} saved list${res.addedLists === 1 ? '' : 's'}`);
      if (res.restoredNotes) parts.push('restored empty notes');
      if (res.skippedExistingLists > 0) parts.push(`kept ${res.skippedExistingLists} existing`);
      setStatus({
        tone: 'info',
        text: parts.length ? `Restored safely: ${parts.join(', ')}.` : 'Nothing new to restore; existing writing kept untouched.',
      });
    } catch (err) {
      setStatus({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Could not read backup file.',
      });
    }
  };

  const actionRowClass =
    'flex w-full items-center justify-between gap-3 min-h-[46px] px-3.5 py-2.5 rounded-[10px] border border-[#f2f3ef]/15 bg-white/[0.04] hover:bg-white/[0.09] text-left text-[13.5px] font-[550] text-[#f2f3ef] transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080d13]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[88vh] overflow-y-auto rounded-[16px] bg-[#20262d] p-5 text-[#f2f3ef] border border-[#f2f3ef]/15 shadow-[0_18px_52px_rgba(0,0,0,0.48)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="settings-title" className="text-[20px] font-[550] tracking-[-0.025em]">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3 rounded-[8px] text-[13px] font-[550] text-[#f2f3ef] hover:bg-white/10 transition-colors"
          >
            Done
          </button>
        </div>

        {/* Window & feel */}
        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBackgrounds();
            }}
            className={actionRowClass}
          >
            <span>Background & contrast</span>
            <ChevronRight className="w-4 h-4 text-[#c4c9cf]" aria-hidden="true" />
          </button>

          {window.threeThingsBridge?.setLoginItem && (
            <button
              type="button"
              role="switch"
              aria-checked={openAtLogin}
              onClick={() => {
                const next = !openAtLogin;
                setOpenAtLogin(next);
                void window.threeThingsBridge?.setLoginItem(next).then((res) => setOpenAtLogin(Boolean(res)));
              }}
              className={actionRowClass}
            >
              <div>
                <span className="block">Open at login</span>
                <span className="block text-[12px] font-normal text-[#c4c9cf]">
                  Start quietly in your Menu Bar when you wake your Mac
                </span>
              </div>
              <span className="font-mono-num text-[12px] text-[#c4c9cf]">
                {openAtLogin ? 'On' : 'Off'}
              </span>
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={store.appearance.alwaysOnTop}
            onClick={onToggleAlwaysOnTop}
            className={actionRowClass}
          >
            <div>
              <span className="block">Always on top</span>
              <span className="block text-[12px] font-normal text-[#c4c9cf]">
                Float above other windows (⌘⇧T)
              </span>
            </div>
            <span className="font-mono-num text-[12px] text-[#c4c9cf]">
              {store.appearance.alwaysOnTop ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={store.appearance.soundEnabled}
            onClick={() =>
              onUpdateAppearance({ soundEnabled: !store.appearance.soundEnabled })
            }
            className={actionRowClass}
          >
            <div>
              <span className="block">Quiet completion chime</span>
              <span className="block text-[12px] font-normal text-[#c4c9cf]">
                Soft acoustic note when finishing tasks
              </span>
            </div>
            <span className="font-mono-num text-[12px] text-[#c4c9cf]">
              {store.appearance.soundEnabled ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={store.appearance.reducedMotion}
            onClick={() =>
              onUpdateAppearance({ reducedMotion: !store.appearance.reducedMotion })
            }
            className={actionRowClass}
          >
            <div>
              <span className="block">Reduce motion</span>
              <span className="block text-[12px] font-normal text-[#c4c9cf]">
                Keep transitions still and instant
              </span>
            </div>
            <span className="font-mono-num text-[12px] text-[#c4c9cf]">
              {store.appearance.reducedMotion ? 'On' : 'Off'}
            </span>
          </button>
        </div>

        {/* Local data & backups */}
        <div className="mt-6 pt-5 border-t border-[#f2f3ef]/14">
          <h3 className="text-[14px] font-[550] text-[#f2f3ef]">Local data & backups</h3>
          <p className="mt-1 text-[12.5px] leading-[1.5] text-[#c4c9cf]">
            Saved locally on this Mac—no account, no cloud sync. Restoring adds missing dates and never overwrites existing writing.
          </p>

          <div className="mt-3.5 space-y-2">
            <button
              type="button"
              onClick={handleBackup}
              className="flex w-full items-center justify-between gap-3 min-h-[46px] px-3.5 py-2.5 rounded-[10px] bg-[#f4f4f1] text-[#24282e] hover:bg-white text-left text-[13.5px] font-[600] transition-colors"
            >
              <span>Download backup</span>
              <span className="font-mono-num text-[11px] text-[#24282e]/65">JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={actionRowClass}
            >
              <span>Restore backup (non-overwriting)</span>
              <ChevronRight className="w-4 h-4 text-[#c4c9cf]" aria-hidden="true" />
            </button>

            <button type="button" onClick={handleExportText} className={actionRowClass}>
              <span>Export full readable archive</span>
              <span className="font-mono-num text-[11px] text-[#c4c9cf]">TXT</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreFile}
              className="sr-only"
            />
          </div>

          {status && (
            <p
              role="status"
              className={`mt-3 text-[12.5px] leading-[1.45] ${
                status.tone === 'error' ? 'text-[#ffc7bd]' : 'text-[#e2ebd2]'
              }`}
            >
              {status.text}
            </p>
          )}

          <div className="mt-4 pt-3 border-t border-[#f2f3ef]/12 flex items-center justify-between gap-3">
            {dataPath ? (
              <p className="font-mono-num text-[11px] text-[#c4c9cf]/70 truncate" title={dataPath}>
                {dataPath}
              </p>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onReplayWelcome();
              }}
              className="shrink-0 text-[12px] text-[#c4c9cf] hover:text-white underline underline-offset-4 transition-colors"
            >
              Replay welcome
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
