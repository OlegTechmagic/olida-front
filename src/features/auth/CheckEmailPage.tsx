import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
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

  async function handleResend() {
    if (!email) return;
    setIsResending(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setResent(true);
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
        <Button onClick={handleResend} disabled={!email || isResending || resent}>
          {resent ? 'Link resent' : isResending ? 'Resending…' : 'Resend Email'}
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/login">Back to Login</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
