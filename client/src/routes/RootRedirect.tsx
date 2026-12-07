import { Navigate } from 'react-router-dom';
import { FullPageLoader } from '../components/common/FullPageLoader';
import { useAuth } from '../hooks/useAuth';
import { homePathFor } from './paths';

export function RootRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <FullPageLoader />;
  return <Navigate to={user ? homePathFor(user.role) : '/login'} replace />;
}
