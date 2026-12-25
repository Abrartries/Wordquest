import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import '@fontsource-variable/nunito';
import '@fontsource-variable/fredoka';
import './styles/app.css';
import { App } from './App';
import { SettingsProvider } from './components/SettingsContext';

// The single-file preview has no real web address, so it keeps the current page in memory.
const Router = import.meta.env.MODE === 'preview' ? MemoryRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <SettingsProvider>
        <App />
      </SettingsProvider>
    </Router>
  </StrictMode>,
);
