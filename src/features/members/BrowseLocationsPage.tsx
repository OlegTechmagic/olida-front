import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/badge';
import { listLocations, AMENITY_LABEL } from './useBrowseApi';
import type { BrowseLocation } from './useBrowseApi';

export default function BrowseLocationsPage() {
  const [locations, setLocations] = useState<BrowseLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    listLocations()
      .then((data) => { if (!cancelled) setLocations(data); })
      .catch(() => { if (!cancelled) setError('Failed to load locations.'); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">Locations</h1>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>
      ) : locations.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No locations available yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <Link
              key={loc.id}
              to={`/portal/locations/${loc.id}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="h-40 w-full bg-muted">
                {loc.photos[0] ? (
                  <img src={loc.photos[0].url} alt={loc.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">No photo</div>
                )}
              </div>
              <div className="flex flex-col gap-2 p-4">
                <span className="font-semibold text-foreground">{loc.name}</span>
                <span className="text-sm text-muted-foreground">{loc.address || '—'}</span>
                <div className="flex flex-wrap gap-1.5">
                  {loc.amenities.map((a) => (
                    <Badge key={a} variant="secondary">{AMENITY_LABEL[a]}</Badge>
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">{loc.roomCount} room{loc.roomCount === 1 ? '' : 's'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
