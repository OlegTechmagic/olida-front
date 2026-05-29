import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';

interface LocationsEmptyStateProps {
  isFiltered: boolean;
  canAdd: boolean;
  onAddLocation: () => void;
  onClearSearch: () => void;
}

export function LocationsEmptyState({ isFiltered, canAdd, onAddLocation, onClearSearch }: LocationsEmptyStateProps) {
  if (isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <p className="text-base font-medium text-foreground">No locations match your search.</p>
        <Button variant="ghost" onClick={onClearSearch}>
          Clear search
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <h2 className="text-base font-semibold text-foreground">No locations yet</h2>
      <p className="text-sm text-muted-foreground">
        {canAdd ? 'Add your first location to get started.' : 'No locations are assigned to you yet.'}
      </p>
      {canAdd && (
        <Button onClick={onAddLocation}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add Location
        </Button>
      )}
    </div>
  );
}
