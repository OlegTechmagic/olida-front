import logoSrc from '../assets/brand/olida-logo.png';
import { cn } from '../lib/cn';

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <img
      src={logoSrc}
      alt="Olida"
      width={90}
      height={32}
      className={cn('h-8 w-auto', className)}
    />
  );
}
