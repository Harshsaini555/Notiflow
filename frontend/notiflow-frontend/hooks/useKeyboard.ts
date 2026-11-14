'use client';
import { useEffect } from 'react';

interface KeyboardHandlers {
  onDown?: () => void;
  onUp?: () => void;
  onRead?: () => void;
  onSelectAll?: () => void;
  onEscape?: () => void;
}

export function useKeyboard(handlers: KeyboardHandlers) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if (isInput) return;

      switch (e.key) {
        case 'j':
          e.preventDefault();
          handlers.onDown?.();
          break;
        case 'k':
          e.preventDefault();
          handlers.onUp?.();
          break;
        case 'e':
        case 'r':
          e.preventDefault();
          handlers.onRead?.();
          break;
        case 'a':
          if (e.metaKey || e.ctrlKey) {
            e.preventDefault();
            handlers.onSelectAll?.();
          }
          break;
        case 'Escape':
          handlers.onEscape?.();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
