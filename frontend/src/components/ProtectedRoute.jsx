import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

// Send users to the right page if they cannot open this route.
export default function ProtectedRoute({ requiredRole, home }) {
  const { token, role } = useContext(AppContext);
  if (!token) return <Navigate to="/login" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to={home} replace />;
  return <Outlet />;
}
