import { useContext, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AppContext } from './context/AppContext.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminStores from './pages/admin/Stores.jsx';
import AddUser from './pages/admin/AddUser.jsx';
import AddStore from './pages/admin/AddStore.jsx';
import UserDetails from './pages/admin/UserDetails.jsx';
import StoreDirectory from './pages/user/Stores.jsx';
import OwnerDashboard from './pages/owner/Dashboard.jsx';

// Restore the profile and show the pages for the current role.
export default function App() {
  const { backendUrl, token, role, setRole, logout } = useContext(AppContext);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    setUserName('');
    if (!token) return;
    const request = new AbortController();

    // Check the saved token and get the name for the navbar.
    async function loadProfile() {
      try {
        const { data } = await axios.get(backendUrl + '/auth/me', {
          headers: { Authorization: 'Bearer ' + token },
          signal: request.signal,
        });
        if (!data.success) {
          toast.error(data.message);
          logout();
          return;
        }
        setRole(data.user.role);
        setUserName(data.user.name);
      } catch {
        if (!request.signal.aborted) {
          toast.error('Could not reach the server. Try again.');
          logout();
        }
      }
    }

    loadProfile();
    // Cancel the request when the token changes.
    return () => request.abort();
  }, [backendUrl, token]);

  let home = '/login';
  if (role === 'admin') home = '/admin/dashboard';
  if (role === 'user') home = '/stores';
  if (role === 'owner') home = '/owner/dashboard';

  if (token && !userName) {
    return <>
      <Navbar home="/login" userName="" />
      <p className="site-width py-8" role="status">Checking session…</p>
    </>;
  }

  return <>
    <Navbar home={home} userName={token ? userName : ''} />
    <main className="site-width py-5 sm:py-8">
      <Routes>
        <Route path="/login" element={token ? <Navigate to={home} replace /> : <Login />} />
        <Route path="/signup" element={token ? <Navigate to={home} replace /> : <Signup />} />
        <Route element={<ProtectedRoute home={home} />}>
          <Route path="/change-password" element={<ChangePassword />} />
        </Route>
        <Route element={<ProtectedRoute home={home} requiredRole="admin" />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/users/new" element={<AddUser />} />
          <Route path="/admin/users/:id" element={<UserDetails />} />
          <Route path="/admin/stores" element={<AdminStores />} />
          <Route path="/admin/stores/new" element={<AddStore />} />
        </Route>
        <Route element={<ProtectedRoute home={home} requiredRole="user" />}>
          <Route path="/stores" element={<StoreDirectory />} />
        </Route>
        <Route element={<ProtectedRoute home={home} requiredRole="owner" />}>
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        </Route>
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
    </main>
  </>;
}
