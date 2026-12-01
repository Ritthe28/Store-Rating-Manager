import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import App from './App.jsx';
import { AppContextProvider } from './context/AppContext.jsx';
import './index.css';

// Show and dismiss the standard toasts without animation.
function InstantToast({ children, isIn, done, playToast }) {
  useEffect(() => { playToast(); }, []);
  useEffect(() => { if (!isIn) done(); }, [isIn, done]);
  return children;
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AppContextProvider>
      <App />
      <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar transition={InstantToast} draggable={false} />
    </AppContextProvider>
  </BrowserRouter>,
);
