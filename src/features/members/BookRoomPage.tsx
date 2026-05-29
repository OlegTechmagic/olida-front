import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { getLocation, type BrowseLocationDetail, type BrowseRoom } from './useBrowseApi';
import {
  getAvailability,
  createBooking,
  bookingErrorMessage,
  type Availability,
} from './useBookingsApi';

function timeToMin(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}
function minToTime(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}
function slots(open: string, close: string): string[] {
  const out: string[] = [];
  for (let m = timeToMin(open); m <= timeToMin(close); m += 30) out.push(minToTime(m));
  return out;
}
function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function plusDaysStr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function BookRoomPage() {
  const { id, roomId } = useParams<{ id: string; roomId: string }>();
  const navigate = useNavigate();

  const [room, setRoom] = useState<BrowseRoom | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [date, setDate] = useState('');
  const [mode, setMode] = useState<'hourly' | 'full_day'>('hourly');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [availLoading, setAvailLoading] = useState(false);

  const minDate = todayStr();
  const maxDate = plusDaysStr(30);

  // Load the room from the location detail (reuses 5b's endpoint).
  useEffect(() => {
    if (!id || !roomId) return;
    let cancelled = false;
    getLocation(id)
      .then((loc: BrowseLocationDetail) => {
        if (cancelled) return;
        const found = loc.rooms.find((r) => r.id === roomId);
        if (!found) {
          navigate(`/portal/locations/${id}`, { replace: true });
          return;
        }
        setRoom(found);
      })
      .catch(() => {
        if (!cancelled) navigate(`/portal/locations/${id}`, { replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [id, roomId, navigate]);

  // Fetch availability whenever the date changes.
  useEffect(() => {
    if (!roomId || !date) {
      setAvailability(null);
      return;
    }
    let cancelled = false;
    setAvailLoading(true);
    setAvailability(null);
    getAvailability(roomId, date)
      .then((a) => {
        if (cancelled) return;
        setAvailability(a);
        setStartTime('');
        setEndTime('');
        setMode('hourly');
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load availability.');
      })
      .finally(() => {
        if (!cancelled) setAvailLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [roomId, date]);

  const busy = availability?.bookings ?? [];

  // Start options: every slot except the last, excluding those inside a busy range.
  const startOptions = useMemo(() => {
    if (!availability?.operatingHours) return [];
    const b = availability.bookings;
    const all = slots(availability.operatingHours.open, availability.operatingHours.close);
    return all.slice(0, -1).filter((t) => {
      const m = timeToMin(t);
      return !b.some((x) => m >= timeToMin(x.startTime) && m < timeToMin(x.endTime));
    });
  }, [availability]);

  // End options: slots strictly after start, up to the next busy block, within close.
  const endOptions = useMemo(() => {
    if (!availability?.operatingHours || !startTime) return [];
    const b = availability.bookings;
    const startM = timeToMin(startTime);
    const closeM = timeToMin(availability.operatingHours.close);
    const nextBusyStart = b
      .map((x) => timeToMin(x.startTime))
      .filter((m) => m > startM)
      .sort((a, c) => a - c)[0];
    const maxEnd = nextBusyStart !== undefined ? Math.min(closeM, nextBusyStart) : closeM;
    const out: string[] = [];
    for (let m = startM + 30; m <= maxEnd; m += 30) out.push(minToTime(m));
    return out;
  }, [availability, startTime]);

  const dayHasAnyBooking = busy.length > 0;
  const canFullDay = !!room?.isFullDayAvailable && !!availability?.operatingHours && !dayHasAnyBooking;

  async function submit() {
    if (!roomId) return;
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'hourly') {
        await createBooking({ roomId, date, bookingType: 'hourly', startTime, endTime });
      } else {
        await createBooking({ roomId, date, bookingType: 'full_day' });
      }
      navigate('/portal/bookings');
    } catch (err) {
      setError(bookingErrorMessage(err, 'Could not create the booking.'));
      setStartTime('');
      setEndTime('');
      // Re-fetch availability so the member sees current busy ranges after a conflict.
      if (roomId && date) getAvailability(roomId, date).then(setAvailability).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    !!date &&
    !!availability?.operatingHours &&
    !submitting &&
    (mode === 'full_day' ? canFullDay : !!startTime && !!endTime);

  if (!room) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;

  return (
    <div className="flex flex-col gap-6 p-6">
      <button
        type="button"
        onClick={() => navigate(`/portal/locations/${id}`)}
        className="flex w-fit items-center gap-1 rounded-full px-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back
      </button>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">Book {room.name}</h1>
        <span className="text-sm text-muted-foreground">
          ${room.hourlyRate.toFixed(2)}/hr · ${room.dailyRate.toFixed(2)}/day
        </span>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-foreground">Date</span>
        <input
          type="date"
          min={minDate}
          max={maxDate}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-fit rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
      </label>

      {date && availLoading && (
        <p className="text-sm text-muted-foreground">Checking availability…</p>
      )}

      {date && availability && !availability.operatingHours && (
        <p className="text-sm text-muted-foreground">The location is closed on this day.</p>
      )}

      {date && availability?.operatingHours && (
        <>
          <p className="text-sm text-muted-foreground">
            Open {availability.operatingHours.open} – {availability.operatingHours.close}
            {busy.length > 0 && (
              <>
                {' · Busy: '}
                {busy.map((b) => `${b.startTime}–${b.endTime}`).join(', ')}
              </>
            )}
          </p>

          <fieldset className="flex gap-4 text-sm border-0 p-0 m-0">
            <legend className="sr-only">Booking type</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="mode" checked={mode === 'hourly'} onChange={() => setMode('hourly')} />
              Hourly
            </label>
            {room.isFullDayAvailable && (
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === 'full_day'}
                  onChange={() => setMode('full_day')}
                  disabled={!canFullDay}
                />
                Full day {!canFullDay && '(unavailable — day has bookings)'}
              </label>
            )}
          </fieldset>

          {mode === 'hourly' && (
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-foreground">Start</span>
                <select
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setEndTime('');
                  }}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select…</option>
                  {startOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-foreground">End</span>
                <select
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  disabled={!startTime}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm disabled:opacity-50"
                >
                  <option value="">Select…</option>
                  {endOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <Button type="button" onClick={submit} disabled={!canSubmit} className="w-fit">
            {submitting ? 'Booking…' : 'Confirm booking'}
          </Button>
        </>
      )}
    </div>
  );
}
