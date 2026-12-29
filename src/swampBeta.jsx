// The beta of the new Swamp on a page of its own, without the menu and the other games. vite.redux.config.js builds it.
// Not called redux.jsx: on Windows that is the same name as the folder Redux.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { Redux } from './Redux';

createRoot(document.getElementById('root')).render(<StrictMode><Redux /></StrictMode>);
