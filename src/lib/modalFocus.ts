import { type RefObject, useEffect } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

let openModalCount = 0;
let previousBodyOverflow = '';

function lockScroll(): void {
  if (openModalCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  openModalCount += 1;
}

function unlockScroll(): void {
  openModalCount = Math.max(0, openModalCount - 1);
  if (openModalCount === 0) {
    document.body.style.overflow = previousBodyOverflow;
  }
}

/**
 * Traps keyboard focus inside a modal container, locks page scroll (nested-safe),
 * handles Escape (capture phase so top-most modal closes first), and restores focus on close.
 */
export function useModalBehavior(
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  active = true,
): void {
  useEffect(() => {
    if (!active) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    lockScroll();

    const container = containerRef.current;
    if (container) {
      // Focus the dialog container itself so opening a modal doesn't draw a harsh ring on the Close button.
      container.focus({ preventScroll: true });
    }

    function handleKeyDown(event: KeyboardEvent) {
      const current = containerRef.current;
      if (!current) return;

      // Only the top-most open modal reacts when stacked (e.g. SubscribeModal over PostDetailModal).
      const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]');
      const topDialog = dialogs.length > 0 ? dialogs[dialogs.length - 1] : null;
      if (topDialog && !topDialog.contains(current) && topDialog !== current) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = Array.from(current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!activeEl || !current.contains(activeEl) || activeEl === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!activeEl || !current.contains(activeEl) || activeEl === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      unlockScroll();
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, onClose, active]);
}
