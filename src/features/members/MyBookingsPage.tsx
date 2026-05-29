import { useEffect, useState } from 'react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import {
  listMyBookings,
  cancelBooking,
  bookingErrorMessage,
  ROOM_TYPE_LABEL,
  type Booking,
} from './useBookingsApi';

function isFuture(b: Booking): boolean {
  const start = b.startTime ?? '00:00';
  return new Date(`${b.date}T${start}:00`).getTime() > Date.now();
}

function timeLabel(b: Booking): string {
  return b.bookingType === 'full_day' ? 'Full day' : `${b.startTime} – ${b.endTime}`;
}

function BookingCard({
  booking,
  onCancel,
  cancelling,
}: {
  booking: Booking;
  onCancel?: (id: string) => void;
  cancelling?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-foreground">{booking.roomName}</span>
        <Badge variant={booking.status === 'cancelled' ? 'outline' : 'secondary'}>
          {booking.status === 'cancelled' ? 'Cancelled' : ROOM_TYPE_LABEL[booking.roomType]}
        </Badge>
      </div>
      <span className="text-sm text-muted-foreground">{booking.locationName}</span>
      <span className="text-sm text-foreground">
        {booking.date} · {timeLabel(booking)}
      </span>
      {onCancel && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          disabled={cancelling}
          aria-label={`Cancel booking for ${booking.roomName} on ${booking.date}`}
          onClick={() => onCancel(booking.id)}
        >
          {cancelling ? 'Cancelling…' : 'Cancel'}
        </Button>
      )}
    </div>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    listMyBookings()
      .then((data) => { if (!cancelled) setBookings(data); })
      .catch(() => { if (!cancelled) setError('Failed to load bookings.'); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function handleCancel(id: string) {
    setError(null);
    setCancellingId(id);
    try {
      const updated = await cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      setError(bookingErrorMessage(err, 'Could not cancel the booking.'));
    } finally {
      setCancellingId(null);
    }
  }

  const upcoming = bookings.filter((b) => b.status === 'confirmed' && isFuture(b));
  const past = bookings.filter((b) => !(b.status === 'confirmed' && isFuture(b)));

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">My Bookings</h1>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>
      ) : bookings.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">You have no bookings yet.</p>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-foreground">Upcoming</h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming bookings.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {upcoming.map((b) => (
                  <BookingCard key={b.id} booking={b} onCancel={handleCancel} cancelling={cancellingId === b.id} />
                ))}
              </div>
            )}
          </section>
          {past.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold text-foreground">Past &amp; Cancelled</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {past.map((b) => (
                  <BookingCard key={b.id} booking={b} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
