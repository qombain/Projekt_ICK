import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If allowedRoles are specified, check if the user has one of the roles
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // User is authenticated but does not have the required role, redirect
    return <Navigate to="/" replace />;
  }

  return children;
}