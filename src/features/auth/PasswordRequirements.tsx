import { Check } from 'lucide-react';
import { cn } from '../../lib/cn';
import { passwordRules } from './passwordRules';

interface PasswordRequirementsProps {
  value: string;
}

export function PasswordRequirements({ value }: PasswordRequirementsProps) {
  return (
    <div className="bg-muted/40 rounded-2xl p-3 flex flex-col gap-2">
      <p className="text-sm text-foreground font-medium">Your password must contain:</p>
      <ul className="flex flex-col gap-1">
        {passwordRules.map((rule) => {
          const satisfied = rule.test(value);
          return (
            <li
              key={rule.id}
              className={cn(
                'flex items-center gap-2 text-sm',
                satisfied ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <Check
                aria-hidden="true"
                className={cn(
                  'h-4 w-4',
                  satisfied ? 'opacity-100' : 'opacity-40',
                )}
              />
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
