import React from 'react';
import { createRoot } from 'react-dom/client';

// Self-hosted fonts so Ol Chiki, Roman, Bengali, and Devanagari render crisply offline & online
import '@fontsource/noto-sans-ol-chiki/ol-chiki-400.css';
import '@fontsource/noto-sans-ol-chiki/ol-chiki-500.css';
import '@fontsource/noto-sans-ol-chiki/ol-chiki-600.css';
import '@fontsource/noto-sans-ol-chiki/ol-chiki-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-ext-500.css';
import '@fontsource/inter/latin-ext-600.css';
import '@fontsource/inter/latin-ext-700.css';
import '@fontsource/noto-sans-bengali/bengali-400.css';
import '@fontsource/noto-sans-bengali/bengali-600.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-600.css';

import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
