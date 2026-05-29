import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { PasswordField } from '../auth/PasswordField';
import { PasswordRequirements } from '../auth/PasswordRequirements';
import { passwordRules } from '../auth/passwordRules';
import { changePassword } from './usePortalApi';

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function ChangePasswordSection() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<{ current?: string; form?: string }>({});
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const newValid = passwordRules.every((r) => r.test(next));
  const canSubmit = current.length > 0 && newValid && !isSubmitting;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setDone(false);
    setIsSubmitting(true);
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setDone(true);
    } catch (err: unknown) {
      if (isAxiosError(err) && err.response?.status === 400) {
        const msg = err.response?.data?.message;
        setErrors({ current: typeof msg === 'string' ? msg : 'Current password is incorrect.' });
      } else {
        setErrors({ form: 'Could not change password. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-foreground">Change Password</h2>
      <div className="flex flex-col gap-1">
        <Label htmlFor="cp-current">Current Password</Label>
        <PasswordField
          id="cp-current"
          value={current}
          onChange={(e) => { setCurrent(e.target.value); setDone(false); }}
          aria-invalid={errors.current ? 'true' : undefined}
        />
        {errors.current && <p role="alert" className="text-sm text-destructive">{errors.current}</p>}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="cp-new">New Password</Label>
        <PasswordField
          id="cp-new"
          value={next}
          onChange={(e) => { setNext(e.target.value); setDone(false); }}
        />
      </div>
      <PasswordRequirements value={next} />
      {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}
      {done && <p role="status" className="text-sm text-primary">Password updated.</p>}
      <div>
        <Button type="submit" disabled={!canSubmit}>{isSubmitting ? 'Saving…' : 'Update Password'}</Button>
      </div>
    </form>
  );
}
