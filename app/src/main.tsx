import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './i18n';
import './ui/style.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
