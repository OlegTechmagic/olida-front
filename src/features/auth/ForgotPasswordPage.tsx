import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { AuthCard } from './AuthCard';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email) {
      setError('Please enter the email address to send the link.');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email });
      navigate('/forgot-password/check-email', { state: { email } });
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Forgot your password? No worries!
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your email and we’ll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. john@gmail.com"
            required
            autoFocus
            autoComplete="email"
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'forgot-error' : undefined}
          />
          {error && (
            <p id="forgot-error" role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Continue'}
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/login">Back to Login</Link>
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
