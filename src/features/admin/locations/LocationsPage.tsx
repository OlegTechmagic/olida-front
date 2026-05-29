import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Pagination } from '../../../components/ui/pagination';
import { useAuth } from '../../auth/useAuth';
import { LocationsTable } from './LocationsTable';
import { LocationsEmptyState } from './LocationsEmptyState';
import { AddLocationPanel } from './AddLocationPanel';
import { RemoveLocationDialog } from './RemoveLocationDialog';
import { listLocations, type LocationDto } from './useLocationsApi';

const PAGE_SIZE = 10;

type SortKey = 'nameAsc' | 'nameDesc' | 'createdAtDesc';

function sortLocations(list: LocationDto[], key: SortKey): LocationDto[] {
  const sorted = [...list];
  sorted.sort((a, b) => {
    switch (key) {
      case 'nameAsc':
        return a.name.localeCompare(b.name);
      case 'nameDesc':
        return b.name.localeCompare(a.name);
      case 'createdAtDesc':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
  return sorted;
}

export default function LocationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [allLocations, setAllLocations] = useState<LocationDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('nameAsc');
  const [page, setPage] = useState(1);

  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<LocationDto | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim().length >= 3 ? searchInput.trim().toLowerCase() : ''), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  function load() {
    setIsLoading(true);
    setError(null);
    listLocations()
      .then((data) => {
        setAllLocations(data);
        setPage(1);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load locations'))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return allLocations;
    return allLocations.filter(
      (l) => l.name.toLowerCase().includes(debouncedSearch) || l.address.toLowerCase().includes(debouncedSearch),
    );
  }, [allLocations, debouncedSearch]);

  const sorted = useMemo(() => sortLocations(filtered, sortKey), [filtered, sortKey]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageItems = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const startIndex = sorted.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(page * PAGE_SIZE, sorted.length);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Locations</h1>
        {isSuperAdmin && (
          <Button onClick={() => setAddPanelOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add Location
          </Button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="relative w-[320px]">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search"
            className="pl-9"
            aria-label="Search locations"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nameAsc">Name (A-Z)</SelectItem>
              <SelectItem value="nameDesc">Name (Z-A)</SelectItem>
              <SelectItem value="createdAtDesc">Recently Added</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>
      ) : sorted.length === 0 ? (
        <LocationsEmptyState
          isFiltered={Boolean(debouncedSearch)}
          canAdd={isSuperAdmin}
          onAddLocation={() => setAddPanelOpen(true)}
          onClearSearch={() => setSearchInput('')}
        />
      ) : (
        <>
          <LocationsTable
            locations={pageItems}
            canDelete={isSuperAdmin}
            onRowClick={(loc) => navigate(`/admin/locations/${loc.id}`)}
            onDelete={setRemoveTarget}
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Showing {startIndex}-{endIndex} of {sorted.length} locations
            </span>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </>
      )}

      <AddLocationPanel
        open={addPanelOpen}
        onClose={() => setAddPanelOpen(false)}
        onSaved={() => {
          setAddPanelOpen(false);
          load();
        }}
      />
      <RemoveLocationDialog
        location={removeTarget}
        onClose={() => setRemoveTarget(null)}
        onDeleted={() => {
          setRemoveTarget(null);
          load();
        }}
      />
    </div>
  );
}
