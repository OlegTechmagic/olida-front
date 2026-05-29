import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { AmenityChips } from './AmenityChips';
import { OperatingHoursEditor, operatingHoursValid } from './OperatingHoursEditor';
import {
  updateLocation,
  type Amenity,
  type LocationDto,
  type OperatingHoursEntry,
  type UpdateLocationInput,
} from './useLocationsApi';

interface LocationSettingsFormProps {
  location: LocationDto;
  onSaved: (location: LocationDto) => void;
}

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function LocationSettingsForm({ location, onSaved }: LocationSettingsFormProps) {
  const [name, setName] = useState(location.name);
  const [address, setAddress] = useState(location.address);
  const [contactPhone, setContactPhone] = useState(location.contactPhone ?? '');
  const [contactEmail, setContactEmail] = useState(location.contactEmail ?? '');
  const [hours, setHours] = useState<OperatingHoursEntry[]>(location.operatingHours);
  const [amenities, setAmenities] = useState<Amenity[]>(location.amenities);

  const [errors, setErrors] = useState<{ name?: string; form?: string; hours?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(location.name);
    setAddress(location.address);
    setContactPhone(location.contactPhone ?? '');
    setContactEmail(location.contactEmail ?? '');
    setHours(location.operatingHours);
    setAmenities(location.amenities);
    setErrors({});
  }, [location]);

  const dirty =
    name !== location.name ||
    address !== location.address ||
    contactPhone !== (location.contactPhone ?? '') ||
    contactEmail !== (location.contactEmail ?? '') ||
    JSON.stringify(hours) !== JSON.stringify(location.operatingHours) ||
    JSON.stringify([...amenities].sort()) !== JSON.stringify([...location.amenities].sort());

  function buildDirtyPayload(): UpdateLocationInput {
    const payload: UpdateLocationInput = {};
    if (name !== location.name) payload.name = name.trim();
    if (address !== location.address) payload.address = address.trim();
    if (contactPhone !== (location.contactPhone ?? '')) payload.contactPhone = contactPhone.trim() || null;
    if (contactEmail !== (location.contactEmail ?? '')) payload.contactEmail = contactEmail.trim() || null;
    if (JSON.stringify(hours) !== JSON.stringify(location.operatingHours)) payload.operatingHours = hours;
    if (JSON.stringify([...amenities].sort()) !== JSON.stringify([...location.amenities].sort())) payload.amenities = amenities;
    return payload;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Name is required.';
    if (!operatingHoursValid(hours)) next.hours = 'Each open day must have opening earlier than closing.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      const updated = await updateLocation(location.id, buildDirtyPayload());
      onSaved(updated);
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const status = err.response?.status;
        const msg = err.response?.data?.message;
        if (status === 409) setErrors({ name: 'Location name already in use.' });
        else if (status === 400 && Array.isArray(msg)) setErrors({ form: msg.join(' ') });
        else setErrors({ form: typeof msg === 'string' ? msg : 'Something went wrong. Please try again.' });
      } else {
        setErrors({ form: 'Something went wrong. Please try again.' });
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="set-name">Name</Label>
          <Input
            id="set-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={errors.name ? 'set-name-error' : undefined}
          />
          {errors.name && <p id="set-name-error" role="alert" className="text-sm text-destructive">{errors.name}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="set-address">Address</Label>
          <Input id="set-address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="set-phone">Contact Phone</Label>
          <Input id="set-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="set-email">Contact Email</Label>
          <Input id="set-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Operating Hours</Label>
        <OperatingHoursEditor value={hours} onChange={setHours} />
        {errors.hours && <p role="alert" className="text-sm text-destructive">{errors.hours}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label>Amenities</Label>
        <AmenityChips value={amenities} onChange={setAmenities} />
      </div>

      {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}

      <div>
        <Button type="submit" disabled={!dirty || isSaving}>
          {isSaving ? 'Saving…' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
