import { useState } from 'react';
import { Switch } from '../../../components/ui/switch';
import { updateLocation, type LocationDto } from './useLocationsApi';

interface LocationVisibilityToggleProps {
  location: LocationDto;
  onChanged: (location: LocationDto) => void;
}

export function LocationVisibilityToggle({ location, onChanged }: LocationVisibilityToggleProps) {
  const [pending, setPending] = useState(false);

  async function handleToggle(next: boolean) {
    setPending(true);
    onChanged({ ...location, isVisible: next }); // optimistic
    try {
      const updated = await updateLocation(location.id, { isVisible: next });
      onChanged(updated);
    } catch {
      onChanged({ ...location, isVisible: !next }); // rollback
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={location.isVisible}
        disabled={pending}
        onCheckedChange={handleToggle}
        aria-label="Toggle location visibility"
      />
      <span className="text-sm font-medium text-foreground">{location.isVisible ? 'Visible' : 'Hidden'}</span>
    </div>
  );
}
