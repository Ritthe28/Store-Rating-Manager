import { createContext, useState } from 'react';

export const AppContext = createContext(null);

// Keep the sign-in state available to every page.
export function AppContextProvider({ children }) {
  const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000/api').replace(/\/$/, '');
  const [token, setToken] = useState(localStorage.getItem('store-rating-token') || '');
  const [role, setRole] = useState('');

  // Clear the saved token when the user logs out.
  function logout() {
    localStorage.removeItem('store-rating-token');
    setToken('');
    setRole('');
  }

  return <AppContext.Provider value={{ backendUrl, token, role, setToken, setRole, logout }}>
    {children}
  </AppContext.Provider>;
}
