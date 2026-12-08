import { useEffect, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { PeriodHorizon, Space, ThreeItems } from '../types/threeThings';
import { formatSharePayload } from '../utils/threeThings';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  space: Space;
  horizon: PeriodHorizon;
  periodKey: string;
  items: ThreeItems;
}

/**
 * Preview-first Share / export dialog (Hermes privacy boundary):
 * Exports ONLY the active space's three priorities for the selected period.
 * Notes, extras, other spaces, and history are never included.
 */
export function ShareModal({
  open,
  onClose,
  space,
  horizon,
  periodKey,
  items,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      setStatus(null);
      return;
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

  const payload = formatSharePayload(space, horizon, periodKey, items);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setStatus('Copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus('Select the preview above to copy manually.');
    }
  };

  const handleSaveText = async () => {
    const filename = `three-things-${space}-${periodKey}.txt`;
    if (window.threeThingsBridge) {
      const res = await window.threeThingsBridge.saveTextFile(filename, payload + '\n');
      if (!res.canceled) {
        setStatus(res.ok ? `Saved to ${res.path || filename}` : 'Could not save text file.');
      }
      return;
    }
    const blob = new Blob([payload + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus(`Saved ${filename}`);
  };

  const handleMacShare = async () => {
    if (window.threeThingsBridge) {
      const res = await window.threeThingsBridge.shareText(payload);
      if (res.ok) {
        setStatus('Opened macOS Share menu.');
        return;
      }
    }
    await handleCopy();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080d13]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[436px] rounded-[16px] bg-[#20262d] p-5 text-[#f2f3ef] border border-[#f2f3ef]/15 shadow-[0_18px_52px_rgba(0,0,0,0.48)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="share-title" className="text-[20px] font-[550] tracking-[-0.025em]">
              Share these three
            </h2>
            <p className="mt-1 text-[12.5px] text-[#c4c9cf]">
              Only this period’s three priorities. Notes and history stay private.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3 rounded-[8px] text-[13px] font-[550] text-[#f2f3ef] hover:bg-white/10 transition-colors"
          >
            Done
          </button>
        </div>

        <pre className="mt-4 max-h-[240px] overflow-y-auto whitespace-pre-wrap break-words rounded-[12px] bg-white/[0.04] p-4 border border-[#f2f3ef]/14 text-[13.5px] leading-[1.6] text-[#f2f3ef]">
          {payload}
        </pre>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex w-full items-center justify-between gap-3 min-h-[46px] px-3.5 py-2.5 rounded-[10px] bg-[#f4f4f1] text-[#24282e] hover:bg-white text-[13.5px] font-[600] transition-colors"
          >
            <span>{copied ? 'Copied' : 'Copy text'}</span>
            {copied ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#24282e]/65" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleSaveText}
            className="flex w-full items-center justify-between gap-3 min-h-[46px] px-3.5 py-2.5 rounded-[10px] border border-[#f2f3ef]/15 bg-white/[0.04] hover:bg-white/[0.09] text-[13.5px] font-[550] text-[#f2f3ef] transition-colors"
          >
            <span>Save as text</span>
            <span className="font-mono-num text-[11px] text-[#c4c9cf]">TXT</span>
          </button>

          <button
            type="button"
            onClick={handleMacShare}
            className="flex w-full items-center justify-between gap-3 min-h-[46px] px-3.5 py-2.5 rounded-[10px] border border-[#f2f3ef]/15 bg-white/[0.04] hover:bg-white/[0.09] text-[13.5px] font-[550] text-[#f2f3ef] transition-colors"
          >
            <span>Share via Mac…</span>
            <span className="text-[#c4c9cf]">…</span>
          </button>
        </div>

        {status && (
          <p role="status" className="mt-3 text-[12.5px] text-[#e2ebd2]">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
