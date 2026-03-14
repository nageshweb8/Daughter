import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AppProvider } from './context/AppContext';
import './index.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2000,
            style: {
              borderRadius: '999px',
              background: '#ecfdf5',
              color: '#14532d',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              boxShadow: '0 12px 28px rgba(20, 83, 45, 0.08)',
            },
          }}
        />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
