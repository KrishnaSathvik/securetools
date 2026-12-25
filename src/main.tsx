import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { matchRoute } from './routes';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// Built pages arrive as finished HTML. Load the script for this page first, then take over.
void matchRoute(window.location.pathname)
  .preload()
  .catch(() => undefined)
  .then(() => {
    if (root.hasChildNodes()) hydrateRoot(root, app);
    else createRoot(root).render(app);
  });

// Earlier versions kept the last five generated passwords here. Remove them.
try {
  localStorage.removeItem('passwordHistory');
} catch {
  // Storage can be blocked.
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {
      // Working offline is optional.
    });
  });
}
