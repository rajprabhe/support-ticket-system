import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageLoader } from '../components/common/FullPageLoader';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types';
import { homePathFor } from './paths';

function RedirectWithToast({ to, message }: { to: string; message: string }) {
  useEffect(() => {
    toast.error(message, { id: 'access-denied' });
  }, [message]);
  return <Navigate to={to} replace />;
}

interface ProtectedRouteProps {
  /** When set, only these roles may enter; others are sent to their own home page. */
  roles?: Role[];
}

/**
 * Frontend convenience only: the API enforces the same rules independently.
 * Nothing protected renders until the initial session check has finished.
 */
export function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader label="Checking your session…" />;

  if (!user) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <RedirectWithToast to={homePathFor(user.role)} message="You do not have permission to perform this action." />
    );
  }

  return <Outlet />;
}
