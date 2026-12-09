import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { registerPwa } from './pwa';
import './i18n';
import './ui/style.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
void registerPwa();
