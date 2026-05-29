import { cn } from '../../../lib/cn';
import type { Amenity } from './useLocationsApi';

const AMENITY_OPTIONS: Array<{ value: Amenity; label: string }> = [
  { value: 'wifi', label: 'WiFi' },
  { value: 'parking', label: 'Parking' },
  { value: 'coffee', label: 'Coffee & Refreshments' },
  { value: 'whiteboard', label: 'Whiteboard & Notes' },
];

interface AmenityChipsProps {
  value: Amenity[];
  onChange: (next: Amenity[]) => void;
}

export function AmenityChips({ value, onChange }: AmenityChipsProps) {
  function toggle(amenity: Amenity) {
    if (value.includes(amenity)) onChange(value.filter((a) => a !== amenity));
    else onChange([...value, amenity]);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {AMENITY_OPTIONS.map(({ value: amenity, label }) => {
        const selected = value.includes(amenity);
        return (
          <button
            key={amenity}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(amenity)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              selected ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground hover:bg-muted/70',
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
