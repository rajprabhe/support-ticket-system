import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { homePathFor } from '../routes/paths';

export function NotFoundPage() {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-navy-50 p-6 text-center">
      <p className="text-sm font-medium text-indigo-700">Error 404</p>
      <h1 className="text-2xl font-semibold text-navy-900">Page not found</h1>
      <p className="max-w-sm text-sm text-navy-600">The page you are looking for does not exist or has moved.</p>
      <Link to={user ? homePathFor(user.role) : '/login'} className={buttonClasses('primary')}>
        {user ? 'Go to dashboard' : 'Go to login'}
      </Link>
    </div>
  );
}
