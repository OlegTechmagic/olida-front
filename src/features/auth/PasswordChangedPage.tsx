import { Link } from 'react-router-dom';
import { AuthCard } from './AuthCard';
import { Button } from '../../components/ui/button';

export default function PasswordChangedPage() {
  return (
    <AuthCard>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold text-foreground">Password Changed</h1>
        <p className="text-sm text-muted-foreground">
          You can now log in with your new password.
        </p>
      </div>

      <Button asChild>
        <Link to="/login">Go to Login</Link>
      </Button>
    </AuthCard>
  );
}
