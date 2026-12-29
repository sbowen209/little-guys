// The Swamp on a page of its own, without the menu and the other games. vite.swamp.config.js builds it.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { Adventure } from './Adventure';

createRoot(document.getElementById('root')).render(<StrictMode><Adventure /></StrictMode>);
