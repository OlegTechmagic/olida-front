import { cn } from '../../../lib/cn';
import type { OperatingHoursEntry } from './useLocationsApi';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface OperatingHoursEditorProps {
  value: OperatingHoursEntry[];
  onChange: (next: OperatingHoursEntry[]) => void;
}

export function OperatingHoursEditor({ value, onChange }: OperatingHoursEditorProps) {
  function setDay(index: number, entry: OperatingHoursEntry) {
    onChange(value.map((e, i) => (i === index ? entry : e)));
  }

  return (
    <div className="flex flex-col gap-2">
      {DAYS.map((day, i) => {
        const entry = value[i] ?? { open: null, close: null };
        const closed = entry.open === null && entry.close === null;
        const invalid = !closed && entry.open !== null && entry.close !== null && entry.open >= entry.close;
        return (
          <div key={day} className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <span className="w-10 text-sm font-medium text-foreground">{day}</span>
              <input
                type="time"
                value={entry.open ?? ''}
                disabled={closed}
                aria-label={`${day} opening time`}
                onChange={(e) => setDay(i, { open: e.target.value || null, close: entry.close })}
                className="h-9 rounded-full border border-input bg-card px-3 text-sm text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="text-muted-foreground">–</span>
              <input
                type="time"
                value={entry.close ?? ''}
                disabled={closed}
                aria-label={`${day} closing time`}
                onChange={(e) => setDay(i, { open: entry.open, close: e.target.value || null })}
                className="h-9 rounded-full border border-input bg-card px-3 text-sm text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <label className="ml-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={closed}
                  onChange={(e) =>
                    setDay(i, e.target.checked ? { open: null, close: null } : { open: '09:00', close: '18:00' })
                  }
                />
                Closed
              </label>
            </div>
            {invalid && (
              <p role="alert" className={cn('pl-[3.25rem] text-sm text-destructive')}>
                Opening time must be earlier than closing time.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Returns true when every day is either closed or has open < close.
export function operatingHoursValid(value: OperatingHoursEntry[]): boolean {
  return value.every((e) => {
    if (e.open === null && e.close === null) return true;
    if (e.open === null || e.close === null) return false;
    return e.open < e.close;
  });
}
