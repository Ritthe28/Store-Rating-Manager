import { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext.jsx';

// Show the links for the signed-in role.
export default function Navbar({ home, userName }) {
  const { role, logout } = useContext(AppContext);

  // Clear the session and confirm logout.
  function signOut() {
    logout();
    toast.success('Logged out.');
  }

  return <header className="border-b bg-white">
    <div className="site-width flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-5">
      <Link to={home} className="font-semibold">Store Rating Platform</Link>
      {userName && <>
        <nav aria-label="Main navigation" className="flex flex-wrap gap-1 border-y border-gray-100 py-2 lg:border-0 lg:py-0">
          {role === 'admin' && <>
            <NavLink to="/admin/dashboard">Dashboard</NavLink>
            <NavLink to="/admin/stores" end>Stores</NavLink>
            <NavLink to="/admin/users" end>Users</NavLink>
          </>}
          {role === 'user' && <NavLink to="/stores">Stores</NavLink>}
          {role === 'owner' && <NavLink to="/owner/dashboard">My store</NavLink>}
        </nav>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 lg:ml-auto">
          <span className="w-full text-sm text-gray-700 wrap-anywhere sm:w-auto">{userName}</span>
          <Link className="text-link inline-flex min-h-11 items-center" to="/change-password">Change password</Link>
          <button className="button" type="button" onClick={signOut}>Logout</button>
        </div>
      </>}
    </div>
  </header>;
}
