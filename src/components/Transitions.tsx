import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

function readMsVar(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback;
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
}

/**
 * 06 · Modal open / close wrapper:
 * Opens in 250ms from scale(0.96); closes in 150ms (.is-closing) then unmounts cleanly.
 */
interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  backdropClassName?: string;
  panelClassName: string;
  children: React.ReactNode;
}

export function ModalShell({
  open,
  onClose,
  ariaLabelledBy,
  ariaLabel,
  backdropClassName = 'fixed inset-0 z-50 flex items-center justify-center bg-[#080d13]/55 p-4',
  panelClassName,
  children,
}: ModalShellProps) {
  const [rendered, setRendered] = useState(open);
  const [phase, setPhase] = useState<'idle' | 'open' | 'closing'>(open ? 'open' : 'idle');

  useEffect(() => {
    if (open) {
      setRendered(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setPhase('open'));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    if (!rendered) return;
    setPhase('closing');
    const closeMs = readMsVar('--modal-close-dur', 150);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setPhase('idle');
    }, closeMs + 16);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!rendered) return null;

  const stateClass =
    phase === 'open' ? 'is-open' : phase === 'closing' ? 'is-closing' : '';

  return (
    <div
      className={`t-modal-backdrop ${stateClass} ${backdropClassName}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`t-modal ${stateClass} ${panelClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * 04 · Text states swap:
 * Exits up with 2px blur, snaps below with no transition, reflows, animates to rest.
 */
interface TextSwapProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

export function TextSwap({ text, className = '', style }: TextSwapProps) {
  const [shown, setShown] = useState(text);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (text === shown) return;
    const el = elRef.current;
    if (!el) {
      setShown(text);
      return;
    }

    const dur = readMsVar('--text-swap-dur', 150);
    el.classList.add('is-exit');
    if (timerRef.current) window.clearTimeout(timerRef.current);

    timerRef.current = window.setTimeout(() => {
      setShown(text);
      el.classList.remove('is-exit');
      el.classList.add('is-enter-start');
      void el.offsetHeight;
      requestAnimationFrame(() => {
        el.classList.remove('is-enter-start');
      });
    }, dur);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [text, shown]);

  return (
    <span ref={elRef} className={`t-text-swap ${className}`} style={style}>
      {shown}
    </span>
  );
}

/**
 * 36 · Number subtle change:
 * Quiet directional cross-fade on changed digits only.
 */
interface SubtleNumberProps {
  value: number;
  className?: string;
  style?: React.CSSProperties;
}

export function SubtleNumber({ value, className = '', style }: SubtleNumberProps) {
  const prevRef = useRef<number>(value);
  const [anim, setAnim] = useState<{
    prevStr: string;
    currStr: string;
    dir: 1 | -1;
    tick: number;
  }>({
    prevStr: String(value),
    currStr: String(value),
    dir: 1,
    tick: 0,
  });

  useEffect(() => {
    if (value === prevRef.current) return;
    const prevVal = prevRef.current;
    prevRef.current = value;
    setAnim((s) => ({
      prevStr: String(prevVal),
      currStr: String(value),
      dir: value >= prevVal ? 1 : -1,
      tick: s.tick + 1,
    }));
  }, [value]);

  const sameLen = anim.prevStr.length === anim.currStr.length;

  return (
    <span
      key={anim.tick}
      className={`t-subtle-number ${anim.tick > 0 ? 'is-animating' : ''} ${className}`}
      style={{ '--subtle-dir': String(anim.dir), ...style } as React.CSSProperties}
      aria-label={anim.currStr}
    >
      {[...anim.currStr].map((ch, i) => {
        if (anim.tick === 0 || (sameLen && anim.prevStr[i] === ch)) {
          return <React.Fragment key={i}>{ch}</React.Fragment>;
        }
        return (
          <span key={i} className="t-subtle-slot">
            {sameLen && (
              <span className="t-subtle-old" aria-hidden="true">
                {anim.prevStr[i]}
              </span>
            )}
            <span className="t-subtle-new">{ch}</span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * 16 · Tabs sliding hook:
 * Measures active tab offsetLeft / offsetWidth and snaps on first paint + resize
 * without transition so the pill never flies in from 0.
 */
export function useSlidingPill(activeKey: string | number, mountedKey: unknown = true) {
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  const [pillEl, setPillEl] = useState<HTMLSpanElement | null>(null);
  const initializedRef = useRef(false);

  const syncPill = (bar: HTMLDivElement | null, pill: HTMLSpanElement | null, animate: boolean) => {
    if (!bar || !pill) return;
    const activeEl = bar.querySelector<HTMLElement>(
      '[aria-selected="true"], [aria-pressed="true"]'
    );
    if (!activeEl) return;

    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    if (!animate) {
      const prev = pill.style.transition;
      pill.style.transition = 'none';
      pill.style.transform = `translateX(${left}px)`;
      pill.style.width = `${width}px`;
      void pill.offsetWidth;
      pill.style.transition = prev;
    } else {
      pill.style.transform = `translateX(${left}px)`;
      pill.style.width = `${width}px`;
    }
  };

  useLayoutEffect(() => {
    if (!mountedKey || !barEl || !pillEl) {
      initializedRef.current = false;
      return;
    }
    syncPill(barEl, pillEl, initializedRef.current);
    initializedRef.current = true;
  }, [activeKey, mountedKey, barEl, pillEl]);

  useEffect(() => {
    if (!mountedKey || !barEl || !pillEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncPill(barEl, pillEl, false));
    ro.observe(barEl);
    return () => ro.disconnect();
  }, [mountedKey, barEl, pillEl]);

  return { containerRef: setBarEl, pillRef: setPillEl };
}

/**
 * 27 · Tactile Toggle switch (used inside Settings rows).
 * Uses .is-init on first interaction so off switches never bounce on mount.
 */
interface ToggleSwitchProps {
  checked: boolean;
  interacted: boolean;
}

export function ToggleSwitch({ checked, interacted }: ToggleSwitchProps) {
  return (
    <span
      aria-hidden="true"
      data-on={checked ? 'true' : 'false'}
      className={`t-toggle shrink-0 ${interacted ? 'is-init' : ''} ${
        checked ? 'bg-[#9ad776]' : 'bg-white/18'
      }`}
    >
      <span
        className={`t-toggle-thumb shadow-sm ${
          checked ? 'bg-[#1a221d]' : 'bg-[#f4f4f1]'
        }`}
      />
    </span>
  );
}
