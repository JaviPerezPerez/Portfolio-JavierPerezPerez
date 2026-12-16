import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import './i18n';
import './index.css';
import App from './App';
import { startUrlSync } from './store/urlSync';

gsap.registerPlugin(useGSAP);
startUrlSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
