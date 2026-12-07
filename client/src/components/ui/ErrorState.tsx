import { AlertTriangle, RefreshCw } from 'lucide-react';
import { ReactNode } from 'react';
import { getErrorMessage } from '../../api/errors';
import { Button } from './Button';

interface ErrorStateProps {
  error?: unknown;
  title?: string;
  message?: string;
  onRetry?: () => void;
  action?: ReactNode;
}

export function ErrorState({ error, title = 'Something went wrong', message, onRetry, action }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-navy-600">{message ?? getErrorMessage(error)}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {onRetry && (
          <Button variant="secondary" onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
            Try again
          </Button>
        )}
        {action}
      </div>
    </div>
  );
}
