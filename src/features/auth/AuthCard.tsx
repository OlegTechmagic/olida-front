import { type ReactNode } from 'react';
import { Logo } from '../../components/Logo';

interface AuthCardProps {
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ children, footer }: AuthCardProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[496px] bg-card rounded-3xl p-10 flex flex-col items-center gap-8 shadow-sm">
        <Logo />
        <div className="w-full flex flex-col gap-6">{children}</div>
        {footer && (
          <div className="w-full text-center text-xs text-muted-foreground">{footer}</div>
        )}
      </div>
    </div>
  );
}
