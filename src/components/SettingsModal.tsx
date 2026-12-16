import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AppearanceSettings, ThreeThingsStore } from '../types/threeThings';
import {
  createBackupPayload,
  formatReadableJournal,
  mergeBackupNonOverwriting,
  toLocalDateKey,
} from '../utils/threeThings';
import { canPinWindow, canQuitApp, quitAppNative, saveExportFile } from '../utils/appleHost';
import { ModalShell, ToggleSwitch } from './Transitions';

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
  const [interactedToggles, setInteractedToggles] = useState<Record<string, boolean>>({});

  const markInteracted = (id: string) =>
    setInteractedToggles((prev) => (prev[id] ? prev : { ...prev, [id]: true }));

  useEffect(() => {
    if (!open) {
      setStatus(null);
      setInteractedToggles({});
      return;
    }
    if (window.threeThingsBridge?.getLoginItem) {
      void window.threeThingsBridge.getLoginItem().then((val) => setOpenAtLogin(Boolean(val)));
    }
  }, [open]);

  const downloadFile = async (filename: string, content: string, mime: string) => {
    const res = await saveExportFile(filename, content, mime);
    if (res.canceled) return;
    setStatus({ tone: res.ok ? 'info' : 'error', text: res.message });
  };

  const handleBackup = () => {
    const payload = createBackupPayload(store);
    void downloadFile(
      `in-threes-backup-${toLocalDateKey(new Date())}.json`,
      JSON.stringify(payload, null, 2) + '\n',
      'application/json;charset=utf-8'
    );
  };

  const handleExportText = () => {
    void downloadFile(
      `in-threes-export-${toLocalDateKey(new Date())}.txt`,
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
    <ModalShell
      open={open}
      onClose={onClose}
      ariaLabelledBy="settings-title"
      panelClassName="w-full max-w-[440px] max-h-[88vh] overflow-y-auto rounded-[16px] bg-[#20262d] p-5 text-[#f2f3ef] border border-[#f2f3ef]/15 shadow-[0_18px_52px_rgba(0,0,0,0.48)]"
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
                markInteracted('login');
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
              <ToggleSwitch checked={openAtLogin} interacted={Boolean(interactedToggles.login)} />
            </button>
          )}

          {canPinWindow() && (
            <button
              type="button"
              role="switch"
              aria-checked={store.appearance.alwaysOnTop}
              onClick={() => {
                markInteracted('pin');
                onToggleAlwaysOnTop();
              }}
              className={actionRowClass}
            >
              <div>
                <span className="block">Always on top</span>
                <span className="block text-[12px] font-normal text-[#c4c9cf]">
                  Float above other windows (⌘⇧T)
                </span>
              </div>
              <ToggleSwitch
                checked={store.appearance.alwaysOnTop}
                interacted={Boolean(interactedToggles.pin)}
              />
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={store.appearance.soundEnabled}
            onClick={() => {
              markInteracted('sound');
              onUpdateAppearance({ soundEnabled: !store.appearance.soundEnabled });
            }}
            className={actionRowClass}
          >
            <div>
              <span className="block">Quiet completion chime</span>
              <span className="block text-[12px] font-normal text-[#c4c9cf]">
                Soft acoustic note when finishing tasks
              </span>
            </div>
            <ToggleSwitch
              checked={store.appearance.soundEnabled}
              interacted={Boolean(interactedToggles.sound)}
            />
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={store.appearance.reducedMotion}
            onClick={() => {
              markInteracted('motion');
              onUpdateAppearance({ reducedMotion: !store.appearance.reducedMotion });
            }}
            className={actionRowClass}
          >
            <div>
              <span className="block">Reduce motion</span>
              <span className="block text-[12px] font-normal text-[#c4c9cf]">
                Keep transitions still and instant
              </span>
            </div>
            <ToggleSwitch
              checked={store.appearance.reducedMotion}
              interacted={Boolean(interactedToggles.motion)}
            />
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
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReplayWelcome();
                }}
                className="text-[12px] text-[#c4c9cf] hover:text-white underline underline-offset-4 transition-colors"
              >
                Replay welcome
              </button>
              {canQuitApp() && (
                <button
                  type="button"
                  onClick={quitAppNative}
                  title="Quit In Threes (⌘Q)"
                  className="text-[12px] font-medium text-[#ffc7bd]/85 hover:text-[#ffc7bd] underline underline-offset-4 transition-colors"
                >
                  Quit
                </button>
              )}
            </div>
          </div>
        </div>
    </ModalShell>
  );
}
