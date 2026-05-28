import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { AuthCard } from './AuthCard';
import { Button } from '../../components/ui/button';

interface LocationState {
  email?: string;
}

export default function CheckEmailPage() {
  const location = useLocation();
  const email = (location.state as LocationState | null)?.email;
  const [isResending, setIsResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState('');

  // Reset transient state if route entered without an email (handled by Navigate below)
  useEffect(() => {
    setError('');
  }, [email]);

  if (!email) {
    return <Navigate to="/forgot-password" replace />;
  }

  async function handleResend() {
    setError('');
    setIsResending(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setResent(true);
    } catch {
      setError('Could not resend the link. Please try again.');
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold text-foreground">Check your email</h1>
        <p className="text-sm text-muted-foreground">
          Please check your inbox for a verification link.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Button onClick={handleResend} disabled={isResending || resent}>
          {resent ? 'Link resent' : isResending ? 'Resending…' : 'Resend Email'}
        </Button>
        {error && (
          <p role="alert" className="text-sm text-destructive text-center">
            {error}
          </p>
        )}
        <Button variant="ghost" asChild>
          <Link to="/login">Back to Login</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
