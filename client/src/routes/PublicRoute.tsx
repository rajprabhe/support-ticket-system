import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageLoader } from '../components/common/FullPageLoader';
import { useAuth } from '../hooks/useAuth';
import { postLoginPath } from './paths';

interface LocationState {
  from?: string;
}

/** Login / register: signed-in users are sent on to their dashboard (or the page they originally wanted). */
export function PublicRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (user) {
    const from = (location.state as LocationState | null)?.from;
    return <Navigate to={postLoginPath(user.role, from)} replace />;
  }
  return <Outlet />;
}
