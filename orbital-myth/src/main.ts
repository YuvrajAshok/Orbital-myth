import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App.jsx';
import './styles/poster.css';

ReactDOM.createRoot(document.getElementById('app') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
