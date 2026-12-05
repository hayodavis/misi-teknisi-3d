import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Register PWA Service Worker ONLY in standalone PWA build (NOT CMS iframe build)
// and ONLY when running top-level (never inside an iframe sandbox).
if (typeof __IS_CMS_BUILD__ !== 'undefined' && !__IS_CMS_BUILD__) {
  try {
    if (
      typeof window !== 'undefined' &&
      window.self === window.top &&
      'serviceWorker' in navigator
    ) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Silently ignore SW registration errors on restricted origins
        });
      });
    }
  } catch {
    // Ignore cross-origin frame access errors
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
