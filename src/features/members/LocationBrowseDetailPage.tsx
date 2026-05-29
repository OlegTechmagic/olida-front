import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { getLocation, AMENITY_LABEL, ROOM_TYPE_LABEL, DAYS, type BrowseLocationDetail } from './useBrowseApi';

function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

export default function LocationBrowseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loc, setLoc] = useState<BrowseLocationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);
    getLocation(id)
      .then((data) => { if (!cancelled) setLoc(data); })
      .catch(() => { if (!cancelled) navigate('/portal/locations', { replace: true }); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [id, navigate]);

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (!loc) return null;

  return (
    <div className="flex flex-col gap-8 p-6">
      <button
        type="button"
        onClick={() => navigate('/portal/locations')}
        className="flex w-fit items-center gap-1 rounded-full px-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back to Locations
      </button>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">{loc.name}</h1>
        <span className="text-sm text-muted-foreground">{loc.address || '—'}</span>
      </div>

      {loc.photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {loc.photos.map((p) => (
            <div key={p.filename} className="h-32 overflow-hidden rounded-2xl border border-border bg-muted">
              <img src={p.url} alt="" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold text-foreground">Contact</h2>
        <p className="text-sm text-foreground">{loc.contactPhone || '—'}</p>
        <p className="text-sm text-muted-foreground">{loc.contactEmail || '—'}</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold text-foreground">Operating Hours</h2>
        <dl className="flex flex-col gap-1 text-sm">
          {DAYS.map((day, i) => {
            const entry = loc.operatingHours[i] ?? { open: null, close: null };
            const closed = entry.open === null || entry.close === null;
            return (
              <div key={day} className="flex gap-4">
                <dt className="w-12 text-muted-foreground">{day}</dt>
                <dd className="text-foreground">{closed ? 'Closed' : `${entry.open} – ${entry.close}`}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      {loc.amenities.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-foreground">Amenities</h2>
          <div className="flex flex-wrap gap-1.5">
            {loc.amenities.map((a) => (
              <Badge key={a} variant="secondary">{AMENITY_LABEL[a]}</Badge>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-foreground">Rooms</h2>
        {loc.rooms.length === 0 ? (
          <p className="text-sm text-muted-foreground">No rooms available.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {loc.rooms.map((room) => (
              <div key={room.id} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">{room.name}</span>
                  <Badge variant="outline">{ROOM_TYPE_LABEL[room.type]}</Badge>
                </div>
                {room.description && <p className="text-sm text-muted-foreground">{room.description}</p>}
                <div className="flex items-center gap-3 text-sm text-foreground">
                  <span>{money(room.hourlyRate)}/hr</span>
                  <span>{money(room.dailyRate)}/day</span>
                  {room.isFullDayAvailable && <Badge variant="default">Full day</Badge>}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() => navigate(`/portal/locations/${loc.id}/book/${room.id}`)}
                >
                  Book
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
