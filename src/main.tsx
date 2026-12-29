import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
// Self-hosted variable font (no request to Google Fonts).
import '@fontsource-variable/manrope';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

// dist/index.html already contains the prerendered markup (scripts/prerender.mjs); attach to it.
hydrateRoot(
  root,
  <StrictMode>
    <App />
  </StrictMode>,
);
