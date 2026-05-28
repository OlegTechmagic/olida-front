import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../lib/api';
import { AuthCard } from './AuthCard';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { PasswordField } from './PasswordField';
import { PasswordRequirements } from './PasswordRequirements';
import { passwordRules } from './passwordRules';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allRulesPassed = passwordRules.every((rule) => rule.test(password));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!allRulesPassed) {
      setError('Please make sure your password meets the requirements.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { data } = await api.post<{ success: boolean; message: string }>(
        '/auth/reset-password',
        { token, newPassword: password },
      );
      if (data.success) {
        navigate('/reset-password/done');
      } else {
        setError(data.message);
      }
    } catch {
      setError('Something went wrong. Please request a new reset link.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <AuthCard>
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold text-foreground">Invalid reset link</h1>
          <p className="text-sm text-muted-foreground">
            This reset link is invalid or expired.
          </p>
        </div>
        <Button asChild>
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold text-foreground">Change your Password</h1>
        <p className="text-sm text-muted-foreground">
          Create a new password by entering it below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <Label htmlFor="password">Password</Label>
            <PasswordField
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoFocus
              autoComplete="new-password"
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'reset-error' : undefined}
            />
            {error && (
              <p id="reset-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <PasswordRequirements value={password} />
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Create Password'}
        </Button>
      </form>
    </AuthCard>
  );
}
