import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../../../components/ui/sheet';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { AmenityChips } from './AmenityChips';
import { OperatingHoursEditor, operatingHoursValid } from './OperatingHoursEditor';
import { createLocation, type Amenity, type OperatingHoursEntry } from './useLocationsApi';

interface AddLocationPanelProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const WEEKDAY: OperatingHoursEntry = { open: '09:00', close: '18:00' };
const SAT: OperatingHoursEntry = { open: '10:00', close: '14:00' };
const CLOSED: OperatingHoursEntry = { open: null, close: null };
const DEFAULT_HOURS: OperatingHoursEntry[] = [WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, WEEKDAY, SAT, CLOSED];

interface FormErrors {
  name?: string;
  contactEmail?: string;
  operatingHours?: string;
  form?: string;
}

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function AddLocationPanel({ open, onClose, onSaved }: AddLocationPanelProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [hours, setHours] = useState<OperatingHoursEntry[]>(DEFAULT_HOURS);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName('');
    setAddress('');
    setContactPhone('');
    setContactEmail('');
    setHours(DEFAULT_HOURS);
    setAmenities([]);
    setErrors({});
  }, [open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const localErrors: FormErrors = {};
    if (!name.trim()) localErrors.name = 'Name is required.';
    if (!operatingHoursValid(hours)) localErrors.operatingHours = 'Each open day must have opening earlier than closing.';
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    try {
      await createLocation({
        name: name.trim(),
        address: address.trim() || undefined,
        contactPhone: contactPhone.trim() || null,
        contactEmail: contactEmail.trim() || null,
        operatingHours: hours,
        amenities,
      });
      onSaved();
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
      setIsSubmitting(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Add Location</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="loc-name">Name</Label>
            <Input
              id="loc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Olida Westside"
              required
              aria-invalid={errors.name ? 'true' : undefined}
              aria-describedby={errors.name ? 'loc-name-error' : undefined}
            />
            {errors.name && <p id="loc-name-error" role="alert" className="text-sm text-destructive">{errors.name}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="loc-address">Address</Label>
            <Input id="loc-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Example St, City" />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="loc-phone">Contact Phone</Label>
            <Input id="loc-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+1 555-0100" />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="loc-email">Contact Email</Label>
            <Input
              id="loc-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="hello@olida.example"
              aria-invalid={errors.contactEmail ? 'true' : undefined}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Operating Hours</Label>
            <OperatingHoursEditor value={hours} onChange={setHours} />
            {errors.operatingHours && <p role="alert" className="text-sm text-destructive">{errors.operatingHours}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label>Amenities</Label>
            <AmenityChips value={amenities} onChange={setAmenities} />
          </div>

          {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}

          <div className="mt-auto flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Create Location'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
