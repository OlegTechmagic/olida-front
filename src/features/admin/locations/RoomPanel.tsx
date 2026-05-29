import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../../../components/ui/sheet';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Switch } from '../../../components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { createRoom, updateRoom, type RoomDto, type RoomType } from './useRoomsApi';

interface RoomPanelProps {
  open: boolean;
  locationId: string;
  room: RoomDto | null; // null = add mode
  onClose: () => void;
  onSaved: () => void;
}

interface FormState {
  name: string;
  description: string;
  type: RoomType;
  hourlyRate: string;
  dailyRate: string;
  isVisible: boolean;
  isFullDayAvailable: boolean;
}

interface FormErrors {
  name?: string;
  hourlyRate?: string;
  dailyRate?: string;
  form?: string;
}

const EMPTY: FormState = {
  name: '',
  description: '',
  type: 'interior',
  hourlyRate: '',
  dailyRate: '',
  isVisible: true,
  isFullDayAvailable: false,
};

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function RoomPanel({ open, locationId, room, onClose, onSaved }: RoomPanelProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (room) {
      setForm({
        name: room.name,
        description: room.description,
        type: room.type,
        hourlyRate: String(room.hourlyRate),
        dailyRate: String(room.dailyRate),
        isVisible: room.isVisible,
        isFullDayAvailable: room.isFullDayAvailable,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [open, room]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((s) => ({ ...s, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    const hourly = Number(form.hourlyRate);
    const daily = Number(form.dailyRate);
    if (form.hourlyRate === '' || Number.isNaN(hourly) || hourly < 0) next.hourlyRate = 'Enter a valid hourly rate.';
    if (form.dailyRate === '' || Number.isNaN(daily) || daily < 0) next.dailyRate = 'Enter a valid daily rate.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      type: form.type,
      hourlyRate: hourly,
      dailyRate: daily,
      isVisible: form.isVisible,
      isFullDayAvailable: form.isFullDayAvailable,
    };
    try {
      if (room) await updateRoom(room.id, payload);
      else await createRoom(locationId, payload);
      onSaved();
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const status = err.response?.status;
        const msg = err.response?.data?.message;
        if (status === 409) setErrors({ name: 'Room name already in use at this location.' });
        else if (status === 403) setErrors({ form: 'Not allowed to manage this location.' });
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
          <SheetTitle>{room ? 'Edit Room' : 'Add Room'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="room-name">Name</Label>
            <Input
              id="room-name"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              required
              aria-invalid={errors.name ? 'true' : undefined}
            />
            {errors.name && <p role="alert" className="text-sm text-destructive">{errors.name}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="room-desc">Description</Label>
            <Textarea id="room-desc" value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="room-type">Type</Label>
            <Select value={form.type} onValueChange={(v) => setField('type', v as RoomType)}>
              <SelectTrigger id="room-type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="interior">Interior</SelectItem>
                <SelectItem value="window">Window</SelectItem>
                <SelectItem value="suite">Suite</SelectItem>
                <SelectItem value="group">Group</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="room-hourly">Hourly Rate</Label>
              <div className="flex items-stretch gap-2">
                <span className="inline-flex items-center rounded-full border border-input bg-card px-3 text-sm text-muted-foreground">$</span>
                <Input
                  id="room-hourly"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.hourlyRate}
                  onChange={(e) => setField('hourlyRate', e.target.value)}
                  aria-invalid={errors.hourlyRate ? 'true' : undefined}
                />
              </div>
              {errors.hourlyRate && <p role="alert" className="text-sm text-destructive">{errors.hourlyRate}</p>}
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="room-daily">Daily Rate</Label>
              <div className="flex items-stretch gap-2">
                <span className="inline-flex items-center rounded-full border border-input bg-card px-3 text-sm text-muted-foreground">$</span>
                <Input
                  id="room-daily"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.dailyRate}
                  onChange={(e) => setField('dailyRate', e.target.value)}
                  aria-invalid={errors.dailyRate ? 'true' : undefined}
                />
              </div>
              {errors.dailyRate && <p role="alert" className="text-sm text-destructive">{errors.dailyRate}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="room-visible">Visible</Label>
            <Switch id="room-visible" checked={form.isVisible} onCheckedChange={(v) => setField('isVisible', v)} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="room-fullday">Full Day Available</Label>
            <Switch id="room-fullday" checked={form.isFullDayAvailable} onCheckedChange={(v) => setField('isFullDayAvailable', v)} />
          </div>

          {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}

          <div className="mt-auto flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : room ? 'Save Changes' : 'Create Room'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
