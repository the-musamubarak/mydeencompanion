import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

/**
 * Android back button, the way people expect it:
 *  1. an open sheet, dialog or menu closes first;
 *  2. otherwise go back one screen;
 *  3. on Today with nowhere further back, the app minimises (it stays alive, like pressing Home).
 * Renders nothing. Only active in the native app.
 */
export function BackButtonHandler() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const path = useRef(pathname);
  path.current = pathname;
  // Registered once: re-registering on every page could briefly leave two listeners, and one press went back twice
  const go = useRef(navigate);
  go.current = navigate;

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = App.addListener('backButton', ({ canGoBack }) => {
      // Radix sheets/dialogs/menus/pick lists (and the wrap story) close on Escape
      const overlay = document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="menu"][data-state="open"], [role="listbox"][data-state="open"]');
      if (overlay) {
        (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
        return;
      }
      if (canGoBack && window.history.state?.idx > 0) go.current(-1);
      else if (path.current !== '/') go.current('/', { replace: true });
      else void App.minimizeApp();
    });
    return () => {
      void handle.then((h) => h.remove());
    };
  }, []);

  return null;
}
