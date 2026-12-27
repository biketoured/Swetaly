import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Root } from './ui/Root';
import { registerPwa } from './pwa';
import './i18n';
import './ui/style.css';
import './ui/sea.css';

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>);
void registerPwa();
